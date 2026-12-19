# Oberflächentestfälle Tempus 1.1.0

Modul M450 · INA3b · Gruppe 1 · Durchführung 11.12.2026, Gesamttest 19.12.2026 (Durchgang C und UI-06 … UI-12)

| Angabe | Wert |
|---|---|
| Testobjekt | Tempus 1.1.0, Quellstand `009b57c` (11.12.) bzw. `bc47d2c` (19.12., Anwendung unverändert) |
| Browser | Google Chrome (Desktop, Windows 11), bedient über eine Browser-Erweiterung zur Fernsteuerung; Fenster maximiert, Inhaltsbereich 1536 × 695 px, Skalierung 125 % |
| Ziel | Durchgang A: lokale Instanz `http://127.0.0.1:5184` mit Kopie von `Demodaten/tempus.sqlite3` (Demokonten). Durchgang B: Server `https://g01.ina3b.gbssg.ch` (Kopie Produktivdaten) |
| Geräteprofile und Server g01 | automatisiert mit `api/ui-geraete.mjs` (GP-01 … GP-03, UI-04, UI-06 … UI-12; Fälle UI-06 … UI-12 in `api/lib/ui-faelle.mjs`), siehe unten |
| Screenshots | `ui/screenshots/` (Chrome lokal), `ui/screenshots/g01/` (Chrome g01 11.12., Präfix `G-`), `ui/screenshots/g01-20261219/` (Chrome g01 19.12., Präfix `G2-`), `ergebnisse/<Lauf>_ui/` (headless) |
| Testdaten | Bemerkung beginnt mit `M450-AUTO`; jede Testbuchung wird am Ende des Falls wieder gelöscht |

Anmeldung auf g01: Basic Auth und Tempus-Anmeldung hat Joel Felix im Testbrowser selbst vorgenommen (je Rolle: nora.keller, elena.rossi, samira.frei). Bei der Testdurchführung wurden keine Passwörter eingegeben; die Schritte folgten nach der Anmeldung.

## Übersicht

| ID | Titel | Rolle | Ziel | Status | Nachweis |
|---|---|---|---|---|---|
| UI-01 | Arbeitszeit erfassen, Übersicht und Journal stimmen | Mitarbeit | lokal und g01, Chrome | bestanden | UI-01-1 … UI-01-4, G-UI-01-1 … 4 |
| UI-02 | Nach neuer Anmeldung / Neuladen gespeichert, Korrektur übernommen | Mitarbeit | lokal und g01, Chrome | bestanden | UI-02-1 … UI-02-3, G-UI-02-1 … 3 |
| UI-03 | Fehleingaben mit verständlicher Meldung, Daten unverändert, Löschen | Mitarbeit | lokal und g01, Chrome | bestanden | UI-03-1 … UI-03-5, G-UI-03-1 … 6 |
| UI-04 | Personenauswahl HR unterscheidet alle Personen | HR | g01 (Chrome und headless), lokal | **Abweichung auf g01 (B-03)**, lokal bestanden | G-UI-04-1 … 3, `ergebnisse/20261211_080744_g01_ui/UI-04-personenauswahl.png` |
| UI-05 | Rollen sehen nur ihre Bereiche | Projektleitung, HR (11.12.); Projektleitung, Entwicklungsleitung, HR, Administration (19.12.) | lokal und g01, Chrome | bestanden | UI-05-1, UI-05-2, G-UI-05-1, G-UI-05-2, G2-UI-05-1 … 5 |
| GP-01 | Büro: Desktop 1366 × 768, LAN | Mitarbeit | g01 und lokal, headless | bestanden | `GP-01-1 … GP-01-4.png` |
| GP-02 | Homeoffice: Laptop 1280 × 800, DSL 20 ms / 16 Mbit/s | Mitarbeit | g01 und lokal, headless | bestanden | `GP-02-1 … GP-02-4.png` |
| GP-03 | unterwegs: Smartphone 390 × 844, Mobilfunk 150 ms / 1.6 Mbit/s | Mitarbeit | g01 und lokal, headless | bestanden | `GP-03-1 … GP-03-4.png` |
| UI-06 | Fehlermeldungen im Dialog: Überschneidung, Pause, Datum Zukunft, Ende vor Beginn | Mitarbeit | g01 und lokal, headless; g01 Chrome (19.12.) | bestanden (Beobachtung B-06) | `UI-06-1 … 4.png`, G2-UI-03-1 … 4 |
| UI-07 | Stempeluhr: einstempeln, verwerfen, nach 61 s Zeit buchen | Mitarbeit | g01 und lokal, headless; g01 Chrome (19.12.) | bestanden (Uhrzeit g01 siehe B-05) | `UI-07-1 … 4.png`, G2-UI-07-1 … 4 |
| UI-08 | Monatsauswertung als CSV, gegen API geprüft | Mitarbeit | g01 und lokal, headless; Monatsauswertung im Chrome | bestanden | `UI-08-monatsauswertung.png`, `downloads/Tempus-*.csv`, G2-UI-08 |
| UI-09 | HR-Stundenliste als CSV, gegen API geprüft | HR | g01 und lokal, headless | **Abweichung auf g01 (B-03)**, lokal bestanden | `UI-09-stundenliste.png`, `downloads/HR-Stunden-2026-12.csv` |
| UI-10 | Druckansicht Monatsauswertung, Stundenliste, Lohnblatt als PDF | Mitarbeit, HR | g01 und lokal, headless | bestanden | `UI-10-1 … 3` (.png, .pdf) |
| UI-11 | Rollenansichten aller fünf Rollen | alle | g01 und lokal, headless | bestanden | `UI-11-<rolle>-*.png` |
| UI-12 | Smartphone 320 px und Tablet 768 px ohne horizontales Scrollen | Mitarbeit | g01 und lokal, headless | bestanden | `UI-12-320-*.png`, `UI-12-768-*.png` |

