// Unabhängiges Testorakel: Sollwerte werden hier aus dem Pflichtenheft nachgerechnet,
// nicht aus Tempus übernommen.

// --- Zeit und Datum ---------------------------------------------------------
export const uhr = (min) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
export const minute = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
export const isoTag = (d) => d.toISOString().slice(0, 10);
export const plusTage = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return isoTag(d); };
export const monatVon = (iso) => iso.slice(0, 7);
export const vormonat = (monat) => { const d = new Date(monat + "-15T12:00:00Z"); d.setUTCMonth(d.getUTCMonth() - 1); return d.toISOString().slice(0, 7); };
/** Wochentag Mo=0 … So=6 (wie Arbeitszeit.Wochentag) */
export const wochentag = (iso) => (new Date(iso + "T12:00:00Z").getUTCDay() + 6) % 7;

/** Aktuelle Ortszeit Zürich als { tag: 'yyyy-MM-dd', minute } */
export function zuerichJetzt() {
  const teile = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Zurich", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date()).map((p) => [p.type, p.value]),
  );
  return { tag: `${teile.year}-${teile.month}-${teile.day}`, minute: Number(teile.hour) * 60 + Number(teile.minute) };
}

// --- Rechenregeln (Pflichtenheft F02, F08, F11, F19, F20) ----------------------
/** F02: Nettominuten einer Buchung */
export const netto = (von, bis, pause) => bis - von - pause;

/** F08/F11: Tageswert aus Plan, Arbeit und bewilligter Abwesenheitsart */
export function tageswert(plan, arbeit, art) {
  const soll = art === "Unbezahlter Urlaub" || art === "Sabbatical" ? 0 : plan;
  const gutschrift = art === "Ferien" || art === "Krankheit" ? soll : 0;
  return { soll, arbeit, gutschrift, differenz: arbeit + gutschrift - soll };
}

/** F19/F20: Lohnblatt, Beträge in Rappen gerechnet, kaufmännisch gerundet */
export function lohn({ ansatz, korrektur = 0, zulagen = 0, abzuege = 0, modell = "Stundenlohn" }, minuten) {
  const rp = (chf) => Math.round(chf * 100);
  let basisRp;
  if (modell === "Monatslohn") basisRp = rp(ansatz);
  else {
    const zaehler = BigInt(rp(ansatz)) * BigInt(minuten); // Rappen × Minuten, durch 60 teilen
    basisRp = Number((zaehler * 2n + 60n) / 120n); // halbe Rappen aufrunden (alle Werte ≥ 0)
  }
  const bruttoRp = basisRp + rp(korrektur) + rp(zulagen);
  const nettoRp = bruttoRp - rp(abzuege);
  return { minuten, basis: basisRp / 100, brutto: bruttoRp / 100, abzuege: rp(abzuege) / 100, netto: nettoRp / 100 };
}

/** F08: Monatssoll bis heute aus Wochenplänen nachrechnen */
export function monatssoll(plaene, monat, heute, eintritt, abwesenheitsSoll = () => null) {
  const sortiert = [...plaene].sort((a, b) => a.since.localeCompare(b.since));
  let summe = 0;
  for (let tag = monat + "-01"; tag.startsWith(monat) && tag <= heute; tag = plusTage(tag, 1)) {
    if (tag < eintritt) continue;
    const plan = sortiert.filter((p) => p.since <= tag).at(-1);
    if (!plan) continue;
    const minuten = plan.minutes.split(",").map(Number)[wochentag(tag)];
    const sonder = abwesenheitsSoll(tag, minuten);
    summe += sonder ?? minuten;
  }
  return summe;
}

export function perzentil(werte, p) {
  if (!werte.length) return 0;
  const s = [...werte].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.ceil((p / 100) * s.length) - 1)];
}

export const warte = (ms) => new Promise((r) => setTimeout(r, ms));
export const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
