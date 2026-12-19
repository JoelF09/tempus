# Testprotokoll 20261219_184907_g01_ui

| Angabe | Wert |
|---|---|
| Testobjekt | Tempus 1.1.0 |
| Ziel | https://g01.ina3b.gbssg.ch |
| Beginn / Ende | 2026-12-19T18:49:07.806Z / 2026-12-19T18:50:56.676Z |
| Testrechner | DESKTOP-4N8V83S · win32 · Node v22.14.0 |
| Browser | Chrome/159.0.8154.108 (headless, Emulation) |
| Ergebnis | 11 Fälle: 9 bestanden, 2 Abweichung, 0 blockiert, 0 nicht ausgeführt |

## Übersicht

| ID | Risiko | Titel | Rolle | Status | Dauer |
|---|---|---|---|---|---|
| GP-01 | R3 Zeiterfassung / R4 Fehleingaben | Büro: anmelden, Zeit erfassen, Fehleingabe (Desktop 1366×768, LAN) | Mitarbeit | **bestanden** | 3209 ms |
| GP-02 | R3 Zeiterfassung / R4 Fehleingaben | Homeoffice: anmelden, Zeit erfassen, Fehleingabe (Laptop 1280×800, Internet/DSL (20 ms, 16 Mbit/s)) | Mitarbeit | **bestanden** | 2772 ms |
| GP-03 | R3 Zeiterfassung / R4 Fehleingaben | unterwegs: anmelden, Zeit erfassen, Fehleingabe (Smartphone 390×844 (iPhone-Grösse), Mobilfunk langsames 4G (150 ms, 1.6 Mbit/s)) | Mitarbeit | **bestanden** | 4684 ms |
| UI-04 | R1 Abrechnung / R2 Rollenrechte | Personalbüro: Personenauswahl unterscheidet alle Personen | HR | **Abweichung** | 1490 ms |
| UI-06 | R4 Fehleingaben | Fehlermeldungen im Dialog «Zeit erfassen»: Überschneidung, zu lange Pause, Datum in der Zukunft, Ende vor Beginn | Mitarbeit | **bestanden** | 2489 ms |
| UI-07 | R3 Zeiterfassung | Stempeluhr in der Oberfläche: einstempeln, verwerfen, einstempeln und nach 61 s Zeit buchen | Mitarbeit | **bestanden** | 63370 ms |
| UI-08 | R1 Abrechnung | Monatsauswertung als CSV exportieren und gegen die Monatsauswertung prüfen | Mitarbeit | **bestanden** | 2068 ms |
| UI-09 | R1 Abrechnung | HR-Stundenliste als CSV exportieren und gegen die Stundenliste prüfen | HR | **Abweichung** | 2490 ms |
| UI-10 | R1 Abrechnung | Druckansicht: Monatsauswertung, Stundenliste und Lohnblatt als PDF über den Browser | Mitarbeit, HR | **bestanden** | 4374 ms |
| UI-11 | R2 Rollenrechte | Rollenansichten: Navigation, Personenauswahl und sichtbare Projekte je Rolle | alle fünf Rollen | **bestanden** | 17894 ms |
| UI-12 | R3 Zeiterfassung | Schmale und breite Bildschirme: Smartphone 320 px und Tablet 768 px | Mitarbeit | **bestanden** | 4012 ms |

## Details je Fall

### GP-01 · Büro: anmelden, Zeit erfassen, Fehleingabe (Desktop 1366×768, LAN)

