// Zusätzliche Oberflächenfälle (UI-06 … UI-12) für ui-geraete.mjs: Fehlermeldungen, Stempeluhr,
// CSV-Export, Druckansicht, Rollenansichten und schmale/breite Bildschirme.
// Die Oberfläche wird nur bedient. Sollwerte kommen aus der API-Gegenprobe bzw. dem Pflichtenheft, nicht aus der Oberfläche.
import fs from "node:fs";
import path from "node:path";
import { konfig } from "./konfig.mjs";
import { Sitzung } from "./http.mjs";
import { M } from "./kontext.mjs";
import { warte, monatVon, vormonat, uhr, plusTage } from "./werkzeug.mjs";

export const TABS = ["Übersicht", "Arbeitszeiten", "Abwesenheiten", "Monatsauswertung", "Verwaltung", "Personalbüro", "Projektstunden"];
const klicke = (sel) => `(()=>{const b=document.querySelector(${JSON.stringify(sel)}); if(!b) throw new Error('nicht gefunden: '+${JSON.stringify(sel)}); b.click(); return true;})()`;
const setze = (name, wert) => `(()=>{const e=document.querySelector('#editor [name=${JSON.stringify(name)}]'); e.value=${JSON.stringify(String(wert))}; e.dispatchEvent(new Event('input',{bubbles:true})); e.dispatchEvent(new Event('change',{bubbles:true})); return true;})()`;
const istPill = (text) => `[...document.querySelectorAll('.pill')].some(p=>p.textContent.trim()===${JSON.stringify(text)})`;

