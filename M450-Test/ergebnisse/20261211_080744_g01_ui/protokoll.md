# Testprotokoll 20261211_080744_g01_ui

| Angabe | Wert |
|---|---|
| Testobjekt | Tempus 1.1.0 |
| Ziel | https://g01.ina3b.gbssg.ch |
| Beginn / Ende | 2026-12-11T08:07:45.296Z / 2026-12-11T08:07:58.989Z |
| Testrechner | DESKTOP-4N8V83S · win32 · Node v22.14.0 |
| Browser | Chrome/158.0.8127.37 (headless, Emulation) |
| Ergebnis | 4 Fälle: 3 bestanden, 1 Abweichung, 0 blockiert, 0 nicht ausgeführt |

## Übersicht

| ID | Risiko | Titel | Rolle | Status | Dauer |
|---|---|---|---|---|---|
| GP-01 | R3 Zeiterfassung / R4 Fehleingaben | Büro: anmelden, Zeit erfassen, Fehleingabe (Desktop 1366×768, LAN) | Mitarbeit | **bestanden** | 3650 ms |
| GP-02 | R3 Zeiterfassung / R4 Fehleingaben | Homeoffice: anmelden, Zeit erfassen, Fehleingabe (Laptop 1280×800, Internet/DSL (20 ms, 16 Mbit/s)) | Mitarbeit | **bestanden** | 3085 ms |
| GP-03 | R3 Zeiterfassung / R4 Fehleingaben | unterwegs: anmelden, Zeit erfassen, Fehleingabe (Smartphone 390×844 (iPhone-Grösse), Mobilfunk langsames 4G (150 ms, 1.6 Mbit/s)) | Mitarbeit | **bestanden** | 5574 ms |
| UI-04 | R1 Abrechnung / R2 Rollenrechte | Personalbüro: Personenauswahl unterscheidet alle Personen | HR | **Abweichung** | 1351 ms |

## Details je Fall

### GP-01 · Büro: anmelden, Zeit erfassen, Fehleingabe (Desktop 1366×768, LAN)

- Risiko: R3 Zeiterfassung / R4 Fehleingaben (Prio 1) · Anforderung: F01, F02, F03, Q03, Q05 · Methode: Oberflächentest mit Geräte- und Netzemulation (Chrome DevTools-Protokoll), Screenshots, API-Gegenprobe
- Rolle: Mitarbeit
- Ausgangsdaten: freier Plantag vor heute (per API gewählt), Projekt = erstes Projekt
- Soll: Anmeldung und Speichern je ≤ 5000 ms; Person und Monat sichtbar; kein horizontales Scrollen; Buchung serverseitig gespeichert; Überschneidung mit verständlicher Meldung abgewiesen, Daten unverändert
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Anmeldung bis Übersicht | ≤ 5000 ms | 564 ms | ✓ |
| Ansicht zeigt Person und Monat (Q03) | Nora Keller · Monat | Nora Keller | ✓ |
| Kein horizontales Scrollen (Q03) | Inhalt ≤ 1366 px | 1351 px | ✓ |
| Speichern bis Dialog geschlossen | ≤ 5000 ms | 92 ms | ✓ |
| Buchung serverseitig gespeichert (API-Gegenprobe) | 1 Buchung 2026-12-10 08:00–12:30, 240 min | 1 Buchung 2026-12-10 08:00–12:30, 240 min | ✓ |
| Fehlermeldung in der Oberfläche nennt Ursache (Q03) | …überschneidet… | Dieser Zeitraum überschneidet sich mit einer Buchung. | ✓ |
| Dialog bleibt offen, Eingaben erhalten | offen, Beginn 10:00 | offen, Beginn 10:00 | ✓ |
| Gespeicherte Daten nach Fehleingabe unverändert | identisch | identisch | ✓ |

> Gerät: Desktop 1366×768, LAN; Testtag 2026-12-10; Screenshots GP-01-1 … GP-01-4

### GP-02 · Homeoffice: anmelden, Zeit erfassen, Fehleingabe (Laptop 1280×800, Internet/DSL (20 ms, 16 Mbit/s))

