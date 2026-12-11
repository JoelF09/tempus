// Testfall-Ergebnis mit Prüfschritten (Soll / Ist / OK) und Ausgabe als Markdown.
import { gleich } from "./werkzeug.mjs";

export class Ergebnis {
  constructor(fall) {
    this.fall = fall;
    this.schritte = [];
    this.notizen = [];
    this.status = "offen";
    this.dauer = 0;
  }
  /** Vergleicht Soll und Ist. ok darf ein Boolean oder eine Funktion (soll, ist) => bool sein. */
  pruefe(name, soll, ist, ok) {
    const bestanden = typeof ok === "function" ? !!ok(soll, ist) : ok === undefined ? gleich(soll, ist) : !!ok;
    this.schritte.push({ name, soll, ist, ok: bestanden });
    return bestanden;
  }
  /** HTTP-Status prüfen, Meldung wird im Ist mit ausgegeben */
  status_(name, sollStatus, r) {
    const ist = r.meldung ? `HTTP ${r.status} · ${r.meldung}` : `HTTP ${r.status}`;
    const ok = Array.isArray(sollStatus) ? sollStatus.includes(r.status) : sollStatus === "4xx" ? r.status >= 400 && r.status < 500 : r.status === sollStatus;
    const sollText = Array.isArray(sollStatus) ? `HTTP ${sollStatus.join("/")}` : `HTTP ${sollStatus}`;
    this.schritte.push({ name, soll: sollText, ist, ok });
    return ok;
  }
  notiz(text) { this.notizen.push(text); }
  abschliessen() {
    if (this.status !== "offen") return;
    this.status = this.schritte.length && this.schritte.every((s) => s.ok) ? "bestanden" : this.schritte.length ? "Abweichung" : "blockiert";
  }
}

const zelle = (v) => {
  const t = typeof v === "string" ? v : JSON.stringify(v);
  return (t ?? "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
};

export function markdown(kopf, ergebnisse) {
  const zaehle = (s) => ergebnisse.filter((e) => e.status === s).length;
  const z = [];
  z.push(`# Testprotokoll ${kopf.laufId}`, "");
  z.push("| Angabe | Wert |", "|---|---|");
  for (const [k, v] of Object.entries(kopf.angaben)) z.push(`| ${k} | ${zelle(v)} |`);
  z.push(`| Ergebnis | ${ergebnisse.length} Fälle: ${zaehle("bestanden")} bestanden, ${zaehle("Abweichung")} Abweichung, ${zaehle("blockiert")} blockiert, ${zaehle("nicht ausgeführt")} nicht ausgeführt |`, "");
  z.push("## Übersicht", "", "| ID | Risiko | Titel | Rolle | Status | Dauer |", "|---|---|---|---|---|---|");
  for (const e of ergebnisse) z.push(`| ${e.fall.id} | ${e.fall.risiko} | ${zelle(e.fall.titel)} | ${zelle(e.fall.rolle)} | **${e.status}** | ${e.dauer} ms |`);
  z.push("", "## Details je Fall", "");
  for (const e of ergebnisse) {
    const f = e.fall;
    z.push(`### ${f.id} · ${f.titel}`, "");
    z.push(`- Risiko: ${f.risiko} (Prio ${f.prio}) · Anforderung: ${f.anforderung} · Methode: ${f.methode}`);
    z.push(`- Rolle: ${f.rolle}`);
    z.push(`- Ausgangsdaten: ${f.ausgang ?? "siehe Testkonzept Abschnitt 4/5"}`);
    z.push(`- Soll: ${f.soll}`);
    z.push(`- Status: **${e.status}**`, "");
    if (e.schritte.length) {
      z.push("| Prüfschritt | Soll | Ist | OK |", "|---|---|---|---|");
      for (const s of e.schritte) z.push(`| ${zelle(s.name)} | ${zelle(s.soll)} | ${zelle(s.ist)} | ${s.ok ? "✓" : "✗"} |`);
      z.push("");
    }
    for (const n of e.notizen) z.push(`> ${zelle(n)}`, "");
  }
  return z.join("\n");
}