/** Werkzeug, das ui-geraete.mjs bereitstellt: { cdp, einrichten, anmelden, profil } */
export function uiFaelle(w) {
  const { cdp, einrichten, anmelden, profil } = w;

  async function seiteAls(rolle, p = profil) {
    const seite = await cdp.seite();
    await einrichten(seite, p);
    await anmelden(seite, konfig.konten[rolle]);
    return seite;
  }
  async function zuTab(seite, i) {
    await seite.js(klicke(`nav [data-action=tab][data-id='${i}']`));
    await seite.warteAuf(`document.querySelector('#root h1')?.textContent === ${JSON.stringify(TABS[i])}`);
    await warte(150);
  }
  /** Formular absenden. Liefert die Meldung von Tempus (#formerror) oder die Meldung der Browser-Prüfung. */
  async function absenden(seite) {
    const browser = await seite.js(`(()=>{const f=document.querySelector('#editor'); document.querySelector('#formerror').textContent=''; if (f.checkValidity()) { f.requestSubmit(); return null; } const e=[...f.elements].find(x=>!x.checkValidity()); return (e.name||'')+': '+e.validationMessage; })()`);
    if (browser) return { art: "Browserprüfung", text: browser };
    await seite.warteAuf(`document.querySelector('#formerror').textContent.length > 0 || !document.querySelector('#dialog').open`);
    return { art: "Tempus", text: await seite.js(`document.querySelector('#formerror').textContent`) };
  }
  async function laden(seite, ordner, aktion) {
    fs.mkdirSync(ordner, { recursive: true });
    await cdp.send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: ordner, browserContextId: seite.browserContextId });
    const vorher = new Set(fs.readdirSync(ordner));
    await seite.js(klicke(aktion));
    for (let i = 0; i < 100; i++) {
      const neu = fs.readdirSync(ordner).filter((x) => !vorher.has(x) && !x.endsWith(".crdownload") && x.endsWith(".csv"));
      if (neu.length) { await warte(200); return path.join(ordner, neu[0]); }
      await warte(100);
    }
    throw new Error(`Kein Download nach Klick auf ${aktion}`);
  }
  const csvLesen = (datei) => fs.readFileSync(datei, "utf8").replace(/^\ufeff/, "").split("\r\n").filter(Boolean)
    .map((z) => z.split(";").map((c) => c.replace(/^"|"$/g, "").replace(/""/g, '"')));
  const buchungen = async (api, monat) => JSON.stringify((await api.state(undefined, monat)).entries.map((e) => [e.id, e.day, e.fromMin, e.toMin, e.pause, e.projectId, e.note]));

  async function freierPlantag(api, heute) {
    for (const monat of [monatVon(heute), vormonat(monatVon(heute))]) {
      const st = await api.state(undefined, monat);
      if (st.closed) continue;
      const belegt = new Set(st.entries.map((e) => e.day));
      const d = [...st.days].reverse().find((x) => x.day < heute && x.plan > 0 && !x.kind && !belegt.has(x.day));
      if (d) return d.day;
    }
    throw new Error("Kein freier Testtag gefunden");
  }

  // UI-06 · Verständliche Fehlermeldungen in der Oberfläche, Daten vorher = nachher
  async function fehlermeldungen(ordner, f) {
    const api = new Sitzung(konfig.konten.mitarbeit, "mitarbeit"); await api.anmelden();
    const st0 = await api.state(), tag = await freierPlantag(api, st0.today), note = `${M} UI-06`;
    await api.req("POST", "/api/entries", { day: tag, from: "08:00", to: "12:30", pause: 30, projectId: st0.projects[0].id, note });
    const seite = await seiteAls("mitarbeit");
    try {
      const vorher = await buchungen(api, monatVon(tag));
      const faelle = [
        ["Überschneidung (10:00–11:00 gegen 08:00–12:30)", { day: tag, from: "10:00", to: "11:00", pause: 0 }, /überschneidet/i, "1-ueberschneidung"],
        ["Zu lange Pause (13:00–14:00, 60 min)", { day: tag, from: "13:00", to: "14:00", pause: 60 }, /Pause/, "2-pause-zu-lang"],
        [`Datum in der Zukunft (${plusTage(st0.today, 1)})`, { day: plusTage(st0.today, 1), from: "08:00", to: "09:00", pause: 0 }, /Arbeitstag|Zeitraum|Zukunft/, "3-datum-zukunft"],
        ["Ende vor Beginn (14:00–13:00)", { day: tag, from: "14:00", to: "13:00", pause: 0 }, /Ende.*Beginn/, "4-ende-vor-beginn"],
      ];
      for (const [name, werte, muster, bild] of faelle) {
        await seite.js(klicke(".actions [data-action=entry]"));
        await seite.warteAuf(`document.querySelector('#dialog').open`);
        for (const [n, v] of Object.entries({ ...werte, note: `${note} Fehler` })) await seite.js(setze(n, v));
        const m = await absenden(seite);
        f.pruefe(`${name}: Meldung bezeichnet den Anlass (Q03)`, `Meldung passend zu ${muster}`, `${m.art}: «${m.text}»`, () => muster.test(m.text));
        f.pruefe(`${name}: Dialog bleibt offen, Eingaben erhalten`, `offen, Beginn ${werte.from}`, await seite.js(`(document.querySelector('#dialog').open?'offen':'zu')+', Beginn '+document.querySelector('#editor [name=from]').value`));
        await seite.bild(path.join(ordner, `UI-06-${bild}.png`));
        await seite.js(`document.querySelector('#dialog').close(), true`);
      }
      f.pruefe("Gespeicherte Daten nach allen Fehleingaben unverändert", "identisch", vorher === (await buchungen(api, monatVon(tag))) ? "identisch" : "abweichend");
      f.notiz(`Testtag ${tag}; Ausgangsbuchung 08:00–12:30 per API angelegt; Screenshots UI-06-1 … UI-06-4`);
    } finally {
      for (const e of (await api.state(undefined, monatVon(tag))).entries.filter((x) => x.note?.startsWith(note))) await api.req("DELETE", `/api/entries/${e.id}`);
      await api.abmelden();
    }
  }

  // UI-07 · Stempeluhr starten, verwerfen, starten und nach > 1 Minute buchen
  async function stempeluhr(ordner, f) {
    const api = new Sitzung(konfig.konten.mitarbeit, "mitarbeit"); await api.anmelden();
    const note = `${M} UI-07`;
    if ((await api.state()).timer) throw new Error("Vor dem Test läuft bereits eine Stempeluhr");
    const seite = await seiteAls("mitarbeit");
    const panel = `([...document.querySelectorAll('.panel')].find(p=>p.querySelector('h2')?.textContent==='Stempeluhr')?.innerText||'').replace(/\\n+/g,' · ')`;
    const starten = async () => {
      await seite.js(klicke("[data-action=start]"));
      await seite.warteAuf(`document.querySelector('#dialog').open`);
      await seite.js(setze("note", note));
      await absenden(seite);
      await seite.warteAuf(istPill("Läuft"));
    };
    try {
      f.pruefe("Ausgangszustand", "Stempeluhr · Gestoppt", await seite.js(panel), (s, i) => /Gestoppt/.test(i));
      await starten();
      const t = (await api.state()).timer;
      const anzeige = await seite.js(panel);
      f.pruefe("Anzeige nach Start (Status, Startzeit)", `Läuft · Seit …, ${t ? uhr(t.fromMin) : "?"} Uhr`, anzeige, () => /Läuft/.test(anzeige) && t && anzeige.includes(uhr(t.fromMin)));
      await seite.bild(path.join(ordner, "UI-07-1-uhr-laeuft.png"));
      await seite.js(klicke("[data-action=cancelTimer]"));
      await seite.warteAuf(`document.querySelector('#dialog').open`);
      await seite.bild(path.join(ordner, "UI-07-2-verwerfen-rueckfrage.png"));
      await absenden(seite);
      await seite.warteAuf(istPill("Gestoppt"));
      const nachVerwerfen = await api.state();
      f.pruefe("Verwerfen: keine Uhr, keine Buchung", "Uhr keine, Buchungen 0", `Uhr ${nachVerwerfen.timer ? "läuft" : "keine"}, Buchungen ${nachVerwerfen.entries.filter((e) => e.note === note).length}`);
      await seite.bild(path.join(ordner, "UI-07-3-verworfen.png"));
      const s = new Date().getSeconds(); if (s > 40) await warte((61 - s) * 1000);
      await starten();
      const t2 = (await api.state()).timer;
      await warte(61_000);
      await seite.js(klicke("[data-action=stop]"));
      await seite.warteAuf(`document.querySelector('#dialog').open`);
      await seite.js(setze("pause", 0));
      const m = await absenden(seite);
      await seite.warteAuf(istPill("Gestoppt"));
      const neu = (await api.state()).entries.filter((e) => e.note === note);
      f.pruefe("Ausstempeln nach 61 s erzeugt eine Buchung ab Startzeit", `1 Buchung ${t2?.day} ab ${t2 ? uhr(t2.fromMin) : "?"}, ≥ 1 min`,
        neu.map((e) => `${e.day} ${uhr(e.fromMin)}–${uhr(e.toMin)}`).join("; ") || `keine (${m.text})`,
        () => neu.length === 1 && t2 && neu[0].day === t2.day && neu[0].fromMin === t2.fromMin && neu[0].toMin > neu[0].fromMin);
      await seite.bild(path.join(ordner, "UI-07-4-gebucht.png"));
    } finally {
      const st = await api.state();
      if (st.timer?.note === note) await api.req("DELETE", "/api/timer");
      for (const e of st.entries.filter((x) => x.note === note)) await api.req("DELETE", `/api/entries/${e.id}`);
      await api.abmelden();
    }
  }

  // UI-08 · Persönliche Monatsauswertung als CSV (F12)
  async function csvPersoenlich(ordner, f) {
    const api = new Sitzung(konfig.konten.mitarbeit, "mitarbeit"); await api.anmelden();
    const st = await api.state();
    const seite = await seiteAls("mitarbeit");
    await zuTab(seite, 3);
    await seite.bild(path.join(ordner, "UI-08-monatsauswertung.png"));
    const datei = await laden(seite, path.join(ordner, "downloads"), "[data-action=csv]");
    const [kopf, ...zeilen] = csvLesen(datei);
    f.pruefe("Dateiname", `Tempus-${st.person.login}-${st.month}.csv`, path.basename(datei));
    f.pruefe("Spalten", ["Person", "Monat", "Datum", "Abwesenheit", "Soll (min)", "Arbeit (min)", "Gutschrift (min)", "Differenz (min)", "Saldo (min)"], kopf);
    f.pruefe("Eine Zeile je Kalendertag", st.days.length, zeilen.length);
    f.pruefe("Person und Monat in jeder Zeile", `${st.person.name} / ${st.month}`, [...new Set(zeilen.map((z) => `${z[0]} / ${z[1]}`))].join(", "));
    const bisHeute = zeilen.filter((z) => z[7] !== "");
    const summe = (i) => bisHeute.reduce((a, z) => a + Number(z[i]), 0);
    f.pruefe("Σ Soll, Arbeit, Gutschrift, Differenz (Tage bis heute) = Monatsauswertung", [st.summary.target, st.summary.actual, st.summary.credit, st.summary.delta], [summe(4), summe(5), summe(6), summe(7)]);
    f.pruefe("Saldo der letzten Zeile bis heute = Endsaldo", st.summary.balance, Number(bisHeute.at(-1)?.[8]));
    f.pruefe("Werte als ganze Minuten", "nur ganze Zahlen", zeilen.every((z) => z.slice(4).every((c) => c === "" || /^-?\d+$/.test(c))) ? "nur ganze Zahlen" : "andere Werte");
    f.notiz(`CSV: ${path.relative(path.dirname(ordner), datei)}`);
    await api.abmelden();
  }

  // UI-09 · HR-Stundenliste als CSV (F18), gleichnamige Personen (B-03)
  async function csvHr(ordner, f) {
    const api = new Sitzung(konfig.konten.hr, "hr"); await api.anmelden();
    const st = await api.state();
    const liste = (await api.get(`/api/hr/hours?month=${st.month}`)).body;
    const seite = await seiteAls("hr");
    await zuTab(seite, 5);
    await seite.bild(path.join(ordner, "UI-09-stundenliste.png"));
    const datei = await laden(seite, path.join(ordner, "downloads"), "[data-action=hrCsv]");
    const [kopf, ...zeilen] = csvLesen(datei);
    f.pruefe("Spalten", ["Monat", "Person", "Arbeit min", "Soll min", "Gutschriften min", "Unbezahlt min", "Monatsdifferenz min", "Saldo min", "Monatsstatus"], kopf);
    f.pruefe("Alle bis Monatsende eingetretenen Personen", liste.length, zeilen.length);
    const soll = liste.map((x) => [st.month, x.name, x.sum.actual, x.sum.target, x.sum.credit, x.unpaid, x.sum.delta, x.sum.balance, x.closed ? "Abgeschlossen" : "Offen"].map(String));
    const abw = zeilen.filter((z, i) => JSON.stringify(z) !== JSON.stringify(soll[i]));
    f.pruefe("Werte = HR-Stundenliste der API", "alle Zeilen gleich", abw.length ? `${abw.length} Zeilen abweichend: ${abw.slice(0, 3).map((z) => z[1]).join(", ")}` : "alle Zeilen gleich");
    const zaehl = {};
    for (const z of zeilen) zaehl[z[1]] = (zaehl[z[1]] ?? 0) + 1;
    const doppelt = Object.entries(zaehl).filter(([, n]) => n > 1).map(([k, n]) => `${k} (${n}×)`);
    f.pruefe("Jede Person in der CSV eindeutig erkennbar (Nachtest B-03)", "keine gleichlautenden Zeilen", doppelt.length ? doppelt.join(", ") : "keine gleichlautenden Zeilen", () => doppelt.length === 0);
    f.notiz(`CSV: ${path.relative(path.dirname(ordner), datei)}`);
    await api.abmelden();
  }

  // UI-10 · Druckansicht Monatsauswertung, Stundenliste und Lohnblatt als PDF (F12, F18, F21)
  async function druck(ordner, f) {
    const sichtbar = (sel) => `(()=>{const e=document.querySelector(${JSON.stringify(sel)}); return !!e && getComputedStyle(e).display!=='none';})()`;
    const drucken = async (seite, aktion, datei) => {
      await seite.js(`window.__druck=[]; window.print=()=>window.__druck.push(document.body.dataset.print); true`);
      await seite.js(klicke(`[data-action=${aktion}]`));
      const modus = await seite.js(`window.__druck.join(',')`);
      await seite.s("Emulation.setEmulatedMedia", { media: "print" });
      const pdf = await seite.s("Page.printToPDF", { printBackground: true, preferCSSPageSize: true });
      fs.writeFileSync(path.join(ordner, datei), Buffer.from(pdf.data, "base64"));
      return modus;
    };
    const ende = async (seite) => seite.s("Emulation.setEmulatedMedia", { media: "" });
    // Mitarbeit: Monatsauswertung
    const api = new Sitzung(konfig.konten.mitarbeit, "mitarbeit"); await api.anmelden();
    const st = await api.state();
    const m = await seiteAls("mitarbeit");
    await zuTab(m, 3);
    const modus = await drucken(m, "print", "UI-10-1-monatsauswertung.pdf");
    f.pruefe("Monatsauswertung: Druck über den Browser ausgelöst", "report", modus);
    f.pruefe("Druckansicht ohne Navigation und Schaltflächen", "Navigation aus, Kopfzeile an", `Navigation ${await m.js(sichtbar(".side")) ? "an" : "aus"}, Kopfzeile ${await m.js(sichtbar(".report-head")) ? "an" : "aus"}`);
    const kopf = await m.js(`document.querySelector('.report-head').textContent`);
    f.pruefe("Kopfzeile des Ausdrucks nennt Person und Monat (Q03)", `Tempus · ${st.person.name} · ${st.month}`, kopf, () => kopf.includes(st.person.name) && kopf.includes(st.month));
    const titel = await m.js(`document.querySelector('.eyebrow').textContent`);
    f.notiz(`Überschrift im Ausdruck: «${titel}»; Kopfzeile: «${kopf}»`);
    await m.bild(path.join(ordner, "UI-10-1-monatsauswertung-druck.png"));
    await ende(m); await api.abmelden();
    // HR: Stundenliste und Lohnblatt der Teilzeit-Person
    const hrApi = new Sitzung(konfig.konten.hr, "hr"); await hrApi.anmelden();
    const pid = (await hrApi.state()).people.find((p) => p.login === konfig.konten.teilzeit).id;
    const slip = (await hrApi.get(`/api/hr/slip/${pid}?month=${st.month}`)).body.slip;
    const h = await seiteAls("hr");
    await zuTab(h, 5);
    await h.js(`(()=>{const s=document.querySelector('#person'); s.value=${JSON.stringify(String(pid))}; s.dispatchEvent(new Event('change',{bubbles:true})); return true;})()`);
    await h.warteAuf(`[...document.querySelectorAll('.hr-slip h2')].some(x=>x.textContent.includes(${JSON.stringify(slip?.person ?? "Lohnblatt")}))`);
    f.pruefe("Stundenliste: Druck ausgelöst", "hours", await drucken(h, "printHours", "UI-10-2-stundenliste.pdf"));
    f.pruefe("Stundenliste im Druck: Liste an, Lohnblatt aus", "Liste an, Lohnblatt aus", `Liste ${await h.js(sichtbar(".hr-hours")) ? "an" : "aus"}, Lohnblatt ${await h.js(sichtbar(".hr-slip")) ? "an" : "aus"}`);
    await ende(h);
    if (slip) {
      f.pruefe("Lohnblatt: Druck/PDF ausgelöst", "slip", await drucken(h, "printSlip", "UI-10-3-lohnblatt.pdf"));
      const text = await h.js(`document.querySelector('.hr-slip').innerText`);
      f.pruefe("Lohnblatt im Druck: nur Lohnblatt, mit Arbeitgeber, Person, Monat, Auszahlung, bearbeitender Person (F21)",
        `Liste aus; enthält ${slip.eingabe.arbeitgeber}, ${slip.person}, ${slip.monat}, Auszahlungsbetrag, ${slip.erstelltVon}`,
        `Liste ${await h.js(sichtbar(".hr-hours")) ? "an" : "aus"}; ${["arbeitgeber", "person", "monat", "auszahlung", "erstelltVon"].filter((k, i) => text.includes([slip.eingabe.arbeitgeber, slip.person, slip.monat, "Auszahlungsbetrag", slip.erstelltVon][i])).length}/5 Angaben gefunden`,
        (s, i) => i.startsWith("Liste aus; 5/5"));
      await h.bild(path.join(ordner, "UI-10-3-lohnblatt-druck.png"));
      await ende(h);
    } else f.notiz(`Kein Lohnblatt für ${konfig.konten.teilzeit} im ${st.month}: Lohnblatt-Druck nicht geprüft (erst nach AB-06 vorhanden)`);
    await hrApi.abmelden();
  }

  // UI-11 · Rollenansichten: Navigation und sichtbare Daten je Rolle
  async function rollenansichten(ordner, f) {
    const admin = new Sitzung(konfig.konten.administration, "administration"); await admin.anmelden();
    const ast = await admin.state();
    const alle = ast.projects.map((p) => p.name).sort();
    const plId = ast.people.find((p) => p.login === konfig.konten.projektleitung).id;
    const eigene = ast.projects.filter((p) => p.leadId === plId).map((p) => p.name).sort();
    const soll = {
      mitarbeit: { nav: [0, 1, 2, 3], person: false },
      projektleitung: { nav: [0, 1, 2, 3, 6], person: false, projekte: eigene },
      entwicklungsleitung: { nav: [0, 1, 2, 3, 6], person: false, projekte: alle },
      hr: { nav: [0, 1, 2, 3, 5], person: true },
      administration: { nav: [0, 1, 2, 3, 4, 5, 6], person: true, projekte: alle },
    };
    for (const [rolle, x] of Object.entries(soll)) {
      const seite = await seiteAls(rolle);
      const nav = await seite.js(`[...document.querySelectorAll('nav [data-action=tab]')].map(b=>b.textContent.trim())`);
      f.pruefe(`${rolle} (${konfig.konten[rolle]}): Navigation`, x.nav.map((i) => TABS[i]), nav);
      const auswahl = await seite.js(`!!document.querySelector('#person')`);
      f.pruefe(`${rolle}: Personenauswahl (fremde Journale)`, x.person ? "vorhanden" : "keine", auswahl ? `vorhanden (${await seite.js(`document.querySelectorAll('#person option').length`)} Personen)` : "keine", (s, i) => i.startsWith(s));
      await seite.bild(path.join(ordner, `UI-11-${rolle}-1-uebersicht.png`));
      if (x.projekte) {
        await zuTab(seite, 6);
        const namen = (await seite.js(`[...document.querySelector('#view .panel').querySelectorAll('tbody tr td:first-child')].map(td=>td.textContent.trim())`)).sort();
        f.pruefe(`${rolle}: Projekte in «Projektstunden»`, x.projekte, namen);
        await seite.bild(path.join(ordner, `UI-11-${rolle}-2-projektstunden.png`));
      }
      if (rolle === "hr") { await zuTab(seite, 5); await seite.bild(path.join(ordner, "UI-11-hr-2-personalbuero.png")); }
      if (rolle === "administration") { await zuTab(seite, 4); await seite.bild(path.join(ordner, "UI-11-administration-3-verwaltung.png")); }
    }
    await admin.abmelden();
  }

  // UI-12 · Schmale und breite Bildschirme (Q03)
  async function bildschirme(ordner, f) {
    const api = new Sitzung(konfig.konten.mitarbeit, "mitarbeit"); await api.anmelden();
    const st = await api.state();
    for (const p of [{ name: "Smartphone klein 320×640", breite: 320, hoehe: 640, dpr: 2, mobil: true, kurz: "320" }, { name: "Tablet 768×1024", breite: 768, hoehe: 1024, dpr: 2, mobil: true, kurz: "768" }]) {
      const seite = await seiteAls("mitarbeit", p);
      for (const i of [0, 1, 3]) {
        if (i) await zuTab(seite, i);
        const m = await seite.js(`({innen: innerWidth, inhalt: document.documentElement.scrollWidth, text: document.querySelector('#root').innerText})`);
        f.pruefe(`${p.name}, ${TABS[i]}: kein horizontales Scrollen der Seite`, `Inhalt ≤ ${m.innen} px`, `${m.inhalt} px`, () => m.inhalt <= m.innen + 1);
        if (i === 0) f.pruefe(`${p.name}: Person und Monat sichtbar`, `${st.person.name} · Monat`, m.text.toUpperCase().includes(st.person.name.toUpperCase()) && /20\d\d/.test(m.text) ? `${st.person.name} · Monat sichtbar` : "fehlt", (s, x) => x !== "fehlt");
        await seite.bild(path.join(ordner, `UI-12-${p.kurz}-${i}.png`));
      }
    }
    await api.abmelden();
  }

  const basis = { prio: 2, methode: "Oberflächentest headless (Chrome DevTools-Protokoll), Screenshots, API-Gegenprobe" };
  return [
    { ...basis, id: "UI-06", risiko: "R4 Fehleingaben", prio: 2, anforderung: "F02, F03, Q03", rolle: "Mitarbeit", titel: "Fehlermeldungen im Dialog «Zeit erfassen»: Überschneidung, zu lange Pause, Datum in der Zukunft, Ende vor Beginn",
      ausgang: "Buchung 08:00–12:30 an einem freien Plantag (per API angelegt)", soll: "Je Fall: Meldung im Dialog bezeichnet den Anlass (Überschneidung / Pause / Arbeitstag-Zeitraum / Ende-Beginn); Dialog bleibt mit Eingaben offen; gespeicherte Buchungen vorher = nachher", run: fehlermeldungen },
    { ...basis, id: "UI-07", risiko: "R3 Zeiterfassung", prio: 1, anforderung: "F04, Q03", rolle: "Mitarbeit", titel: "Stempeluhr in der Oberfläche: einstempeln, verwerfen, einstempeln und nach 61 s Zeit buchen",
      ausgang: "keine laufende Uhr", soll: "Status «Gestoppt» → nach Start «Läuft» mit Startzeit; Verwerfen mit Rückfrage → «Gestoppt», keine Buchung; nach 61 s «Zeit buchen» → genau eine Buchung ab Startzeit", run: stempeluhr },
    { ...basis, id: "UI-08", risiko: "R1 Abrechnung", prio: 1, anforderung: "F12", rolle: "Mitarbeit", titel: "Monatsauswertung als CSV exportieren und gegen die Monatsauswertung prüfen",
      ausgang: "laufender Monat der Mitarbeit", soll: "Datei Tempus-<login>-<Monat>.csv, 9 Spalten in Minuten, eine Zeile je Kalendertag; Σ Soll/Arbeit/Gutschrift/Differenz bis heute = Monatsauswertung (API); letzter Saldo = Endsaldo", run: csvPersoenlich },
    { ...basis, id: "UI-09", risiko: "R1 Abrechnung", prio: 1, anforderung: "F18, Q03", rolle: "HR", titel: "HR-Stundenliste als CSV exportieren und gegen die Stundenliste prüfen",
      ausgang: "laufender Monat, alle Personen", soll: "Eine Zeile je Person mit denselben Werten wie /api/hr/hours; jede Person eindeutig erkennbar", run: csvHr },
    { ...basis, id: "UI-10", risiko: "R1 Abrechnung", prio: 2, anforderung: "F12, F18, F21, Q03", rolle: "Mitarbeit, HR", titel: "Druckansicht: Monatsauswertung, Stundenliste und Lohnblatt als PDF über den Browser",
      ausgang: "laufender Monat; Lohnblatt-Entwurf der Teilzeit-Person (aus AB-06)", soll: "Druck wird ausgelöst; im Druck keine Navigation; Kopfzeile nennt Person und Monat; Stundenliste ohne Lohnblatt und umgekehrt; Lohnblatt mit Arbeitgeber, Person, Monat, Auszahlungsbetrag, bearbeitender Person; PDF-Datei erzeugt", run: druck },
    { ...basis, id: "UI-11", risiko: "R2 Rollenrechte", prio: 1, anforderung: "F15, Q02, Q03, Rollenbeschreibung", rolle: "alle fünf Rollen", titel: "Rollenansichten: Navigation, Personenauswahl und sichtbare Projekte je Rolle",
      ausgang: "Testkonten je Rolle (daten/testdaten.json); Projektleitungen laut Administration", soll: "Mitarbeit: 4 Bereiche, keine Personenauswahl; Projektleitung: + Projektstunden nur eigene Projekte; Entwicklungsleitung: + Projektstunden alle; HR: + Personalbüro, Personenauswahl; Administration: alle 7 Bereiche, alle Projekte", run: rollenansichten },
    { ...basis, id: "UI-12", risiko: "R3 Zeiterfassung", prio: 2, anforderung: "Q03", rolle: "Mitarbeit", titel: "Schmale und breite Bildschirme: Smartphone 320 px und Tablet 768 px",
      ausgang: "laufender Monat", soll: "Übersicht, Arbeitszeiten, Monatsauswertung ohne horizontales Scrollen der Seite; Person und Monat sichtbar", run: bildschirme },
  ];
}