- Risiko: R3 Zeiterfassung / R4 Fehleingaben (Prio 1) · Anforderung: F01, F02, F03, Q03, Q05 · Methode: Oberflächentest mit Geräte- und Netzemulation (Chrome DevTools-Protokoll), Screenshots, API-Gegenprobe
- Rolle: Mitarbeit
- Ausgangsdaten: freier Plantag vor heute (per API gewählt), Projekt = erstes Projekt
- Soll: Anmeldung und Speichern je ≤ 5000 ms; Person und Monat sichtbar; kein horizontales Scrollen; Buchung serverseitig gespeichert; Überschneidung mit verständlicher Meldung abgewiesen, Daten unverändert
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Anmeldung bis Übersicht | ≤ 5000 ms | 534 ms | ✓ |
| Ansicht zeigt Person und Monat (Q03) | Nora Keller · Monat | Nora Keller | ✓ |
| Kein horizontales Scrollen (Q03) | Inhalt ≤ 1280 px | 1265 px | ✓ |
| Speichern bis Dialog geschlossen | ≤ 5000 ms | 126 ms | ✓ |
| Buchung serverseitig gespeichert (API-Gegenprobe) | 1 Buchung 2026-12-10 08:00–12:30, 240 min | 1 Buchung 2026-12-10 08:00–12:30, 240 min | ✓ |
| Fehlermeldung in der Oberfläche nennt Ursache (Q03) | …überschneidet… | Dieser Zeitraum überschneidet sich mit einer Buchung. | ✓ |
| Dialog bleibt offen, Eingaben erhalten | offen, Beginn 10:00 | offen, Beginn 10:00 | ✓ |
| Gespeicherte Daten nach Fehleingabe unverändert | identisch | identisch | ✓ |

> Gerät: Laptop 1280×800, Internet/DSL (20 ms, 16 Mbit/s); Testtag 2026-12-10; Screenshots GP-02-1 … GP-02-4

### GP-03 · unterwegs: anmelden, Zeit erfassen, Fehleingabe (Smartphone 390×844 (iPhone-Grösse), Mobilfunk langsames 4G (150 ms, 1.6 Mbit/s))

- Risiko: R3 Zeiterfassung / R4 Fehleingaben (Prio 1) · Anforderung: F01, F02, F03, Q03, Q05 · Methode: Oberflächentest mit Geräte- und Netzemulation (Chrome DevTools-Protokoll), Screenshots, API-Gegenprobe
- Rolle: Mitarbeit
- Ausgangsdaten: freier Plantag vor heute (per API gewählt), Projekt = erstes Projekt
- Soll: Anmeldung und Speichern je ≤ 5000 ms; Person und Monat sichtbar; kein horizontales Scrollen; Buchung serverseitig gespeichert; Überschneidung mit verständlicher Meldung abgewiesen, Daten unverändert
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Anmeldung bis Übersicht | ≤ 5000 ms | 847 ms | ✓ |
| Ansicht zeigt Person und Monat (Q03) | Nora Keller · Monat | Nora Keller | ✓ |
| Kein horizontales Scrollen (Q03) | Inhalt ≤ 390 px | 390 px | ✓ |
| Speichern bis Dialog geschlossen | ≤ 5000 ms | 256 ms | ✓ |
| Buchung serverseitig gespeichert (API-Gegenprobe) | 1 Buchung 2026-12-10 08:00–12:30, 240 min | 1 Buchung 2026-12-10 08:00–12:30, 240 min | ✓ |
| Fehlermeldung in der Oberfläche nennt Ursache (Q03) | …überschneidet… | Dieser Zeitraum überschneidet sich mit einer Buchung. | ✓ |
| Dialog bleibt offen, Eingaben erhalten | offen, Beginn 10:00 | offen, Beginn 10:00 | ✓ |
| Gespeicherte Daten nach Fehleingabe unverändert | identisch | identisch | ✓ |

> Gerät: Smartphone 390×844 (iPhone-Grösse), Mobilfunk langsames 4G (150 ms, 1.6 Mbit/s); Testtag 2026-12-10; Screenshots GP-03-1 … GP-03-4

### UI-04 · Personalbüro: Personenauswahl unterscheidet alle Personen

- Risiko: R1 Abrechnung / R2 Rollenrechte (Prio 1) · Anforderung: Q03, F13, F19 · Methode: Oberflächentest (Sichtprüfung Personenauswahl)
- Rolle: HR
- Ausgangsdaten: Datenbestand des Ziels
- Soll: Jede Person eindeutig erkennbar (keine identischen Einträge in der Auswahl)
- Status: **Abweichung**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Einträge in der Personenauswahl | alle Personen | 50 Einträge | ✓ |
| Jede Person eindeutig erkennbar | keine gleichlautenden Einträge | Martina Müller (2×), Stefan Meier (2×) | ✗ |

> Für das Bildschirmfoto wurde das Auswahlfeld im Testbrowser als Liste (size=10) dargestellt; die Daten stammen unverändert aus Tempus.
