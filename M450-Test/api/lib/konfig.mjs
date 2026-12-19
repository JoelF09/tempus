// Konfiguration der Testläufe. Zugangsdaten kommen nur aus Umgebungsvariablen oder M450-Test/.env (nicht eingecheckt).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const TESTROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const REPO = path.resolve(TESTROOT, "..");

function ladeEnv() {
  const datei = path.join(TESTROOT, ".env");
  if (!fs.existsSync(datei)) return;
  for (const zeile of fs.readFileSync(datei, "utf8").split(/\r?\n/)) {
    const m = zeile.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
ladeEnv();

const url = (process.env.TEMPUS_URL || "http://127.0.0.1:5184").replace(/\/$/, "");
const schema = process.env.TEMPUS_SCHEMA || (url.startsWith("https://") ? "server" : "lokal");
const testdaten = JSON.parse(fs.readFileSync(path.join(TESTROOT, "api", "daten", "testdaten.json"), "utf8"));

export const konfig = {
  url,
  schema,
  https: url.startsWith("https://"),
  zielname: schema === "server" ? new URL(url).hostname.split(".")[0] : "lokal",
  // Basic Auth nur für den Server; lokal wird keine Kopfzeile gesendet, auch wenn .env für den Server ausgefüllt ist.
  basic:
    schema === "server" && process.env.TEMPUS_BASIC_USER && process.env.TEMPUS_BASIC_PASS
      ? "Basic " + Buffer.from(`${process.env.TEMPUS_BASIC_USER}:${process.env.TEMPUS_BASIC_PASS}`).toString("base64")
      : null,
  // Lokal gilt das Demopasswort der Demodaten (README), auf dem Server TEMPUS_APP_PASS aus .env.
  appPasswort: schema === "lokal" ? testdaten.lokal.demopasswort : process.env.TEMPUS_APP_PASS,
  konten: testdaten[schema].rollen,
  lastkonten: testdaten[schema].lastkonten,
  marker: testdaten.marker,
  soll: testdaten.leistungssoll,
};

export function pruefeKonfig() {
  const fehlt = [];
  if (konfig.schema === "server") {
    if (!konfig.basic) fehlt.push("TEMPUS_BASIC_USER / TEMPUS_BASIC_PASS");
    if (!process.env.TEMPUS_APP_PASS) fehlt.push("TEMPUS_APP_PASS");
  }
  if (fehlt.length) {
    console.error(`Fehlende Zugangsdaten: ${fehlt.join(", ")}. Siehe M450-Test/.env.example.`);
    process.exit(2);
  }
}

/** Pfad der lokalen Datenbank-Kopie (nur für Fälle, die den Ausgangszustand lokal per Testdaten herstellen, z. B. ZE-09). */
export const lokaleDb = process.env.TEMPUS_LOKAL_DB || path.join(TESTROOT, "lokal-daten", "tempus.sqlite3");
