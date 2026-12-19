// R1 Abrechnung (Prio 1): Projektsumme/Monatstotal nach Korrektur, Gleitzeit Teilzeit, Abwesenheiten, Lohnblatt, HR-Liste.
import { Sitzung } from "../lib/http.mjs";
import { M } from "../lib/kontext.mjs";
import { tageswert, lohn, monatssoll, vormonat, gleich, wochentag, plusTage } from "../lib/werkzeug.mjs";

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
  abwesenheitsFall("AB-08", "Krankheit", "Gutschrift = Tagesplan, Tagesdifferenz 0"),
  abwesenheitsFall("AB-09", "Sabbatical", "Soll 0, Gutschrift 0, unbezahlte Minuten in HR-Liste = Tagesplan"),
  {
    ...basis, id: "AB-10", anforderung: "F08, F12",
    titel: "Monatsvorschau: Soll bis heute und Soll des ganzen Monats getrennt, zukünftige Tage ohne Differenz", rolle: "Mitarbeit Teilzeit",
    ausgang: "Teilzeit 60 %, laufender Monat",
    soll: "Soll bis Stichtag = Σ Wochenplan bis heute (nachgerechnet); Soll ganzer Monat = Σ Wochenplan aller Tage des Monats; Tage nach heute: Differenz leer (null), Tage bis heute mit Differenz; Summe der Tagesdifferenzen = Monatsdifferenz",
    async run(ctx, f) {
      const s = await ctx.sitzung("teilzeit");
      const st = await s.state();
      const bewilligt = st.absences.filter((a) => a.status === "Bewilligt");
      const abw = (tag, plan) => { const a = bewilligt.find((x) => x.von <= tag && x.bis >= tag); return a ? tageswert(plan, 0, a.kind).soll : null; };
      const letzter = st.days.at(-1).day;
      f.pruefe("Soll bis Stichtag (heute)", monatssoll(st.plans, st.month, st.today, st.person.start, abw), st.summary.target);
      f.pruefe("Soll ganzer Monat (Monatsvorschau)", monatssoll(st.plans, st.month, letzter, st.person.start, abw), st.summary.planned);
      const zukunft = st.days.filter((d) => d.day > st.today), bisher = st.days.filter((d) => d.day <= st.today);
      f.pruefe("Tage nach heute ohne Differenz", `${zukunft.length} Tage mit Differenz null`, `${zukunft.filter((d) => d.delta === null).length} Tage mit Differenz null`);
      f.pruefe("Tage bis heute mit Differenz", bisher.length, bisher.filter((d) => d.delta !== null).length);
      f.pruefe("Σ Tagesdifferenzen = Monatsdifferenz", st.summary.delta, bisher.reduce((a, d) => a + d.delta, 0));
    },
  },
  {
    ...basis, id: "AB-11", anforderung: "F11, F12, F13, F19, F20, F21", nurLokal: true,
    titel: "Abnahmebeispiele F11 und F21 durchgehend: 7 h 30 Arbeit + 30 min Ferien-Gutschrift × CHF 30.00 = 240.00, Auszahlung 225.00; Ferien/Gleitzeitabbau bei 8 h Plan",
    rolle: "Administration (Konto), Mitarbeit (neues Konto), HR",
    ausgang: "lokal neues Konto «M450-AUTO Abnahme», Eintritt 1. Tag des Vormonats, Wochenplan Mo 30 min, Di–Fr 480 min; Vormonat: Di 08:00–15:30 gebucht, Mo Ferien bewilligt; laufender Monat: erster Mi Ferien, erster Do Gleitzeitabbau",
    soll: "Vormonat: Arbeit 450, Gutschrift 30; Lohnblatt Stundenlohn 30.00, Zulage 20.00, Abzüge 35.00 → Minuten 480, Grundlohn 240.00, Brutto 260.00, Netto 225.00; definitiv erst nach Monatsabschluss; danach geschützt (400); Wiederöffnen Lohnblatt und Monat 204. Laufender Monat: Ferien-Tag [Soll 480, Gutschrift 480, Differenz 0], Gleitzeitabbau-Tag [480, 0, −480]",
    async run(ctx, f) {
      const admin = await ctx.sitzung("administration"), hr = await ctx.sitzung("hr");
      const VM = vormonat(ctx.monat), login = `m450-auto-abn-${Date.now() % 100000}`, pw = "M450-AUTO-Abnahme-1";
      f.status_("Administration legt Konto an", 204, await admin.req("POST", "/api/people", { name: "M450-AUTO Abnahme", login, password: pw, role: "Mitarbeit", start: `${VM}-01`, opening: 0, minutes: [30, 480, 480, 480, 480, 0, 0] }));
      const id = (await admin.state()).people.find((p) => p.login === login).id;
      const p = new Sitzung(login, "abnahme"); await p.anmelden(pw);
      const vmTage = (await p.state(undefined, VM)).days;
      const mo = vmTage.find((d) => wochentag(d.day) === 0).day, di = vmTage.find((d) => wochentag(d.day) === 1).day;
      const note = `${M} AB-11`;
      f.status_(`Buchung ${di} 08:00–15:30`, 204, await p.req("POST", "/api/entries", { day: di, from: "08:00", to: "15:30", pause: 0, projectId: ctx.projekte[0].id, note }));
      f.status_(`Ferien ${mo} beantragt`, 204, await p.req("POST", "/api/absences", { von: mo, bis: mo, kind: "Ferien", note }));
      const antrag = (await p.state()).absences.find((a) => a.von === mo);
      f.status_("HR bewilligt", 204, await hr.req("PUT", `/api/absences/${antrag.id}`, { status: "Bewilligt" }));
      const sum = (await p.state(undefined, VM)).summary;
      f.pruefe("Vormonat Arbeit / Gutschrift", [450, 30], [sum.actual, sum.credit]);
      const eingabe = { arbeitgeber: "M450-AUTO Testfirma", modell: "Stundenlohn", ansatz: 30, korrektur: 0, zulagen: 20, sozialbeitraege: 35, pensionskasse: 0, versicherung: 0, steuer: 0, weitere: 0, bemerkung: note, definitiv: false };
      f.status_("Lohnblatt-Entwurf speichern", 204, await hr.req("PUT", `/api/hr/slip/${id}?month=${VM}`, eingabe));
      const o = lohn({ ansatz: 30, zulagen: 20, abzuege: 35 }, 450 + 30);
      const b = (await hr.get(`/api/hr/slip/${id}?month=${VM}`)).body.slip.betrag;
      f.pruefe("Abnahmebeispiel F21 [Minuten, Grundlohn, Brutto, Netto]", [480, 240, 260, 225], [b.minuten, b.basis, b.brutto, b.netto]);
      f.pruefe("Orakel = Abnahmebeispiel", [480, 240, 260, 225], [o.minuten, o.basis, o.brutto, o.netto]);
      f.status_("Definitiv ohne Monatsabschluss", 400, await hr.req("PUT", `/api/hr/slip/${id}?month=${VM}`, { ...eingabe, definitiv: true }));
      f.status_(`Monat ${VM} abschliessen`, 204, await hr.req("POST", `/api/people/${id}/close`, { month: VM, closed: true }));
      f.status_("Definitiv speichern", 204, await hr.req("PUT", `/api/hr/slip/${id}?month=${VM}`, { ...eingabe, definitiv: true }));
      f.pruefe("Stand definitiv, Beträge unverändert", [true, 225], (({ slip }) => [slip.eingabe.definitiv, slip.betrag.netto])((await hr.get(`/api/hr/slip/${id}?month=${VM}`)).body));
      f.status_("Definitives Lohnblatt erneut speichern (geschützt)", 400, await hr.req("PUT", `/api/hr/slip/${id}?month=${VM}`, { ...eingabe, zulagen: 999 }));
      f.status_("Lohnblatt wieder öffnen", 204, await hr.req("POST", `/api/hr/slip/${id}/reopen?month=${VM}`));
      f.status_(`Monat ${VM} wieder öffnen`, 204, await hr.req("POST", `/api/people/${id}/close`, { month: VM, closed: false }));
      // F11-Abnahmebeispiel im laufenden Monat (8 h Plan, keine Arbeit)
      const tage = (await p.state()).days.filter((d) => d.day < ctx.heute);
      const mi = tage.find((d) => wochentag(d.day) === 2)?.day, don = tage.find((d) => wochentag(d.day) === 3)?.day;
      if (mi && don) {
        for (const [tag, art] of [[mi, "Ferien"], [don, "Gleitzeitabbau"]]) {
          await p.req("POST", "/api/absences", { von: tag, bis: tag, kind: art, note });
          const a = (await p.state()).absences.find((x) => x.von === tag && x.status === "Beantragt");
          f.status_(`HR bewilligt ${art} ${tag}`, 204, await hr.req("PUT", `/api/absences/${a.id}`, { status: "Bewilligt" }));
        }
        const st = await p.state();
        for (const [tag, art] of [[mi, "Ferien"], [don, "Gleitzeitabbau"]]) {
          const z = st.days.find((d) => d.day === tag), w = tageswert(480, 0, art);
          f.pruefe(`F11 ${art} ${tag} bei 8 h Plan [Soll, Gutschrift, Differenz]`, [w.soll, w.gutschrift, w.differenz], [z.soll, z.gutschrift, z.delta]);
        }
      } else f.notiz("Im laufenden Monat liegt noch kein Mittwoch/Donnerstag vor heute: F11-Teil nicht ausgeführt");
      for (const a of (await p.state()).absences.filter((x) => x.status === "Bewilligt")) await hr.req("PUT", `/api/absences/${a.id}`, { status: "Widerrufen" });
      for (const e of (await p.state(undefined, VM)).entries) await p.req("DELETE", `/api/entries/${e.id}`);
      f.notiz(`Konto ${login} (id ${id}) bleibt in der lokalen Kopie bestehen; Montag ${mo}, Dienstag ${di}`);
    },
  },
  {
    ...basis, id: "AB-12", anforderung: "F07, F08", nurLokal: true,
    titel: "Wochenplan datieren: neuer Plan gilt ab seinem Datum, Soll nachgerechnet; Änderung im abgeschlossenen Monat und vor Eintritt abgewiesen",
    rolle: "Administration, HR",
    ausgang: "lokal neues Konto «M450-AUTO Plan», Eintritt 1. Tag des Vormonats, Wochenplan Mo–Fr 480",
    soll: "Plan ab dem 10. des laufenden Monats Mo–Fr 240 → HTTP 204; Tage vor dem 10. Soll 480, ab dem 10. Soll 240; Monatssoll = Σ nachgerechnet aus beiden Plänen; Plan vor Eintritt → 400; nach Abschluss des Vormonats Plan ab Vormonat-15 → 400 «abgeschlossenen Monat»",
    async run(ctx, f) {
      const admin = await ctx.sitzung("administration"), hr = await ctx.sitzung("hr");
      const VM = vormonat(ctx.monat), login = `m450-auto-plan-${Date.now() % 100000}`;
      f.status_("Konto anlegen", 204, await admin.req("POST", "/api/people", { name: "M450-AUTO Plan", login, password: "M450-AUTO-Plan-12", role: "Mitarbeit", start: `${VM}-01`, opening: 0, minutes: [480, 480, 480, 480, 480, 0, 0] }));
      const id = (await admin.state()).people.find((p) => p.login === login).id;
      const ab = `${ctx.monat}-10`;
      f.status_(`Neuer Plan ab ${ab} (Mo–Fr 240)`, 204, await admin.req("POST", `/api/people/${id}/plan`, { since: ab, minutes: [240, 240, 240, 240, 240, 0, 0] }));
      const st = await hr.state(id);
      f.pruefe("Monatssoll bis heute (nachgerechnet aus beiden Plänen)", monatssoll(st.plans, st.month, st.today, st.person.start), st.summary.target);
      const vor = st.days.filter((d) => d.day < ab && wochentag(d.day) < 5).map((d) => d.soll), nach = st.days.filter((d) => d.day >= ab && wochentag(d.day) < 5).map((d) => d.soll);
      f.pruefe("Arbeitstage vor dem Plandatum: Soll", "alle 480", [...new Set(vor)].join(","), () => vor.every((x) => x === 480));
      f.pruefe("Arbeitstage ab dem Plandatum: Soll", "alle 240", [...new Set(nach)].join(","), () => nach.every((x) => x === 240));
      f.status_("Plan vor Eintritt", 400, await admin.req("POST", `/api/people/${id}/plan`, { since: plusTage(`${VM}-01`, -1), minutes: [480, 480, 480, 480, 480, 0, 0] }));
      f.status_(`Vormonat ${VM} abschliessen`, 204, await hr.req("POST", `/api/people/${id}/close`, { month: VM, closed: true }));
      const r = await admin.req("POST", `/api/people/${id}/plan`, { since: `${VM}-15`, minutes: [0, 0, 0, 0, 0, 0, 0] });
      f.status_("Plan mit Wirkung auf abgeschlossenen Monat", 400, r);
      f.pruefe("Meldung", "…abgeschlossenen Monat…", r.meldung, () => /abgeschlossen/.test(r.meldung ?? ""));
      f.pruefe("Pläne danach unverändert", 2, (await hr.state(id)).plans.length);
      await hr.req("POST", `/api/people/${id}/close`, { month: VM, closed: false });
      f.notiz(`Konto ${login} (id ${id}) bleibt in der lokalen Kopie bestehen`);
    },
  },
];

function konfigLogin(ctx, rolle) { return ctx.s[rolle].login; }
