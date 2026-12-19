# Testkonzept Tempus 1.1.0

**Modul M450 · INA3b · Gruppe 1** · Stand 19.12.2026 · Version 1.2 (Gesamttest: Lücken geschlossen, neue Fälle ZE-08 … ZE-10, AB-08 … AB-12, RR-12, RR-13, FE-17 … FE-23, MA-03, AN-07, AN-08, UI-06 … UI-12; Version 1.1 vom 11.12.2026 im Fork mit Rithush und Rejan)

| Angabe | Wert |
|---|---|
| Testobjekt | Tempus 1.1.0, Quellstand `009b57c` (Unterrichtsausgabe vom 26.11.2026); Gesamttest 19.12.2026 auf Commit `bc47d2c` (Anwendung seit 11.12. unverändert, nur Testdateien ergänzt) |
| Testbasis | Aufgabenstellung mit Auftraggebergespräch, Pflichtenheft Tempus 1.1.0 (F01–F23, Q01–Q08), Bedienungsanleitung `Verteilung/LIESMICH.md` |
| Testumgebung | Gruppen-Testserver `https://g01.ina3b.gbssg.ch` (Basic Auth, Kopie Produktivdaten bis November, 50 Personen) und lokale Instanz mit `Demodaten/tempus.sqlite3` |
| Auftrag | Unabhängiger, systematischer Test als Grundlage für den Einführungsentscheid. Es wird nur getestet: Die Anwendung wird nicht verändert, Abweichungen werden als Befund gemeldet. |
| Ergebnisse | `ergebnisse/` (Protokolle je Lauf), `ui/UI-Testfaelle.md` (Chrome mit Screenshots), `Abdeckung.md` (Anforderung → Testfall → Status), `Befunde.md`, `Testbericht_und_Empfehlung.md` |

---

## 1. Risiken und Prioritäten

Die Priorität folgt aus den möglichen Folgen für Betroffene und Abrechnung (Auftraggeber: «Testen Sie zuerst die Abläufe, deren Ausfall unseren Betrieb oder die Abrechnung besonders stark beeinträchtigen würde»). Schadenshöhe × Eintrittswahrscheinlichkeit ergibt die Risikozahl; sie bestimmt Reihenfolge und Testtiefe.

| Nr | Risikobereich | Mögliche Folge für Betroffene / Abrechnung | Schaden (1–3) | Wahrsch. (1–3) | Risiko | Prio | Testtiefe |
|---|---|---|---|---|---|---|---|
| R1 | **Abrechnung**: Monatstotal, Projektsumme nach Korrektur, Gleitzeit bei Teilzeit, Abwesenheiten, Lohnblatt | Falsche Löhne und Saldi, Nachzahlungen, falsche Projektverrechnung an Kunden, Vertrauensverlust | 3 | 3 (viele Regeln, Teilzeit, Korrekturen) | 9 | 1 | hoch: jede Abwesenheitsart, Teilzeit, Korrektur, Lohnrundung; Komponenten- und Systemtest; Sollwerte nachgerechnet |
| R2 | **Rollenrechte**: Lesen und Ändern fremder Arbeitszeiten, Personaldaten, Löhne | Datenschutzverletzung (DSG), Manipulation von Zeiten oder Löhnen, rechtliche Folgen | 3 | 2 | 6 | 1 | hoch: vollständige Rollen-Rechte-Matrix, alle 5 Rollen positiv und negativ, direkter API-Aufruf |
| R3 | **Zeiterfassung** im Büro, Homeoffice und unterwegs | Zeiten fehlen oder gehen verloren, Mitarbeitende erfassen nicht mehr → Folgefehler in R1 | 3 | 2 | 6 | 1 | hoch: Erfassen, Ändern, Löschen, Stempeluhr, Dauerhaftigkeit, drei Geräteprofile |
| R4 | **Fehleingaben** | Unverständliche Meldungen, Supportaufwand; schlimmstenfalls Verlust bereits gespeicherter Daten | 2 | 2 | 4 | 2 | mittel: Grenzwertanalyse aller Pflichtfelder, Vorher-Nachher-Vergleich |
| R5 | **Gleichzeitige Nutzung**: Antwortzeit und Stabilität | Wartezeiten bei Arbeitsbeginn, Abbrüche, Doppel- oder Teilbuchungen | 2 | 2 | 4 | 2 | mittel: 20 parallele Personen, Konfliktbuchungen, Anmeldespitze |
| R6 | **Monatsabschluss und Wiederöffnung** | Korrekturen in abgeschlossenen Monaten verfälschen bereits ausbezahlte Lohnblätter | 3 | 1 | 3 | 2 | mittel: Zustandsfolge lokal vollständig, auf dem Server nur nicht verändernde Prüfungen |
| R7 | **Anmeldung und Sitzung** | Kontoübernahme, Zugriff durch Unbefugte | 3 | 1 | 3 | 3 | gering bis mittel: Sperre, Cookie-Merkmale, Abmelden, Schutzkopfzeilen |

