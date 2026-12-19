// R4 Fehleingaben (Prio 2): ungültige Eingaben, verständliche Meldung, gespeicherte Daten vorher = nachher.
import { M, morgen } from "../lib/kontext.mjs";
import { plusTage, uhr, zuerichJetzt } from "../lib/werkzeug.mjs";
import { konfig } from "../lib/konfig.mjs";
const konfigLogin = () => konfig.konten.teilzeit;

const basis = { risiko: "R4 Fehleingaben", prio: 2, rolle: "Mitarbeit", methode: "Grenzwertanalyse / Äquivalenzklassen (ungültig), Vorher-Nachher-Vergleich der gespeicherten Daten" };
const technisch = /exception|stack|sqlite|system\.|null reference|traceback|\bat\s+\w+\.\w+\(/i;

/**
 * Baut einen Fehleingabe-Fall.
 * vorbereitung(ctx, s, tag) legt optional eine gültige Ausgangsbuchung an und liefert Kontext.
 * aufruf(ctx, s, tag, vb) führt die ungültige Eingabe aus.
 */
function fe(id, titel, anforderung, muster, aufruf, vorbereitung) {
  return {
    ...basis, id, titel, anforderung,
    ausgang: "Mitarbeit 100 %, freier Plantag mit gültiger Ausgangsbuchung 08:00–10:00 (Vergleichsdaten)",
    soll: `HTTP 400; Meldung auf Deutsch nennt die Ursache (Muster ${muster}); keine technische Meldung; gespeicherte Buchungen, Anträge und Monatssummen vorher = nachher`,
    async run(ctx, f) {
      const s = await ctx.sitzung("mitarbeit");
      const { tag, monat } = await ctx.freierTag("mitarbeit", { plan: true });
      const note = `${M} ${id}`;
      await s.req("POST", "/api/entries", { day: tag, from: "08:00", to: "10:00", pause: 0, projectId: ctx.projekte[0].id, note });
      const vb = vorbereitung ? await vorbereitung(ctx, s, tag, note, monat) : {};
      const vorher = await ctx.schnappschuss("mitarbeit", monat);
      const r = await aufruf(ctx, s, tag, vb, note);
      f.status_("Abweisung", 400, r);
      f.pruefe("Meldung nennt Ursache", `Meldung passend zu ${muster}`, r.meldung || "(keine Meldung)", () => muster.test(r.meldung ?? ""));
      f.pruefe("Meldung nicht technisch", "verständlicher deutscher Text", r.meldung || "(keine Meldung)", () => !!r.meldung && !technisch.test(r.meldung));
      const nachher = await ctx.schnappschuss("mitarbeit", monat);
      f.pruefe("Gespeicherte Daten unverändert", "identisch", JSON.stringify(vorher) === JSON.stringify(nachher) ? "identisch" : `abweichend: ${JSON.stringify(nachher)}`);
      for (const e of (await s.state(undefined, monat)).entries.filter((x) => x.note?.startsWith(note))) await s.req("DELETE", `/api/entries/${e.id}`);
    },
  };
}

const buchung = (ctx, tag, x) => ({ day: tag, from: "11:00", to: "12:00", pause: 0, projectId: ctx.projekte[0].id, note: `${M} FE`, ...x });
const fernerTag = (ctx, n) => plusTage(`${Number(ctx.heute.slice(0, 4)) + 1}-04-01`, n);

export default [
  fe("FE-01", "Pause gleich lang wie Anwesenheit (11:00–12:00, 60 min)", "F02", /Pause/,
    (ctx, s, tag) => s.req("POST", "/api/entries", buchung(ctx, tag, { pause: 60 }))),
  fe("FE-02", "Ende vor Beginn (12:00–11:00)", "F02", /Ende.*Beginn/,
    (ctx, s, tag) => s.req("POST", "/api/entries", buchung(ctx, tag, { from: "12:00", to: "11:00" }))),
  fe("FE-03", "Überschneidung mit bestehender Buchung (09:00–11:00 gegen 08:00–10:00)", "F03", /überschneidet/i,
    (ctx, s, tag) => s.req("POST", "/api/entries", buchung(ctx, tag, { from: "09:00", to: "11:00" }))),
  fe("FE-04", "Datum ausserhalb 2000–2099 (1999-12-31)", "F02", /Datum|2000/,
    (ctx, s) => s.req("POST", "/api/entries", buchung(ctx, "1999-12-31"))),
  fe("FE-05", "Datum in der Zukunft (morgen)", "F02", /Zeitraum|Zukunft/,
    (ctx, s) => s.req("POST", "/api/entries", buchung(ctx, morgen(ctx.heute)))),
  fe("FE-06", "Ungültige Uhrzeit 25:00", "F02", /HH:mm|Zeit/,
    (ctx, s, tag) => s.req("POST", "/api/entries", buchung(ctx, tag, { to: "25:00" }))),
  fe("FE-07", "Notiz mit 301 Zeichen (Grenze 300)", "F01", /300/,
    (ctx, s, tag) => s.req("POST", "/api/entries", buchung(ctx, tag, { note: `${M} ` + "x".repeat(301 - M.length - 1) }))),
  fe("FE-08", "Negative Pause (−5 min)", "F02", /Pause/,
    (ctx, s, tag) => s.req("POST", "/api/entries", buchung(ctx, tag, { pause: -5 }))),
  fe("FE-09", "Unbekanntes Projekt (ID 999999)", "F01", /Projekt/,
    (ctx, s, tag) => s.req("POST", "/api/entries", buchung(ctx, tag, { projectId: 999999 }))),
  fe("FE-10", "Korrektur einer gespeicherten Buchung mit zu langer Pause", "F01, F02", /Pause/,
    async (ctx, s, tag, vb, note) => {
      const e = (await s.state(undefined, vb.monat)).entries.find((x) => x.note === note);
      return s.req("PUT", `/api/entries/${e.id}`, { day: tag, from: "08:00", to: "10:00", pause: 150, projectId: e.projectId, note });
    }, async (ctx, s, tag, note, monat) => ({ monat })),
  fe("FE-11", "Abwesenheit mit umgekehrtem Zeitraum", "F09", /ungültig|Zeitraum/,
    (ctx, s) => s.req("POST", "/api/absences", { von: fernerTag(ctx, 1), bis: fernerTag(ctx, 0), kind: "Ferien", note: `${M} FE-11` })),
  fe("FE-12", "Abwesenheit mit unbekannter Art «Urlaub»", "F09", /Abwesenheitsart|Art/,
    (ctx, s) => s.req("POST", "/api/absences", { von: fernerTag(ctx, 0), bis: fernerTag(ctx, 0), kind: "Urlaub", note: `${M} FE-12` })),
  fe("FE-13", "Text statt Zahl bei Pause ('dreissig')", "Q03", /Pause/,
    (ctx, s, tag) => s.req("POST", "/api/entries", buchung(ctx, tag, { pause: "dreissig" }))),
  fe("FE-14", "Uhrzeit ohne führende Null (8:00)", "F02", /HH:mm|Zeit/,
    (ctx, s, tag) => s.req("POST", "/api/entries", buchung(ctx, tag, { from: "8:00", to: "10:30" }))),
  {
    ...basis, id: "FE-15", anforderung: "F01", titel: "Grenzwert gültig: Notiz mit genau 300 Zeichen wird gespeichert",
    ausgang: "freier Plantag", soll: "HTTP 204; Notiz vollständig (300 Zeichen) gespeichert",
    async run(ctx, f) {
      const s = await ctx.sitzung("mitarbeit");
      const { tag, monat } = await ctx.freierTag("mitarbeit", { plan: true });
      const note = `${M} FE-15 ` + "x".repeat(300 - M.length - 7);
      f.status_("Speichern", 204, await s.req("POST", "/api/entries", buchung(ctx, tag, { note })));
      const e = (await s.state(undefined, monat)).entries.find((x) => x.note?.startsWith(`${M} FE-15`));
      f.pruefe("Gespeicherte Notizlänge", 300, e?.note.length);
      if (e) await s.req("DELETE", `/api/entries/${e.id}`);
    },
  },
  {
    ...basis, id: "FE-16", anforderung: "F20", rolle: "HR",
    titel: "Lohnblatt mit Betrag mit drei Dezimalstellen und negativer Zulage",
    ausgang: "bestehendes oder fehlendes Lohnblatt der Teilzeit-Person im laufenden Monat",
    soll: "Beide Eingaben HTTP 400 mit Meldung zum Geldbetrag; gespeichertes Lohnblatt vorher = nachher",
    async run(ctx, f) {
      const hr = await ctx.sitzung("hr"), pid = ctx.id("teilzeit");
      const lesen = async () => (await hr.get(`/api/hr/slip/${pid}?month=${ctx.monat}`)).body?.slip ?? null;
      const vorher = await lesen();
      const basisEingabe = { arbeitgeber: "M450-AUTO Testfirma", modell: "Stundenlohn", ansatz: 30, korrektur: 0, zulagen: 0, sozialbeitraege: 0, pensionskasse: 0, versicherung: 0, steuer: 0, weitere: 0, bemerkung: `${M} FE-16`, definitiv: false };
      for (const [name, x] of [["Zulage 20.005", { zulagen: 20.005 }], ["Zulage −10.00", { zulagen: -10 }]]) {
        const r = await hr.req("PUT", `/api/hr/slip/${pid}?month=${ctx.monat}`, { ...basisEingabe, ...x });
        f.status_(name, 400, r);
        f.pruefe(`${name}: Meldung`, "Meldung zum Geldbetrag", r.meldung || "(keine Meldung)", () => /Geldbetrag|Dezimal/.test(r.meldung ?? ""));
      }
      f.pruefe("Lohnblatt unverändert", vorher, await lesen());
    },
  },
  {
    ...basis, id: "FE-17", anforderung: "F09",
    titel: "Abwesenheitsantrag, der einen offenen Antrag überschneidet", ausgang: "offener Ferienantrag der Mitarbeit im Folgejahr (2 Tage)",
    soll: "Zweiter, überlappender Antrag: HTTP 400 «…überschneidet sich mit einer bestehenden Abwesenheit.»; Anträge und Buchungen vorher = nachher; eigener offener Antrag lässt sich zurückziehen (204, Status Zurückgezogen)",
    async run(ctx, f) {
      const s = await ctx.sitzung("mitarbeit"), note = `${M} FE-17`;
      f.status_("Erster Antrag", 204, await s.req("POST", "/api/absences", { von: fernerTag(ctx, 10), bis: fernerTag(ctx, 11), kind: "Ferien", note }));
      const vorher = await ctx.schnappschuss("mitarbeit");
      const r = await s.req("POST", "/api/absences", { von: fernerTag(ctx, 11), bis: fernerTag(ctx, 12), kind: "Krankheit", note });
      f.status_("Überlappender Antrag", 400, r);
      f.pruefe("Meldung nennt Überschneidung", "…überschneidet…", r.meldung, () => /überschneidet/.test(r.meldung ?? ""));
      f.pruefe("Gespeicherte Daten unverändert", "identisch", JSON.stringify(vorher) === JSON.stringify(await ctx.schnappschuss("mitarbeit")) ? "identisch" : "abweichend");
      const a = (await s.state()).absences.find((x) => x.note === note && x.status === "Beantragt");
      f.status_("Eigenen offenen Antrag zurückziehen", 204, await s.req("PUT", `/api/absences/${a.id}`, { status: "Zurückgezogen" }));
      f.pruefe("Status", "Zurückgezogen", (await s.state()).absences.find((x) => x.id === a.id).status);
    },
  },
  fe("FE-18", "Buchung am Tag vor dem Eintritt", "F02", /Zeitraum|Eintritt/,
    async (ctx, s) => { const start = (await s.state()).person.start; return s.req("POST", "/api/entries", buchung(ctx, plusTage(start, -1))); }),
  fe("FE-19", "Buchung heute mit Ende 10 Minuten nach der aktuellen Uhrzeit", "F02", /Zukunft/,
    (ctx, s) => { const j = zuerichJetzt(); const bis = Math.min(j.minute + 10, 1439); return s.req("POST", "/api/entries", buchung(ctx, ctx.heute, { from: uhr(Math.max(0, bis - 30)), to: uhr(bis) })); }),
  fe("FE-20", "Abwesenheitsantrag vor dem Eintritt", "F09", /ungültig|Eintritt/,
    async (ctx, s) => { const start = (await s.state()).person.start; return s.req("POST", "/api/absences", { von: plusTage(start, -1), bis: start, kind: "Ferien", note: `${M} FE-20` }); }),
  {
    ...basis, id: "FE-21", anforderung: "F10", rolle: "Mitarbeit + HR",
    titel: "HR bewilligt Ferien an einem Tag mit bestehender Arbeitsbuchung", ausgang: "Buchung 08:00–10:00 an freiem Plantag, Ferienantrag für denselben Tag",
    soll: "Bewilligung HTTP 400 «Im Zeitraum bestehen Arbeitsbuchungen …»; Antrag bleibt Beantragt; Buchung und Monatssummen unverändert",
    async run(ctx, f) {
      const s = await ctx.sitzung("mitarbeit"), hr = await ctx.sitzung("hr");
      const { tag, monat } = await ctx.freierTag("mitarbeit", { plan: true });
      const note = `${M} FE-21`;
      await s.req("POST", "/api/entries", { day: tag, from: "08:00", to: "10:00", pause: 0, projectId: ctx.projekte[0].id, note });
      f.status_("Antrag für Tag mit Buchung", 204, await s.req("POST", "/api/absences", { von: tag, bis: tag, kind: "Ferien", note }));
      const a = (await s.state()).absences.find((x) => x.note === note && x.status === "Beantragt");
      const vorher = await ctx.schnappschuss("mitarbeit", monat);
      const r = await hr.req("PUT", `/api/absences/${a.id}`, { status: "Bewilligt" });
      f.status_("HR bewilligt", 400, r);
      f.pruefe("Meldung nennt die Arbeitsbuchungen", "…Arbeitsbuchungen…", r.meldung, () => /Arbeitsbuchungen/.test(r.meldung ?? ""));
      f.pruefe("Gespeicherte Daten unverändert (Antrag weiter Beantragt)", "identisch", JSON.stringify(vorher) === JSON.stringify(await ctx.schnappschuss("mitarbeit", monat)) ? "identisch" : "abweichend");
      await s.req("PUT", `/api/absences/${a.id}`, { status: "Zurückgezogen" });
      for (const e of (await s.state(undefined, monat)).entries.filter((x) => x.note === note)) await s.req("DELETE", `/api/entries/${e.id}`);
    },
  },
  {
    ...basis, id: "FE-22", anforderung: "F20", rolle: "HR",
    titel: "Lohnblatt: Abzüge grösser als Brutto, Betrag über 1 Million CHF, unbekanntes Lohnmodell",
    ausgang: "bestehendes oder fehlendes Lohnblatt der Teilzeit-Person im laufenden Monat",
    soll: "Je HTTP 400 mit verständlicher Meldung (Abzüge übersteigen / Geldbetrag / Lohnmodell); gespeichertes Lohnblatt vorher = nachher",
    async run(ctx, f) {
      const hr = await ctx.sitzung("hr"), pid = ctx.id("teilzeit");
      const lesen = async () => (await hr.get(`/api/hr/slip/${pid}?month=${ctx.monat}`)).body?.slip ?? null;
      const vorher = await lesen();
      const b = { arbeitgeber: "M450-AUTO Testfirma", modell: "Monatslohn", ansatz: 100, korrektur: 0, zulagen: 0, sozialbeitraege: 0, pensionskasse: 0, versicherung: 0, steuer: 0, weitere: 0, bemerkung: `${M} FE-22`, definitiv: false };
      for (const [name, x, muster] of [["Abzüge 100.01 bei Brutto 100.00", { sozialbeitraege: 100.01 }, /übersteigen/], ["Zulage 1 000 000.01", { zulagen: 1000000.01 }, /Geldbetrag/], ["Lohnmodell «Akkord»", { modell: "Akkord" }, /Lohnmodell/]]) {
        const r = await hr.req("PUT", `/api/hr/slip/${pid}?month=${ctx.monat}`, { ...b, ...x });
        f.status_(name, 400, r);
        f.pruefe(`${name}: Meldung`, String(muster), r.meldung || "(keine Meldung)", () => muster.test(r.meldung ?? ""));
      }
      f.pruefe("Lohnblatt unverändert", vorher, await lesen());
    },
  },
  {
    ...basis, id: "FE-23", anforderung: "F07, F16, F22", nurLokal: true, rolle: "Administration",
    titel: "Verwaltung: ungültige Konten, Wochenpläne und doppelte Projektnamen; gültige Grenzwerte",
    ausgang: "lokal; Projekte und Konten laut Administration",
    soll: "Login mit Umlaut / Leerzeichen / bereits vergeben, Anfangssaldo ±600 001, Passwort 9 Zeichen, unbekannte Rolle, Wochenplan 2 401 min / Tag 1 441 min / 6 Werte, Projektname doppelt (Gross-/Kleinschreibung) → je HTTP 400 mit Meldung; Konten und Projekte danach unverändert. Gültige Grenzwerte (Login a–z0–9._-, Anfangssaldo +600 000, Wochenplan genau 2 400) → HTTP 204",
    async run(ctx, f) {
      const admin = await ctx.sitzung("administration");
      const vorher = await admin.state();
      const t = Date.now() % 100000;
      const k = (x) => ({ name: "M450-AUTO Konto", login: `m450-auto-k${t}`, password: "M450-AUTO-Konto-1", role: "Mitarbeit", start: ctx.heute, opening: 0, minutes: [480, 480, 480, 480, 480, 0, 0], ...x });
      const faelle = [
        ["Login mit Umlaut «jürg.m»", k({ login: "jürg.m" + t }), /Login/],
        ["Login mit Leerzeichen", k({ login: "m450 auto" }), /Login/],
        ["Login bereits vergeben (Teilzeit-Konto)", k({ login: konfigLogin(ctx) }), /vergeben/],
        ["Anfangssaldo +600 001", k({ opening: 600001 }), /Anfangssaldo/],
        ["Anfangssaldo −600 001", k({ opening: -600001 }), /Anfangssaldo/],
        ["Passwort mit 9 Zeichen", k({ password: "123456789" }), /Passwort/],
        ["Rolle «Chef»", k({ role: "Chef" }), /Rolle/],
        ["Wochenplan 2 401 min", k({ minutes: [481, 480, 480, 480, 480, 0, 0] }), /40 Stunden|Tageswerte/],
        ["Tageswert 1 441 min", k({ minutes: [1441, 0, 0, 0, 0, 0, 0] }), /Tageswerte/],
        ["Wochenplan mit 6 Werten", k({ minutes: [480, 480, 480, 480, 480, 0] }), /Sieben|Tageswerte/],
      ];
      for (const [name, body, muster] of faelle) {
        const r = await admin.req("POST", "/api/people", body);
        f.status_(name, 400, r);
        f.pruefe(`${name}: Meldung`, String(muster), r.meldung || "(keine Meldung)", () => muster.test(r.meldung ?? ""));
      }
      const name0 = ctx.projekte[0].name;
      const rp = await admin.req("POST", "/api/projects", { name: name0.toUpperCase() });
      f.status_(`Projekt «${name0.toUpperCase()}» (Name schon vorhanden)`, 400, rp);
      f.pruefe("Projekt: Meldung", "…bereits vorhanden…", rp.meldung, () => /vorhanden/.test(rp.meldung ?? ""));
      const mitte = await admin.state();
      f.pruefe("Konten unverändert", vorher.people.length, mitte.people.length);
      f.pruefe("Projekte unverändert", vorher.projects, mitte.projects);
      f.status_("Gültig: Login mit Punkt, Bindestrich, Unterstrich, Anfangssaldo +600 000, Wochenplan genau 2 400 min", 204,
        await admin.req("POST", "/api/people", k({ login: `m450-auto_k.${t}-1`, opening: 600000, minutes: [480, 480, 480, 480, 480, 0, 0] })));
      const neu = (await admin.state()).people.find((p) => p.login === `m450-auto_k.${t}-1`);
      f.pruefe("Neues Konto mit Anfangssaldo 600 000", 600000, neu?.opening);
      f.notiz(`Gültiges Testkonto m450-auto_k.${t}-1 bleibt in der lokalen Kopie bestehen`);
    },
  },
];
