#!/usr/bin/env node
// M450 · Oberflächentest Tempus in drei Nutzungssituationen (Büro, Homeoffice, unterwegs)
// mit Geräte- und Netzemulation über das Chrome-DevTools-Protokoll (headless, ohne Zusatzpakete).
// Aufruf:  node ui-geraete.mjs        Ziel und Zugangsdaten wie run.mjs (.env bzw. Umgebungsvariablen)
// Ergebnis: ergebnisse/<Lauf>_ui/protokoll.md + Screenshots (PNG)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { konfig, pruefeKonfig, TESTROOT } from "./lib/konfig.mjs";
import { Sitzung } from "./lib/http.mjs";
import { Ergebnis, markdown } from "./lib/protokoll.mjs";
import { M } from "./lib/kontext.mjs";
import { warte, monatVon, vormonat, uhr } from "./lib/werkzeug.mjs";
import { uiFaelle } from "./lib/ui-faelle.mjs";

pruefeKonfig();

const PROFILE = [
  { id: "GP-01", name: "Büro", geraet: "Desktop 1366×768, LAN", breite: 1366, hoehe: 768, dpr: 1, mobil: false, netz: null },
  { id: "GP-02", name: "Homeoffice", geraet: "Laptop 1280×800, Internet/DSL (20 ms, 16 Mbit/s)", breite: 1280, hoehe: 800, dpr: 1, mobil: false, netz: { latency: 20, down: 16e6 / 8, up: 4e6 / 8 } },
  { id: "GP-03", name: "unterwegs", geraet: "Smartphone 390×844 (iPhone-Grösse), Mobilfunk langsames 4G (150 ms, 1.6 Mbit/s)", breite: 390, hoehe: 844, dpr: 3, mobil: true, netz: { latency: 150, down: 1.6e6 / 8, up: 0.75e6 / 8 } },
];
const SOLL_MS = 5000;

