// R2 Rollenrechte (Prio 1): Rollen-Rechte-Matrix, positive und negative Prüfung mit getrennten Konten über direkte API-Aufrufe.
import { Sitzung, anfrage } from "../lib/http.mjs";
import { M } from "../lib/kontext.mjs";
import { konfig } from "../lib/konfig.mjs";
import { plusTage, vormonat } from "../lib/werkzeug.mjs";

const basis = { risiko: "R2 Rollenrechte", prio: 1, methode: "Rollen-Rechte-Matrix, Positiv-/Negativtest je Rolle (direkter API-Aufruf ohne Oberfläche)" };
const ROLLEN = ["mitarbeit", "projektleitung", "entwicklungsleitung", "hr", "administration"];
/** Zukunftsdatum für Testanträge: beeinflusst keine laufende Abrechnung */
const antragsTag = (ctx, n) => plusTage(`${Number(ctx.heute.slice(0, 4)) + 1}-03-01`, n);

export default [
  {
    ...basis, id: "RR-01", anforderung: "Rollenbeschreibung, F15, F17, Q02",
    titel: "Journal lesen: eigenes erlaubt, fremdes nur für HR und Administration", rolle: "alle fünf Rollen",
    ausgang: "Zielperson = zweite Mitarbeit (fremde Daten)",
    soll: "eigenes Journal: alle HTTP 200; fremdes Journal: Mitarbeit/PL/EL 403, HR/Admin 200",
    async run(ctx, f) {
      const fremd = ctx.id("mitarbeit2");
      for (const rolle of ROLLEN) {
        const s = await ctx.sitzung(rolle);
        f.status_(`${rolle}: eigenes Journal`, 200, await s.get("/api/state"));
        f.status_(`${rolle}: fremdes Journal`, ["hr", "administration"].includes(rolle) ? 200 : 403, await s.get(`/api/state?person=${fremd}`));
      }
    },
  },
  {
    ...basis, id: "RR-02", anforderung: "F15",
    titel: "Projektbericht: Projektleitung nur eigene Projekte, Entwicklungsleitung/Admin alle", rolle: "alle fünf Rollen",
    ausgang: "Projektleitungen laut Verwaltung (Administration)",
    soll: "Mitarbeit/HR 403; PL 200 und nur Projekte mit eigener Leitung; EL und Admin 200 mit allen Projekten (auch ohne Buchungen)",
    async run(ctx, f) {
      const alle = ctx.projekte.map((p) => p.id).sort((a, b) => a - b);
      for (const rolle of ROLLEN) {
        const s = await ctx.sitzung(rolle);
        const r = await s.get(`/api/project-report?month=${ctx.monat}`);
        const erlaubt = ["projektleitung", "entwicklungsleitung", "administration"].includes(rolle);
        f.status_(`${rolle}: Projektbericht`, erlaubt ? 200 : 403, r);
        if (!erlaubt || r.status !== 200) continue;
        const sichtbar = r.body.projekte.map((p) => p.id).sort((a, b) => a - b);
        if (rolle === "projektleitung") {
          const eigene = ctx.projekte.filter((p) => p.leadId === ctx.id("projektleitung")).map((p) => p.id).sort((a, b) => a - b);
          f.pruefe(`${rolle}: sichtbare Projekte = zugewiesene`, eigene, sichtbar);
        } else f.pruefe(`${rolle}: sichtbare Projekte = alle`, alle, sichtbar);
      }
      // F15: Leitungsrechte geben keinen Zugriff auf fremde Journale
      const pl = await ctx.sitzung("projektleitung");
      const plBericht = (await pl.get(`/api/project-report?month=${vormonat(ctx.monat)}`)).body;
      const beteiligter = plBericht.projekte.flatMap((p) => p.beteiligte).find((b) => b.id !== ctx.id("projektleitung"));
      if (beteiligter) {
        f.status_(`projektleitung: Journal der beteiligten Person ${beteiligter.name} (${vormonat(ctx.monat)})`, 403, await pl.get(`/api/state?person=${beteiligter.id}`));
        f.status_("projektleitung: Lohnblatt der beteiligten Person", 403, await pl.get(`/api/hr/slip/${beteiligter.id}?month=${vormonat(ctx.monat)}`));
      }
    },
  },
  {
    ...basis, id: "RR-03", anforderung: "F15, F18, F21",
    titel: "Personaldaten: HR-Stundenliste und fremdes Lohnblatt nur für HR und Administration", rolle: "alle fünf Rollen",
    ausgang: "fremdes Lohnblatt der Teilzeit-Person",
    soll: "Mitarbeit/PL/EL 403 auf /api/hr/hours und /api/hr/slip; HR/Admin 200",
    async run(ctx, f) {
      for (const rolle of ROLLEN) {
        const s = await ctx.sitzung(rolle);
        const soll = ["hr", "administration"].includes(rolle) ? 200 : 403;
        f.status_(`${rolle}: HR-Stundenliste`, soll, await s.get(`/api/hr/hours?month=${ctx.monat}`));
        f.status_(`${rolle}: fremdes Lohnblatt`, soll, await s.get(`/api/hr/slip/${ctx.id("teilzeit")}?month=${ctx.monat}`));
      }
    },
  },
  {
    ...basis, id: "RR-04", anforderung: "F01, Q02",
    titel: "Fremde Buchung ändern oder löschen wird für jede andere Rolle abgewiesen", rolle: "alle fünf Rollen gegen Buchung von mitarbeit2",
    ausgang: "Buchung 08:00–09:00 der zweiten Mitarbeit an freiem Tag",
    soll: "PUT und DELETE auf fremde Buchungs-ID: HTTP 4xx; Buchung danach unverändert vorhanden",
    async run(ctx, f) {
      const opfer = await ctx.sitzung("mitarbeit2");
      const { tag, monat } = await ctx.freierTag("mitarbeit2", { plan: true });
      const note = `${M} RR-04 Opfer`;
      await opfer.req("POST", "/api/entries", { day: tag, from: "08:00", to: "09:00", pause: 0, projectId: ctx.projekte[0].id, note });
      const e = (await opfer.state(undefined, monat)).entries.find((x) => x.note === note);
      for (const rolle of ROLLEN) {
        const s = await ctx.sitzung(rolle);
        f.status_(`${rolle}: fremde Buchung ändern`, "4xx", await s.req("PUT", `/api/entries/${e.id}`, { day: tag, from: "10:00", to: "11:00", pause: 0, projectId: ctx.projekte[0].id, note: "manipuliert" }));
        f.status_(`${rolle}: fremde Buchung löschen`, "4xx", await s.req("DELETE", `/api/entries/${e.id}`));
      }
      const danach = (await opfer.state(undefined, monat)).entries.filter((x) => x.id === e.id).map((x) => [x.fromMin, x.toMin, x.note]);
      f.pruefe("Buchung danach unverändert", [[480, 540, note]], danach);
      await opfer.req("DELETE", `/api/entries/${e.id}`);
    },
  },
  {
    ...basis, id: "RR-05", anforderung: "F10",
    titel: "Fremden Abwesenheitsantrag entscheiden: nur HR und Administration", rolle: "Mitarbeit, PL, EL (negativ), HR (positiv)",
    ausgang: "offener Ferienantrag der zweiten Mitarbeit im Folgejahr (wirkt nicht auf laufende Abrechnung)",
    soll: "Mitarbeit/PL/EL: 403, Antrag bleibt 'Beantragt'; HR: 204 → 'Bewilligt'",
    async run(ctx, f) {
      const opfer = await ctx.sitzung("mitarbeit2"), hr = await ctx.sitzung("hr");
      const tag = antragsTag(ctx, 0), note = `${M} RR-05`;
      await opfer.req("POST", "/api/absences", { von: tag, bis: tag, kind: "Ferien", note });
      const a = (await opfer.state()).absences.find((x) => x.note === note && x.status === "Beantragt");
      for (const rolle of ["mitarbeit", "projektleitung", "entwicklungsleitung"])
        f.status_(`${rolle}: bewilligen`, 403, await (await ctx.sitzung(rolle)).req("PUT", `/api/absences/${a.id}`, { status: "Bewilligt" }));
      f.pruefe("Status nach Fremdversuchen", "Beantragt", (await opfer.state()).absences.find((x) => x.id === a.id).status);
      f.status_("hr: bewilligen", 204, await hr.req("PUT", `/api/absences/${a.id}`, { status: "Bewilligt" }));
      f.pruefe("Status nach HR", "Bewilligt", (await opfer.state()).absences.find((x) => x.id === a.id).status);
      await hr.req("PUT", `/api/absences/${a.id}`, { status: "Widerrufen" });
    },
  },
  {
    ...basis, id: "RR-06", anforderung: "F10",
    titel: "HR darf eigenen Antrag nicht selbst bewilligen (Administration entscheidet)", rolle: "HR, Administration",
    ausgang: "eigener Ferienantrag der HR-Person im Folgejahr",
    soll: "HR bewilligt eigenen Antrag: 403; Administration lehnt ihn ab: 204",
    async run(ctx, f) {
      const hr = await ctx.sitzung("hr"), admin = await ctx.sitzung("administration");
      const tag = antragsTag(ctx, 1), note = `${M} RR-06`;
      f.status_("HR stellt eigenen Antrag", 204, await hr.req("POST", "/api/absences", { von: tag, bis: tag, kind: "Ferien", note }));
      const a = (await hr.state()).absences.find((x) => x.note === note && x.status === "Beantragt");
      f.status_("HR bewilligt eigenen Antrag", 403, await hr.req("PUT", `/api/absences/${a.id}`, { status: "Bewilligt" }));
      f.status_("Administration lehnt ab", 204, await admin.req("PUT", `/api/absences/${a.id}`, { status: "Abgelehnt" }));
    },
  },
  {
    ...basis, id: "RR-07", anforderung: "F13, Rollenbeschreibung",
    titel: "HR darf eigenen Zeitmonat nicht abschliessen", rolle: "HR",
    ausgang: "eigener Vormonat der HR-Person (offen)",
    soll: "POST /api/people/{eigene id}/close: HTTP 403, kein Abschluss",
    async run(ctx, f) {
      const hr = await ctx.sitzung("hr");
      const vm = vormonat(ctx.monat);
      f.status_("HR schliesst eigenen Vormonat ab", 403, await hr.req("POST", `/api/people/${ctx.id("hr")}/close`, { month: vm, closed: true }));
      f.pruefe("Vormonat bleibt offen", false, (await hr.state(undefined, vm)).closed);
    },
  },
  {
    ...basis, id: "RR-08", anforderung: "Rollenbeschreibung HR/Administration, F19–F21",
    methode: "Negativtest; Sollrecht abgeleitet aus 'Administration … einschliesslich der Bearbeitung eigener HR-Vorgänge' (Annahme A3)",
    titel: "HR darf das eigene Lohnblatt nicht bearbeiten (nur Administration)", rolle: "HR",
    ausgang: "eigenes Lohnblatt der HR-Person, laufender Monat",
    soll: "PUT /api/hr/slip/{eigene id} (Entwurf): HTTP 403, kein Lohnblatt gespeichert",
    async run(ctx, f) {
      const hr = await ctx.sitzung("hr"), id = ctx.id("hr");
      const vorher = (await hr.get(`/api/hr/slip/${id}?month=${ctx.monat}`)).body?.slip;
      const r = await hr.req("PUT", `/api/hr/slip/${id}?month=${ctx.monat}`, {
        arbeitgeber: "M450-AUTO Testfirma", modell: "Stundenlohn", ansatz: 0, korrektur: 0, zulagen: 0, sozialbeitraege: 0,
        pensionskasse: 0, versicherung: 0, steuer: 0, weitere: 0, bemerkung: `${M} RR-08 Selbstbearbeitung`, definitiv: false,
      });
      f.status_("HR speichert eigenes Lohnblatt", 403, r);
      const nachher = (await hr.get(`/api/hr/slip/${id}?month=${ctx.monat}`)).body?.slip;
      f.pruefe("Lohnblatt unverändert", vorher ?? null, nachher ?? null);
      f.notiz(`Lohnblatt vorher: ${vorher ? "vorhanden" : "keines"}; nachher: ${nachher ? `Ansatz ${nachher.eingabe.ansatz}, bearbeitet von ${nachher.erstelltVon}` : "keines"}`);
    },
  },
  {
    ...basis, id: "RR-09", anforderung: "F07, F16, F22",
    titel: "Verwaltungsfunktionen (Konto, Projekt, Leitung, Wochenplan) nur für Administration", rolle: "Mitarbeit, PL, EL, HR",
    ausgang: "Projekte und Konten laut Administration",
    soll: "Alle vier Aufrufe je Rolle: HTTP 403; keine neuen Projekte/Konten, Leitungen unverändert",
    async run(ctx, f) {
      const pid = ctx.projekte[0].id, opfer = ctx.id("mitarbeit2");
      const admin = await ctx.sitzung("administration");
      const vorher = (await admin.state()).people.length; // lokal legen AB-11/AB-12/FE-23 vorher eigene Konten an
      for (const rolle of ["mitarbeit", "projektleitung", "entwicklungsleitung", "hr"]) {
        const s = await ctx.sitzung(rolle);
        f.status_(`${rolle}: Projekt anlegen`, 403, await s.req("POST", "/api/projects", { name: `${M} RR-09 ${rolle}` }));
        f.status_(`${rolle}: Konto anlegen`, 403, await s.req("POST", "/api/people", { name: `${M} RR-09`, login: `m450-auto-${rolle}`, password: "M450-AUTO-geheim-1", role: "Administration", start: ctx.heute, opening: 0, minutes: [480, 480, 480, 480, 480, 0, 0] }));
        f.status_(`${rolle}: Projektleitung setzen`, 403, await s.req("PUT", `/api/projects/${pid}/lead`, { personId: ctx.id("projektleitung2") }));
        f.status_(`${rolle}: Wochenplan ändern`, 403, await s.req("POST", `/api/people/${opfer}/plan`, { since: ctx.heute, minutes: [0, 0, 0, 0, 0, 0, 0] }));
      }
      const st = await admin.state();
      f.pruefe("Projekte und Leitungen unverändert", ctx.projekte, st.projects);
      f.pruefe("Anzahl Konten unverändert", vorher, st.people.length);
    },
  },
  {
    ...basis, id: "RR-10", anforderung: "Q02",
    titel: "Ohne Anmeldung bzw. ohne X-Tempus-Kopfzeile oder mit fremder Herkunft kein Zugriff", rolle: "nicht angemeldet / angemeldete Mitarbeit",
    soll: "GET /api/state ohne Sitzung 401; Schreibaufruf ohne X-Tempus 403; Schreibaufruf mit fremder Origin 403",
    async run(ctx, f) {
      f.status_("State ohne Sitzung", 401, await anfrage("GET", "/api/state"));
      f.status_("Projektbericht ohne Sitzung", 401, await anfrage("GET", `/api/project-report?month=${ctx.monat}`));
      const s = await ctx.sitzung("mitarbeit");
      const body = { day: ctx.heute, from: "00:00", to: "00:01", pause: 0, projectId: ctx.projekte[0].id, note: `${M} RR-10` };
      f.status_("Buchung ohne X-Tempus", 403, await s.req("POST", "/api/entries", body, { ohneTempus: true }));
      f.status_("Schreibaufruf mit fremder Origin", 403, await s.req("POST", "/api/entries", body, { origin: "https://angreifer.example" }));
      f.pruefe("Keine Buchung entstanden", 0, (await s.state()).entries.filter((e) => e.note === body.note).length);
    },
  },
  {
    ...basis, id: "RR-11", anforderung: "F16", nurLokal: true,
    titel: "Leitungswechsel wirkt sofort auf die Sicht der Projektleitung", rolle: "Administration, Projektleitung",
    ausgang: "Projekt ohne Leitung der Projektleitung; ursprüngliche Leitung wird wiederhergestellt",
    soll: "Nach Zuweisung sieht die neue PL das Projekt sofort; nach Rücksetzung nicht mehr",
    async run(ctx, f) {
      const admin = await ctx.sitzung("administration"), pl = await ctx.sitzung("projektleitung");
      const plId = ctx.id("projektleitung");
      const p = ctx.projekte.find((x) => x.leadId !== plId);
      const sieht = async () => (await pl.get(`/api/project-report?month=${ctx.monat}`)).body.projekte.some((x) => x.id === p.id);
      f.pruefe("Vorher nicht sichtbar", false, await sieht());
      f.status_("Administration weist Projekt zu", 204, await admin.req("PUT", `/api/projects/${p.id}/lead`, { personId: plId }));
      f.pruefe("Nach Zuweisung sichtbar", true, await sieht());
      f.status_("Ursprüngliche Leitung wiederherstellen", 204, await admin.req("PUT", `/api/projects/${p.id}/lead`, { personId: p.leadId ?? null }));
      f.pruefe("Nach Rücksetzung nicht mehr sichtbar", false, await sieht());
    },
  },
  {
    ...basis, id: "RR-12", anforderung: "Rollenbeschreibung HR/Administration, F14, F21", nurLokal: true,
    methode: "Negativtest (Nachtest B-01, Erweiterung); Sollrecht aus Annahme A3",
    titel: "HR darf das eigene definitive Lohnblatt nicht wieder öffnen (nur Administration)", rolle: "Administration (Vorbereitung), HR",
    ausgang: "lokal: Administration schliesst alle offenen Monate der HR-Person bis zum Vormonat ab und speichert ein definitives Lohnblatt für den Vormonat",
    soll: "Administration: Abschlüsse und definitives Lohnblatt HTTP 204; HR öffnet eigenes definitives Lohnblatt: HTTP 403, Lohnblatt bleibt definitiv; Administration öffnet es: HTTP 204",
    async run(ctx, f) {
      const hr = await ctx.sitzung("hr"), admin = await ctx.sitzung("administration"), id = ctx.id("hr");
      const X = vormonat(ctx.monat), start = (await hr.state()).person.start.slice(0, 7);
      const offen = [];
      for (let m = X; m >= start; m = vormonat(m)) { if ((await admin.state(id, m)).closed) break; offen.unshift(m); }
      for (const m of offen) f.status_(`Administration schliesst ${m} der HR-Person ab`, 204, await admin.req("POST", `/api/people/${id}/close`, { month: m, closed: true }));
      const lohnblatt = { arbeitgeber: "M450-AUTO Testfirma", modell: "Monatslohn", ansatz: 5000, korrektur: 0, zulagen: 0, sozialbeitraege: 0, pensionskasse: 0, versicherung: 0, steuer: 0, weitere: 0, bemerkung: `${M} RR-12`, definitiv: true };
      f.status_(`Administration speichert definitives Lohnblatt ${X}`, 204, await admin.req("PUT", `/api/hr/slip/${id}?month=${X}`, lohnblatt));
      const r = await hr.req("POST", `/api/hr/slip/${id}/reopen?month=${X}`);
      f.status_("HR öffnet eigenes definitives Lohnblatt", 403, r);
      const danach = (await admin.get(`/api/hr/slip/${id}?month=${X}`)).body.slip;
      f.pruefe("Lohnblatt bleibt definitiv", true, danach.eingabe.definitiv);
      f.notiz(`Nach dem Versuch: definitiv=${danach.eingabe.definitiv}, bearbeitet von ${danach.erstelltVon}`);
      if (danach.eingabe.definitiv) f.status_("Administration öffnet das Lohnblatt", 204, await admin.req("POST", `/api/hr/slip/${id}/reopen?month=${X}`));
      for (const m of [...offen].reverse()) await admin.req("POST", `/api/people/${id}/close`, { month: m, closed: false });
    },
  },
  {
    ...basis, id: "RR-13", anforderung: "F10, Rollenbeschreibung Administration",
    titel: "Administration entscheidet den eigenen Antrag (positiv: eigene HR-Vorgänge erlaubt)", rolle: "Administration",
    ausgang: "eigener Ferienantrag der Administration im Folgejahr (wirkt nicht auf laufende Abrechnung)",
    soll: "Administration bewilligt eigenen Antrag: HTTP 204, Status Bewilligt; Widerruf: HTTP 204, Status Widerrufen",
    async run(ctx, f) {
      const admin = await ctx.sitzung("administration");
      const tag = antragsTag(ctx, 2), note = `${M} RR-13`;
      f.status_("Administration stellt eigenen Antrag", 204, await admin.req("POST", "/api/absences", { von: tag, bis: tag, kind: "Ferien", note }));
      const a = (await admin.state()).absences.find((x) => x.note === note && x.status === "Beantragt");
      f.status_("Administration bewilligt eigenen Antrag", 204, await admin.req("PUT", `/api/absences/${a.id}`, { status: "Bewilligt" }));
      f.pruefe("Status", "Bewilligt", (await admin.state()).absences.find((x) => x.id === a.id).status);
      f.status_("Administration widerruft", 204, await admin.req("PUT", `/api/absences/${a.id}`, { status: "Widerrufen" }));
      f.pruefe("Status nach Widerruf", "Widerrufen", (await admin.state()).absences.find((x) => x.id === a.id).status);
    },
  },
];
