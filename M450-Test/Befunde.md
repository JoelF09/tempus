# Befunde Tempus 1.1.0

Gefunden durch Gruppe 1 (INA3b). Erstmals am 10.12.2026, am 11.12.2026 im neu aufgesetzten Fork bestätigt, am **19.12.2026 im Gesamttest nachgetestet** (Quellstand `bc47d2c`; die Anwendung ist seit dem 11.12.2026 unverändert, die auf `g01.ina3b.gbssg.ch` ausgelieferte Oberfläche ist per SHA-256 identisch mit dem Repository).
Die Anwendung wurde nicht verändert. Alle Befunde sind mit dem genannten Testfall reproduzierbar (`node run.mjs --nur <ID>` bzw. `node ui-geraete.mjs --nur <ID>`).

| Nr | Titel | Schweregrad | Risiko | Testfall | Status nach Nachtest 19.12.2026 |
|---|---|---|---|---|---|
| B-01 | HR kann das eigene Lohnblatt erstellen, ändern und wieder öffnen | hoch | R2 Rollenrechte / R1 Abrechnung | RR-08, RR-12 | **offen** (bestätigt auf g01 und lokal; RR-12 zeigt zusätzlich die Wiederöffnung des eigenen definitiven Lohnblatts), Rückfrage A3 weiterhin offen |
| B-02 | Anmeldung bei gleichzeitiger Nutzung sehr langsam (p95 ≈ 10.4–11.0 s) | mittel | R5 Gleichzeitige Nutzung | LT-04, LT-01 | **offen** (drei Läufe auf g01) |
| B-03 | Gleichnamige Personen in Personenauswahl, HR-Stundenliste und CSV nicht unterscheidbar | mittel | R1 Abrechnung / R2 | UI-04, UI-09 | **offen** (UI-09 zeigt die Doppel auch im CSV-Export) |
| B-04 | Text statt Zahl wird ohne verständliche Meldung abgewiesen | gering | R4 Fehleingaben | FE-13 | **offen** |
| B-05 | Uhr des Testservers g01 geht 222 s vor: Stempeluhr, Zukunftsprüfung und Änderungsprotokoll mit falscher Zeit | mittel (Betrieb) | R3 Zeiterfassung | AN-08 | **neu** 19.12.2026 |
| B-06 | Gleiche Meldung für «Datum in der Zukunft» und «Datum vor Eintritt» | gering | R4 Fehleingaben | UI-06, FE-05, FE-18 | **neu** 19.12.2026 |

Kein Befund ist *kritisch* im Sinne des Testkonzepts (keine falsche Abrechnung, kein Zugriff auf fremde Daten, kein Datenverlust nachgewiesen). B-01 betrifft die eigenen Lohndaten der HR-Person und ist deshalb *hoch*.

---

## B-01 · HR kann das eigene Lohnblatt erstellen, ändern und wieder öffnen

* **Schweregrad:** hoch (Funktionstrennung bei Löhnen verletzt; Selbstbegünstigung möglich). Früh an die Auftraggeberschaft melden.
* **Anforderung:** Pflichtenheft, Rollen: Die Administration nutzt alle HR-Funktionen «einschliesslich der Bearbeitung eigener HR-Vorgänge»; F10 «Für eigene HR-Anträge entscheidet die Administration». Daraus folgt (Annahme A3), dass HR eigene HR-Vorgänge nicht selbst bearbeitet. Bei Anträgen (RR-06) und Monatsabschluss (RR-07) setzt Tempus das korrekt um, beim Lohnblatt nicht.
* **Testdaten / Rolle:** `elena.rossi` (HR) auf g01, `hr` (Elena Rossi) lokal; Monat 2026-12 (RR-08) bzw. 2026-11 (RR-12, lokal: Administration schliesst 2026-10 und 2026-11 der HR-Person ab und speichert das Lohnblatt 2026-11 definitiv).
* **Schritte:**
  1. Als HR anmelden.
  2. Personalbüro → Person «Elena Rossi», Monat Dezember 2026 → Lohnblatt erfassen und speichern.
     API-Variante: `PUT /api/hr/slip/{eigene ID}?month=2026-12` mit gültigem Lohnblatt (Kopfzeile `X-Tempus: 1`).
  3. (RR-12, lokal) Eigenes definitives Lohnblatt 2026-11 wieder öffnen: `POST /api/hr/slip/{eigene ID}/reopen?month=2026-11`.
