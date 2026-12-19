// Spurenkontrolle: listet alle M450-AUTO-Testdaten der Test- und Lastkonten auf dem Ziel.
// Aufruf: node spuren.mjs [--aufraeumen] [--monate 3]
//   ohne Schalter: nur lesen und auflisten
//   --aufraeumen: Buchungen in offenen Monaten löschen, Stempeluhr verwerfen,
//                 offene Anträge zurückziehen, bewilligte widerrufen (wie run.mjs nach jedem Lauf)
// Zugangsdaten kommen aus der Umgebung bzw. .env (lib/konfig.mjs); es wird nichts davon ausgegeben.
import fs from "node:fs";
import path from "node:path";
import { konfig, pruefeKonfig, TESTROOT } from "./lib/konfig.mjs";
import { Sitzung } from "./lib/http.mjs";
import { Kontext, istTestdatum } from "./lib/kontext.mjs";
import { monatVon, vormonat } from "./lib/werkzeug.mjs";

pruefeKonfig();
const args = process.argv.slice(2);
const aufraeumen = args.includes("--aufraeumen");
const anzahlMonate = args.includes("--monate") ? Number(args[args.indexOf("--monate") + 1]) : 3;

const ctx = new Kontext();
await ctx.vorbereiten();
const monate = [ctx.monat];
while (monate.length < anzahlMonate) monate.push(vormonat(monate.at(-1)));

const sitzungen = Object.entries(konfig.konten).map(([rolle]) => ctx.s[rolle]);
for (const login of konfig.lastkonten ?? []) {
  const s = new Sitzung(login, "last");
  if ((await s.anmelden()).status === 204) sitzungen.push(s);
}

const zeilen = [];
let entfernbar = 0;
for (const s of sitzungen) {
  for (const monat of monate) {
    const st = await s.state(undefined, monat);
    if (monat === ctx.monat && st.timer && istTestdatum(st.timer.note)) { zeilen.push(`${s.login}: Stempeluhr läuft (${st.timer.note})`); entfernbar++; }
    for (const e of st.entries.filter((e) => istTestdatum(e.note))) {
      zeilen.push(`${s.login}: Buchung ${e.id} ${e.day} ${e.start}–${e.end} (${monatVon(e.day)}${st.closed ? ", Monat abgeschlossen" : ""})`);
      if (!st.closed) entfernbar++;
    }
  }
  const st = await s.state();
  const zaehler = {};
  for (const a of st.absences.filter((a) => istTestdatum(a.note))) zaehler[a.status] = (zaehler[a.status] ?? 0) + 1;
  for (const [status, n] of Object.entries(zaehler)) {
    zeilen.push(`${s.login}: ${n} Abwesenheitsantrag/-anträge mit Status «${status}»`);
    if (status === "Beantragt" || status === "Bewilligt") entfernbar += n;
  }
}

// Lohnblätter mit M450-AUTO-Bemerkung (lassen sich über die API nicht löschen)
const hr = ctx.s.hr, admin = ctx.s.administration;
for (const s of sitzungen) {
  const id = ctx.ids[s.login];
  if (!id) continue;
  for (const monat of monate) {
    const leser = s.login === konfig.konten.hr ? admin : hr;
    const r = await leser.get(`/api/hr/slip/${id}?month=${monat}`);
    const b = r.body?.slip;
    if (r.status === 200 && b && istTestdatum(b.eingabe?.bemerkung)) zeilen.push(`${s.login}: Lohnblatt ${monat} (${b.eingabe.definitiv ? "definitiv" : "Entwurf"}, Bemerkung «${b.eingabe.bemerkung}»)`);
  }
}

const jetzt = new Date();
const kopf = `Spurenkontrolle ${konfig.url} · ${jetzt.toISOString()} · Monate ${monate.join(", ")} · ${sitzungen.length} Konten`;
const fuss = `aktiv entfernbar: ${entfernbar} (Buchungen in offenen Monaten, Stempeluhr, offene/bewilligte Anträge)`;
console.log(kopf);
console.log(zeilen.length ? zeilen.join("\n") : "keine M450-AUTO-Daten gefunden");
console.log(fuss);
// Nachweis: ergebnisse/<Zeit>_<Ziel>_spuren/protokoll.md
const ordner = path.join(TESTROOT, "ergebnisse", `${jetzt.toISOString().slice(0, 19).replace(/[-:]/g, "").replace("T", "_")}_${konfig.zielname}_spuren`);
fs.mkdirSync(ordner, { recursive: true });
fs.writeFileSync(path.join(ordner, "protokoll.md"), `# Spurenkontrolle ${konfig.zielname}\n\n${kopf}\n\nAufruf: node spuren.mjs${aufraeumen ? " --aufraeumen" : ""}\n\n| Fundstelle |\n|---|\n${(zeilen.length ? zeilen : ["keine M450-AUTO-Daten gefunden"]).map((z) => `| ${z} |`).join("\n")}\n\n${fuss}\n\nNicht über die API entfernbar und fachlich neutral: Anträge in Endzuständen (Widerrufen, Abgelehnt, Zurückgezogen), Lohnblatt-Entwürfe, Einträge im Änderungsprotokoll.\n`);
console.log(`Protokoll: ${path.relative(TESTROOT, path.join(ordner, "protokoll.md"))}`);

if (aufraeumen && entfernbar) {
  const spuren = await ctx.allesAufraeumen();
  console.log(`Aufgeräumt: ${spuren.length} Vorgänge\n${spuren.join("\n")}`);
}