---

## UI-01 · Arbeitszeit erfassen, Übersicht und Journal stimmen

* **Risiko / Anforderung:** R3, R1 · F01, F06, Q03
* **Rolle / Ausgangsdaten:** `nora` (Mitarbeit 100 %), Monat Dezember 2026, am 02.12.2026 keine Buchung. Arbeitszeit Monat 0:00, Gleitzeitsaldo −94:00.
* **Schritte:**
  1. Als `nora` anmelden, Übersicht Dezember 2026 öffnen.
  2. «Zeit erfassen»: Arbeitstag 02.12.2026, Projekt Kundenportal, 08:00–12:30, Pause 30, Bemerkung `M450-AUTO UI-01`.
  3. Speichern, Übersicht und «Arbeitszeiten» prüfen.
* **Soll:** Dialog schliesst; Arbeitszeit +4:00, Saldo −90:00 (−94:00 + 240 min); «Stunden pro Projekt» Kundenportal 4:00 h; Journal zeigt 02.12.2026, 08:00, 12:30, 30 min, 4:00.
* **Ist:** wie Soll: Arbeitszeit 4:00, Saldo −90:00, Kundenportal 4:00 h, Journalzeile korrekt.
* **Status:** bestanden

| Schritt | Screenshot |
|---|---|
| Ausgangslage | ![UI-01-1](screenshots/UI-01-1-vorher.jpg) |
| Dialog ausgefüllt | ![UI-01-2](screenshots/UI-01-2-dialog.jpg) |
| Übersicht nachher | ![UI-01-3](screenshots/UI-01-3-nachher-uebersicht.jpg) |
| Journal | ![UI-01-4](screenshots/UI-01-4-journal.jpg) |

## UI-02 · Nach neuer Anmeldung gespeichert, Korrektur übernommen

* **Risiko / Anforderung:** R3, R1 · F01, F03, F06
* **Rolle / Ausgangsdaten:** `nora`, Buchung aus UI-01.
* **Schritte:**
  1. Abmelden, erneut als `nora` anmelden, «Arbeitszeiten» öffnen.
  2. Buchung 02.12.2026 «Ändern»: Projekt Betrieb & Support, 09:00–11:30, Pause 15.
  3. Speichern und Journal sowie Übersicht prüfen.