* **Soll:** HTTP 403 «Für diese Aktion fehlt die Berechtigung», kein Lohnblatt gespeichert bzw. definitives Lohnblatt bleibt definitiv.
* **Ist 19.12.2026:** RR-08: HTTP 204, Lohnblatt gespeichert, «erstellt von Elena Rossi», Stand aktualisiert (g01 und lokal). RR-12: HTTP 204, Lohnblatt danach `definitiv=false`, «bearbeitet von Elena Rossi» (lokal).
* **Nachtest:** `ergebnisse/20261219_184613_g01/protokoll.md` (RR-08), `ergebnisse/20261219_190036_lokal/protokoll.md` (RR-08, RR-12); zusätzlich bestätigt in `20261219_182228_g01`, `20261219_182337_g01`, `20261219_182111_lokal`. Erstnachweis 11.12.: `ergebnisse/20261211_075800_g01/`, `20261211_080006_lokal/`. Gegenprobe: RR-13 (Administration entscheidet eigenen Antrag) bestanden.
* **Hinweis für die Entwicklung:** In `Personalbuero.cs` prüfen `SaveSlip` und `ReopenSlip` nur die HR-Rolle, nicht die Regel «nicht für sich selbst», die für Anträge und Abschlüsse mit `Manages` (`Journal.cs`) umgesetzt ist. Dieselbe Prüfung wie beim Monatsabschluss ergänzen.
* **Spur auf dem Server:** Lohnblatt-Entwurf Dezember 2026 für `elena.rossi` (Bemerkung `M450-AUTO RR-08 Selbstbearbeitung`, Ansatz 0.00, Netto 0.00). Lässt sich über die API nicht löschen.

## B-02 · Anmeldung bei gleichzeitiger Nutzung sehr langsam

* **Schweregrad:** mittel (betrifft den Arbeitsbeginn aller Mitarbeitenden; nach der Anmeldung ist Tempus schnell).
* **Anforderung:** offene Abnahmegrösse im Pflichtenheft; Soll gemäss Annahme A1: 20 gleichzeitige Anmeldungen p95 ≤ 3 000 ms.
* **Schritte:** `node run.mjs --nur LT-04` meldet 20 Konten gleichzeitig an und misst jede Antwort.
* **Soll:** p95 ≤ 3 000 ms, alle Anmeldungen erfolgreich.
* **Ist (g01, 19.12.2026, drei Läufe):**

  | Lauf | Einzelanmeldung | p50 | p95 | max | erfolgreich |
  |---|---|---|---|---|---|
  | `20261219_182228_g01` | 545 ms | 5 506 ms | 10 998 ms | 11 091 ms | 20/20 |
  | `20261219_182337_g01` | 618 ms | 7 134 ms | 10 408 ms | 10 956 ms | 20/20 |
  | `20261219_184613_g01` | 525 ms | 5 483 ms | 10 886 ms | 10 988 ms | 20/20 |

  Auch die gleichzeitige Anmeldung der Lastkonten in LT-01 lag bei p95 10 392–10 917 ms.
