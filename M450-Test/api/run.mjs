#!/usr/bin/env node
// M450 · Testlauf Tempus über die HTTP-Schnittstelle.
// Aufruf:  node run.mjs [--nur ID,ID,…] [--ohne-langsam]
// Ziel und Zugangsdaten: M450-Test/.env (siehe .env.example) oder Umgebungsvariablen.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { execSync } from "node:child_process";
import { konfig, pruefeKonfig, TESTROOT, REPO } from "./lib/konfig.mjs";
import { anfrage, httpLog } from "./lib/http.mjs";
import { Kontext } from "./lib/kontext.mjs";
import { Ergebnis, markdown } from "./lib/protokoll.mjs";
import r1 from "./faelle/r1-abrechnung.mjs";
import r2 from "./faelle/r2-rollenrechte.mjs";
import r3 from "./faelle/r3-zeiterfassung.mjs";
import r4 from "./faelle/r4-fehleingaben.mjs";
import r5 from "./faelle/r5-last.mjs";
import r67 from "./faelle/r6-r7-abschluss-anmeldung.mjs";

pruefeKonfig();
const args = process.argv.slice(2);
const nur = args.includes("--nur") ? args[args.indexOf("--nur") + 1].split(",").map((x) => x.trim().toUpperCase()) : null;
const ohneLangsam = args.includes("--ohne-langsam");

// Reihenfolge laut Testkonzept: R3 → R1 → R2 → R4 → R6 → R7 → R5 (Last am Schluss)
const alle = [...r3, ...r1, ...r2, ...r4, ...r67, ...r5];
const faelle = alle.filter((f) => !nur || nur.some((n) => f.id === n || f.id.startsWith(n + "-")));

const jetzt = new Date();
const laufId = `${jetzt.toISOString().slice(0, 19).replace(/[-:]/g, "").replace("T", "_")}_${konfig.zielname}`;
const ordner = path.join(TESTROOT, "ergebnisse", laufId);
fs.mkdirSync(ordner, { recursive: true });

async function versionPruefen() {
  const zeilen = [];
  for (const datei of ["index.html", "tempus.js", "tempus.css"]) {
    const r = await anfrage("GET", "/" + datei);
    const lokal = fs.readFileSync(path.join(REPO, "Tempus.Web", "wwwroot", datei));
    const h = (b) => crypto.createHash("sha256").update(b).digest("hex");
    const lf = (b) => Buffer.from(b.toString("utf8").replace(/\r\n/g, "\n"));
    const gleich = h(Buffer.from(r.text, "utf8")) === h(lokal) || h(lf(Buffer.from(r.text, "utf8"))) === h(lf(lokal));
    zeilen.push(`${datei}: ${r.status === 200 ? (gleich ? "ja" : "NEIN") : `HTTP ${r.status}`}`);
  }
  return zeilen.join("; ");
}

let commit = "unbekannt";
try { commit = execSync("git rev-parse --short HEAD", { cwd: REPO }).toString().trim(); } catch { /* ohne git */ }

console.log(`Testlauf ${laufId} gegen ${konfig.url} (${faelle.length} Fälle)`);
const ctx = new Kontext();
const ergebnisse = [];
const beginn = new Date().toISOString();
let version = "";
let vorbereitet = true;
try {
  version = await versionPruefen();
  await ctx.vorbereiten();
  const spuren = await ctx.allesAufraeumen();
  if (spuren.length) console.log(`Vorab aufgeräumt: ${spuren.length} Testspuren`);
} catch (e) {
  vorbereitet = false;
  console.error("Vorbereitung fehlgeschlagen:", e.message);
}

for (const fall of faelle) {
  const e = new Ergebnis(fall);
  ergebnisse.push(e);
  if (!vorbereitet) { e.status = "blockiert"; e.notiz("Vorbereitung (Anmeldung der Testrollen) fehlgeschlagen"); continue; }
  if (fall.nurLokal && konfig.schema !== "lokal") { e.status = "nicht ausgeführt"; e.notiz("Nur gegen lokale Instanz: der Fall verändert Abschlüsse, Projektleitungen oder Passwörter, die sich auf dem gemeinsamen Testserver nicht sicher zurücksetzen lassen (Annahme A5)."); continue; }
  if (fall.nurHttps && !konfig.https) { e.status = "nicht ausgeführt"; e.notiz("Nur über HTTPS anwendbar (Q05)."); continue; }
  if (fall.langsam && ohneLangsam) { e.status = "nicht ausgeführt"; e.notiz("Mit --ohne-langsam übersprungen."); continue; }
  for (const s of Object.values(ctx.s)) if (s) s.fall = fall.id;
  ctx.reserviert.clear(); // jeder Fall räumt seine Buchungen selbst weg
  const t = performance.now();
  try { await fall.run(ctx, e); e.abschliessen(); }
  catch (err) { e.status = "blockiert"; e.notiz(`Testfehler: ${err.message}`); }
  e.dauer = Math.round(performance.now() - t);
  console.log(`${fall.id.padEnd(6)} ${e.status.padEnd(16)} ${e.dauer} ms  ${fall.titel}`);
}

let restspuren = [];
try { restspuren = await ctx.allesAufraeumen(); } catch (e) { restspuren = [`Aufräumen fehlgeschlagen: ${e.message}`]; }

const kopf = {
  laufId,
  angaben: {
    Testobjekt: `Tempus 1.1.0 (Quellstand ${commit})`,
    Ziel: `${konfig.url} (Login-Schema ${konfig.schema})`,
    "Beginn / Ende": `${beginn} / ${new Date().toISOString()}`,
    Testrechner: `${os.hostname()} · ${process.platform} · Node ${process.version}`,
    "Ausgelieferte Oberfläche = Repository (SHA-256)": version,
    "Serverdatum (heute)": ctx.heute ?? "unbekannt",
    "Aufruf": `node run.mjs ${args.join(" ")}`.trim(),
    "Aufräumen nach dem Lauf": restspuren.length ? restspuren.join("; ") : "keine Restspuren gefunden",
  },
};
fs.writeFileSync(path.join(ordner, "protokoll.md"), markdown(kopf, ergebnisse));
fs.writeFileSync(path.join(ordner, "ergebnisse.json"), JSON.stringify({ kopf, faelle: ergebnisse.map((e) => ({ id: e.fall.id, status: e.status, dauer: e.dauer, schritte: e.schritte, notizen: e.notizen })) }, null, 2));
fs.writeFileSync(path.join(ordner, "http-log.jsonl"), httpLog.map((x) => JSON.stringify(x)).join("\n"));

const z = (s) => ergebnisse.filter((e) => e.status === s).length;
console.log(`\n${ergebnisse.length} Fälle: ${z("bestanden")} bestanden, ${z("Abweichung")} Abweichung, ${z("blockiert")} blockiert, ${z("nicht ausgeführt")} nicht ausgeführt`);
console.log(`Protokoll: ${path.relative(TESTROOT, path.join(ordner, "protokoll.md"))}`);
process.exitCode = z("Abweichung") + z("blockiert") > 0 ? 1 : 0;