* **Soll:** Buchung ist nach neuer Anmeldung unverändert vorhanden; nach der Korrektur zeigt das Journal Betrieb & Support 09:00–11:30, 15 min, 2:15.
* **Ist:** wie Soll.
* **Status:** bestanden

| Schritt | Screenshot |
|---|---|
| Nach neuer Anmeldung | ![UI-02-1](screenshots/UI-02-1-nach-neuanmeldung.jpg) |
| Dialog «Ändern» | ![UI-02-2](screenshots/UI-02-2-aendern-dialog.jpg) |
| Nach Korrektur | ![UI-02-3](screenshots/UI-02-3-nach-korrektur.jpg) |

## UI-03 · Fehleingaben mit verständlicher Meldung, Daten unverändert, Löschen

* **Risiko / Anforderung:** R4, R3 · F02, F03, Q03
* **Rolle / Ausgangsdaten:** `nora`, Buchung 02.12.2026 09:00–11:30 aus UI-02.
* **Schritte:**
  1. Neue Buchung 02.12.2026, 10:00–11:00 (überschneidet die vorhandene) speichern.
  2. Neue Buchung 02.12.2026, 13:00–14:00, Pause 60 speichern.
  3. Dialog abbrechen, Journal prüfen.
  4. Testbuchung löschen, Rückfrage bestätigen.
* **Soll:** 1 → Meldung nennt die Überschneidung; 2 → Meldung nennt die Pause; Dialog bleibt offen, nichts gespeichert; 3 → Journal unverändert (nur die Buchung 09:00–11:30); 4 → Rückfrage, danach Buchung entfernt («Keine Buchungen für diese Auswahl»).
* **Ist:** 1 «Dieser Zeitraum überschneidet sich mit einer Buchung.»; 2 «Die Pause muss kürzer als die erfasste Zeit sein.»; Journal unverändert; Löschen mit Rückfrage, danach keine Buchung am 02.12.2026.
* **Status:** bestanden

| Schritt | Screenshot |
|---|---|
| Überschneidung | ![UI-03-1](screenshots/UI-03-1-ueberschneidung.jpg) |
| Pause zu lang | ![UI-03-2](screenshots/UI-03-2-pause-zu-lang.jpg) |
| Journal unverändert | ![UI-03-3](screenshots/UI-03-3-journal-unveraendert.jpg) |
| Rückfrage Löschen | ![UI-03-4](screenshots/UI-03-4-loeschen-bestaetigen.jpg) |
| Nach dem Löschen | ![UI-03-5](screenshots/UI-03-5-nach-loeschen.jpg) |

## UI-04 · Personenauswahl HR unterscheidet alle Personen

* **Risiko / Anforderung:** R1, R2 · Q03, F13, F19
* **Rolle / Ausgangsdaten:** HR (`elena.rossi` auf g01, `hr` lokal), Datenbestand des Ziels.
* **Schritte:** Als HR anmelden, Auswahlfeld «Person» lesen.
* **Soll:** Jede der 50 Personen ist eindeutig erkennbar.
* **Ist g01:** 50 Einträge; «Martina Müller» und «Stefan Meier» je zweimal identisch → **Befund B-03**. Lokal: 50 Einträge, keine Doppel.
* **Status:** Abweichung (g01), bestanden (lokal)
* **Nachweis:** ![UI-04](../ergebnisse/20261211_080744_g01_ui/UI-04-personenauswahl.png)
  Für das Bild wurde das Auswahlfeld im Testbrowser als Liste dargestellt; die Daten stammen unverändert aus Tempus.

## UI-05 · Rollen sehen nur ihre Bereiche

* **Risiko / Anforderung:** R2 · F15, F16, Q02
* **Rolle / Ausgangsdaten:** `samira` (Projektleitung Kundenportal), `hr` (Personalbüro), Monat November 2026 (Projektleitung) bzw. Dezember 2026 (HR).
* **Schritte:**
  1. Als `samira` anmelden, «Projektstunden» November 2026 öffnen, Navigation prüfen.
  2. Als `hr` anmelden, «Personalbüro» → Stundenliste öffnen.