- Risiko: R3 Zeiterfassung / R4 Fehleingaben (Prio 1) · Anforderung: F01, F02, F03, Q03, Q05 · Methode: Oberflächentest mit Geräte- und Netzemulation (Chrome DevTools-Protokoll), Screenshots, API-Gegenprobe
- Rolle: Mitarbeit
- Ausgangsdaten: freier Plantag vor heute (per API gewählt), Projekt = erstes Projekt
- Soll: Anmeldung und Speichern je ≤ 5000 ms; Person und Monat sichtbar; kein horizontales Scrollen; Buchung serverseitig gespeichert; Überschneidung mit verständlicher Meldung abgewiesen, Daten unverändert
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Anmeldung bis Übersicht | ≤ 5000 ms | 614 ms | ✓ |
| Ansicht zeigt Person und Monat (Q03) | Nora Keller · Monat | Nora Keller | ✓ |
| Kein horizontales Scrollen (Q03) | Inhalt ≤ 1366 px | 1351 px | ✓ |
| Speichern bis Dialog geschlossen | ≤ 5000 ms | 69 ms | ✓ |
| Buchung serverseitig gespeichert (API-Gegenprobe) | 1 Buchung 2026-12-18 08:00–12:30, 240 min | 1 Buchung 2026-12-18 08:00–12:30, 240 min | ✓ |
| Fehlermeldung in der Oberfläche nennt Ursache (Q03) | …überschneidet… | Dieser Zeitraum überschneidet sich mit einer Buchung. | ✓ |
| Dialog bleibt offen, Eingaben erhalten | offen, Beginn 10:00 | offen, Beginn 10:00 | ✓ |
| Gespeicherte Daten nach Fehleingabe unverändert | identisch | identisch | ✓ |

> Gerät: Desktop 1366×768, LAN; Testtag 2026-12-18; Screenshots GP-01-1 … GP-01-4

### GP-02 · Homeoffice: anmelden, Zeit erfassen, Fehleingabe (Laptop 1280×800, Internet/DSL (20 ms, 16 Mbit/s))

- Risiko: R3 Zeiterfassung / R4 Fehleingaben (Prio 1) · Anforderung: F01, F02, F03, Q03, Q05 · Methode: Oberflächentest mit Geräte- und Netzemulation (Chrome DevTools-Protokoll), Screenshots, API-Gegenprobe
- Rolle: Mitarbeit
- Ausgangsdaten: freier Plantag vor heute (per API gewählt), Projekt = erstes Projekt
- Soll: Anmeldung und Speichern je ≤ 5000 ms; Person und Monat sichtbar; kein horizontales Scrollen; Buchung serverseitig gespeichert; Überschneidung mit verständlicher Meldung abgewiesen, Daten unverändert
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Anmeldung bis Übersicht | ≤ 5000 ms | 613 ms | ✓ |
| Ansicht zeigt Person und Monat (Q03) | Nora Keller · Monat | Nora Keller | ✓ |
| Kein horizontales Scrollen (Q03) | Inhalt ≤ 1280 px | 1265 px | ✓ |
| Speichern bis Dialog geschlossen | ≤ 5000 ms | 66 ms | ✓ |
| Buchung serverseitig gespeichert (API-Gegenprobe) | 1 Buchung 2026-12-18 08:00–12:30, 240 min | 1 Buchung 2026-12-18 08:00–12:30, 240 min | ✓ |
| Fehlermeldung in der Oberfläche nennt Ursache (Q03) | …überschneidet… | Dieser Zeitraum überschneidet sich mit einer Buchung. | ✓ |
| Dialog bleibt offen, Eingaben erhalten | offen, Beginn 10:00 | offen, Beginn 10:00 | ✓ |
| Gespeicherte Daten nach Fehleingabe unverändert | identisch | identisch | ✓ |

> Gerät: Laptop 1280×800, Internet/DSL (20 ms, 16 Mbit/s); Testtag 2026-12-18; Screenshots GP-02-1 … GP-02-4

### GP-03 · unterwegs: anmelden, Zeit erfassen, Fehleingabe (Smartphone 390×844 (iPhone-Grösse), Mobilfunk langsames 4G (150 ms, 1.6 Mbit/s))

