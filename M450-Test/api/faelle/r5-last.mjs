// R5 Gleichzeitige Nutzung (Prio 2): Antwortzeiten und Stabilität bei parallelen Personen (Soll = Annahme A1).
import { Sitzung } from "../lib/http.mjs";
import { M } from "../lib/kontext.mjs";
import { konfig } from "../lib/konfig.mjs";
import { perzentil, uhr } from "../lib/werkzeug.mjs";

const basis = { risiko: "R5 Gleichzeitige Nutzung", prio: 2, methode: "Automatisierter Lasttest (Node.js, parallele Sitzungen), Messung je Aktion" };
const S = konfig.soll;
const kennzahl = (xs) => `n=${xs.length}, p50 ${perzentil(xs, 50)} ms, p95 ${perzentil(xs, 95)} ms, max ${Math.max(0, ...xs)} ms`;

async function lastSitzungen(ctx) {
  if (ctx.last) return ctx.last;
  const sitzungen = konfig.lastkonten.slice(0, S.personen).map((l) => new Sitzung(l, "last"));
  const t = await Promise.all(sitzungen.map(async (s) => { const r = await s.anmelden(); return { s, r }; }));
  ctx.lastAnmeldung = t.map((x) => x.r.ms);
  ctx.last = t.filter((x) => x.r.status === 204).map((x) => x.s);
  return ctx.last;
}