* **Soll:** Projektleitung sieht nur das eigene Projekt Kundenportal und keine Menüs «Verwaltung» und «Personalbüro»; HR sieht die Stundenliste aller Personen.
* **Ist:** wie Soll: samira sieht nur Kundenportal («Zugewiesene Projekte»), ohne Verwaltung/Personalbüro; HR sieht die «Stundenauswertung · alle Mitarbeitenden» (Auswahl «Person» mit 50 Einträgen). Die Serverseite derselben Rechte prüfen RR-01 … RR-10.
* **Status:** bestanden

| Schritt | Screenshot |
|---|---|
| Projektleitung: Projektstunden | ![UI-05-1](screenshots/UI-05-1-projektleitung-projektstunden.jpg) |
| HR: Stundenliste | ![UI-05-2](screenshots/UI-05-2-personalbuero-stundenliste.jpg) |

---

## GP-01 … GP-03 · Büro, Homeoffice, unterwegs (automatisiert)

`api/ui-geraete.mjs` startet Chrome headless und stellt Bildschirmgrösse, Touch, Netzlatenz und Bandbreite über das DevTools-Protokoll ein (Annahme A2). Je Profil: Anmeldung als Mitarbeit, «Zeit erfassen» 08:00–12:30 / 30 min an einem freien Plantag, Gegenprobe per API, Überschneidung 10:00–11:00 eingeben, Meldung und unveränderte Daten prüfen, Testbuchung löschen.

**Soll:** Anmeldung und Speichern je ≤ 5 s, Person und Monat sichtbar, kein horizontales Scrollen der Seite, Buchung gespeichert (240 min), Überschneidung mit Meldung abgewiesen, Daten unverändert.

| Profil | Ziel | Anmeldung | Speichern | Ergebnis | Protokoll |
|---|---|---|---|---|---|
| GP-01 Büro | g01 | 564 ms | 92 ms | bestanden | `ergebnisse/20261211_080744_g01_ui/` |
| GP-02 Homeoffice | g01 | 534 ms | 126 ms | bestanden | dito |
| GP-03 unterwegs | g01 | 847 ms | 256 ms | bestanden | dito |
| GP-01 … GP-03 | lokal | — | — | bestanden | `ergebnisse/20261211_080720_lokal_ui/` |
| GP-01 Büro (19.12.) | g01 | 614 ms | 69 ms | bestanden | `ergebnisse/20261219_184907_g01_ui/` |
| GP-02 Homeoffice (19.12.) | g01 | 613 ms | 66 ms | bestanden | dito |
| GP-03 unterwegs (19.12.) | g01 | 772 ms | 249 ms | bestanden | dito |
| GP-01 / GP-02 / GP-03 (19.12.) | lokal | 70 / 141 / 420 ms | 66 / 63 / 252 ms | bestanden | `ergebnisse/20261219_183929_lokal_ui/` |

Beobachtung (kein Befund): Auf dem Smartphone scrollt die Journaltabelle innerhalb ihrer Karte seitlich; Spalten «Pause», «Dauer» und die Knöpfe sind erst nach Wischen sichtbar. Die Seite selbst scrollt nicht horizontal.

---

## Durchgang B · Chrome auf Server g01 (11.12.2026, 09:20–09:30 Schweizer Zeit)

Gleiche Testfälle wie oben, mit den Konten und Daten des Servers. Testtag 02.12.2026 (vorher keine Buchung), Bemerkungen `M450-AUTO UI-01 Chrome g01` bzw. `M450-AUTO UI-03 Chrome g01`. Abweichung zum lokalen Ablauf: UI-02 prüft die Dauerhaftigkeit durch Neuladen der Seite statt Ab- und Anmelden, weil die Anmeldung auf g01 nur Joel Felix vornimmt. Nach dem Durchgang hat eine lesende Prüfung über alle 28 Testkonten keine aktiven `M450-AUTO`-Daten mehr gefunden.

