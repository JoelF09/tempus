// R4 Fehleingaben (Prio 2): ungültige Eingaben, verständliche Meldung, gespeicherte Daten vorher = nachher.
import { M, morgen } from "../lib/kontext.mjs";
import { plusTage } from "../lib/werkzeug.mjs";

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
];
