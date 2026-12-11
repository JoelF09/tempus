// R3 Zeiterfassung (Prio 1): Erfassen, Ändern, Löschen, Dauerhaftigkeit, Stempeluhr.
import { Sitzung } from "../lib/http.mjs";
import { M } from "../lib/kontext.mjs";
import { uhr, zuerichJetzt, warte } from "../lib/werkzeug.mjs";

const basis = { risiko: "R3 Zeiterfassung", prio: 1, methode: "API-Systemtest, Anwendungsfall, Äquivalenzklassen/Grenzwerte" };
const finde = (st, note) => st.entries.filter((e) => e.note === note);
const statsVon = (st, name) => st.stats.find((x) => x.name === name)?.minutes ?? 0;

/** Wartet, bis die laufende Minute noch mindestens `rest` Sekunden dauert (vermeidet Minutenwechsel mitten im Fall). */
async function sichereMinute(rest = 15) {
  const s = new Date().getSeconds();
  if (60 - s < rest) await warte((61 - s) * 1000);
}

export default [
  {
    ...basis, id: "ZE-01", anforderung: "F01, F06",
    titel: "Buchung 08:00–12:30 mit 30 min Pause erfassen; Journal und Projektsumme zeigen 240 min; bleibt nach neuer Anmeldung gespeichert",
    rolle: "Mitarbeit", ausgang: "freier Plantag vor heute ohne Buchungen; Projekt = erstes Projekt",
    soll: "HTTP 204; Journal netto 240 min; Projektstunden +240 min; nach neuer Anmeldung unverändert vorhanden",
    async run(ctx, f) {
      const s = await ctx.sitzung("mitarbeit");
      const { tag, monat } = await ctx.freierTag("mitarbeit", { plan: true });
      const p = ctx.projekte[0];
      const note = `${M} ZE-01`;
      const vorher = await s.state(undefined, monat);
      const r = await s.req("POST", "/api/entries", { day: tag, from: "08:00", to: "12:30", pause: 30, projectId: p.id, note });
      f.status_("Erfassen", 204, r);
      const nach = await s.state(undefined, monat);
      const e = finde(nach, note)[0];
      f.pruefe("Buchung im Journal", `${tag} 08:00–12:30 Pause 30`, e ? `${e.day} ${uhr(e.fromMin)}–${uhr(e.toMin)} Pause ${e.pause}` : "fehlt");
      f.pruefe("Nettominuten im Journal", 240, e ? e.toMin - e.fromMin - e.pause : null);
      f.pruefe("Projektsumme in der Übersicht (Delta)", 240, statsVon(nach, p.name) - statsVon(vorher, p.name));
      // Dauerhaftigkeit: neue, unabhängige Sitzung
      const neu = new Sitzung(s.login, "mitarbeit");
      await neu.anmelden();
      const spaeter = await neu.state(undefined, monat);
      const e2 = finde(spaeter, note)[0];
      f.pruefe("Buchung bleibt nach neuer Anmeldung gespeichert", "vorhanden, 240 min", e2 ? `vorhanden, ${e2.toMin - e2.fromMin - e2.pause} min` : "fehlt");
      await neu.abmelden();
      if (e) await s.req("DELETE", `/api/entries/${e.id}`);
      f.notiz(`Testtag ${tag}, Projekt ${p.name}`);
    },
  },
  {
    ...basis, id: "ZE-02", anforderung: "F01, F17",
    titel: "Eigene Buchung korrigieren (Zeit und Projekt ändern)", rolle: "Mitarbeit",
    ausgang: "eigene Buchung 08:00–12:00/30 auf Projekt 1 an freiem Tag",
    soll: "HTTP 204; dieselbe Buchungs-ID mit neuen Werten, keine Doppelbuchung; Änderungsprotokoll enthält 'Arbeitszeit korrigiert'",
    async run(ctx, f) {
      const s = await ctx.sitzung("mitarbeit");
      const { tag, monat } = await ctx.freierTag("mitarbeit", { plan: true });
      const [a, b] = ctx.projekte;
      const note = `${M} ZE-02`;
      await s.req("POST", "/api/entries", { day: tag, from: "08:00", to: "12:00", pause: 30, projectId: a.id, note });
      const e = finde(await s.state(undefined, monat), note)[0];
      const r = await s.req("PUT", `/api/entries/${e.id}`, { day: tag, from: "09:00", to: "11:30", pause: 15, projectId: b.id, note });
      f.status_("Korrektur speichern", 204, r);
      const st = await s.state(undefined, monat);
      const amTag = st.entries.filter((x) => x.day === tag);
      f.pruefe("Anzahl Buchungen am Tag", 1, amTag.length);
      f.pruefe("Werte nach Korrektur", [[e.id, "09:00", "11:30", 15, b.id]], amTag.map((x) => [x.id, uhr(x.fromMin), uhr(x.toMin), x.pause, x.projectId]));
      const log = st.audit.find((x) => x.action.startsWith("Arbeitszeit korrigiert") && x.action.includes(tag));
      f.pruefe("Änderungsprotokoll", `Eintrag 'Arbeitszeit korrigiert · ${tag} …'`, log?.action ?? "fehlt", !!log);
      await s.req("DELETE", `/api/entries/${e.id}`);
    },
  },
  {
    ...basis, id: "ZE-03", anforderung: "F01",
    titel: "Eigene Buchung löschen; andere Buchung am selben Tag bleibt erhalten", rolle: "Mitarbeit",
    ausgang: "zwei eigene Buchungen 08:00–09:00 und 10:00–12:00 am selben freien Tag",
    soll: "HTTP 204; gelöschte Buchung fehlt; zweite Buchung unverändert",
    async run(ctx, f) {
      const s = await ctx.sitzung("mitarbeit");
      const { tag, monat } = await ctx.freierTag("mitarbeit", { plan: true });
      const p = ctx.projekte[0].id;
      await s.req("POST", "/api/entries", { day: tag, from: "08:00", to: "09:00", pause: 0, projectId: p, note: `${M} ZE-03a` });
      await s.req("POST", "/api/entries", { day: tag, from: "10:00", to: "12:00", pause: 0, projectId: p, note: `${M} ZE-03b` });
      let st = await s.state(undefined, monat);
      const ea = finde(st, `${M} ZE-03a`)[0], eb = finde(st, `${M} ZE-03b`)[0];
      f.status_("Löschen", 204, await s.req("DELETE", `/api/entries/${ea.id}`));
      st = await s.state(undefined, monat);
      f.pruefe("Verbleibende Buchungen am Tag", [eb.id], st.entries.filter((x) => x.day === tag).map((x) => x.id));
      f.pruefe("Zweite Buchung unverändert", [["10:00", "12:00", `${M} ZE-03b`]], st.entries.filter((x) => x.id === eb.id).map((x) => [uhr(x.fromMin), uhr(x.toMin), x.note]));
      await s.req("DELETE", `/api/entries/${eb.id}`);
    },
  },
  {
    ...basis, id: "ZE-04", anforderung: "F02, F03",
    titel: "Grenzfall: direkt aufeinanderfolgende Buchungen und Ende 24:00", rolle: "Mitarbeit",
    ausgang: "freier Tag vor heute",
    soll: "08:00–12:00 und 12:00–13:00 beide gespeichert (kein Konflikt); 22:00–24:00 an vergangenem Tag gespeichert",
    async run(ctx, f) {
      const s = await ctx.sitzung("mitarbeit");
      const { tag, monat } = await ctx.freierTag("mitarbeit", { plan: true });
      const p = ctx.projekte[0].id;
      f.status_("Erste Buchung", 204, await s.req("POST", "/api/entries", { day: tag, from: "08:00", to: "12:00", pause: 0, projectId: p, note: `${M} ZE-04` }));
      f.status_("Anschlussbuchung 12:00", 204, await s.req("POST", "/api/entries", { day: tag, from: "12:00", to: "13:00", pause: 0, projectId: p, note: `${M} ZE-04` }));
      f.status_("Ende 24:00", 204, await s.req("POST", "/api/entries", { day: tag, from: "22:00", to: "24:00", pause: 0, projectId: p, note: `${M} ZE-04` }));
      const st = await s.state(undefined, monat);
      const es = finde(st, `${M} ZE-04`);
      f.pruefe("Gespeicherte Intervalle", ["08:00-12:00", "12:00-13:00", "22:00-24:00"], es.map((e) => `${uhr(e.fromMin)}-${uhr(e.toMin)}`));
      for (const e of es) await s.req("DELETE", `/api/entries/${e.id}`);
    },
  },
  {
    ...basis, id: "ZE-05", anforderung: "F04, Q03",
    titel: "Stempeluhr: starten, Doppelstart abweisen, Stopp vor 1 Minute abweisen, verwerfen", rolle: "Mitarbeit",
    ausgang: "keine laufende Uhr",
    soll: "Start 204 + Uhr sichtbar; zweiter Start 400 'läuft bereits'; Stopp sofort 400 'volle Zeitminute'; Verwerfen 204, keine Buchung entstanden",
    async run(ctx, f) {
      const s = await ctx.sitzung("mitarbeit");
      const vorher = (await s.state()).entries.length;
      await sichereMinute(20);
      f.status_("Start", 204, await s.req("POST", "/api/timer/start", { projectId: ctx.projekte[0].id, note: `${M} ZE-05` }));
      f.pruefe("Uhr läuft", "Uhr gesetzt", (await s.state()).timer ? "Uhr gesetzt" : "keine Uhr");
      const r2 = await s.req("POST", "/api/timer/start", { projectId: ctx.projekte[0].id, note: `${M} ZE-05` });
      f.status_("Zweiter Start", 400, r2);
      f.pruefe("Meldung zweiter Start", "…läuft bereits", r2.meldung, () => /läuft bereits/.test(r2.meldung));
      const r3 = await s.req("POST", "/api/timer/stop", { pause: 0 });
      f.status_("Sofortiger Stopp", 400, r3);
      f.pruefe("Meldung Stopp", "…volle Zeitminute…", r3.meldung, () => /volle Zeitminute/.test(r3.meldung));
      f.status_("Verwerfen", 204, await s.req("DELETE", "/api/timer"));
      const st = await s.state();
      f.pruefe("Keine Uhr, keine neue Buchung", "Uhr=keine, neue Buchungen 0", `Uhr=${st.timer ? "läuft" : "keine"}, neue Buchungen ${st.entries.length - vorher}`);
    },
  },
  {
    ...basis, id: "ZE-06", anforderung: "F02",
    titel: "Buchung für heute bis kurz vor der aktuellen Ortszeit (Zeitzone Server vs. Schweiz)", rolle: "Mitarbeit",
    ausgang: "heute ohne Buchung im Zeitfenster",
    soll: "Serverdatum = Datum Zürich; Buchung heute mit Ende = Ortszeit Zürich − 2 min wird angenommen (HTTP 204)",
    async run(ctx, f) {
      const s = await ctx.sitzung("mitarbeit");
      const jetzt = zuerichJetzt();
      const st0 = await s.state();
      f.pruefe("Serverdatum = Datum Zürich", jetzt.tag, st0.today);
      const bis = jetzt.minute - 2, von = Math.max(0, bis - 30);
      if (bis < 2) { f.notiz("Kurz nach Mitternacht: Fall nicht sinnvoll ausführbar"); return; }
      const r = await s.req("POST", "/api/entries", { day: jetzt.tag, from: uhr(von), to: uhr(bis), pause: 0, projectId: ctx.projekte[0].id, note: `${M} ZE-06` });
      f.status_(`Buchung heute ${uhr(von)}–${uhr(bis)}`, 204, r);
      for (const e of finde(await s.state(), `${M} ZE-06`)) await s.req("DELETE", `/api/entries/${e.id}`);
      f.notiz(`Server meldet heute=${st0.today}, Ortszeit Zürich ${jetzt.tag} ${uhr(jetzt.minute)}`);
    },
  },
  {
    ...basis, id: "ZE-07", anforderung: "F04", langsam: true,
    titel: "Stempeluhr nach über einer Minute stoppen erzeugt Buchung ab gespeicherter Startzeit", rolle: "Mitarbeit",
    ausgang: "keine laufende Uhr, heute keine Buchung ab jetzt",
    soll: "Start 204; nach 61 s Stopp mit 0 min Pause 204; genau eine neue Buchung heute mit Beginn = Startminute der Uhr, Dauer ≥ 1 min; Uhr danach gestoppt",
    async run(ctx, f) {
      const s = await ctx.sitzung("mitarbeit");
      const note = `${M} ZE-07`;
      f.status_("Start", 204, await s.req("POST", "/api/timer/start", { projectId: ctx.projekte[0].id, note }));
      const uhrStand = (await s.state()).timer;
      await warte(61_000);
      f.status_("Stopp nach 61 s", 204, await s.req("POST", "/api/timer/stop", { pause: 0 }));
      const st = await s.state();
      const neu = finde(st, note);
      f.pruefe("Neue Buchungen", 1, neu.length);
      const e = neu[0];
      f.pruefe("Beginn = Startzeit der Uhr, Dauer ≥ 1 min", `${uhrStand?.day} ab ${uhr(uhrStand?.fromMin ?? 0)}, ≥ 1 min`,
        e ? `${e.day} ${uhr(e.fromMin)}–${uhr(e.toMin)}` : "fehlt",
        () => e && e.day === uhrStand.day && e.fromMin === uhrStand.fromMin && e.toMin - e.fromMin >= 1);
      f.pruefe("Uhr gestoppt", null, st.timer);
      for (const x of neu) await s.req("DELETE", `/api/entries/${x.id}`);
    },
  },
];