**Reihenfolge der Durchführung:** R3 (Grundlage für alle Rechnungen) → R1 → R2 → R4 → R6 → R7 → R5. Lasttests laufen am Schluss, damit sie die fachlichen Messungen nicht stören.

**Nicht im Fokus (bewusst ausgeschlossen, siehe Abschnitt 9):** portable Windows-Ausgabe (Q04, Q07), Migration älterer Datenbestände (Q08), Sitzungsablauf nach 12 h. Stopp über Mitternacht (F05), Druck und CSV sind seit 19.12. abgedeckt (ZE-09, UI-08 … UI-10).

---

## 2. Testziele mit prüfbarem Soll

| Risiko | Testziel | Prüfbares Soll (Auszug) | Testfälle |
|---|---|---|---|
| R1 | Projektsumme und Monatstotal stimmen auch nach einer Korrektur | Buchung 08:00–12:30/30 min → Projekt +240 min, Person +240, Gesamt +240, Monatsarbeit +240. Korrektur auf 08:00–11:00 und anderes Projekt → altes Projekt wieder Ausgangswert, neues +180, Monatsarbeit +180. Projektleitung sieht dieselben Werte beim nächsten Aufruf | AB-01 |
| R1 | Gleitzeitsaldo bei Teilzeit ist korrekt | Monatssoll = Σ Wochenplan der Tage bis heute (nachgerechnet); Vortrag = Endsaldo Vormonat; 3 h an planfreiem Tag → +180; 4 h an Plantag (288 min Plan) → Tagesdifferenz −48; Endsaldo = Vortrag + Differenz | AB-02 |
| R1 | Monatsabrechnung mit Abwesenheit stimmt mit nachgerechneten Werten | Ferien: Gutschrift = Tagesplan, Differenz 0; Gleitzeitabbau: Gutschrift 0, Differenz −Tagesplan; Unbezahlt: Soll 0, unbezahlte Minuten in HR-Liste = Tagesplan; beantragt (nicht bewilligt) ohne Wirkung | AB-03, AB-04, AB-05 |
| R1 | Lohnblatt rechnet nach F19–F21 | Grundlohn = Ansatz × (Arbeit + Gutschrift) ÷ 60, kaufmännisch auf Rappen; Abnahmebeispiel 240.00 / 225.00 durchgehend über die API (7 h 30 Arbeit + 30 min Ferien); definitiv nur nach Abschluss | AB-06, AB-11, Komponententests |
| R1 | Abnahmebeispiel F11 und alle Abwesenheitsarten | 8 h Plan: Ferien [Soll 480, Gutschrift 480, Differenz 0], Gleitzeitabbau [480, 0, −480]; Krankheit wie Ferien, Sabbatical Soll 0 | AB-03 … AB-05, AB-08, AB-09, AB-11 |
| R1 | Wochenplan und Monatsvorschau | neuer Plan gilt ab seinem Datum (Soll nachgerechnet); Plan im abgeschlossenen Monat oder vor Eintritt → 400; Soll bis heute und ganzer Monat getrennt, zukünftige Tage ohne Differenz | AB-10, AB-12 |
| R1 | Ausgaben stimmen mit der Berechnung | CSV der Monatsauswertung und der HR-Stundenliste = API-Werte; Druckansicht zeigt Person und Monat, Lohnblatt mit Pflichtangaben | UI-08 … UI-10 |
| R1 | HR-Stundenliste und persönliche Auswertung stimmen überein | Für alle 50 Personen und zwei Monate identische Summen, Saldo = Vortrag + Differenz | AB-07 |
| R2 | Jede Rolle sieht und ändert nur berechtigte Daten, auch bei direktem API-Aufruf | Rollen-Rechte-Matrix (Abschnitt 5.2): erlaubt → HTTP 200/204, verboten → HTTP 403 bzw. 4xx und Daten unverändert | RR-01 … RR-13, UI-04, UI-05, UI-11 |
| R3 | Arbeitszeit lässt sich erfassen, ändern, löschen und bleibt gespeichert | HTTP 204; Werte im Journal; nach neuer Anmeldung unverändert; Stempeluhr nach Regeln F04 | ZE-01 … ZE-10, UI-01, UI-02, UI-07 |
| R3 | Serverzeit stimmt (Stempeluhr, «Ende höchstens jetzt», Protokoll) | Abweichung der Serveruhr ≤ 60 s gegenüber NTP-Referenz; Startzeit der Uhr = Ortszeit ± 1 min (Annahme A6) | AN-08 |
| R3 | Erfassung funktioniert im Büro, Homeoffice und unterwegs | Je Geräteprofil: Anmeldung und Speichern ≤ 5 s, kein horizontales Scrollen, Person sichtbar, Buchung serverseitig gespeichert; auch bei 320 px und 768 px | GP-01 … GP-03, UI-12 |
| R4 | Fehleingaben werden verständlich gemeldet, gespeicherte Daten bleiben | HTTP 400; deutsche Meldung nennt die Ursache (z. B. «Pause»); keine technische Meldung; Journal, Anträge und Summen vorher = nachher | FE-01 … FE-23, UI-03, UI-06, GP-01 … GP-03 (Schritt 3) |
| R5 | Anwendung bleibt bei paralleler Nutzung schnell und konsistent | Annahme A1 (Abschnitt 6): p95 ≤ 2 s, max ≤ 5 s, 0 Fehler, keine Restbuchungen; bei Konflikt höchstens eine Buchung | LT-01 … LT-04 |
| R6 | Abgeschlossene Monate sind gesperrt, Wiederöffnung nur in definierter Reihenfolge | Abschluss nur vergangener Monate in Reihenfolge; Buchen/Ändern/Löschen im abgeschlossenen Monat → 400; Wiederöffnen erst nach Öffnen des definitiven Lohnblatts | MA-01 … MA-03 |
| R7 | Nur berechtigte Personen erhalten eine Sitzung | Gleiche Meldung bei unbekanntem Login; Sperre nach 10 Fehlversuchen; Cookie HttpOnly/SameSite=Strict/Secure; Abmelden beendet Sitzung; Demopasswort über HTTPS gesperrt; fremde Hosts abgewiesen, CSP und no-store auch bei Fehlerantworten | AN-01 … AN-07 |

