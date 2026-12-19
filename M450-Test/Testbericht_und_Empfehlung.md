# Testbericht und Einführungsempfehlung Tempus 1.1.0

**Modul M450 · INA3b · Gruppe 1** · Stand 19.12.2026 (Gesamttest) · Grundlage: [Testkonzept.md](Testkonzept.md), [Abdeckung.md](Abdeckung.md), [Befunde.md](Befunde.md), [ui/UI-Testfaelle.md](ui/UI-Testfaelle.md), Protokolle in `ergebnisse/`

## 1. Empfehlung

**Ja, Einführung unter Bedingungen.** Zeiterfassung, Monatsabrechnung, Gleitzeit bei Teilzeit, alle fünf Abwesenheitsarten, Projektsummen nach Korrekturen und das Lohnblatt rechnen in allen Tests exakt nach den unabhängig nachgerechneten Sollwerten, einschliesslich der Abnahmebeispiele des Pflichtenhefts (240 min; Ferien Differenz 0; Gleitzeitabbau −8 h; CHF 240.00 / 225.00). Bei keiner Fehleingabe und keiner parallelen Nutzung gingen gespeicherte Daten verloren, und kein Test zeigte einen Zugriff auf fremde Daten. Es gibt keinen kritischen Befund. Die Einführung soll erst erfolgen, wenn diese Bedingungen erfüllt sind:

1. **B-01 (hoch) beheben** oder von der Auftraggeberschaft schriftlich als zulässig erklären lassen (Annahme A3): HR kann das eigene Lohnblatt erstellen, ändern und ein definitives eigenes Lohnblatt wieder öffnen. Bis zur Korrektur gilt organisatorisch: Lohnblätter der HR-Personen bearbeitet nur die Administration; das Änderungsprotokoll wird monatlich kontrolliert. Nachtest: `node run.mjs --nur RR-08,RR-12` muss bestehen.
2. **B-02 auf der produktiven Hardware messen:** 20 gleichzeitige Anmeldungen dauern auf g01 p95 10.4–11.0 s (Soll A1 ≤ 3 s). Vor dem Start `node run.mjs --nur LT-04` auf dem Zielrechner; liegt p95 über 3 s, Hardware verstärken oder gestaffelten Arbeitsbeginn als Übergang vereinbaren.
3. **B-05 Zeitsynchronisation** auf dem produktiven Host einrichten (NTP) und mit `node run.mjs --nur AN-08` nachweisen (Abweichung ≤ 60 s). Auf g01 geht die Uhr 222 s vor; Stempelzeiten und Protokollzeitpunkte sind dadurch um rund 4 Minuten verschoben.
4. **B-03 entschärfen:** Bis die Auswahl das Login zeigt, gleichnamige Personen in den Stammdaten eindeutig benennen (z. B. «Martina Müller (Bau)»), weil sie in Personenauswahl, HR-Stundenliste und CSV nicht unterscheidbar sind.
5. **Offene Fragen** 1–5 des Testkonzepts (Leistungsgrenzen A1, Auslegung A3, Geräte für «unterwegs», Server-Reset, Namensdoppel) durch die Auftraggeberschaft beantworten lassen; sie sind seit dem 11.12.2026 unbeantwortet.

B-04 und B-06 (gering, Wortlaut von Meldungen) können nach der Einführung behoben werden.

## 2. Testläufe und Version (19.12.2026)

