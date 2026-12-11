// R6 Monatsabschluss (Prio 2) und R7 Anmeldung/Sitzung (Prio 3).
import { Sitzung, anfrage } from "../lib/http.mjs";
import { M } from "../lib/kontext.mjs";
import { konfig } from "../lib/konfig.mjs";
import { vormonat } from "../lib/werkzeug.mjs";

const r6 = { risiko: "R6 Monatsabschluss", prio: 2, methode: "Zustandsbasierter Test (offen → abgeschlossen → definitiv → wieder offen)" };
const r7 = { risiko: "R7 Anmeldung/Sitzung", prio: 3, methode: "API-Sicherheitstest (Black-Box)" };

export default [
  {
    ...r6, id: "MA-01", anforderung: "F13", rolle: "HR",
    titel: "Laufender Monat kann nicht abgeschlossen werden", ausgang: "Teilzeit-Person, laufender Monat offen",
    soll: "HTTP 400 'Nur vollständig vergangene Monate…'; Monat bleibt offen",
    async run(ctx, f) {
      const hr = await ctx.sitzung("hr"), pid = ctx.id("teilzeit");
      const r = await hr.req("POST", `/api/people/${pid}/close`, { month: ctx.monat, closed: true });
      f.status_("Abschluss laufender Monat", 400, r);
      f.pruefe("Meldung", "…vollständig vergangene Monate…", r.meldung, () => /vollständig vergangene/.test(r.meldung ?? ""));
      f.pruefe("Monat offen (closed)", false, (await hr.state(pid, ctx.monat)).closed);
    },
  },
  {
    ...r6, id: "MA-02", anforderung: "F03, F13, F14, F21", nurLokal: true, rolle: "HR + Mitarbeit",
    titel: "Abschlusskette: Reihenfolge, Sperre, definitives Lohnblatt, Wiederöffnung",
    ausgang: "Teilzeit-Person lokal; alle offenen Monate seit Eintritt bis Vormonat",
    soll: "Vormonat vor Vorvormonat abschliessen → 400; der Reihe nach → 204; Buchen im abgeschlossenen Monat → 400; definitives Lohnblatt → 204; Wiederöffnen trotz definitivem Lohnblatt → 400; älteren Monat zuerst öffnen → 400; Lohnblatt öffnen, dann Monate rückwärts öffnen → 204; danach Buchung wieder möglich",
    async run(ctx, f) {
      const hr = await ctx.sitzung("hr"), s = await ctx.sitzung("teilzeit"), pid = ctx.id("teilzeit");
      const st = await s.state();
      const start = st.person.start.slice(0, 7), X = vormonat(ctx.monat), Y = vormonat(X);
      const offen = [];
      for (let m = X; m >= start; m = vormonat(m)) { if ((await hr.state(pid, m)).closed) break; offen.unshift(m); }
      if (offen.length >= 2) {
        const r = await hr.req("POST", `/api/people/${pid}/close`, { month: X, closed: true });
        f.status_(`Abschluss ${X} vor ${Y}`, 400, r);
      }
      const geschlossen = [];
      let alleOk = true;
      for (const m of offen) {
        const r = await hr.req("POST", `/api/people/${pid}/close`, { month: m, closed: true });
        if (r.status === 204) geschlossen.push(m); else { alleOk = false; f.status_(`Abschluss ${m}`, 204, r); break; }
      }
      f.pruefe(`Abschluss der Reihe nach (${offen[0]} … ${X})`, offen.length, geschlossen.length, () => alleOk);
      const tag = `${X}-15`;
      f.status_(`Buchung im abgeschlossenen Monat ${X}`, 400, await s.req("POST", "/api/entries", { day: tag, from: "05:00", to: "05:30", pause: 0, projectId: ctx.projekte[0].id, note: `${M} MA-02` }));
      const vorh = (await s.state(undefined, X)).entries[0];
      if (vorh) f.status_("Bestehende Buchung im abgeschlossenen Monat löschen", 400, await s.req("DELETE", `/api/entries/${vorh.id}`));
      const lohn = { arbeitgeber: "M450-AUTO Testfirma", modell: "Monatslohn", ansatz: 3000, korrektur: 0, zulagen: 0, sozialbeitraege: 0, pensionskasse: 0, versicherung: 0, steuer: 0, weitere: 0, bemerkung: `${M} MA-02`, definitiv: true };
      f.status_(`Definitives Lohnblatt ${X}`, 204, await hr.req("PUT", `/api/hr/slip/${pid}?month=${X}`, lohn));
      f.status_("Lohnblatt erneut speichern (geschützt)", 400, await hr.req("PUT", `/api/hr/slip/${pid}?month=${X}`, { ...lohn, ansatz: 1 }));
      f.status_(`Wiederöffnen ${X} trotz definitivem Lohnblatt`, 400, await hr.req("POST", `/api/people/${pid}/close`, { month: X, closed: false }));
      if (geschlossen.length >= 2) f.status_(`Älteren Monat ${Y} zuerst öffnen`, 400, await hr.req("POST", `/api/people/${pid}/close`, { month: Y, closed: false }));
      f.status_("Definitives Lohnblatt wieder öffnen", 204, await hr.req("POST", `/api/hr/slip/${pid}/reopen?month=${X}`));
      let zurueckOk = true;
      for (const m of [...geschlossen].reverse()) {
        const r = await hr.req("POST", `/api/people/${pid}/close`, { month: m, closed: false });
        if (r.status !== 204) { zurueckOk = false; f.status_(`Wiederöffnen ${m}`, 204, r); }
      }
      f.pruefe("Alle Testabschlüsse rückwärts wieder geöffnet", geschlossen.length, geschlossen.length, () => zurueckOk);
      f.status_(`Buchung in ${X} wieder möglich`, 204, await s.req("POST", "/api/entries", { day: tag, from: "05:00", to: "05:30", pause: 0, projectId: ctx.projekte[0].id, note: `${M} MA-02` }));
      for (const e of (await s.state(undefined, X)).entries.filter((x) => x.note === `${M} MA-02`)) await s.req("DELETE", `/api/entries/${e.id}`);
    },
  },
  {
    ...r7, id: "AN-01", anforderung: "F23", rolle: "Mitarbeit",
    titel: "Falsches Passwort wird abgewiesen, Meldung verrät nicht, ob Login existiert",
    soll: "HTTP 401 mit identischer Meldung für bestehendes und nicht bestehendes Login",
    async run(ctx, f) {
      const a = await anfrage("POST", "/api/login", { body: { login: konfig.konten.mitarbeit, password: "M450-AUTO-falsch-1" } });
      const b = await anfrage("POST", "/api/login", { body: { login: "m450-auto-gibtsnicht", password: "M450-AUTO-falsch-1" } });
      f.status_("Bestehendes Login, falsches Passwort", 401, a);
      f.status_("Unbekanntes Login", 401, b);
      f.pruefe("Meldungen identisch", a.meldung, b.meldung);
    },
  },
  {
    ...r7, id: "AN-02", anforderung: "Q01", rolle: "nicht angemeldet",
    titel: "Anmeldebegrenzung nach 10 Fehlversuchen (eigenes Test-Login, kein echtes Konto gesperrt)",
    soll: "Versuche 1–10: HTTP 401; Versuch 11: HTTP 429 mit Hinweis auf Wartezeit",
    async run(ctx, f) {
      const login = `m450-auto-sperre-${Date.now() % 100000}`;
      const st = [];
      for (let i = 0; i < 10; i++) st.push((await anfrage("POST", "/api/login", { body: { login, password: "M450-AUTO-falsch-1" } })).status);
      f.pruefe("Versuche 1–10", Array(10).fill(401), st);
      const r = await anfrage("POST", "/api/login", { body: { login, password: "M450-AUTO-falsch-1" } });
      f.status_("Versuch 11", 429, r);
      f.pruefe("Meldung Versuch 11", "Hinweis auf Sperre/Wartezeit", r.meldung, () => /Minuten|erneut/.test(r.meldung ?? ""));
    },
  },
  {
    ...r7, id: "AN-03", anforderung: "F23, Q01", rolle: "Mitarbeit",
    titel: "Sitzungscookie: HttpOnly, SameSite=Strict, Secure bei HTTPS; Abmelden beendet Sitzung",
    soll: "Set-Cookie enthält HttpOnly, SameSite=Strict (und Secure bei HTTPS); nach Abmelden GET /api/state → 401",
    async run(ctx, f) {
      const s = new Sitzung(konfig.konten.mitarbeit, "mitarbeit");
      const r = await s.anmelden();
      const merkmale = (r.setCookie ?? "").split(";").slice(1).map((x) => x.trim().toLowerCase());
      f.pruefe("HttpOnly", "httponly", merkmale.join(", "), () => merkmale.includes("httponly"));
      f.pruefe("SameSite=Strict", "samesite=strict", merkmale.join(", "), () => merkmale.includes("samesite=strict"));
      if (konfig.https) f.pruefe("Secure", "secure", merkmale.join(", "), () => merkmale.includes("secure"));
      f.status_("Vor Abmelden", 200, await s.get("/api/state"));
      f.status_("Abmelden", 204, await s.abmelden());
      f.status_("Alte Sitzung nach Abmelden", 401, await s.get("/api/state"));
    },
  },
  {
    ...r7, id: "AN-04", anforderung: "Q02", rolle: "Mitarbeit",
    titel: "Schutzkopfzeilen: API nicht im Browsercache, Einbettung verboten",
    soll: "API: Cache-Control no-store; alle Antworten: CSP mit frame-ancestors 'none', X-Content-Type-Options nosniff",
    async run(ctx, f) {
      const s = await ctx.sitzung("mitarbeit");
      const api = await s.get("/api/state"), seite = await anfrage("GET", "/");
      f.pruefe("API Cache-Control", "no-store", api.headers.get("cache-control"), () => /no-store/.test(api.headers.get("cache-control") ?? ""));
      f.pruefe("CSP frame-ancestors (Startseite)", "frame-ancestors 'none'", seite.headers.get("content-security-policy"), () => /frame-ancestors 'none'/.test(seite.headers.get("content-security-policy") ?? ""));
      f.pruefe("nosniff (API)", "nosniff", api.headers.get("x-content-type-options"));
    },
  },
  {
    ...r7, id: "AN-05", anforderung: "F23", nurLokal: true, rolle: "Mitarbeit (zweites Konto)",
    titel: "Passwortwechsel: Regeln und Ungültigkeit bestehender Sitzungen",
    soll: "Falsches altes Passwort 400; 9 Zeichen 400; gültiger Wechsel 204 und alte Sitzung 401; Rückwechsel 204",
    async run(ctx, f) {
      const s = await ctx.sitzung("mitarbeit2");
      const alt = konfig.appPasswort, neu = "M450-AUTO-Neu-2026!";
      f.status_("Falsches altes Passwort", 400, await s.req("POST", "/api/password", { old: "falsch-falsch", newPassword: neu }));
      f.status_("Neues Passwort mit 9 Zeichen", 400, await s.req("POST", "/api/password", { old: alt, newPassword: "123456789" }));
      f.status_("Gültiger Wechsel", 204, await s.req("POST", "/api/password", { old: alt, newPassword: neu }));
      f.status_("Alte Sitzung nach Wechsel", 401, await s.get("/api/state"));
      const n = new Sitzung(s.login, "mitarbeit2");
      f.status_("Anmeldung mit neuem Passwort", 204, await n.anmelden(neu));
      f.status_("Rückwechsel auf Ausgangspasswort", 204, await n.req("POST", "/api/password", { old: neu, newPassword: alt }));
      ctx.s.mitarbeit2 = undefined;
    },
  },
  {
    ...r7, id: "AN-06", anforderung: "Q05", nurHttps: true, rolle: "Mitarbeit",
    titel: "Über HTTPS ist das bekannte Demopasswort gesperrt",
    soll: "Bei HTTPS: Anmeldung mit 'Tempus-Demo26!' → HTTP 403 mit Hinweis, das Demopasswort zu ersetzen",
    async run(ctx, f) {
      const r = await anfrage("POST", "/api/login", { body: { login: konfig.konten.mitarbeit, password: "Tempus-Demo26!" } });
      f.status_("Anmeldung mit Demopasswort", 403, r);
      f.pruefe("Hinweis", "Hinweis auf Demopasswort", r.meldung, () => /Demopasswort/.test(r.meldung ?? ""));
    },
  },
];