### 2.1 Annahmen

| Nr | Annahme | Begründung |
|---|---|---|
| A1 | Leistungs-Soll: 20 gleichzeitige Personen; Lesen und Schreiben p95 ≤ 2 s, kein Aufruf > 5 s; 20 gleichzeitige Anmeldungen p95 ≤ 3 s; 0 Fehler | Pflichtenheft nennt ausdrücklich keine Grenzwerte («offene Abnahmegrösse»). 50 Mitarbeitende, davon erfahrungsgemäss bis 40 % zur gleichen Zeit bei Arbeitsbeginn. 2 s gilt als übliche Schwelle für flüssiges Arbeiten. |
| A2 | «Büro», «Homeoffice» und «unterwegs» unterscheiden sich durch Gerät und Netz, nicht durch die Funktion. Abgebildet durch Desktop/LAN, Laptop/Internet, Smartphone/Mobilfunk (emuliert) | Q03 und Q05 beschreiben dieselbe Instanz über eine Netzadresse |
| A3 | HR darf eigene HR-Vorgänge (Antrag, Monatsabschluss, Lohnblatt) nicht selbst bearbeiten | Pflichtenheft: Die Administration nutzt «alle … HR-Funktionen, einschliesslich der Bearbeitung eigener HR-Vorgänge» und «Für eigene HR-Anträge entscheidet die Administration» |
| A4 | Auf dem gemeinsamen Testserver dürfen Testbuchungen und Anträge erstellt werden, wenn sie markiert und wieder entfernt werden | Testumgebung ist eine Kopie für «typische Abläufe»; alle Testdaten tragen die Markierung `M450-AUTO` |
| A5 | Abschlüsse, Projektleitungen, Wochenpläne, neue Konten und Passwörter werden auf dem Server nicht verändert | Lassen sich für die anderen Gruppenmitglieder nicht sicher zurücksetzen; diese Fälle laufen lokal (Kennzeichen `nurLokal` im Code) |
| A6 | Die Uhr des Servers ist mit einer Zeitquelle synchronisiert; zulässig sind ± 60 s | Stempeluhr, «Ende höchstens jetzt» (F02) und Änderungsprotokoll (F17) verwenden die Serverzeit. Referenz: Testrechner mit Windows-Zeitdienst (NTP) |
| A7 | Der Stopp über Mitternacht (F05) darf lokal durch eine Uhr-Zeile mit Start gestern 22:00 in der Kopie der Demodatenbank vorbereitet werden | Die Serveruhr lässt sich nicht verstellen; die Anwendung selbst wird nicht verändert, nur der Ausgangszustand der lokalen Testdaten |