function chromePfad() {
  const k = [process.env.CHROME_PATH, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/usr/bin/google-chrome", "/usr/bin/chromium", "/opt/pw-browsers/chromium",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean);
  const p = k.find((x) => fs.existsSync(x));
  if (!p) throw new Error("Chrome/Edge nicht gefunden. Pfad mit CHROME_PATH angeben.");
  return p;
}

// --- minimaler CDP-Client -------------------------------------------------------
class Cdp {
  static async starten() {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "m450-ui-"));
    const proc = spawn(chromePfad(), ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${dir}`, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "about:blank"], { stdio: "ignore" });
    const portDatei = path.join(dir, "DevToolsActivePort");
    for (let i = 0; i < 100 && !fs.existsSync(portDatei); i++) await warte(100);
    const port = fs.readFileSync(portDatei, "utf8").split("\n")[0].trim();
    const info = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
    const c = new Cdp(new WebSocket(info.webSocketDebuggerUrl), proc, dir);
    await new Promise((ok) => c.ws.addEventListener("open", ok, { once: true }));
    c.version = info.Browser;
    return c;
  }
  constructor(ws, proc, dir) {
    this.ws = ws; this.proc = proc; this.dir = dir; this.n = 0; this.offen = new Map();
    ws.addEventListener("message", (e) => {
      const m = JSON.parse(e.data);
      if (m.id && this.offen.has(m.id)) { const { ok, nein } = this.offen.get(m.id); this.offen.delete(m.id); m.error ? nein(new Error(m.error.message)) : ok(m.result); }
    });
  }
  send(method, params = {}, sessionId) {
    const id = ++this.n;
    this.ws.send(JSON.stringify({ id, method, params, sessionId }));
    return new Promise((ok, nein) => this.offen.set(id, { ok, nein }));
  }
  async seite() {
    const { browserContextId } = await this.send("Target.createBrowserContext");
    const { targetId } = await this.send("Target.createTarget", { url: "about:blank", browserContextId });
    const { sessionId } = await this.send("Target.attachToTarget", { targetId, flatten: true });
    const s = (m, p) => this.send(m, p, sessionId);
    return {
      s, browserContextId,
      async js(ausdruck) {
        const r = await s("Runtime.evaluate", { expression: ausdruck, awaitPromise: true, returnByValue: true });
        if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
        return r.result.value;
      },
      async warteAuf(ausdruck, ms = 15000) {
        const t = performance.now();
        while (performance.now() - t < ms) { try { if (await this.js(ausdruck)) return Math.round(performance.now() - t); } catch { /* Seite lädt */ } await warte(50); }
        throw new Error(`Zeitüberschreitung beim Warten auf: ${ausdruck}`);
      },
      async bild(datei) {
        const r = await s("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
        fs.writeFileSync(datei, Buffer.from(r.data, "base64"));
      },
    };
  }
  beenden() { try { this.proc.kill(); } catch { /* */ } try { fs.rmSync(this.dir, { recursive: true, force: true }); } catch { /* */ } }
}

// Hilfsausdrücke im Browser (Oberfläche wird nur bedient, nicht verändert)
const klicke = (sel) => `(()=>{const b=document.querySelector(${JSON.stringify(sel)}); if(!b) throw new Error('nicht gefunden: '+${JSON.stringify(sel)}); b.click(); return true;})()`;
const setze = (name, wert) => `(()=>{const e=document.querySelector('#editor [name=${JSON.stringify(name)}]'); e.value=${JSON.stringify(String(wert))}; e.dispatchEvent(new Event('input',{bubbles:true})); e.dispatchEvent(new Event('change',{bubbles:true})); return true;})()`;
const angemeldet = `!document.querySelector('#loginform') && !!document.querySelector('#root h1')`;

async function einrichten(seite, p) {
  await seite.s("Page.enable"); await seite.s("Network.enable"); await seite.s("Runtime.enable");
  if (konfig.basic) await seite.s("Network.setExtraHTTPHeaders", { headers: { Authorization: konfig.basic } });
  await seite.s("Emulation.setDeviceMetricsOverride", { width: p.breite, height: p.hoehe, deviceScaleFactor: p.dpr, mobile: p.mobil });
  if (p.mobil) {
    await seite.s("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    await seite.s("Emulation.setUserAgentOverride", { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1" });
  }
  if (p.netz) await seite.s("Network.emulateNetworkConditions", { offline: false, latency: p.netz.latency, downloadThroughput: p.netz.down, uploadThroughput: p.netz.up });
}

async function anmelden(seite, login) {
  await seite.s("Page.navigate", { url: konfig.url + "/" });
  await seite.warteAuf(`!!document.querySelector('#loginform input[name=login]')`);
  await seite.js(`(()=>{const f=document.querySelector('#loginform'); f.login.value=${JSON.stringify(login)}; f.password.value=${JSON.stringify(konfig.appPasswort)}; f.requestSubmit(); return true;})()`);
  return seite.warteAuf(angemeldet, 30000);
}

/** Freien Plantag vor heute per API suchen (der Test bedient danach nur die Oberfläche) */
async function freierTag(api, heute) {
  for (const monat of [monatVon(heute), vormonat(monatVon(heute))]) {
    const st = await api.state(undefined, monat);
    if (st.closed) continue;
    const belegt = new Set(st.entries.map((e) => e.day));
    const d = [...st.days].reverse().find((x) => x.day < heute && x.plan > 0 && !x.kind && !belegt.has(x.day));
    if (d) return d.day;
  }
  throw new Error("Kein freier Testtag gefunden");
}

async function geraeteFall(cdp, p, ordner, f) {
  const api = new Sitzung(konfig.konten.mitarbeit, "mitarbeit");
  await api.anmelden();
  const st0 = await api.state();
  const tag = await freierTag(api, st0.today);
  const note = `${M} ${p.id} ${p.name}`;
  const seite = await cdp.seite();
  await einrichten(seite, p);
  try {
    const msAnmeldung = await anmelden(seite, konfig.konten.mitarbeit);
    f.pruefe("Anmeldung bis Übersicht", `≤ ${SOLL_MS} ms`, `${msAnmeldung} ms`, () => msAnmeldung <= SOLL_MS);
    const kopf = await seite.js(`document.querySelector('#root').innerText`);
    f.pruefe("Ansicht zeigt Person und Monat (Q03)", `${st0.person.name} · Monat`, kopf.split("\n").find((z) => z.toUpperCase().includes(st0.person.name.toUpperCase())) ?? "(nicht gefunden)",
      () => kopf.toUpperCase().includes(st0.person.name.toUpperCase()) && /20\d\d/.test(kopf));
    const masse = await seite.js(`({innen: innerWidth, inhalt: document.documentElement.scrollWidth})`);
    f.pruefe("Kein horizontales Scrollen (Q03)", `Inhalt ≤ ${masse.innen} px`, `${masse.inhalt} px`, () => masse.inhalt <= masse.innen + 1);
    await seite.bild(path.join(ordner, `${p.id}-1-uebersicht.png`));

    // Zeit erfassen über den Dialog
    await seite.js(klicke(".actions [data-action=entry]"));
    await seite.warteAuf(`document.querySelector('#dialog').open`);
    for (const [n, w] of [["day", tag], ["projectId", st0.projects[0].id], ["from", "08:00"], ["to", "12:30"], ["pause", 30], ["note", note]]) await seite.js(setze(n, w));
    await seite.bild(path.join(ordner, `${p.id}-2-dialog.png`));
    const t = performance.now();
    await seite.js(`document.querySelector('#editor').requestSubmit(), true`);
    await seite.warteAuf(`!document.querySelector('#dialog').open`);
    const msSpeichern = Math.round(performance.now() - t);
    f.pruefe("Speichern bis Dialog geschlossen", `≤ ${SOLL_MS} ms`, `${msSpeichern} ms`, () => msSpeichern <= SOLL_MS);
    const gespeichert = (await api.state(undefined, monatVon(tag))).entries.filter((e) => e.note === note);
    f.pruefe("Buchung serverseitig gespeichert (API-Gegenprobe)", `1 Buchung ${tag} 08:00–12:30, 240 min`, gespeichert.map((e) => `${gespeichert.length} Buchung ${e.day} ${uhr(e.fromMin)}–${uhr(e.toMin)}, ${e.toMin - e.fromMin - e.pause} min`).join("; ") || "keine",
      () => gespeichert.length === 1 && gespeichert[0].toMin - gespeichert[0].fromMin - gespeichert[0].pause === 240);
    await seite.js(klicke("[data-action=tab][data-id='1']"));
    await warte(500 + (p.netz?.latency ?? 0) * 4);
    await seite.bild(path.join(ordner, `${p.id}-3-journal.png`));

    // Fehleingabe: Überschneidung mit eben gespeicherter Buchung
    const vorher = JSON.stringify((await api.state(undefined, monatVon(tag))).entries.map((e) => [e.id, e.fromMin, e.toMin, e.pause, e.note]));
    await seite.js(klicke(".actions [data-action=entry]"));
    await seite.warteAuf(`document.querySelector('#dialog').open`);
    for (const [n, w] of [["day", tag], ["from", "10:00"], ["to", "11:00"], ["pause", 0], ["note", note + " Fehler"]]) await seite.js(setze(n, w));
    await seite.js(`document.querySelector('#editor').requestSubmit(), true`);
    await seite.warteAuf(`document.querySelector('#formerror').textContent.length > 0`);
    const meldung = await seite.js(`document.querySelector('#formerror').textContent`);
    f.pruefe("Fehlermeldung in der Oberfläche nennt Ursache (Q03)", "…überschneidet…", meldung, () => /überschneidet/i.test(meldung));
    f.pruefe("Dialog bleibt offen, Eingaben erhalten", "offen, Beginn 10:00", await seite.js(`(document.querySelector('#dialog').open?'offen':'zu')+', Beginn '+document.querySelector('#editor [name=from]').value`));
    await seite.bild(path.join(ordner, `${p.id}-4-fehlermeldung.png`));
    const nachher = JSON.stringify((await api.state(undefined, monatVon(tag))).entries.map((e) => [e.id, e.fromMin, e.toMin, e.pause, e.note]));
    f.pruefe("Gespeicherte Daten nach Fehleingabe unverändert", "identisch", vorher === nachher ? "identisch" : "abweichend");
    f.notiz(`Gerät: ${p.geraet}; Testtag ${tag}; Screenshots ${p.id}-1 … ${p.id}-4`);
  } finally {
    for (const e of (await api.state(undefined, monatVon(tag))).entries.filter((x) => x.note?.startsWith(note))) await api.req("DELETE", `/api/entries/${e.id}`);
    await api.abmelden();
  }
}

async function personenauswahl(cdp, ordner, f) {
  const p = PROFILE[0];
  const seite = await cdp.seite();
  await einrichten(seite, p);
  await anmelden(seite, konfig.konten.hr);
  const namen = await seite.js(`[...document.querySelectorAll('#person option')].map(o=>o.textContent.trim())`);
  const zaehl = {};
  for (const n of namen) zaehl[n] = (zaehl[n] ?? 0) + 1;
  const doppelt = Object.entries(zaehl).filter(([, v]) => v > 1).map(([k, v]) => `${k} (${v}×)`);
  f.pruefe("Einträge in der Personenauswahl", "alle Personen", `${namen.length} Einträge`, () => namen.length > 0);
  f.pruefe("Jede Person eindeutig erkennbar", "keine gleichlautenden Einträge", doppelt.length ? doppelt.join(", ") : "keine gleichlautenden Einträge", () => doppelt.length === 0);
  // Nur für den Nachweis: Auswahlfeld im Testbrowser als Liste aufklappen (Seite selbst bleibt unverändert)
  if (doppelt.length) {
    const erster = doppelt[0].replace(/ \(\d+×\)$/, "");
    await seite.js(`(()=>{const s=document.querySelector('#person'); s.size=10; s.style.height='auto'; s.style.position='relative'; s.style.zIndex=9; const i=[...s.options].findIndex(o=>o.textContent.trim()===${JSON.stringify(erster)}); s.options[Math.max(0,i-3)].scrollIntoView(); return true;})()`);
  }
  await seite.bild(path.join(ordner, "UI-04-personenauswahl.png"));
  f.notiz("Für das Bildschirmfoto wurde das Auswahlfeld im Testbrowser als Liste (size=10) dargestellt; die Daten stammen unverändert aus Tempus.");
}

// --- Ablauf ------------------------------------------------------------------------
// Aufruf: node ui-geraete.mjs [--nur GP-01,UI-06,…]
const nur = process.argv.includes("--nur") ? process.argv[process.argv.indexOf("--nur") + 1].split(",").map((x) => x.trim().toUpperCase()) : null;
const laufId = `${new Date().toISOString().slice(0, 19).replace(/[-:]/g, "").replace("T", "_")}_${konfig.zielname}_ui`;
const ordner = path.join(TESTROOT, "ergebnisse", laufId);
fs.mkdirSync(ordner, { recursive: true });
const cdp = await Cdp.starten();
const ergebnisse = [];
const beginn = new Date().toISOString();
const faelle = [
  ...PROFILE.map((p) => ({ id: p.id, risiko: "R3 Zeiterfassung / R4 Fehleingaben", prio: 1, anforderung: "F01, F02, F03, Q03, Q05", methode: "Oberflächentest mit Geräte- und Netzemulation (Chrome DevTools-Protokoll), Screenshots, API-Gegenprobe",
    titel: `${p.name}: anmelden, Zeit erfassen, Fehleingabe (${p.geraet})`, rolle: "Mitarbeit", ausgang: "freier Plantag vor heute (per API gewählt), Projekt = erstes Projekt",
    soll: `Anmeldung und Speichern je ≤ ${SOLL_MS} ms; Person und Monat sichtbar; kein horizontales Scrollen; Buchung serverseitig gespeichert; Überschneidung mit verständlicher Meldung abgewiesen, Daten unverändert`,
    run: (f) => geraeteFall(cdp, p, ordner, f) })),
  { id: "UI-04", risiko: "R1 Abrechnung / R2 Rollenrechte", prio: 1, anforderung: "Q03, F13, F19", methode: "Oberflächentest (Sichtprüfung Personenauswahl)", titel: "Personalbüro: Personenauswahl unterscheidet alle Personen",
    rolle: "HR", ausgang: "Datenbestand des Ziels", soll: "Jede Person eindeutig erkennbar (keine identischen Einträge in der Auswahl)", run: (f) => personenauswahl(cdp, ordner, f) },
  ...uiFaelle({ cdp, einrichten, anmelden, profil: PROFILE[0] }).map((x) => ({ ...x, run: (f) => x.run(ordner, f) })),
].filter((x) => !nur || nur.includes(x.id));
for (const fall of faelle) {
  const e = new Ergebnis(fall);
  ergebnisse.push(e);
  const t = performance.now();
  try { await fall.run(e); e.abschliessen(); } catch (err) { e.status = "blockiert"; e.notiz(`Testfehler: ${err.message}`); }
  e.dauer = Math.round(performance.now() - t);
  console.log(`${fall.id.padEnd(6)} ${e.status.padEnd(12)} ${e.dauer} ms  ${fall.titel}`);
}
const browser = cdp.version;
cdp.beenden();
fs.writeFileSync(path.join(ordner, "protokoll.md"), markdown({ laufId, angaben: {
  Testobjekt: "Tempus 1.1.0", Ziel: konfig.url, "Beginn / Ende": `${beginn} / ${new Date().toISOString()}`,
  Testrechner: `${os.hostname()} · ${process.platform} · Node ${process.version}`, Browser: `${browser} (headless, Emulation)`,
} }, ergebnisse));
console.log(`Protokoll: ${path.relative(TESTROOT, path.join(ordner, "protokoll.md"))}`);
process.exitCode = ergebnisse.some((e) => e.status !== "bestanden") ? 1 : 0;
