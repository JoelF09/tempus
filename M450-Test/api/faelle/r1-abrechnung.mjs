// R1 Abrechnung (Prio 1): Projektsumme/Monatstotal nach Korrektur, Gleitzeit Teilzeit, Abwesenheiten, Lohnblatt, HR-Liste.
import { Sitzung } from "../lib/http.mjs";
import { M } from "../lib/kontext.mjs";
import { tageswert, lohn, monatssoll, vormonat, gleich } from "../lib/werkzeug.mjs";

const basis = { risiko: "R1 Abrechnung", prio: 1, methode: "API-Systemtest mit unabhängig nachgerechneten Sollwerten (Delta- und Absolutvergleich)" };
const projektMin = (bericht, pid) => bericht.projekte.find((p) => p.id === pid)?.minuten ?? 0;
const personMin = (bericht, pid, person) => bericht.projekte.find((p) => p.id === pid)?.beteiligte.find((b) => b.id === person)?.minuten ?? 0;

async function bericht(s, monat) {
  const r = await s.get(`/api/project-report?month=${monat}`);
  if (r.status !== 200) throw new Error(`Projektbericht ${s.login}: HTTP ${r.status}`);
  return r.body;
}

function abwesenheitsFall(id, art, sollText) {
  return {
    ...basis, id, anforderung: "F09, F10, F11, F12, F18",
    titel: `Monatsabrechnung Teilzeit mit bewilligter Abwesenheit «${art}»`,
    rolle: "Mitarbeit Teilzeit + HR", ausgang: "Teilzeit 60 %, freier Plantag vor heute ohne Buchung",
    soll: `Vor Bewilligung keine Wirkung (nur bewilligte zählen). Nach Bewilligung: ${sollText}; Monatssummen und HR-Stundenliste ändern sich genau um die nachgerechneten Werte; Buchung an diesem Tag wird abgewiesen`,
    async run(ctx, f) {
      const s = await ctx.sitzung("teilzeit"), hr = await ctx.sitzung("hr");
      const { tag, plan, monat } = await ctx.freierTag("teilzeit", { plan: true });
      const note = `${M} ${id}`;
      const vorher = await s.state(undefined, monat);
      const hrVorher = (await hr.get(`/api/hr/hours?month=${monat}`)).body.find((x) => x.id === vorher.person.id);
      f.status_("Antrag stellen", 204, await s.req("POST", "/api/absences", { von: tag, bis: tag, kind: art, note }));
      const beantragt = await s.state(undefined, monat);
      f.pruefe("Beantragt wirkt nicht auf Bilanz", vorher.summary, beantragt.summary);
      const antrag = beantragt.absences.find((a) => a.note === note && a.status === "Beantragt" && a.von === tag);
      f.status_("HR bewilligt", 204, await hr.req("PUT", `/api/absences/${antrag.id}`, { status: "Bewilligt" }));
      const nach = await s.state(undefined, monat);
      const ohne = tageswert(plan, 0, null), mit = tageswert(plan, 0, art);
      const zeile = nach.days.find((d) => d.day === tag);
      f.pruefe(`Tageszeile ${tag}: [Art, Soll, Gutschrift, Differenz]`, [art, mit.soll, mit.gutschrift, mit.differenz], [zeile.kind, zeile.soll, zeile.gutschrift, zeile.delta]);
      f.pruefe("Monatssoll Delta", mit.soll - ohne.soll, nach.summary.target - vorher.summary.target);
      f.pruefe("Gutschrift Delta", mit.gutschrift - ohne.gutschrift, nach.summary.credit - vorher.summary.credit);
      f.pruefe("Monatsdifferenz Delta", mit.differenz - ohne.differenz, nach.summary.delta - vorher.summary.delta);
      f.pruefe("Endsaldo Delta", mit.differenz - ohne.differenz, nach.summary.balance - vorher.summary.balance);
      const hrNach = (await hr.get(`/api/hr/hours?month=${monat}`)).body.find((x) => x.id === nach.person.id);
      f.pruefe("HR-Liste = persönliche Auswertung", nach.summary, hrNach.sum);
      const unbezahlt = art === "Unbezahlter Urlaub" || art === "Sabbatical" ? plan : 0;
      f.pruefe("HR-Liste unbezahlte Minuten Delta", unbezahlt, hrNach.unpaid - hrVorher.unpaid);
      const r = await s.req("POST", "/api/entries", { day: tag, from: "08:00", to: "09:00", pause: 0, projectId: ctx.projekte[0].id, note });
      f.status_("Buchung am Abwesenheitstag abgewiesen", 400, r);
      await hr.req("PUT", `/api/absences/${antrag.id}`, { status: "Widerrufen" });
      for (const e of (await s.state(undefined, monat)).entries.filter((x) => x.note === note)) await s.req("DELETE", `/api/entries/${e.id}`);
      const zurueck = await s.state(undefined, monat);
      f.pruefe("Nach Widerruf wieder Ausgangswerte", vorher.summary, zurueck.summary);
      f.notiz(`Testtag ${tag}, Tagesplan ${plan} min; Orakel ohne Absenz ${JSON.stringify(ohne)}, mit ${art} ${JSON.stringify(mit)}`);
    },
  };
}