| Lauf | Ziel | Umfang | Ergebnis | Protokoll |
|---|---|---|---|---|
| Komponenten | `Tempus.Core` | 26 Testmethoden, 59 Ausführungen | 59 bestanden | `ergebnisse/20261219_181838_komponententest/` |
| API, Schlusslauf | lokal, frische Kopie der Demodaten | 73 Fälle R1–R7 | **69 bestanden, 3 Abweichung** (RR-08, RR-12, FE-13), **1 nicht ausgeführt** (AN-06 nur HTTPS) | `ergebnisse/20261219_190036_lokal/` |
| API, Schlusslauf | Server g01 | 72 Fälle R1–R7 inkl. langsamer Fälle (ohne AN-08) | **60 bestanden, 3 Abweichung** (RR-08, FE-13, LT-04), **9 nicht ausgeführt** (nur lokal, A5) | `ergebnisse/20261219_184613_g01/` |
| API, Nachlauf | Server g01 | AN-08 Serverzeit | **Abweichung** (+222 s) | `ergebnisse/20261219_185517_g01/` |
| Oberfläche headless | Server g01 | GP-01 … GP-03, UI-04, UI-06 … UI-12 (11 Fälle) | **9 bestanden, 2 Abweichung** (UI-04, UI-09) | `ergebnisse/20261219_184907_g01_ui/` |
| Oberfläche headless | lokal | dieselben 11 Fälle | 11 bestanden | `ergebnisse/20261219_183929_lokal_ui/` |
| Oberfläche im Chrome | Server g01 | UI-01 … UI-03, Stempeluhr, Monatsauswertung als Mitarbeit (20 Screenshots) | bestanden; Beobachtungen B-05, B-06 | `ui/UI-Testfaelle.md` Durchgang C, `ui/screenshots/g01-20261219/` |
| Spurenkontrolle | Server g01 | 28 Test- und Lastkonten, Monate 10–12/2026 | nichts aktiv entfernbar | `ergebnisse/20261219_190527_g01_spuren/` |

Zwischenläufe desselben Tages (`20261219_182111_lokal`, `20261219_182228_g01`, `20261219_182337_g01`, `20261219_182545_g01_ui`, `20261219_182607_lokal_ui`, `20261219_183158_lokal`, `20261219_184359_lokal`, `20261219_185517_lokal`) liegen ebenfalls in `ergebnisse/`; sie zeigen dieselben Abweichungen.

**Version und Umgebung:** Tempus 1.1.0, Commit `bc47d2c` (Anwendung seit 11.12.2026 unverändert). Die von g01 ausgelieferten Dateien `index.html`, `tempus.js`, `tempus.css` sind per SHA-256 identisch mit dem Repository (Protokollkopf jedes Laufs). Testrechner DESKTOP-4N8V83S, Windows 11, Node.js 22.14.0, .NET SDK 11.0.101 (Tests auf net10.0), Chrome 159.0.8154.108. Ordnernamen tragen die Zeit in UTC (18:46 UTC = 19:46 Schweizer Zeit).

**Testkorrekturen während des Gesamttests** (Fehler im Test, Läufe danach wiederholt): lokale Konfiguration nahm das Serverpasswort, AN-07 verglich CSP ohne Anführungszeichen, RR-09 zählte Konten gegen den Laufbeginn, UI-10 hatte einen falschen Soll-Text. Details in `Testkonzept.md` Abschnitt 8.

## 3. Ergebnis je Risiko