### 2.2 Offene Fragen an die Auftraggeberschaft

1. Gelten die Leistungsgrenzen aus A1 (Personenzahl, Aktionen, Sekunden)?
2. Ist A3 richtig verstanden: Darf HR das eigene Lohnblatt bearbeiten? (Befund B-01 hängt davon ab.)
3. Welche Geräte und Browser sind für «unterwegs» verbindlich (z. B. iOS Safari)?
4. Wie wird der Testserver zurückgesetzt, und dürfen Monatsabschlüsse dort getestet werden?
5. Sind gleichnamige Personen (zwei «Martina Müller», zwei «Stefan Meier») ein realer Zustand, der unterstützt werden muss?

Stand 19.12.2026: Alle fünf Fragen sind **weiterhin offen** (keine Antwort der Auftraggeberschaft erhalten). Neu: Ist die Zeitsynchronisation des Servers (A6) Teil der Betriebsvoraussetzungen? (Befund B-05)

---

## 3. Testmethoden und Werkzeuge

| Ziel / Risiko | Methode | Teststufe | Manuell / automatisiert | Begründung |
|---|---|---|---|---|
| R1 Rechenregeln | Äquivalenzklassen je Abwesenheitsart, Grenzwerte der Rundung, Abnahmebeispiele | Komponententest (xUnit, `unit/`) | automatisiert | Regeln liegen isoliert in `Tempus.Core`; schnell, beliebig wiederholbar |
| R1 Abrechnung End-to-End | Delta- und Absolutvergleich mit unabhängig nachgerechnetem Orakel (`lib/werkzeug.mjs`); Abnahmebeispiele des Pflichtenhefts als feste Sollwerte | Systemtest über API | automatisiert | Viele Zahlen, die sich nach jeder Korrektur ändern; Handrechnung wäre fehleranfällig |
| R1 Ausgaben (CSV, Druck) | Vergleich der heruntergeladenen CSV und der Druckansicht mit der API | Oberflächentest headless (`lib/ui-faelle.mjs`) | automatisiert, PDF und Bilder zur Sichtprüfung | Download und Druckdialog sind im ferngesteuerten Chrome nicht sicher bedienbar; headless lassen sich Downloadordner und Druckmedium festlegen |
| R2 Rollenrechte | Rollen-Rechte-Matrix, Positiv-/Negativtest mit getrennten Konten, direkter Aufruf ohne Oberfläche | Systemtest über API | automatisiert | Die Oberfläche blendet Funktionen nur aus; entscheidend ist die Prüfung im Server (Q02) |
| R3 Zeiterfassung | Anwendungsfälle, Grenzwerte (Anschlussbuchung, 24:00), Zustandsübergänge Stempeluhr | System- und Oberflächentest | automatisiert (API + Browser über DevTools-Protokoll) | Datenhaltung per API exakt prüfbar; Geräte per Emulation reproduzierbar |
| R3 Bedienung | Anwendungsfälle aus Sicht der Rollen, Sichtprüfung | Oberflächentest im Chrome (Browser-Erweiterung zur Fernsteuerung, `ui/UI-Testfaelle.md`) | manuell geführt, Screenshots je Schritt | Prüft, was Mitarbeitende wirklich sehen und bedienen (Meldungen, Summen, Navigation) |
| R3 Geräte | Geräte- und Netzemulation, Screenshots | Oberflächentest (`ui-geraete.mjs`, headless Chrome über DevTools-Protokoll) | automatisiert, Sichtprüfung der Screenshots manuell | Das sichtbare Chrome-Fenster lässt sich nicht auf Smartphone-Grösse und Mobilfunk umstellen; die Emulation ist reproduzierbar |
| R4 Fehleingaben | Grenzwertanalyse, ungültige Äquivalenzklassen, Vorher-Nachher-Vergleich | System- und Oberflächentest | automatisiert; Verständlichkeit der Meldung zusätzlich manuell beurteilt | Vergleich «Daten unverändert» ist nur automatisiert vollständig |
| R5 Last | Lasttest mit parallelen Sitzungen, Konkurrenztest | Systemtest | automatisiert (Node.js, ohne Zusatzwerkzeug) | Gleichzeitigkeit ist manuell nicht reproduzierbar; JMeter/k6 wären für 20 Personen überdimensioniert |
| R6 Abschluss | Zustandsbasierter Test | Systemtest | automatisiert, lokal | Verändert gemeinsame Daten |
| R7 Sicherheit | Black-Box-Prüfung von Kopfzeilen und Sperre | Systemtest | automatisiert | — |
| Alle | Code-Durchsicht (statischer Test) der Rechte- und Rechenlogik | statisch | manuell | Hinweise für Testfälle (z. B. RR-08, FE-13) |