| ID | Rolle (Konto) | Ausgangsdaten | Soll | Ist | Status | Screenshots `ui/screenshots/g01/` |
|---|---|---|---|---|---|---|
| UI-01 | Mitarbeit (nora.keller) | Dezember 2026: Arbeitszeit 0:00, Saldo −86:20, Soll 72:00 | Buchung 08:00–12:30 / 30 min, Kundenportal → Arbeitszeit 4:00, Saldo −82:20, Differenz −68:00, Kundenportal 4:00 h, Journalzeile korrekt | wie Soll | bestanden | G-UI-01-1 … G-UI-01-4 |
| UI-02 | Mitarbeit (nora.keller) | Buchung aus UI-01 | nach Neuladen vorhanden; Korrektur auf Betrieb & Support 09:00–11:30 / 15 min → Netto 2:15 | wie Soll | bestanden | G-UI-02-1 … G-UI-02-3 |
| UI-03 | Mitarbeit (nora.keller) | Buchung 09:00–11:30 | 10:00–11:00 → Meldung Überschneidung; 13:00–14:00 / 60 min → Meldung Pause; Journal unverändert; Löschen mit Rückfrage → Ausgangswerte (0:00, −86:20) | «Dieser Zeitraum überschneidet sich mit einer Buchung.» / «Die Pause muss kürzer als die erfasste Zeit sein.»; Journal unverändert; nach Löschen 0:00 und −86:20 | bestanden | G-UI-03-1 … G-UI-03-6 |
| UI-04 | HR (elena.rossi) | Datenbestand g01, 50 Personen | jede Person eindeutig erkennbar | Auswahl «Person»: «Martina Müller» (IDs 10 und 9) und «Stefan Meier» (IDs 11 und 12) je zweimal gleich. Die beiden «Martina Müller» haben verschiedene Werte (Saldo −70:14 bzw. −87:50, Soll 57:36 bzw. 72:00), sind in Kopfzeile, Auswahl und HR-Stundenliste aber nicht unterscheidbar | **Abweichung (B-03)** | G-UI-04-1 … G-UI-04-3 |
| UI-05 | Projektleitung (samira.frei), HR (elena.rossi) | November 2026 (PL), Dezember 2026 (HR) | PL: Menü ohne Personalbüro/Verwaltung, keine Personenauswahl, «Zugewiesene Projekte» nur Kundenportal; HR: Stundenauswertung aller Mitarbeitenden | PL sieht nur Kundenportal (Leitung Samira Frei, 50 Beteiligte, 2308:34 h); HR sieht die Stundenauswertung. Auch im Projektbericht erscheinen «Martina Müller» und «Stefan Meier» je zweimal (B-03) | bestanden | G-UI-05-1, G-UI-05-2 |

---

## Durchgang C · Chrome auf Server g01 (19.12.2026, 19:53–19:58 Schweizer Zeit, Gesamttest)

Sichtbarer Chrome (Browser-Erweiterung zur Fernsteuerung), Konto `nora.keller` (Mitarbeit), in dem Joel Felix bereits angemeldet war; es wurden keine Passwörter eingegeben. Testtag 02.12.2026 (vorher keine Buchung im Dezember), Bemerkungen `M450-AUTO UI-01 Chrome 19.12`, `M450-AUTO UI-03 Chrome 19.12`, `M450-AUTO Stempeluhr Chrome 19.12`. Die Rollenansichten von HR, Projektleitung, Entwicklungsleitung und Administration wurden in diesem Durchgang nicht im sichtbaren Chrome geprüft, weil dafür eine Anmeldung mit Passwort nötig gewesen wäre; sie sind mit UI-04 und UI-11 (headless Chrome, gleiche Browser-Engine) auf g01 belegt. CSV-Download und Druckdialog wurden im sichtbaren Chrome nicht ausgelöst (Download auf den Rechner, modaler Druckdialog); sie sind mit UI-08 … UI-10 belegt.