| Risiko (Prio) | Ausgeführte Fälle | bestanden / Abweichung / nicht ausgeführt (lokal · g01) | Was geprüft wurde | Ergebnis | Befunde / Lücken |
|---|---|---|---|---|---|
| R1 Abrechnung (1) | AB-01 … AB-12, UI-08 … UI-10, KT | API lokal 12/0/0 · g01 10/0/2; UI lokal 3/0/0 · g01 2/1/0; Komponenten 59/0/0 | Projektsumme und Monatstotal nach Korrektur (AB-01); Gleitzeit Teilzeit (AB-02); Ferien, Gleitzeitabbau, Unbezahlt, Krankheit, Sabbatical mit nachgerechneten Tageswerten (AB-03 … AB-05, AB-08, AB-09); Lohnblatt mit Rundung (AB-06); HR-Liste = Einzelauswertung, 50 Personen, 2 Monate (AB-07); Monatsvorschau (AB-10); Abnahmebeispiele F11/F21 durchgehend: [480, 240, 260, 225], Ferien [480, 480, 0], Gleitzeitabbau [480, 0, −480] (AB-11); Wochenplan datieren (AB-12); CSV und Druck/PDF gegen API (UI-08 … UI-10) | **erfüllt** | B-03 (Namensdoppel auch im HR-CSV); AB-11/AB-12 nur lokal |
| R2 Rollenrechte (1) | RR-01 … RR-13, UI-04, UI-11 | API lokal 11/2/0 · g01 10/1/2; UI g01 1/1/0 · lokal 2/0/0 | Rollen-Rechte-Matrix mit fünf Rollen, direkter API-Aufruf, ohne Sitzung, ohne Schutzkopfzeile, fremde Herkunft; Leitungswechsel (lokal); HR öffnet eigenes definitives Lohnblatt (RR-12, lokal); Administration entscheidet eigenen Antrag (RR-13); Rollenansichten aller fünf Rollen (UI-11) | **weitgehend erfüllt** | **B-01** (RR-08, RR-12); kein Zugriff auf fremde Daten gefunden |
| R3 Zeiterfassung (1) | ZE-01 … ZE-10, AN-08, GP-01 … GP-03, UI-07, UI-12, Chrome UI-01 … UI-03 | API lokal 11/0/0 · g01 9/1/1 (inkl. AN-08); UI lokal 5/0/0 · g01 5/0/0; Chrome bestanden | Erfassen, Korrigieren, Löschen, Dauerhaftigkeit nach neuer Anmeldung, Anschluss, 24:00, Stempeluhr inkl. 61 s, Uhr-Konflikt (ZE-08), Stopp über Mitternacht (ZE-09, lokal), Änderungsprotokoll (ZE-10); Büro/Homeoffice/unterwegs auf g01: Anmeldung 613–772 ms, Speichern 66–249 ms (Soll ≤ 5 000 ms); 320 px und 768 px ohne horizontales Scrollen | **erfüllt** | **B-05** (Serveruhr g01); echte Mobilgeräte nicht getestet |
| R4 Fehleingaben (2) | FE-01 … FE-23, UI-06, Chrome UI-03 | API lokal 22/1/0 · g01 21/1/1; UI lokal 1/0/0 · g01 1/0/0 | 23 ungültige Eingaben mit Prüfung der Meldung und Vorher-Nachher-Vergleich; vier Fehlermeldungen im Dialog, Daten unverändert | **erfüllt** | B-04 (nur API), B-06 (Wortlaut) |
| R5 Gleichzeitige Nutzung (2) | LT-01 … LT-04 | lokal 4/0/0 · g01 3/1/0 | g01: 20 Personen × 3 Durchgänge, Lesen p95 1 079 ms, Schreiben p95 871 ms, max 1 092 ms, 0 Fehler, 0 nicht lesbare Buchungen, 0 Restbuchungen (LT-01); 10 zeitgleiche Konfliktbuchungen → genau 1 gespeichert, 9 × 400 (LT-02); Journal nach Last 15 ms (LT-03); Anmeldespitze (LT-04) | **teilweise erfüllt** | **B-02** (Anmeldung p95 10 886 ms) |
| R6 Monatsabschluss (2) | MA-01 … MA-03 | lokal 3/0/0 · g01 1/0/2 | laufender Monat nicht abschliessbar; Kette Reihenfolge → Sperre → definitives Lohnblatt → Wiederöffnung; Abschluss verhindert bei offenem Antrag und vor Eintritt | **erfüllt** | MA-02/MA-03 nur lokal (A5) |
| R7 Anmeldung/Sitzung (3) | AN-01 … AN-07 | lokal 6/0/1 · g01 6/0/1 | gleiche Meldung bei falschem Login, Sperre nach 10 Versuchen, Cookie-Merkmale, Abmelden, Schutzkopfzeilen, Passwortwechsel (lokal), Demopasswort über HTTPS gesperrt (g01), fremde Hosts, CSP, no-store bei 401/403 (AN-07) | **erfüllt** | Sitzungsablauf 12 h nicht getestet |

Zählweise: Spalte «bestanden / Abweichung / nicht ausgeführt» je Risiko aus den Schlussläufen `20261219_190036_lokal` und `20261219_184613_g01` (AN-08 aus `20261219_185517_g01`) sowie den UI-Läufen `20261219_183929_lokal_ui` und `20261219_184907_g01_ui`.

### 3.1 Antwortzeiten gegen Soll (Annahme A1), Server g01

