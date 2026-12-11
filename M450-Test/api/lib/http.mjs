// HTTP-Zugriff auf Tempus mit Messung der Antwortzeit und Protokollierung (ohne Zugangsdaten).
import { konfig } from "./konfig.mjs";

export const httpLog = [];

export async function anfrage(methode, pfad, { body, cookie, ohneTempus = false, origin, kopf = {}, fall } = {}) {
  const headers = { ...kopf };
  if (konfig.basic) headers.Authorization = konfig.basic;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (methode !== "GET" && !ohneTempus) headers["X-Tempus"] = "1";
  if (origin) headers.Origin = origin;
  if (cookie) headers.Cookie = cookie;
  const start = performance.now();
  let res, text;
  try {
    res = await fetch(konfig.url + pfad, {
      method: methode,
      headers,
      body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
      redirect: "manual",
    });
    text = await res.text();
  } catch (e) {
    const ms = Math.round(performance.now() - start);
    httpLog.push({ t: new Date().toISOString(), fall, methode, pfad, status: 0, ms, fehler: String(e.cause?.code || e.message) });
    return { status: 0, ms, fehler: String(e.cause?.code || e.message), body: null, text: "", headers: new Headers() };
  }
  const ms = Math.round(performance.now() - start);
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch { json = null; }
  httpLog.push({
    t: new Date().toISOString(), fall, methode, pfad: pfad.replace(/password=[^&]*/gi, "password=***"),
    status: res.status, ms, meldung: json && typeof json === "object" && !Array.isArray(json) ? json.error : undefined,
  });
  return { status: res.status, ms, body: json, text, headers: res.headers, meldung: json?.error ?? "" };
}

export class Sitzung {
  constructor(login, rolle) {
    this.login = login;
    this.rolle = rolle;
    this.cookie = null;
    this.fall = undefined;
  }
  async anmelden(passwort = konfig.appPasswort) {
    const r = await anfrage("POST", "/api/login", { body: { login: this.login, password: passwort }, fall: this.fall });
    const set = r.headers.getSetCookie?.() ?? [];
    const c = set.find((x) => x.startsWith("TempusSession="));
    if (r.status === 204 && c) this.cookie = c.split(";")[0];
    r.setCookie = c;
    return r;
  }
  async abmelden() { return this.req("POST", "/api/logout"); }
  req(methode, pfad, body, optionen = {}) {
    return anfrage(methode, pfad, { body, cookie: this.cookie, fall: this.fall, ...optionen });
  }
  get(pfad) { return this.req("GET", pfad); }
  async state(person, monat) {
    const q = new URLSearchParams();
    if (person) q.set("person", person);
    if (monat) q.set("month", monat);
    const r = await this.get("/api/state?" + q);
    if (r.status !== 200) throw new Error(`state für ${this.login} (${person ?? "selbst"}, ${monat ?? "aktuell"}): HTTP ${r.status} ${r.meldung}`);
    return r.body;
  }
}