**Werkzeuge:** Node.js ≥ 22.5 (keine Pakete nötig; ZE-09 nutzt das eingebaute `node:sqlite`), .NET 10 SDK mit xUnit 2.9, Google Chrome (sichtbar mit Browser-Erweiterung zur Fernsteuerung für UI-01 … UI-05; headless für GP-01 … GP-03, UI-04, UI-06 … UI-12). `api/spuren.mjs` listet verbliebene Testdaten. Alle Werkzeuge sind auf Schulrechnern verfügbar.

---

## 4. Testumgebung und Ausgangszustand

| Element | Server g01 | Lokal |
|---|---|---|
| Adresse | `https://g01.ina3b.gbssg.ch` (Basic Auth) | `http://127.0.0.1:5184` |
| Daten | Kopie Produktivsystem bis November 2026, 50 Personen, Logins `vorname.nachname` | `Demodaten/tempus.sqlite3` (50 Personen, 1 896 Buchungen, Logins `nora`, `hr`, `admin` …) |
| Version | Ausgelieferte `index.html`, `tempus.js`, `tempus.css` werden je Lauf per SHA-256 mit dem Repository verglichen (Protokollkopf) | Build aus dem ausgecheckten Quellstand (19.12.: `bc47d2c`), Start mit `--no-launch-profile` |
| Zugangsdaten | Nur in `M450-Test/.env` (nicht eingecheckt) | Demopasswort aus README |

**Ausgangszustand wiederherstellen:** Jeder Testfall entfernt vor und nach der Ausführung alle eigenen Buchungen und offenen Anträge mit der Markierung `M450-AUTO`; bewilligte Testabwesenheiten widerruft HR. Testtage werden zur Laufzeit gewählt (freie Tage im laufenden Monat vor heute), sodass die Tests unabhängig von vorhandenen Daten wiederholbar sind. Lokal wird der Ausgangsstand durch erneutes Kopieren von `Demodaten/tempus.sqlite3` hergestellt.

**Nicht entfernbare Spuren auf dem Server** (dokumentiert, fachlich neutral): Abwesenheitsanträge im Status *Widerrufen* / *Abgelehnt* / *Zurückgezogen* mit Notiz `M450-AUTO`, Lohnblatt-Entwürfe Dezember für `luca.meier` und `elena.rossi`, Einträge im Änderungsprotokoll. `node spuren.mjs` listet sie (lesend); `--aufraeumen` entfernt alles, was sich entfernen lässt.

---

## 5. Testdaten

### 5.1 Testkonten und Geschäftsrollen

| Testrolle | Konto Server | Konto lokal | Zweck |
|---|---|---|---|
| Mitarbeit 100 % | nora.keller | nora | Zeiterfassung, Fehleingaben |
| Mitarbeit Teilzeit 60 % (288 min Mo–Fr) | luca.meier | luca | Gleitzeit, Abwesenheiten, Lohnblatt |
| zweite Mitarbeit (fremde Daten) | chiara.bernasconi | team03 | Ziel der Negativtests |
| Projektleitung | samira.frei, mara.vogel | samira, mara | Projektbericht eigene Projekte |
| Entwicklungsleitung | jonas.baumann | jonas | Gesamtübersicht |
| Personalbüro (HR) | elena.rossi | hr | Entscheide, Stundenliste, Lohnblatt |
| Administration | andrea.schmid | admin | Verwaltung, Referenz für alle Projekte |
| Lastprofil (20 Personen) | siehe `daten/testdaten.json` | team04 … team23 | R5 |

