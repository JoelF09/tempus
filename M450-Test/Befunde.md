# Befunde Tempus 1.1.0

Gefunden durch Gruppe 1 (INA3b). Erstmals am 10.12.2026, im neu aufgesetzten Fork am 11.12.2026 mit denselben Testfällen bestätigt. Testobjekt: Tempus 1.1.0, Quellstand `009b57c`; die auf `g01.ina3b.gbssg.ch` ausgelieferte Oberfläche ist per SHA-256 identisch mit dem Repository.
Die Anwendung wurde nicht verändert. Alle Befunde sind mit dem genannten Testfall reproduzierbar (`node run.mjs --nur <ID>` bzw. `node ui-geraete.mjs`).

| Nr | Titel | Schweregrad | Risiko | Testfall | Status |
|---|---|---|---|---|---|
| B-01 | HR kann das eigene Lohnblatt erstellen, ändern und wieder öffnen | hoch | R2 Rollenrechte / R1 Abrechnung | RR-08 | offen, Rückfrage A3 |
| B-02 | Anmeldung bei gleichzeitiger Nutzung sehr langsam (p95 ≈ 11.5 s) | mittel | R5 Gleichzeitige Nutzung | LT-04, LT-01 | offen |
| B-03 | Gleichnamige Personen in der Personenauswahl nicht unterscheidbar | mittel | R1 Abrechnung / R2 | UI-04 | offen |
| B-04 | Text statt Zahl wird ohne verständliche Meldung abgewiesen | gering | R4 Fehleingaben | FE-13 | offen |

---

## B-01 · HR kann das eigene Lohnblatt erstellen, ändern und wieder öffnen

* **Schweregrad:** hoch (Funktionstrennung bei Löhnen verletzt; Selbstbegünstigung möglich). Früh an die Auftraggeberschaft melden.
* **Anforderung:** Pflichtenheft, Rollen: Die Administration nutzt alle HR-Funktionen «einschliesslich der Bearbeitung eigener HR-Vorgänge»; F10 «Für eigene HR-Anträge entscheidet die Administration». Daraus folgt (Annahme A3), dass HR eigene HR-Vorgänge nicht selbst bearbeitet. Bei Anträgen (RR-06) und Monatsabschluss (RR-07) setzt Tempus das korrekt um, beim Lohnblatt nicht.
* **Testdaten / Rolle:** `elena.rossi` (HR) auf g01, `hr` (Elena Rossi) lokal; Monat 2026-12.
* **Schritte:**
  1. Als HR anmelden.
  2. Personalbüro → Person «Elena Rossi», Monat Dezember 2026 → Lohnblatt erfassen und speichern.
     API-Variante: `PUT /api/hr/slip/{eigene ID}?month=2026-12` mit gültigem Lohnblatt (Kopfzeile `X-Tempus: 1`).
* **Soll:** HTTP 403 «Für diese Aktion fehlt die Berechtigung», kein Lohnblatt gespeichert.
* **Ist:** HTTP 204, Lohnblatt gespeichert, «erstellt von Elena Rossi», Zeitstempel aktualisiert. Server g01 und lokal identisch.
* **Nachweis:** `ergebnisse/20261211_075800_g01/protokoll.md` (RR-08), `ergebnisse/20261211_080006_lokal/protokoll.md` (RR-08).
* **Hinweis für die Entwicklung:** In `Personalbuero.cs` prüfen `SaveSlip` und `ReopenSlip` nur die HR-Rolle, nicht die Regel «nicht für sich selbst», die für Anträge und Abschlüsse umgesetzt ist.
* **Spur auf dem Server:** Lohnblatt-Entwurf Dezember 2026 für `elena.rossi` (Bemerkung `M450-AUTO RR-08 Selbstbearbeitung`, Ansatz 0.00, Netto 0.00). Lässt sich über die API nicht löschen.

## B-02 · Anmeldung bei gleichzeitiger Nutzung sehr langsam