export default [
  {
    ...basis, id: "AB-01", anforderung: "F06, F12, F15",
    titel: "Projektsumme und Monatstotal nach einer Korrektur",
    rolle: "Mitarbeit + Entwicklungsleitung + Projektleitung",
    ausgang: "Mitarbeit 100 %, freier Plantag; Projekt A = erstes Projekt, Projekt B = anderes Projekt mit Leitung",
    soll: "Nach Buchung 08:00–12:30/30 auf A: A +240, Person +240, Gesamt +240, Monatstotal Arbeit +240. Nach Korrektur auf 08:00–11:00/0 und Projekt B: A ±0 ggü. Ausgangswert, B +180, Gesamt +180, Monatstotal +180; Projektleitung von B sieht dieselben Werte beim nächsten Aufruf",
    async run(ctx, f) {
      const s = await ctx.sitzung("mitarbeit"), el = await ctx.sitzung("entwicklungsleitung");
      const { tag, monat } = await ctx.freierTag("mitarbeit", { plan: true });
      const A = ctx.projekte[0];
      const B = ctx.projekte.find((p) => p.id !== A.id && p.leadId) ?? ctx.projekte[1];
      const ich = ctx.id("mitarbeit");
      const note = `${M} AB-01`;
      const b0 = await bericht(el, monat), m0 = (await s.state(undefined, monat)).summary;
      f.status_("Buchung erfassen", 204, await s.req("POST", "/api/entries", { day: tag, from: "08:00", to: "12:30", pause: 30, projectId: A.id, note }));
      const b1 = await bericht(el, monat), m1 = (await s.state(undefined, monat)).summary;
      f.pruefe("Projekt A Delta nach Erfassung", 240, projektMin(b1, A.id) - projektMin(b0, A.id));
      f.pruefe("Person in Projekt A Delta", 240, personMin(b1, A.id, ich) - personMin(b0, A.id, ich));
      f.pruefe("Gesamtsumme Delta", 240, b1.gesamt - b0.gesamt);
      f.pruefe("Monatstotal Arbeit Delta", 240, m1.actual - m0.actual);
      f.pruefe("Gesamtsumme = Summe der Projekte", b1.projekte.reduce((x, p) => x + p.minuten, 0), b1.gesamt);
      const e = (await s.state(undefined, monat)).entries.find((x) => x.note === note);
      f.status_("Korrektur speichern", 204, await s.req("PUT", `/api/entries/${e.id}`, { day: tag, from: "08:00", to: "11:00", pause: 0, projectId: B.id, note }));
      const b2 = await bericht(el, monat), m2 = (await s.state(undefined, monat)).summary;
      f.pruefe("Projekt A zurück auf Ausgangswert", 0, projektMin(b2, A.id) - projektMin(b0, A.id));
      f.pruefe("Projekt B Delta nach Korrektur", 180, projektMin(b2, B.id) - projektMin(b0, B.id));
      f.pruefe("Gesamtsumme Delta nach Korrektur", 180, b2.gesamt - b0.gesamt);
      f.pruefe("Monatstotal Arbeit Delta nach Korrektur", 180, m2.actual - m0.actual);
      f.pruefe("Monatsdifferenz Delta nach Korrektur", 180, m2.delta - m0.delta);
      if (B.leadId) {
        const login = ctx.loginVon(B.leadId);
        const pl = new Sitzung(login, "projektleitung");
        await pl.anmelden();
        const bp = await bericht(pl, monat);
        f.pruefe(`Projektleitung (${login}) sieht Projekt B wie Entwicklungsleitung`, projektMin(b2, B.id), projektMin(bp, B.id));
        await pl.abmelden();
        f.notiz(`Projekt A=${A.id} (${A.name}), B=${B.id} (${B.name}, Leitung ${login}), Testtag ${tag}`);
      }
      await s.req("DELETE", `/api/entries/${e.id}`);
      const b3 = await bericht(el, monat);
      f.pruefe("Nach Löschen Gesamtsumme wieder Ausgangswert", b0.gesamt, b3.gesamt);
    },
  },
  {
    ...basis, id: "AB-02", anforderung: "F07, F08, F12",
    titel: "Gleitzeitsaldo bei Teilzeit: Soll aus Wochenplan, Arbeit an planfreiem Tag, Vortrag", rolle: "Mitarbeit Teilzeit",
    ausgang: "Teilzeit 60 % (Wochenplan aus /api/state), planfreier Tag und Plantag ohne Buchung",
    soll: "Soll des Monats = Σ Wochenplan der Tage bis heute (nachgerechnet); Vortrag = Endsaldo Vormonat; 3 h an planfreiem Tag → +180; 4 h an Plantag → Tagesdifferenz 240 − Plan; Endsaldo = Vortrag + Differenz",
    async run(ctx, f) {
      const s = await ctx.sitzung("teilzeit");
      const st = await s.state();
      const monat = st.month;
      const bewilligt = st.absences.filter((a) => a.status === "Bewilligt");
      const soll = monatssoll(st.plans, monat, st.today, st.person.start, (tag, plan) => {
        const a = bewilligt.find((x) => x.von <= tag && x.bis >= tag);
        return a ? tageswert(plan, 0, a.kind).soll : null;
      });
      f.pruefe("Monatssoll (nachgerechnet aus Wochenplan)", soll, st.summary.target);
      const vm = await s.state(undefined, vormonat(monat));
      f.pruefe(`Vortrag = Endsaldo ${vormonat(monat)}`, vm.summary.balance, st.summary.carry);
      f.pruefe("Endsaldo = Vortrag + Monatsdifferenz (vorher)", st.summary.carry + st.summary.delta, st.summary.balance);
      const frei = await ctx.freierTag("teilzeit", { plan: false });
      const plantag = await ctx.freierTag("teilzeit", { plan: true });
      const p = ctx.projekte[0].id, note = `${M} AB-02`;
      f.status_(`3 h an planfreiem Tag ${frei.tag}`, 204, await s.req("POST", "/api/entries", { day: frei.tag, from: "08:00", to: "11:00", pause: 0, projectId: p, note }));
      f.status_(`4 h an Plantag ${plantag.tag}`, 204, await s.req("POST", "/api/entries", { day: plantag.tag, from: "08:00", to: "12:00", pause: 0, projectId: p, note }));
      const nach = await s.state(undefined, monat);
      const erwartet = tageswert(0, 180, null).differenz + (tageswert(plantag.plan, 240, null).differenz - tageswert(plantag.plan, 0, null).differenz);
      f.pruefe("Monatsdifferenz Delta", erwartet, nach.summary.delta - st.summary.delta);
      f.pruefe("Endsaldo Delta", erwartet, nach.summary.balance - st.summary.balance);
      f.pruefe("Soll unverändert", st.summary.target, nach.summary.target);
      const z1 = nach.days.find((d) => d.day === frei.tag), z2 = nach.days.find((d) => d.day === plantag.tag);
      f.pruefe(`Tageszeile planfreier Tag ${frei.tag} [Soll, Arbeit, Differenz]`, [0, 180, 180], [z1.soll, z1.arbeit, z1.delta]);
      const o = tageswert(plantag.plan, 240, null);
      f.pruefe(`Tageszeile Plantag ${plantag.tag} (Plan ${plantag.plan}) [Soll, Arbeit, Differenz]`, [o.soll, o.arbeit, o.differenz], [z2.soll, z2.arbeit, z2.delta]);
      f.pruefe("Endsaldo = Vortrag + Monatsdifferenz (nachher)", nach.summary.carry + nach.summary.delta, nach.summary.balance);
      for (const e of nach.entries.filter((x) => x.note === note)) await s.req("DELETE", `/api/entries/${e.id}`);
      f.notiz(`Wochenplan(e): ${st.plans.map((x) => `ab ${x.since}: ${x.minutes}`).join("; ")}`);
      const woche = st.plans.at(-1).minutes.split(",").map(Number).reduce((a, b) => a + b, 0);
      f.notiz(`Pensum laut aktuellem Plan: ${Math.round((woche / 2400) * 100)} %`);
    },
  },
  abwesenheitsFall("AB-03", "Ferien", "Gutschrift = Tagesplan, Tagesdifferenz 0"),
  abwesenheitsFall("AB-04", "Gleitzeitabbau", "Soll bleibt, Gutschrift 0, Tagesdifferenz = −Tagesplan"),
  abwesenheitsFall("AB-05", "Unbezahlter Urlaub", "Soll 0, Gutschrift 0, unbezahlte Minuten in HR-Liste = Tagesplan"),
  {
    ...basis, id: "AB-06", anforderung: "F19, F20, F21",
    titel: "Lohnblatt-Entwurf Stundenlohn: Grundlohn, Brutto, Netto nachgerechnet", rolle: "HR",
    ausgang: "Teilzeit-Person, zusätzliche Buchung 457 min (08:00–15:37) an freiem Plantag; Ansatz CHF 30.00, Zulage 20.00, Abzüge 35.00",
    soll: "Minuten = Arbeit + bezahlte Gutschrift der Monatsauswertung (+457 durch die Testbuchung); Grundlohn = 30.00 × Minuten ÷ 60 (Rappen, kaufmännisch); Brutto = Grundlohn + 20.00; Netto = Brutto − 35.00; Stand Entwurf",
    async run(ctx, f) {
      const s = await ctx.sitzung("teilzeit"), hr = await ctx.sitzung("hr");
      const { tag, monat } = await ctx.freierTag("teilzeit", { plan: true });
      const pid = ctx.id("teilzeit"), note = `${M} AB-06`;
      const m0 = (await s.state(undefined, monat)).summary;
      await s.req("POST", "/api/entries", { day: tag, from: "08:00", to: "15:37", pause: 0, projectId: ctx.projekte[0].id, note });
      const m1 = (await s.state(undefined, monat)).summary;
      f.pruefe("Monatsarbeit Delta durch Testbuchung", 457, m1.actual - m0.actual);
      const eingabe = { arbeitgeber: "M450-AUTO Testfirma", modell: "Stundenlohn", ansatz: 30, korrektur: 0, zulagen: 20, sozialbeitraege: 35, pensionskasse: 0, versicherung: 0, steuer: 0, weitere: 0, bemerkung: note, definitiv: false };
      f.status_("Entwurf speichern", 204, await hr.req("PUT", `/api/hr/slip/${pid}?month=${monat}`, eingabe));
      const slip = (await hr.get(`/api/hr/slip/${pid}?month=${monat}`)).body.slip;
      const o = lohn({ ansatz: 30, zulagen: 20, abzuege: 35 }, m1.actual + m1.credit);
      f.pruefe("Minuten im Lohnblatt", o.minuten, slip.betrag.minuten);
      f.pruefe("Grundlohn CHF", o.basis, slip.betrag.basis);
      f.pruefe("Brutto CHF", o.brutto, slip.betrag.brutto);
      f.pruefe("Netto CHF", o.netto, slip.betrag.netto);
      f.pruefe("Stand Entwurf (definitiv)", false, slip.eingabe.definitiv);
      f.pruefe("Bearbeitende Person", ctx.person(konfigLogin(ctx, "hr")).name, slip.erstelltVon);
      for (const e of (await s.state(undefined, monat)).entries.filter((x) => x.note === note)) await s.req("DELETE", `/api/entries/${e.id}`);
      f.notiz(`Lohnblatt-Entwurf ${monat} für ${s.login}: ${o.minuten} min → Grundlohn ${o.basis.toFixed(2)}, Brutto ${o.brutto.toFixed(2)}, Netto ${o.netto.toFixed(2)} (bleibt als Entwurf mit Bemerkung ${note} stehen)`);
    },
  },
  {
    ...basis, id: "AB-07", anforderung: "F12, F18",
    titel: "HR-Stundenliste stimmt für alle Personen mit der persönlichen Monatsauswertung überein", rolle: "HR",
    ausgang: "alle Personen des Datenbestands, laufender Monat und Vormonat",
    soll: "Für jede Person der HR-Liste: Summen identisch mit /api/state; Endsaldo = Vortrag + Differenz; Differenz = Arbeit + Gutschrift − Soll",
    async run(ctx, f) {
      const hr = await ctx.sitzung("hr");
      for (const monat of [ctx.monat, vormonat(ctx.monat)]) {
        const liste = (await hr.get(`/api/hr/hours?month=${monat}`)).body;
        const fehler = [];
        for (const zeile of liste) {
          const st = await hr.state(zeile.id, monat);
          const s = zeile.sum;
          if (!gleich(s, st.summary)) fehler.push(`${zeile.name} (${zeile.id}): Liste ≠ Auswertung`);
          if (s.balance !== s.carry + s.delta) fehler.push(`${zeile.name}: Saldo ≠ Vortrag + Differenz`);
          if (s.delta !== s.actual + s.credit - s.target) fehler.push(`${zeile.name}: Differenz ≠ Arbeit + Gutschrift − Soll`);
        }
        f.pruefe(`${monat}: ${liste.length} Personen konsistent`, "alle konsistent", fehler.length ? fehler.join("; ") : "alle konsistent");
      }
    },
  },
];

function konfigLogin(ctx, rolle) { return ctx.s[rolle].login; }