### 5.2 Sollrechte (Rollen-Rechte-Matrix)

| Funktion | Mitarbeit | Projektleitung | Entwicklungsleitung | HR | Administration |
|---|---|---|---|---|---|
| eigenes Journal lesen / buchen | ja | ja | ja | ja | ja |
| fremdes Journal lesen | nein | nein | nein | ja | ja |
| Projektbericht | nein | nur eigene Projekte | alle | nein | alle |
| HR-Stundenliste, fremdes Lohnblatt | nein | nein | nein | ja | ja |
| eigenes Lohnblatt bearbeiten | nein | nein | nein | **nein (A3)** | ja |
| fremde Buchung ändern/löschen | nein | nein | nein | nein | nein |
| fremden Antrag entscheiden | nein | nein | nein | ja | ja |
| eigenen Antrag entscheiden / eigenen Monat abschliessen | nein | nein | nein | nein | ja |
| Konto, Projekt, Leitung, Wochenplan | nein | nein | nein | nein | ja |

### 5.3 Normal-, Grenz- und Fehlerfälle

| Klasse | Beispiele (Testfall) |
|---|---|
| Normalfall | 08:00–12:30 / 30 min (ZE-01, AB-01); Ferien an Plantag (AB-03); Stundenlohn CHF 30.00 (AB-06) |
| Grenzfall gültig | Login mit Punkt/Bindestrich/Unterstrich, Anfangssaldo 600 000, Wochenplan 2 400 min (FE-23); Buchung bis direkt an die laufende Uhr (ZE-08); Anschlussbuchung 12:00 nach Ende 12:00 (ZE-04); Ende 24:00 (ZE-04); Notiz 300 Zeichen (FE-15); Pause = Dauer − 1 (Komponententest); Datum 2000-01-01 / 2099-12-31; Arbeit an planfreiem Tag (AB-02); 457 min → Rundung CHF 228.50 (AB-06); Buchung heute bis 2 min vor jetzt (ZE-06) |
| Fehlerfall | Pause = Dauer, negative Pause, Ende vor Beginn, 25:00, 8:00, 1999-12-31, morgen, Notiz 301 Zeichen, unbekanntes Projekt, Überschneidung, umgekehrter Zeitraum, unbekannte Abwesenheitsart, Text statt Zahl, Betrag mit 3 Dezimalstellen, negative Zulage (FE-01 … FE-16); überschneidender Antrag, Buchung/Antrag vor Eintritt, Ende 10 min in der Zukunft, Abzüge > Brutto, 1 000 000.01 CHF, unbekanntes Lohnmodell, ungültige Logins/Pläne, doppelter Projektname (FE-17 … FE-23) |
| Konfliktfall | 10 zeitgleiche überlappende Buchungen (LT-02); Buchung an bewilligtem Ferientag (AB-03 … AB-05); Buchung im abgeschlossenen Monat (MA-02); Buchung über laufende Uhr (ZE-08); Ferien bewilligen an Tag mit Buchung (FE-21); Abschluss bei offenem Antrag (MA-03); Uhr über Mitternacht (ZE-09) |

---

## 6. Kriterien für Antwortzeit und Stabilität (Annahme A1)

| Messgrösse | Aktion | Soll |
|---|---|---|
| Antwortzeit Lesen | Journal (`/api/state`) | p95 ≤ 2 000 ms bei 20 gleichzeitigen Personen |
| Antwortzeit Schreiben | Buchen, Korrigieren, Löschen | p95 ≤ 2 000 ms bei 20 gleichzeitigen Personen |
| Spitzenwert | jede Aktion | kein Aufruf > 5 000 ms |
| Anmeldung | 20 Personen gleichzeitig | p95 ≤ 3 000 ms; Einzelanmeldung ≤ 2 000 ms |
| Oberfläche | Anmeldung bis Übersicht, Speichern bis Dialog zu | ≤ 5 000 ms auch im Mobilfunkprofil |
| Stabilität | alle Aufrufe | 0 Fehler (HTTP 5xx, Abbruch), jede gespeicherte Buchung sofort lesbar, keine Restbuchungen |
| Konsistenz | 10 überlappende Buchungen gleichzeitig | genau 1 gespeichert, 9 mit verständlicher Meldung abgewiesen |