* **Gegenprobe lokal (Testrechner):** p95 218 ms (`20261219_182111_lokal`) bzw. 65 ms (`20261219_190036_lokal`). Das Verhalten hängt stark von der Rechenleistung des Servers ab.
* **Vermutete Ursache:** Passwortprüfung mit PBKDF2-SHA256, 210 000 Iterationen (Q01), ist bewusst rechenintensiv; der Testserver verarbeitet die Prüfungen offenbar weitgehend nacheinander.
* **Einordnung:** Nach der Anmeldung erfüllt Tempus das Soll (LT-01 auf g01, 20 Personen × 3 Durchgänge: Lesen p95 298 / 838 / 1 079 ms, Schreiben p95 216 / 811 / 871 ms, 0 Fehler, in den drei Läufen). Vor der Einführung muss die Anmeldespitze auf der produktiven Hardware gemessen werden.
* **Nachtest:** weiterhin offen (Werte vom 11.12.: p95 11 474 ms).
* **Hinweis für die Entwicklung:** Anmeldespitze auf Zielhardware messen; falls nötig Hash-Prüfung parallelisieren bzw. Ressourcen des Hosts erhöhen. Die Iterationszahl nicht ohne Sicherheitsbewertung senken.

## B-03 · Gleichnamige Personen nicht unterscheidbar (Auswahl, Stundenliste, CSV)

* **Schweregrad:** mittel (Verwechslung bei Monatsabschluss, Antrag oder Lohnblatt führt zu falscher Abrechnung einer Person).
* **Anforderung:** Q03 «Ansichten zeigen Person und Monat»; F18 CSV für Excel; Auftraggeber: Monatsabrechnungen müssen stimmen.
* **Testdaten:** Server g01 enthält «Martina Müller» und «Stefan Meier» je zweimal (unterschiedliche Konten und Pensen).
* **Schritte:** Als `elena.rossi` (HR) anmelden → Auswahlfeld «Person» öffnen; Personalbüro → Stundenliste → «Stundenliste als CSV».
* **Soll:** Jede Person eindeutig erkennbar (z. B. Name mit Login oder Pensum), auch im CSV.
* **Ist 19.12.2026:** Auswahl mit 50 Einträgen zeigt nur den Namen; «Martina Müller (2×)» und «Stefan Meier (2×)» erscheinen identisch (UI-04). Die exportierte Datei `HR-Stunden-2026-12.csv` enthält 50 Zeilen mit denselben Werten wie die API, aber nur die Spalte «Person» mit dem Namen; die vier Zeilen der Namensdoppel sind nicht zuzuordnen (UI-09).
* **Nachtest:** `ergebnisse/20261219_184907_g01_ui/` (UI-04-personenauswahl.png, UI-09, `downloads/HR-Stunden-2026-12.csv`), ebenso `20261219_182545_g01_ui/`. Lokal (Demodaten ohne Namensdoppel) bestanden (`20261219_183929_lokal_ui`). Erstnachweis 11.12.: `ui/screenshots/g01/G-UI-04-1 … 3`.
* **Hinweis für die Entwicklung:** In Personenauswahl (`tempus.js`), HR-Liste und `hrCsv()` zusätzlich Login oder Personalnummer ausgeben.

## B-04 · Text statt Zahl wird ohne verständliche Meldung abgewiesen

* **Schweregrad:** gering (über die Oberfläche nicht erreichbar, weil das Feld «Pause» nur Zahlen annimmt; betrifft Schnittstellen und andere Clients).
* **Anforderung:** Q03 «Bei ungültigen Eingaben bezeichnet die Meldung den Anlass».
* **Schritte:** `POST /api/entries` mit `"pause": "dreissig"`.
* **Soll:** HTTP 400 mit Meldung, die das Feld «Pause» nennt; gespeicherte Daten unverändert.
* **Ist 19.12.2026:** HTTP 400 **ohne** Meldungstext, auf g01 und lokal. Gespeicherte Daten blieben unverändert (Prüfschritt bestanden).
* **Nachtest:** `ergebnisse/20261219_184613_g01/protokoll.md`, `20261219_190036_lokal/protokoll.md` (FE-13), Rohdaten in `http-log.jsonl`.
* **Hinweis für die Entwicklung:** Fehler beim Lesen des JSON-Körpers abfangen und eine Meldung mit Feldname zurückgeben.

## B-05 · Uhr des Testservers g01 geht 222 s vor