- Risiko: R3 Zeiterfassung / R4 Fehleingaben (Prio 1) · Anforderung: F01, F02, F03, Q03, Q05 · Methode: Oberflächentest mit Geräte- und Netzemulation (Chrome DevTools-Protokoll), Screenshots, API-Gegenprobe
- Rolle: Mitarbeit
- Ausgangsdaten: freier Plantag vor heute (per API gewählt), Projekt = erstes Projekt
- Soll: Anmeldung und Speichern je ≤ 5000 ms; Person und Monat sichtbar; kein horizontales Scrollen; Buchung serverseitig gespeichert; Überschneidung mit verständlicher Meldung abgewiesen, Daten unverändert
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Anmeldung bis Übersicht | ≤ 5000 ms | 772 ms | ✓ |
| Ansicht zeigt Person und Monat (Q03) | Nora Keller · Monat | Nora Keller | ✓ |
| Kein horizontales Scrollen (Q03) | Inhalt ≤ 390 px | 390 px | ✓ |
| Speichern bis Dialog geschlossen | ≤ 5000 ms | 249 ms | ✓ |
| Buchung serverseitig gespeichert (API-Gegenprobe) | 1 Buchung 2026-12-18 08:00–12:30, 240 min | 1 Buchung 2026-12-18 08:00–12:30, 240 min | ✓ |
| Fehlermeldung in der Oberfläche nennt Ursache (Q03) | …überschneidet… | Dieser Zeitraum überschneidet sich mit einer Buchung. | ✓ |
| Dialog bleibt offen, Eingaben erhalten | offen, Beginn 10:00 | offen, Beginn 10:00 | ✓ |
| Gespeicherte Daten nach Fehleingabe unverändert | identisch | identisch | ✓ |

> Gerät: Smartphone 390×844 (iPhone-Grösse), Mobilfunk langsames 4G (150 ms, 1.6 Mbit/s); Testtag 2026-12-18; Screenshots GP-03-1 … GP-03-4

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

### UI-06 · Fehlermeldungen im Dialog «Zeit erfassen»: Überschneidung, zu lange Pause, Datum in der Zukunft, Ende vor Beginn

- Risiko: R4 Fehleingaben (Prio 2) · Anforderung: F02, F03, Q03 · Methode: Oberflächentest headless (Chrome DevTools-Protokoll), Screenshots, API-Gegenprobe
- Rolle: Mitarbeit
- Ausgangsdaten: Buchung 08:00–12:30 an einem freien Plantag (per API angelegt)
- Soll: Je Fall: Meldung im Dialog bezeichnet den Anlass (Überschneidung / Pause / Arbeitstag-Zeitraum / Ende-Beginn); Dialog bleibt mit Eingaben offen; gespeicherte Buchungen vorher = nachher
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Überschneidung (10:00–11:00 gegen 08:00–12:30): Meldung bezeichnet den Anlass (Q03) | Meldung passend zu /überschneidet/i | Tempus: «Dieser Zeitraum überschneidet sich mit einer Buchung.» | ✓ |
| Überschneidung (10:00–11:00 gegen 08:00–12:30): Dialog bleibt offen, Eingaben erhalten | offen, Beginn 10:00 | offen, Beginn 10:00 | ✓ |
| Zu lange Pause (13:00–14:00, 60 min): Meldung bezeichnet den Anlass (Q03) | Meldung passend zu /Pause/ | Tempus: «Die Pause muss kürzer als die erfasste Zeit sein.» | ✓ |
| Zu lange Pause (13:00–14:00, 60 min): Dialog bleibt offen, Eingaben erhalten | offen, Beginn 13:00 | offen, Beginn 13:00 | ✓ |
| Datum in der Zukunft (2026-12-20): Meldung bezeichnet den Anlass (Q03) | Meldung passend zu /Arbeitstag\|Zeitraum\|Zukunft/ | Tempus: «Arbeitstag liegt ausserhalb des zulässigen Zeitraums.» | ✓ |
| Datum in der Zukunft (2026-12-20): Dialog bleibt offen, Eingaben erhalten | offen, Beginn 08:00 | offen, Beginn 08:00 | ✓ |
| Ende vor Beginn (14:00–13:00): Meldung bezeichnet den Anlass (Q03) | Meldung passend zu /Ende.*Beginn/ | Tempus: «Das Ende muss am selben Tag nach dem Beginn liegen.» | ✓ |
| Ende vor Beginn (14:00–13:00): Dialog bleibt offen, Eingaben erhalten | offen, Beginn 14:00 | offen, Beginn 14:00 | ✓ |
| Gespeicherte Daten nach allen Fehleingaben unverändert | identisch | identisch | ✓ |

