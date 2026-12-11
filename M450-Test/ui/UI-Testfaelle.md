# Oberflächentestfälle Tempus 1.1.0

Modul M450 · INA3b · Gruppe 1 · Durchführung 11.12.2026

| Angabe | Wert |
|---|---|
| Testobjekt | Tempus 1.1.0, Quellstand `009b57c` |
| Browser | Google Chrome (Desktop, Windows 11), bedient über eine Browser-Erweiterung zur Fernsteuerung; Fenster maximiert, Inhaltsbereich 1536 × 695 px, Skalierung 125 % |
| Ziel | Durchgang A: lokale Instanz `http://127.0.0.1:5184` mit Kopie von `Demodaten/tempus.sqlite3` (Demokonten). Durchgang B: Server `https://g01.ina3b.gbssg.ch` (Kopie Produktivdaten) |
| Geräteprofile und Server g01 | automatisiert mit `api/ui-geraete.mjs` (GP-01 … GP-03, UI-04), siehe unten |
| Screenshots | `ui/screenshots/` (Chrome lokal), `ui/screenshots/g01/` (Chrome g01, Präfix `G-`), `ergebnisse/<Lauf>_ui/` (Geräteprofile) |
| Testdaten | Bemerkung beginnt mit `M450-AUTO`; jede Testbuchung wird am Ende des Falls wieder gelöscht |

Anmeldung auf g01: Basic Auth und Tempus-Anmeldung hat Joel Felix im Testbrowser selbst vorgenommen (je Rolle: nora.keller, elena.rossi, samira.frei). Bei der Testdurchführung wurden keine Passwörter eingegeben; die Schritte folgten nach der Anmeldung.

## Übersicht

| ID | Titel | Rolle | Ziel | Status | Nachweis |
|---|---|---|---|---|---|
| UI-01 | Arbeitszeit erfassen, Übersicht und Journal stimmen | Mitarbeit | lokal und g01, Chrome | bestanden | UI-01-1 … UI-01-4, G-UI-01-1 … 4 |
| UI-02 | Nach neuer Anmeldung / Neuladen gespeichert, Korrektur übernommen | Mitarbeit | lokal und g01, Chrome | bestanden | UI-02-1 … UI-02-3, G-UI-02-1 … 3 |
| UI-03 | Fehleingaben mit verständlicher Meldung, Daten unverändert, Löschen | Mitarbeit | lokal und g01, Chrome | bestanden | UI-03-1 … UI-03-5, G-UI-03-1 … 6 |
| UI-04 | Personenauswahl HR unterscheidet alle Personen | HR | g01 (Chrome und headless), lokal | **Abweichung auf g01 (B-03)**, lokal bestanden | G-UI-04-1 … 3, `ergebnisse/20261211_080744_g01_ui/UI-04-personenauswahl.png` |
| UI-05 | Rollen sehen nur ihre Bereiche | Projektleitung, HR | lokal und g01, Chrome | bestanden | UI-05-1, UI-05-2, G-UI-05-1, G-UI-05-2 |
| GP-01 | Büro: Desktop 1366 × 768, LAN | Mitarbeit | g01 und lokal, headless | bestanden | `GP-01-1 … GP-01-4.png` |
| GP-02 | Homeoffice: Laptop 1280 × 800, DSL 20 ms / 16 Mbit/s | Mitarbeit | g01 und lokal, headless | bestanden | `GP-02-1 … GP-02-4.png` |
| GP-03 | unterwegs: Smartphone 390 × 844, Mobilfunk 150 ms / 1.6 Mbit/s | Mitarbeit | g01 und lokal, headless | bestanden | `GP-03-1 … GP-03-4.png` |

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
