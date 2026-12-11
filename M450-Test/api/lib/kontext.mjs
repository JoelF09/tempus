// Gemeinsamer Testkontext: angemeldete Rollen, Personen-IDs, Projekte, Testtage, Aufräumen.
import { konfig } from "./konfig.mjs";
import { Sitzung } from "./http.mjs";
import { monatVon, vormonat, plusTage } from "./werkzeug.mjs";

export const M = konfig.marker;
export const istTestdatum = (note) => typeof note === "string" && note.startsWith(M);

export class Kontext {
  constructor() {
    this.s = {};
    this.ids = {}; // login -> id
    this.personen = []; // aus Sicht HR
    this.projekte = []; // {id,name,leadId}
    this.heute = null;
    this.monat = null;
    this.reserviert = new Set(); // "login|tag" bereits von einem Fall genutzt
  }

  async sitzung(rolle) {
    if (this.s[rolle]?.cookie) return this.s[rolle];
    const login = konfig.konten[rolle];
    const s = new Sitzung(login, rolle);
    const r = await s.anmelden();
    if (r.status !== 204) throw new Error(`Anmeldung ${rolle} (${login}) fehlgeschlagen: HTTP ${r.status} ${r.meldung}`);
    this.s[rolle] = s;
    return s;
  }

  async vorbereiten() {
    for (const rolle of Object.keys(konfig.konten)) await this.sitzung(rolle);
    const hr = await this.s.hr.state();
    this.heute = hr.today;
    this.monat = monatVon(hr.today);
    this.personen = hr.people;
    for (const p of hr.people) this.ids[p.login] = p.id;
    const admin = await this.s.administration.state();
    this.projekte = admin.projects;
  }

  id(rolle) { return this.ids[konfig.konten[rolle]]; }
  person(login) { return this.personen.find((p) => p.login === login); }
  loginVon(id) { return this.personen.find((p) => p.id === id)?.login; }

  /**
   * Sucht einen Tag vor heute ohne Buchungen, ohne Abwesenheit und in offenem Monat.
   * plan: true = Plantag (Plan > 0), false = planfreier Tag, undefined = egal.
   */
  async freierTag(rolle, { plan, minPlan = 1 } = {}) {
    const s = await this.sitzung(rolle);
    for (const monat of [this.monat, vormonat(this.monat)]) {
      const st = await s.state(undefined, monat);
      if (st.closed) continue;
      const belegt = new Set(st.entries.map((e) => e.day));
      const kandidaten = [...st.days].reverse().filter((d) =>
        d.day < this.heute && !belegt.has(d.day) && !d.kind &&
        !st.absences.some((a) => ["Beantragt", "Bewilligt"].includes(a.status) && a.von <= d.day && a.bis >= d.day) &&
        (plan === undefined || (plan ? d.plan >= minPlan : d.plan === 0)) &&
        !this.reserviert.has(`${s.login}|${d.day}`));
      if (kandidaten.length) {
        const tag = kandidaten[0];
        this.reserviert.add(`${s.login}|${tag.day}`);
        return { tag: tag.day, plan: tag.plan, monat };
      }
    }
    throw new Error(`Kein freier Testtag für ${rolle} gefunden (plan=${plan}).`);
  }

  /** Daten, die eine Fehleingabe nicht verändern darf */
  async schnappschuss(rolle, monat = this.monat) {
    const st = await (await this.sitzung(rolle)).state(undefined, monat);
    return {
      buchungen: st.entries.map((e) => [e.id, e.day, e.fromMin, e.toMin, e.pause, e.projectId, e.note]),
      antraege: st.absences.map((a) => [a.id, a.von, a.bis, a.kind, a.status]),
      summe: st.summary,
      uhr: st.timer,
    };
  }

  /** Entfernt alle Testdaten mit Markierung M450-AUTO einer Sitzung (Buchungen, Uhr, Anträge). */
  async aufraeumen(sitzung, entscheider) {
    const spuren = [];
    for (const monat of [this.monat, vormonat(this.monat)]) {
      const st = await sitzung.state(undefined, monat);
      if (monat === this.monat && st.timer && istTestdatum(st.timer.note)) {
        await sitzung.req("DELETE", "/api/timer");
        spuren.push("Uhr verworfen");
      }
      if (st.closed) continue;
      for (const e of st.entries.filter((e) => istTestdatum(e.note))) {
        const r = await sitzung.req("DELETE", `/api/entries/${e.id}`);
        spuren.push(`Buchung ${e.id} gelöscht (${r.status})`);
      }
    }
    const st = await sitzung.state();
    for (const a of st.absences.filter((a) => istTestdatum(a.note))) {
      if (a.status === "Beantragt") await sitzung.req("PUT", `/api/absences/${a.id}`, { status: "Zurückgezogen" });
      else if (a.status === "Bewilligt" && entscheider) await entscheider.req("PUT", `/api/absences/${a.id}`, { status: "Widerrufen" });
      else continue;
      spuren.push(`Antrag ${a.id} (${a.status}) beendet`);
    }
    return spuren;
  }

  async allesAufraeumen() {
    const spuren = [];
    for (const rolle of Object.keys(konfig.konten)) {
      const s = this.s[rolle];
      if (!s?.cookie) continue;
      const entscheider = rolle === "hr" ? this.s.administration : this.s.hr;
      for (const x of await this.aufraeumen(s, entscheider)) spuren.push(`${s.login}: ${x}`);
    }
    return spuren;
  }
}

export const morgen = (heute) => plusTage(heute, 1);