> Testtag 2026-12-18; Ausgangsbuchung 08:00–12:30 per API angelegt; Screenshots UI-06-1 … UI-06-4

### UI-07 · Stempeluhr in der Oberfläche: einstempeln, verwerfen, einstempeln und nach 61 s Zeit buchen

- Risiko: R3 Zeiterfassung (Prio 1) · Anforderung: F04, Q03 · Methode: Oberflächentest headless (Chrome DevTools-Protokoll), Screenshots, API-Gegenprobe
- Rolle: Mitarbeit
- Ausgangsdaten: keine laufende Uhr
- Soll: Status «Gestoppt» → nach Start «Läuft» mit Startzeit; Verwerfen mit Rückfrage → «Gestoppt», keine Buchung; nach 61 s «Zeit buchen» → genau eine Buchung ab Startzeit
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Ausgangszustand | Stempeluhr · Gestoppt | Stempeluhr · Gestoppt · Start und Ende mit der lokalen Uhrzeit erfassen. · Jetzt einstempeln | ✓ |
| Anzeige nach Start (Status, Startzeit) | Läuft · Seit …, 19:53 Uhr | Stempeluhr · Läuft · Seit 19.12.2026, 19:53 Uhr · Betrieb & Support · Zeit buchen · Verwerfen | ✓ |
| Verwerfen: keine Uhr, keine Buchung | Uhr keine, Buchungen 0 | Uhr keine, Buchungen 0 | ✓ |
| Ausstempeln nach 61 s erzeugt eine Buchung ab Startzeit | 1 Buchung 2026-12-19 ab 19:53, ≥ 1 min | 2026-12-19 19:53–19:54 | ✓ |

### UI-08 · Monatsauswertung als CSV exportieren und gegen die Monatsauswertung prüfen

- Risiko: R1 Abrechnung (Prio 1) · Anforderung: F12 · Methode: Oberflächentest headless (Chrome DevTools-Protokoll), Screenshots, API-Gegenprobe
- Rolle: Mitarbeit
- Ausgangsdaten: laufender Monat der Mitarbeit
- Soll: Datei Tempus-<login>-<Monat>.csv, 9 Spalten in Minuten, eine Zeile je Kalendertag; Σ Soll/Arbeit/Gutschrift/Differenz bis heute = Monatsauswertung (API); letzter Saldo = Endsaldo
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Dateiname | Tempus-nora.keller-2026-12.csv | Tempus-nora.keller-2026-12.csv | ✓ |
| Spalten | ["Person","Monat","Datum","Abwesenheit","Soll (min)","Arbeit (min)","Gutschrift (min)","Differenz (min)","Saldo (min)"] | ["Person","Monat","Datum","Abwesenheit","Soll (min)","Arbeit (min)","Gutschrift (min)","Differenz (min)","Saldo (min)"] | ✓ |
| Eine Zeile je Kalendertag | 31 | 31 | ✓ |
| Person und Monat in jeder Zeile | Nora Keller / 2026-12 | Nora Keller / 2026-12 | ✓ |
| Σ Soll, Arbeit, Gutschrift, Differenz (Tage bis heute) = Monatsauswertung | [6720,0,0,-6720] | [6720,0,0,-6720] | ✓ |
| Saldo der letzten Zeile bis heute = Endsaldo | -7580 | -7580 | ✓ |
| Werte als ganze Minuten | nur ganze Zahlen | nur ganze Zahlen | ✓ |

> CSV: 20261219_184907_g01_ui\downloads\Tempus-nora.keller-2026-12.csv

### UI-09 · HR-Stundenliste als CSV exportieren und gegen die Stundenliste prüfen