| ID | Ausgangsdaten | Soll | Ist | Status | Screenshots `ui/screenshots/g01-20261219/` |
|---|---|---|---|---|---|
| UI-01 | Dezember 2026: Arbeitszeit 0:00, Saldo −126:20, Soll 112:00, Differenz −112:00 | Buchung 02.12. 08:00–12:30 / 30 min Kundenportal → Arbeitszeit 4:00, Saldo −122:20, Differenz −108:00, Kundenportal 4:00 h, Journalzeile 08:00 / 12:30 / 30 min / 4:00 | wie Soll | bestanden | G2-UI-01-1 … 4 |
| UI-02 | Buchung aus UI-01 | nach Neuladen der Seite vorhanden; Korrektur auf Betrieb & Support 09:00–11:30 / 15 min → Netto 2:15 | wie Soll | bestanden | G2-UI-02-1 … 3 |
| UI-03 | Buchung 02.12. 09:00–11:30 | 10:00–11:00 → Meldung Überschneidung; 13:00–14:00 / 60 → Meldung Pause; Arbeitstag 21.12.2026 → Meldung Zeitraum; 14:00–13:00 → Meldung Ende/Beginn; Dialog bleibt offen; nach Abbrechen Journal unverändert; Löschen mit Rückfrage → Ausgangswerte | «Dieser Zeitraum überschneidet sich mit einer Buchung.» / «Die Pause muss kürzer als die erfasste Zeit sein.» / «Arbeitstag liegt ausserhalb des zulässigen Zeitraums.» / «Das Ende muss am selben Tag nach dem Beginn liegen.»; Journal unverändert; nach Löschen «Keine Buchungen für diese Auswahl», Übersicht 0:00 und −126:20 | bestanden; Meldung zum Datum in der Zukunft nennt den Grund nicht (B-06) | G2-UI-03-1 … 8 |
| UI-07 (Chrome) | Stempeluhr gestoppt | Einstempeln-Dialog mit Projekt und Bemerkung; Uhr «Läuft» mit Startzeit; Verwerfen mit Rückfrage; danach «Gestoppt», keine Buchung | wie Soll; angezeigte Startzeit 19:57 bei Uhrzeit des Testrechners 19:53:49 (B-05) | bestanden, Beobachtung B-05 | G2-UI-07-1 … 4 |
| UI-08 (Chrome) | Dezember 2026 | Monatsauswertung zeigt Vortrag −14:20, Arbeitszeit 0:00, Soll bis Stichtag 112:00 (14 Plantage × 8:00), Neuer Saldo −126:20 (= Vortrag − Soll), Soll ganzer Monat 184:00, Tageszeilen ab 20.12. «offen» | wie Soll; Änderungsprotokoll listet alle Schritte dieses Durchgangs mit Zeitpunkt, Person und Vorgang | bestanden | G2-UI-08-monatsauswertung |

**Rollenansichten (UI-05, 19.12.2026, 20:47–20:51 Schweizer Zeit):** Joel Felix meldete sich nacheinander mit vier Rollenkonten an; die Prüfung erfolgte lesend, ohne Daten anzulegen oder zu ändern, danach jeweils Abmelden.

| Rolle / Konto | Soll | Ist | Status | Screenshots |
|---|---|---|---|---|
| Projektleitung `samira.frei` | Menü ohne Verwaltung und Personalbüro; «Projektstunden» nur eigenes Projekt | Menü: Übersicht, Arbeitszeiten, Abwesenheiten, Monatsauswertung, Projektstunden; «Zugewiesene Projekte» nur Kundenportal; Dezember 0 Beteiligte / 0:00 h, November 50 Beteiligte / 2308:34 h (gleich wie 11.12.) | bestanden | G2-UI-05-1, G2-UI-05-2 |
| Entwicklungsleitung `jonas.baumann` | Menü ohne Verwaltung und Personalbüro; «Projektstunden» alle Projekte | gleiches Menü wie PL; «Alle Projekte» November: Betrieb & Support 2325:34 h, Interne Weiterbildung 2335:48 h, Kundenportal 2308:34 h, Total 6969:56 h (Summe nachgerechnet) | bestanden | G2-UI-05-3 |
| HR `elena.rossi` | Personalbüro mit allen Personen; keine Verwaltung, keine Projektstunden | Menü: Übersicht, Arbeitszeiten, Abwesenheiten, Monatsauswertung, Personalbüro; «Stundenauswertung · alle Mitarbeitenden» mit 50 Zeilen, Knöpfe «Stundenliste als CSV» und «Liste drucken»; «Martina Müller» und «Stefan Meier» je zweimal (B-03) | bestanden (B-03 bestätigt) | G2-UI-05-4 |
| Administration `andrea.schmid` | Verwaltung, Personalbüro und Projektstunden | Menü zusätzlich Verwaltung, Personalbüro, Projektstunden; Verwaltung zeigt Konten, drei Projekte mit «Leitung zuweisen», «Projekt anlegen», Wochenpläne | bestanden | G2-UI-05-5 |