---

## 7. Ablauf, Ein- und Ausstiegskriterien

* **Eingang:** Testserver erreichbar, Version per Dateivergleich bestätigt, Testkonten anmeldbar.
* **Ablauf je Lauf:** `node run.mjs` (API), `node ui-geraete.mjs` (Geräteprofile), `dotnet test` (Komponenten), Oberflächentests im Chrome nach `ui/UI-Testfaelle.md`. API-Suite und Oberflächentests laufen nie gleichzeitig. Jeder Lauf erzeugt einen Ordner `ergebnisse/<Datum_Zeit>_<Ziel>/` mit Protokoll, Rohdaten und HTTP-Log.
* **Abweichung:** Status «Abweichung» wird geprüft: Liegt der Fehler im Test, wird der Test korrigiert und der Lauf wiederholt. Liegt er in der Anwendung, entsteht ein Befund in `Befunde.md` (Soll, Ist, Schritte, Schweregrad, Nachweis). Die Anwendung wird nicht geändert.
* **Schweregrade:** *kritisch* (falsche Abrechnung oder unberechtigter Zugriff auf fremde Daten, sofort melden) · *hoch* (Regel verletzt mit Missbrauchs- oder Fehlerpotenzial) · *mittel* (Arbeit erschwert, Umgehung möglich) · *gering* (kosmetisch, nur über API erreichbar).
* **Nachtest:** Bereitgestellte Korrekturen werden mit demselben Testfall erneut geprüft; der Lauf wird mit neuer Lauf-ID abgelegt.
* **Ausstieg:** Alle Testfälle der Prio 1 ausgeführt, keine offenen kritischen Befunde, alle Befunde bewertet und in der Empfehlung berücksichtigt.

---

## 8. Testfallkatalog

| ID | Risiko | Anforderung | Kurzbeschreibung | Ort |
|---|---|---|---|---|
| ZE-01 … ZE-07 | R3 | F01–F04, F06, F17 | Erfassen, Korrigieren, Löschen, Anschluss/24:00, Stempeluhr, heute, Stopp nach 61 s | `api/faelle/r3-zeiterfassung.mjs` |
| ZE-08 … ZE-10 (neu 19.12.) | R3 | F03, F04, F05, F17 | Buchung über laufende Uhr; Stopp über Mitternacht (nur lokal, A7); Änderungsprotokoll | `api/faelle/r3-zeiterfassung.mjs` |
| UI-01 … UI-03 | R3, R4 | F01–F03, Q03 | Im Chrome: erfassen, neu anmelden, korrigieren, Fehleingaben, löschen | `ui/UI-Testfaelle.md` |
| GP-01 … GP-03 | R3, R4 | F01, F02, Q03, Q05 | Büro, Homeoffice, unterwegs (Geräte- und Netzemulation) inkl. Fehlermeldung | `api/ui-geraete.mjs` |
| AB-01 … AB-07 | R1 | F06–F12, F15, F18–F21 | Korrektur, Teilzeit, Ferien, Gleitzeitabbau, Unbezahlt, Lohnblatt, HR-Liste | `api/faelle/r1-abrechnung.mjs` |
| AB-08 … AB-12 (neu 19.12.) | R1 | F07, F08, F11, F13, F19–F21 | Krankheit, Sabbatical, Monatsvorschau, Abnahmebeispiele F11/F21 durchgehend (nur lokal), Wochenplan datieren (nur lokal) | `api/faelle/r1-abrechnung.mjs` |
| RR-01 … RR-13 | R2 | F10, F13–F17, F21, F22, Q02 | Rollen-Rechte-Matrix; neu RR-12 (HR öffnet eigenes definitives Lohnblatt, nur lokal), RR-13 (Administration entscheidet eigenen Antrag) | `api/faelle/r2-rollenrechte.mjs` |
| UI-04, UI-05 | R1, R2 | Q03, F13, F16, F19 | Personenauswahl eindeutig; Rollen sehen in der Oberfläche nur ihre Bereiche | `api/ui-geraete.mjs`, `ui/UI-Testfaelle.md` |
| FE-01 … FE-23 | R4 | F01–F03, F07, F09, F10, F16, F20, F22, Q03 | Fehleingaben mit Vorher-Nachher-Vergleich; neu FE-17 … FE-23 (Anträge, Eintritt, Zukunft, Bewilligung mit Buchung, Lohnblatt-Grenzen, Verwaltung nur lokal) | `api/faelle/r4-fehleingaben.mjs` |
| MA-01 … MA-03 | R6 | F13, F14, F21 | Abschluss, Sperre, Wiederöffnung; neu MA-03 offener Antrag und Monat vor Eintritt (nur lokal) | `api/faelle/r6-r7-abschluss-anmeldung.mjs` |
| AN-01 … AN-07 | R7 | F23, Q01, Q02, Q05 | Anmeldung, Sperre, Cookie, Kopfzeilen, Passwortwechsel, Demopasswort; neu AN-07 Hosts, CSP, no-store bei Fehlern | `api/faelle/r6-r7-abschluss-anmeldung.mjs` |
| AN-08 (neu 19.12.) | R3 | F02, F04, F17 | Serverzeit gegen NTP-Referenz, Startzeit der Stempeluhr (A6) | `api/faelle/r6-r7-abschluss-anmeldung.mjs` |
| UI-06 … UI-12 (neu 19.12.) | R1–R4 | F02–F04, F12, F15, F18, F21, Q02, Q03 | Meldungen im Dialog, Stempeluhr, CSV Monatsauswertung und HR-Liste, Druck/PDF, Rollenansichten, 320/768 px | `api/lib/ui-faelle.mjs`, `ui/UI-Testfaelle.md` |
| LT-01 … LT-04 | R5 | Q06 | Last, Konflikt, Stabilität, Anmeldespitze | `api/faelle/r5-last.mjs` |
| KT-01 … KT-15, KT-20 … KT-30 (26 Testmethoden, 59 Ausführungen mit Datenreihen) | R1, R4 | F02, F06–F08, F11, F19–F21 | Rechenregeln, Grenzwerte und Abnahmebeispiele | `unit/Tempus.Core.Tests` |