* **Schweregrad:** mittel (betrifft den Arbeitsbeginn aller Mitarbeitenden; nach der Anmeldung ist Tempus schnell).
* **Anforderung:** offene Abnahmegrösse im Pflichtenheft; Soll gemäss Annahme A1: 20 gleichzeitige Anmeldungen p95 ≤ 3 000 ms.
* **Schritte:** `node run.mjs --nur LT-04` meldet 20 Konten gleichzeitig an und misst jede Antwort.
* **Soll:** p95 ≤ 3 000 ms, alle Anmeldungen erfolgreich.
* **Ist (g01, 11.12.2026):** alle 20 erfolgreich, aber p50 6 005 ms, p95 11 474 ms, max 11 597 ms. Einzelanmeldung ohne Last 590 ms. Im Lauf LT-01 (Anmeldung der Lastkonten) ebenso p95 11 412 ms. Am 10.12.2026 in drei Läufen p95 10.4–11.5 s.
* **Gegenprobe lokal (Testrechner):** 20 gleichzeitige Anmeldungen p95 177 ms (`ergebnisse/20261211_080006_lokal/`, LT-04). Das Verhalten hängt also stark von der Rechenleistung des Servers ab.
* **Vermutete Ursache:** Passwortprüfung mit PBKDF2 (Q01) ist bewusst rechenintensiv; der Testserver verarbeitet die Prüfungen offenbar weitgehend nacheinander.
* **Einordnung:** Nach der Anmeldung erfüllt Tempus das Soll deutlich (LT-01, 20 Personen: Lesen p95 148 ms, Schreiben p95 208 ms, 0 Fehler). Vor der Einführung muss die Anmeldespitze auf der produktiven Hardware gemessen werden.
* **Nachweis:** `ergebnisse/20261211_075800_g01/protokoll.md` (LT-01, LT-04).

## B-03 · Gleichnamige Personen in der Personenauswahl nicht unterscheidbar

* **Schweregrad:** mittel (Verwechslung bei Monatsabschluss, Antrag oder Lohnblatt führt zu falscher Abrechnung einer Person).
* **Anforderung:** Q03 «Ansichten zeigen Person und Monat»; Auftraggeber: Monatsabrechnungen müssen stimmen.
* **Testdaten:** Server g01 enthält «Martina Müller» und «Stefan Meier» je zweimal (unterschiedliche Konten und Pensen).
* **Schritte:** Als `elena.rossi` (HR) anmelden → Auswahlfeld «Person» öffnen.
* **Soll:** Jede Person eindeutig erkennbar (z. B. Name mit Login oder Pensum).
* **Ist:** Auswahl mit 50 Einträgen zeigt nur den Namen; «Martina Müller (2×)» und «Stefan Meier (2×)» erscheinen identisch. Dieselben Namen erscheinen auch in HR-Stundenliste und Projektbericht.
* **Nachweis:** `ergebnisse/20261211_080744_g01_ui/UI-04-personenauswahl.png` und `protokoll.md` (UI-04, headless); im Chrome auf g01 `ui/screenshots/g01/G-UI-04-1 … G-UI-04-3` (zwei verschiedene «Martina Müller» mit Saldo −70:14 bzw. −87:50, Doppel in der HR-Stundenliste) und `G-UI-05-1` (Doppel im Projektbericht). Lokal (Demodaten ohne Namensdoppel) bestanden.

## B-04 · Text statt Zahl wird ohne verständliche Meldung abgewiesen

* **Schweregrad:** gering (über die Oberfläche nicht erreichbar, weil das Feld «Pause» nur Zahlen annimmt; betrifft Schnittstellen und andere Clients).
* **Anforderung:** Q03 «Bei ungültigen Eingaben bezeichnet die Meldung den Anlass».
* **Schritte:** `POST /api/entries` mit `"pause": "dreissig"`.
* **Soll:** HTTP 400 mit Meldung, die das Feld «Pause» nennt; gespeicherte Daten unverändert.
* **Ist:** HTTP 400 **ohne** Meldungstext, auf g01 und lokal (am 10.12.2026 lokal noch die allgemeine Meldung «Eingabe konnte nicht gelesen werden.», die das Feld ebenfalls nicht nennt). Gespeicherte Daten blieben unverändert (Prüfschritt bestanden).
* **Nachweis:** `ergebnisse/20261211_075800_g01/protokoll.md` (FE-13), `http-log.jsonl`; lokal `ergebnisse/20261211_080006_lokal/`.