- Risiko: R1 Abrechnung (Prio 1) · Anforderung: F18, Q03 · Methode: Oberflächentest headless (Chrome DevTools-Protokoll), Screenshots, API-Gegenprobe
- Rolle: HR
- Ausgangsdaten: laufender Monat, alle Personen
- Soll: Eine Zeile je Person mit denselben Werten wie /api/hr/hours; jede Person eindeutig erkennbar
- Status: **Abweichung**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Spalten | ["Monat","Person","Arbeit min","Soll min","Gutschriften min","Unbezahlt min","Monatsdifferenz min","Saldo min","Monatsstatus"] | ["Monat","Person","Arbeit min","Soll min","Gutschriften min","Unbezahlt min","Monatsdifferenz min","Saldo min","Monatsstatus"] | ✓ |
| Alle bis Monatsende eingetretenen Personen | 50 | 50 | ✓ |
| Werte = HR-Stundenliste der API | alle Zeilen gleich | alle Zeilen gleich | ✓ |
| Jede Person in der CSV eindeutig erkennbar (Nachtest B-03) | keine gleichlautenden Zeilen | Martina Müller (2×), Stefan Meier (2×) | ✗ |

> CSV: 20261219_184907_g01_ui\downloads\HR-Stunden-2026-12.csv

### UI-10 · Druckansicht: Monatsauswertung, Stundenliste und Lohnblatt als PDF über den Browser

- Risiko: R1 Abrechnung (Prio 2) · Anforderung: F12, F18, F21, Q03 · Methode: Oberflächentest headless (Chrome DevTools-Protokoll), Screenshots, API-Gegenprobe
- Rolle: Mitarbeit, HR
- Ausgangsdaten: laufender Monat; Lohnblatt-Entwurf der Teilzeit-Person (aus AB-06)
- Soll: Druck wird ausgelöst; im Druck keine Navigation; Kopfzeile nennt Person und Monat; Stundenliste ohne Lohnblatt und umgekehrt; Lohnblatt mit Arbeitgeber, Person, Monat, Auszahlungsbetrag, bearbeitender Person; PDF-Datei erzeugt
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Monatsauswertung: Druck über den Browser ausgelöst | report | report | ✓ |
| Druckansicht ohne Navigation und Schaltflächen | Navigation aus, Kopfzeile an | Navigation aus, Kopfzeile an | ✓ |
| Kopfzeile des Ausdrucks nennt Person und Monat (Q03) | Tempus · Nora Keller · 2026-12 | Tempus · Nora Keller · 2026-12 | ✓ |
| Stundenliste: Druck ausgelöst | hours | hours | ✓ |
| Stundenliste im Druck: Liste an, Lohnblatt aus | Liste an, Lohnblatt aus | Liste an, Lohnblatt aus | ✓ |
| Lohnblatt: Druck/PDF ausgelöst | slip | slip | ✓ |
| Lohnblatt im Druck: nur Lohnblatt, mit Arbeitgeber, Person, Monat, Auszahlung, bearbeitender Person (F21) | Liste aus; enthält M450-AUTO Testfirma, Luca Meier, 2026-12, Auszahlungsbetrag, Elena Rossi | Liste aus; 5/5 Angaben gefunden | ✓ |

> Überschrift im Ausdruck: «Nora Keller · Dezember 2026»; Kopfzeile: «Tempus · Nora Keller · 2026-12»

### UI-11 · Rollenansichten: Navigation, Personenauswahl und sichtbare Projekte je Rolle