Nach dem Durchgang: `node spuren.mjs` (lesend, alle Test- und Lastkonten) siehe Abschnitt Aufräumen im Testbericht.

---

## UI-06 … UI-12 · Neue Oberflächenfälle (automatisiert, 19.12.2026)

Umgesetzt in `api/lib/ui-faelle.mjs`, ausgeführt mit `node ui-geraete.mjs` (alle Fälle) oder `node ui-geraete.mjs --nur UI-06,UI-10`. Jeder Fall legt seine Testdaten mit `M450-AUTO` an, vergleicht die Anzeige mit der API und entfernt die Daten wieder. Screenshots, PDF und CSV liegen im Laufordner.

| ID | Risiko / Anforderung | Rolle / Ausgangsdaten | Prüfschritte | Soll | g01 `20261219_184907_g01_ui` | lokal `20261219_183929_lokal_ui` |
|---|---|---|---|---|---|---|
| UI-06 | R4 · F02, F03, Q03 | Mitarbeit; Buchung 08:00–12:30 an freiem Plantag | Dialog «Zeit erfassen» mit vier Fehleingaben speichern | je Fall Meldung zum Anlass, Dialog bleibt offen mit Eingaben, Buchungen vorher = nachher | bestanden | bestanden |
| UI-07 | R3 · F04, Q03 | Mitarbeit; Uhr gestoppt | einstempeln, verwerfen (Rückfrage), einstempeln, 61 s warten, «Zeit buchen» | Status «Läuft»/«Gestoppt»; nach Verwerfen keine Buchung; nach Buchen genau eine Buchung ab Startzeit; Aufräumen | bestanden | bestanden |
| UI-08 | R1 · F12 | Mitarbeit; laufender Monat | «CSV exportieren» | Dateiname, 9 Spalten, eine Zeile je Kalendertag, Person/Monat je Zeile, Saldo letzte Zeile bis heute = Endsaldo der API (g01: −7 580 min), nur ganze Minuten | bestanden | bestanden |
| UI-09 | R1 · F18, Q03 | HR; alle Personen | «Stundenliste als CSV» | Spalten, alle bis Monatsende eingetretenen Personen (50), Werte = `/api/hr/hours`, jede Person eindeutig | **Abweichung**: Werte gleich, aber «Martina Müller (2×), Stefan Meier (2×)» → B-03 | bestanden |
| UI-10 | R1 · F12, F18, F21 | Mitarbeit, HR; Lohnblatt-Entwurf Teilzeit | «Drucken», «Liste drucken», «Lohnblatt drucken / PDF» mit Druckmedien-Emulation und PDF-Ausgabe | Druck ausgelöst; ohne Navigation; Kopfzeile «Tempus · Person · Monat»; Liste ohne Lohnblatt und umgekehrt; Lohnblatt mit Arbeitgeber, Person, Monat, Auszahlung, bearbeitender Person | bestanden | bestanden |
| UI-11 | R2 · F15, Q02, Q03 | je ein Konto der fünf Rollen | Navigation, Personenauswahl, Projekte in «Projektstunden» lesen | Mitarbeit 4 Bereiche ohne Personenauswahl; PL + Projektstunden nur Kundenportal; EL alle 3 Projekte; HR + Personalbüro mit Personenauswahl; Administration alle 7 Bereiche | bestanden | bestanden |
| UI-12 | R3 · Q03 | Mitarbeit | Übersicht, Arbeitszeiten, Monatsauswertung bei 320 × 640 und 768 × 1024 | Seite nicht breiter als der Bildschirm, Person und Monat sichtbar | bestanden | bestanden |