| Messgrösse | Soll A1 | `182228_g01` | `182337_g01` | `184613_g01` | Status |
|---|---|---|---|---|---|
| Lesen p95 (20 Personen) | ≤ 2 000 ms | 298 ms | 838 ms | 1 079 ms | erfüllt |
| Schreiben p95 (20 Personen) | ≤ 2 000 ms | 216 ms | 811 ms | 871 ms | erfüllt |
| Maximale Einzelantwort | ≤ 5 000 ms | 365 ms | 961 ms | 1 092 ms | erfüllt |
| Fehler / Abbrüche | 0 | 0 | 0 | 0 | erfüllt |
| Einzelanmeldung | ≤ 2 000 ms | 545 ms | 618 ms | 525 ms | erfüllt |
| 20 gleichzeitige Anmeldungen p95 | ≤ 3 000 ms | 10 998 ms | 10 408 ms | 10 886 ms | **nicht erfüllt (B-02)** |
| Oberfläche: Anmeldung / Speichern je Geräteprofil | ≤ 5 000 ms | 664–884 / 67–255 ms (`182545_g01_ui`) | — | 613–772 / 66–249 ms (`184907_g01_ui`) | erfüllt |

Lokal (Testrechner) lagen alle Werte deutlich unter dem Soll (Anmeldespitze p95 65 ms, `20261219_190036_lokal`).

## 4. Befunde

| Nr | Schweregrad | Status 19.12.2026 | Bedingung für Einführung |
|---|---|---|---|
| B-01 | hoch | offen (RR-08 g01 und lokal, RR-12 lokal) | ja (Bedingung 1) |
| B-02 | mittel | offen (LT-04, drei Läufe) | ja (Bedingung 2) |
| B-03 | mittel | offen (UI-04, UI-09) | ja, Übergangslösung (Bedingung 4) |
| B-04 | gering | offen (FE-13) | nein |
| B-05 | mittel (Betrieb) | neu (AN-08, Chrome) | ja (Bedingung 3) |
| B-06 | gering | neu (UI-06, FE-05, FE-18, Chrome) | nein |

Keiner der Befunde vom 11.12.2026 ist behoben; die Anwendung wurde seither nicht geändert (gleiches Commit, gleiche SHA-256-Werte). Es wurden keine Korrekturen zum Nachtest bereitgestellt.

## 5. Nicht getestete Bereiche und Restrisiken

| Bereich | Restrisiko | Vorschlag |
|---|---|---|
| Monatsabschluss, Leitungswechsel, Wochenplan, neue Konten, Passwortwechsel und Stopp über Mitternacht auf dem Server (nur lokal geprüft, A5/A7) | gering: identischer Quellstand | beim ersten produktiven Monatsabschluss mit HR begleiten |
| Echte Smartphones (iOS Safari, Android) | gering bis mittel | Stichprobe mit je einem Gerät |
| Druckbild auf Papier, CSV in Excel | gering | Sichtprüfung durch HR bei der Schulung |
| Datensicherung, Wiederherstellung, portable Ausgabe, Migration (Q04, Q07, Q08) | mittel | Sicherungskonzept beim Betrieb festlegen und einmal testen |
| Leistung auf produktiver Hardware | mittel (B-02) | LT-01 und LT-04 dort wiederholen |
| Sitzungsablauf nach 12 h (Q01) | gering | — |
| Rollenansichten HR/PL/EL/Administration im sichtbaren Chrome am 19.12. | gering: headless mit derselben Browser-Engine geprüft (UI-04, UI-11), am 11.12. im Chrome geprüft (UI-05) | — |

## 6. Hinweise zum Testvorgehen

* Alle Sollwerte der Abrechnung werden im Test unabhängig nachgerechnet (`api/lib/werkzeug.mjs`) und nicht aus der Anwendung übernommen.
* Testdaten tragen die Markierung `M450-AUTO` und werden vor und nach jedem Fall entfernt. Spurenkontrolle nach allen Läufen (`ergebnisse/20261219_190527_g01_spuren/`): keine Buchungen, keine laufende Uhr, keine offenen oder bewilligten Anträge. Nicht über die API entfernbar und fachlich neutral: 45 Anträge in Endzuständen (Widerrufen 33, Abgelehnt 8, Zurückgezogen 4), Lohnblatt-Entwürfe Dezember 2026 für `luca.meier` (AB-06) und `elena.rossi` (RR-08), Einträge im Änderungsprotokoll.
* Die Leistungsgrenzen sind eine Annahme der Gruppe (A1), weil das Pflichtenheft keine festlegt.