- Risiko: R2 Rollenrechte (Prio 1) · Anforderung: F15, Q02, Q03, Rollenbeschreibung · Methode: Oberflächentest headless (Chrome DevTools-Protokoll), Screenshots, API-Gegenprobe
- Rolle: alle fünf Rollen
- Ausgangsdaten: Testkonten je Rolle (daten/testdaten.json); Projektleitungen laut Administration
- Soll: Mitarbeit: 4 Bereiche, keine Personenauswahl; Projektleitung: + Projektstunden nur eigene Projekte; Entwicklungsleitung: + Projektstunden alle; HR: + Personalbüro, Personenauswahl; Administration: alle 7 Bereiche, alle Projekte
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| mitarbeit (nora.keller): Navigation | ["Übersicht","Arbeitszeiten","Abwesenheiten","Monatsauswertung"] | ["Übersicht","Arbeitszeiten","Abwesenheiten","Monatsauswertung"] | ✓ |
| mitarbeit: Personenauswahl (fremde Journale) | keine | keine | ✓ |
| projektleitung (samira.frei): Navigation | ["Übersicht","Arbeitszeiten","Abwesenheiten","Monatsauswertung","Projektstunden"] | ["Übersicht","Arbeitszeiten","Abwesenheiten","Monatsauswertung","Projektstunden"] | ✓ |
| projektleitung: Personenauswahl (fremde Journale) | keine | keine | ✓ |
| projektleitung: Projekte in «Projektstunden» | ["Kundenportal"] | ["Kundenportal"] | ✓ |
| entwicklungsleitung (jonas.baumann): Navigation | ["Übersicht","Arbeitszeiten","Abwesenheiten","Monatsauswertung","Projektstunden"] | ["Übersicht","Arbeitszeiten","Abwesenheiten","Monatsauswertung","Projektstunden"] | ✓ |
| entwicklungsleitung: Personenauswahl (fremde Journale) | keine | keine | ✓ |
| entwicklungsleitung: Projekte in «Projektstunden» | ["Betrieb & Support","Interne Weiterbildung","Kundenportal"] | ["Betrieb & Support","Interne Weiterbildung","Kundenportal"] | ✓ |
| hr (elena.rossi): Navigation | ["Übersicht","Arbeitszeiten","Abwesenheiten","Monatsauswertung","Personalbüro"] | ["Übersicht","Arbeitszeiten","Abwesenheiten","Monatsauswertung","Personalbüro"] | ✓ |
| hr: Personenauswahl (fremde Journale) | vorhanden | vorhanden (50 Personen) | ✓ |
| administration (andrea.schmid): Navigation | ["Übersicht","Arbeitszeiten","Abwesenheiten","Monatsauswertung","Verwaltung","Personalbüro","Projektstunden"] | ["Übersicht","Arbeitszeiten","Abwesenheiten","Monatsauswertung","Verwaltung","Personalbüro","Projektstunden"] | ✓ |
| administration: Personenauswahl (fremde Journale) | vorhanden | vorhanden (50 Personen) | ✓ |
| administration: Projekte in «Projektstunden» | ["Betrieb & Support","Interne Weiterbildung","Kundenportal"] | ["Betrieb & Support","Interne Weiterbildung","Kundenportal"] | ✓ |

### UI-12 · Schmale und breite Bildschirme: Smartphone 320 px und Tablet 768 px

- Risiko: R3 Zeiterfassung (Prio 2) · Anforderung: Q03 · Methode: Oberflächentest headless (Chrome DevTools-Protokoll), Screenshots, API-Gegenprobe
- Rolle: Mitarbeit
- Ausgangsdaten: laufender Monat
- Soll: Übersicht, Arbeitszeiten, Monatsauswertung ohne horizontales Scrollen der Seite; Person und Monat sichtbar
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Smartphone klein 320×640, Übersicht: kein horizontales Scrollen der Seite | Inhalt ≤ 320 px | 320 px | ✓ |
| Smartphone klein 320×640: Person und Monat sichtbar | Nora Keller · Monat | Nora Keller · Monat sichtbar | ✓ |
| Smartphone klein 320×640, Arbeitszeiten: kein horizontales Scrollen der Seite | Inhalt ≤ 320 px | 320 px | ✓ |
| Smartphone klein 320×640, Monatsauswertung: kein horizontales Scrollen der Seite | Inhalt ≤ 320 px | 320 px | ✓ |
| Tablet 768×1024, Übersicht: kein horizontales Scrollen der Seite | Inhalt ≤ 768 px | 768 px | ✓ |
| Tablet 768×1024: Person und Monat sichtbar | Nora Keller · Monat | Nora Keller · Monat sichtbar | ✓ |
| Tablet 768×1024, Arbeitszeiten: kein horizontales Scrollen der Seite | Inhalt ≤ 768 px | 768 px | ✓ |
| Tablet 768×1024, Monatsauswertung: kein horizontales Scrollen der Seite | Inhalt ≤ 768 px | 768 px | ✓ |