export default [
  {
    ...basis, id: "LT-01", anforderung: "Q06, offene Abnahmegrösse",
    titel: `${S.personen} Personen gleichzeitig: Journal lesen, buchen, korrigieren, löschen (${S.durchgaenge} Durchgänge)`,
    rolle: `${S.personen} Mitarbeit-Konten parallel`, ausgang: "Lastkonten aus daten/testdaten.json; Testtag = gestern bzw. letzter Tag vor heute, Zeitfenster 05:00–06:00",
    soll: `Annahme A1: p95 Lesen ≤ ${S.p95LesenMs} ms, p95 Schreiben ≤ ${S.p95SchreibenMs} ms, kein Einzelaufruf > ${S.maxEinzelMs} ms, 0 Fehler/Abbrüche, jede Buchung nach dem Speichern lesbar, nach dem Test keine Restbuchungen`,
    async run(ctx, f) {
      const personen = await lastSitzungen(ctx);
      f.pruefe("Angemeldete Lastkonten", S.personen, personen.length);
      const lesen = [], schreiben = [];
      let fehler = 0, nichtLesbar = 0;
      const tag = ctx.heute > `${ctx.monat}-01` ? `${ctx.monat}-01` : ctx.heute; // erster Tag des Monats (Ausweichen: heute)
      const projekt = ctx.projekte[0].id;
      const t0 = performance.now();
      for (let d = 0; d < S.durchgaenge; d++) {
        await Promise.all(personen.map(async (s, i) => {
          const note = `${M} LT-01 ${d}-${i}`;
          const von = 300 + d * 15, bis = von + 10; // 05:00, 05:15, 05:30 …
          const ok = (r, liste) => { liste.push(r.ms); if (r.status >= 500 || r.status === 0 || (r.status >= 400 && r.status !== 400)) fehler++; return r; };
          const a = ok(await s.get(`/api/state?month=${tag.slice(0, 7)}`), lesen);
          const b = ok(await s.req("POST", "/api/entries", { day: tag, from: uhr(von), to: uhr(bis), pause: 0, projectId: projekt, note }), schreiben);
          if (b.status !== 204) fehler++;
          const c = ok(await s.get(`/api/state?month=${tag.slice(0, 7)}`), lesen);
          const e = c.body?.entries?.find((x) => x.note === note);
          if (!e) { nichtLesbar++; return; }
          const k = ok(await s.req("PUT", `/api/entries/${e.id}`, { day: tag, from: uhr(von), to: uhr(bis + 2), pause: 1, projectId: projekt, note }), schreiben);
          if (k.status !== 204) fehler++;
          const l = ok(await s.req("DELETE", `/api/entries/${e.id}`), schreiben);
          if (l.status !== 204) fehler++;
          void a;
        }));
      }
      const dauer = Math.round(performance.now() - t0);
      let rest = 0;
      for (const s of personen) rest += (await s.state(undefined, tag.slice(0, 7))).entries.filter((x) => x.note?.startsWith(`${M} LT-01`)).length;
      f.pruefe("p95 Lesen", `≤ ${S.p95LesenMs} ms`, `${perzentil(lesen, 95)} ms`, () => perzentil(lesen, 95) <= S.p95LesenMs);
      f.pruefe("p95 Schreiben", `≤ ${S.p95SchreibenMs} ms`, `${perzentil(schreiben, 95)} ms`, () => perzentil(schreiben, 95) <= S.p95SchreibenMs);
      const max = Math.max(...lesen, ...schreiben);
      f.pruefe("Maximale Einzelantwort", `≤ ${S.maxEinzelMs} ms`, `${max} ms`, () => max <= S.maxEinzelMs);
      f.pruefe("Fehler/Abbrüche", 0, fehler);
      f.pruefe("Buchungen nach Speichern nicht lesbar", 0, nichtLesbar);
      f.pruefe("Restbuchungen nach Test (Summe über alle Personen)", 0, rest);
      const n = lesen.length + schreiben.length;
      f.notiz(`${personen.length} Personen × ${S.durchgaenge} Durchgänge = ${n} Aufrufe in ${dauer} ms (${(n / (dauer / 1000)).toFixed(1)} Aufrufe/s), Testtag ${tag}`);
      f.notiz(`Anmeldung der Lastkonten (gleichzeitig, nicht Teil dieses Solls): ${kennzahl(ctx.lastAnmeldung)}`);
      f.notiz(`Lesen: ${kennzahl(lesen)}`);
      f.notiz(`Schreiben: ${kennzahl(schreiben)}`);
    },
  },
  {
    ...basis, id: "LT-02", anforderung: "Q06",
    titel: `Zeitgleiche, überlappende Buchungen derselben Person: höchstens eine bleibt`, rolle: `Mitarbeit (${S.konfliktAnfragen} parallele Anfragen)`,
    ausgang: "freier Plantag, Fenster 06:00–07:00",
    soll: `Genau 1× HTTP 204, sonst HTTP 400 'überschneidet'; kein 5xx; danach genau 1 Buchung im Zeitfenster`,
    async run(ctx, f) {
      const s = await ctx.sitzung("mitarbeit");
      const { tag, monat } = await ctx.freierTag("mitarbeit", { plan: true });
      const note = `${M} LT-02`;
      const rs = await Promise.all(Array.from({ length: S.konfliktAnfragen }, (_, i) =>
        s.req("POST", "/api/entries", { day: tag, from: "06:00", to: uhr(400 + i), pause: 0, projectId: ctx.projekte[0].id, note })));
      const st = rs.map((r) => r.status);
      f.pruefe("Anzahl angenommen", 1, st.filter((x) => x === 204).length);
      f.pruefe(`Abgewiesene mit Konfliktmeldung`, `${S.konfliktAnfragen - 1}× 400 «überschneidet»`,
        st.join(","), () => rs.filter((r) => r.status === 400 && /überschneidet/.test(r.meldung)).length === S.konfliktAnfragen - 1);
      const es = (await s.state(undefined, monat)).entries.filter((x) => x.note === note);
      f.pruefe("Gespeicherte Buchungen im Fenster", 1, es.length);
      for (const e of es) await s.req("DELETE", `/api/entries/${e.id}`);
    },
  },
  {
    ...basis, id: "LT-03", anforderung: "Q06",
    titel: "Stabilität nach Last: Anwendung antwortet weiter, Projektbericht und Journal unter Soll", rolle: "Entwicklungsleitung",
    soll: `Projektbericht und Journal HTTP 200 je ≤ ${S.p95LesenMs} ms`,
    async run(ctx, f) {
      const s = await ctx.sitzung("entwicklungsleitung");
      for (let i = 1; i <= 5; i++) {
        const r = await s.get(`/api/project-report?month=${ctx.monat}`);
        f.pruefe(`Projektbericht Aufruf ${i}`, `HTTP 200, ≤ ${S.p95LesenMs} ms`, `HTTP ${r.status}, ${r.ms} ms`, () => r.status === 200 && r.ms <= S.p95LesenMs);
      }
      const r = await s.get("/api/state");
      f.pruefe("Eigenes Journal", `HTTP 200, ≤ ${S.p95LesenMs} ms`, `HTTP ${r.status}, ${r.ms} ms`, () => r.status === 200 && r.ms <= S.p95LesenMs);
    },
  },
  {
    ...basis, id: "LT-04", anforderung: "F23, offene Abnahmegrösse",
    titel: `Arbeitsbeginn: ${S.personen} Personen melden sich gleichzeitig an`, rolle: `${S.personen} Mitarbeit-Konten parallel`,
    soll: `Annahme A1: Einzelanmeldung ≤ ${S.einzelAnmeldungMs} ms; bei ${S.personen} gleichzeitigen Anmeldungen p95 ≤ ${S.p95AnmeldungLastMs} ms, alle erfolgreich`,
    async run(ctx, f) {
      const einzel = await new Sitzung(konfig.konten.mitarbeit, "mitarbeit").anmelden();
      f.pruefe("Einzelanmeldung ohne Last", `HTTP 204, ≤ ${S.einzelAnmeldungMs} ms`, `HTTP ${einzel.status}, ${einzel.ms} ms`, () => einzel.status === 204 && einzel.ms <= S.einzelAnmeldungMs);
      const sitzungen = konfig.lastkonten.slice(0, S.personen).map((l) => new Sitzung(l, "last"));
      const rs = await Promise.all(sitzungen.map((s) => s.anmelden()));
      const ms = rs.map((r) => r.ms);
      f.pruefe("Erfolgreiche Anmeldungen", S.personen, rs.filter((r) => r.status === 204).length);
      f.pruefe("p95 Anmeldung unter Last", `≤ ${S.p95AnmeldungLastMs} ms`, `${perzentil(ms, 95)} ms`, () => perzentil(ms, 95) <= S.p95AnmeldungLastMs);
      f.notiz(`Gleichzeitige Anmeldung: ${kennzahl(ms)}`);
      await Promise.all(sitzungen.map((s) => s.abmelden()));
    },
  },
];