Jeder Testfall enthält im Code Rolle, Ausgangsdaten, Prüfschritte und Soll; das Protokoll gibt sie je Fall wieder. Die Zuordnung Anforderung → Testfall → Status steht in `Abdeckung.md`.

**Testkorrekturen am 19.12.2026** (Fehler im Test, nicht in der Anwendung; Läufe danach wiederholt): `lib/konfig.mjs` verwendete lokal das Server-Passwort aus `.env` (jetzt Demopasswort bei Schema «lokal»); AN-07 verglich die CSP-Direktiven ohne Anführungszeichen; RR-09 verglich die Kontozahl mit dem Laufbeginn, obwohl lokal AB-11/AB-12/FE-23 vorher eigene Konten anlegen (jetzt vorher/nachher im Fall); UI-10 hatte einen falschen Soll-Text im Prüfschritt «ohne Navigation».

---

## 9. Nicht getestete Bereiche

| Bereich | Grund | Restrisiko |
|---|---|---|
| Stopp der Stempeluhr über Mitternacht (F05) auf dem Server | Verlangt Manipulation der Serveruhr; lokal mit ZE-09 geprüft (A7) | gering: identischer Quellstand, lokal bestanden |
| Sitzungsablauf nach 12 h (Q01) | Testdauer | gering |
| Monatsabschluss, Leitungswechsel, Wochenplan, neue Konten, Passwortwechsel auf dem Server | A5; nur lokal geprüft (RR-11, RR-12, AB-11, AB-12, FE-23, MA-02, MA-03, AN-05, ZE-09) | gering, identischer Quellstand |
| Druckbild auf echtem Drucker, Öffnen der CSV in Excel | Druck als PDF über den Browser und CSV-Inhalt sind mit UI-08 … UI-10 geprüft, nicht das Papierbild und Excel selbst | gering |
| Rollenansichten im sichtbaren Chrome für HR, PL, EL, Administration am 19.12. | Anmeldung mit Passwort nicht durch den Testenden; headless mit UI-04/UI-11 geprüft | gering |
| Portable Windows-Ausgabe, Datensicherung, Migration (Q04, Q07, Q08) | Betrieb liegt beim Kunden | mittel für Datensicherung |
| Echte Mobilgeräte (iOS/Android) | nur Emulation in Chrome | gering bis mittel |