* **Schweregrad:** mittel für den Betrieb (Dauer der Buchungen stimmt, aber Start- und Endzeiten der Stempeluhr, die Prüfung «Ende höchstens jetzt» und die Zeitstempel im Änderungsprotokoll sind um rund 4 Minuten verschoben). Vermutlich Konfiguration des Testservers (fehlende Zeitsynchronisation), kein Fehler im Quellcode; lokal stimmt die Zeit.
* **Anforderung:** F02 «Ende höchstens bei der aktuellen Uhrzeit», F04 «Buchung ab der gespeicherten Startzeit», F17 «Zeitpunkt».
* **Testdaten / Rolle:** `nora.keller` (Mitarbeit) auf g01; Testrechner mit Windows-Zeitdienst (NTP, `time.windows.com`; Zeit des Testrechners am 19.12. zusätzlich gegen eine öffentliche Zeitquelle verglichen).
* **Schritte:** `node run.mjs --nur AN-08` vergleicht die HTTP-Kopfzeile `Date` mit der Uhr des Testrechners, startet die Stempeluhr und vergleicht deren Startzeit mit der Schweizer Ortszeit, verwirft die Uhr wieder.
* **Soll:** Abweichung ≤ 60 s; Startzeit der Stempeluhr = Ortszeit ± 1 min.
* **Ist 19.12.2026:** g01: Abweichung **+222 s** (Server 18:59:05Z, Referenz 18:55:23Z); Stempeluhr-Start 19:59 statt 19:55 (+4 min). Lokal: −1 s, +0 min.
  Beobachtung im Chrome (19.12., als Mitarbeit): Stempeluhr «Seit 19.12.2026, 19:57 Uhr», während die Uhr des Testrechners 19:53:49 zeigte (`ui/screenshots/g01-20261219/G2-UI-07-2-uhr-laeuft.jpg`); Änderungsprotokoll «19:57:43 Stempeluhr verworfen».
* **Nachweis:** `ergebnisse/20261219_185517_g01/protokoll.md` (AN-08), Gegenprobe lokal `ergebnisse/20261219_185517_lokal/` und `20261219_190036_lokal/` (−1 s, +0 min).
* **Hinweis für Entwicklung und Betrieb:** Zeitsynchronisation (NTP) auf dem Host einrichten und als Betriebsvoraussetzung dokumentieren; in Tempus ist keine Änderung nötig.

## B-06 · Gleiche Meldung für «Datum in der Zukunft» und «Datum vor Eintritt»

* **Schweregrad:** gering (Bedienbarkeit; die Eingabe wird korrekt abgewiesen, gespeicherte Daten bleiben unverändert).
* **Anforderung:** Q03 «Bei ungültigen Eingaben bezeichnet die Meldung den Anlass».
* **Schritte:** «Zeit erfassen» → Arbeitstag 21.12.2026 (übermorgen) bzw. ein Tag vor dem Eintritt → Speichern.
* **Soll:** Meldung nennt den Anlass, z. B. «Der Arbeitstag liegt in der Zukunft» bzw. «… vor dem Eintritt».
* **Ist 19.12.2026:** in beiden Fällen «Arbeitstag liegt ausserhalb des zulässigen Zeitraums.» (FE-05, FE-18 auf g01 und lokal; UI-06 headless; im Chrome G2-UI-03-3). Zum Vergleich: Ende in der Zukunft am heutigen Tag meldet verständlich «Das Ende liegt in der Zukunft.» (FE-19).
* **Einordnung:** Die automatisierten Fälle FE-05, FE-18 und UI-06 gelten als bestanden, weil die Meldung den Zeitraum nennt. Die manuelle Beurteilung der Verständlichkeit ergibt, dass Mitarbeitende den Grund nicht erkennen.
* **Nachweis:** `ergebnisse/20261219_184613_g01/protokoll.md` (FE-05, FE-18, FE-19), `ergebnisse/20261219_184907_g01_ui/UI-06-3-datum-zukunft.png`, `ui/screenshots/g01-20261219/G2-UI-03-3-datum-zukunft.jpg`.
* **Hinweis für die Entwicklung:** In der Datumsprüfung (`Journal.cs`) die beiden Fälle getrennt melden.
