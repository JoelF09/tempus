# Abdeckung der Anforderungen · Tempus 1.1.0

**Modul M450 · INA3b · Gruppe 1** · Stand 19.12.2026 (Gesamttest)

Diese Datei zeigt, welche Testfälle jede Anforderung des Pflichtenhefts (F01–F23, Q01–Q08) prüfen, wie sie geprüft werden und mit welchem Ergebnis im Gesamttest vom 19.12.2026. Alle Status stammen aus den unten genannten Läufen dieses Tages; ältere Ergebnisse sind nicht übernommen.

## Läufe vom 19.12.2026 (Grundlage aller Status)

| Kürzel | Lauf (Ordner unter `ergebnisse/`) | Ziel | Inhalt | Ergebnis |
|---|---|---|---|---|
| K | `20261219_181838_komponententest` | Quellcode | xUnit, 26 Testmethoden | 59 Ausführungen, 59 bestanden |
| L | `20261219_190036_lokal` | lokal, frische Kopie `Demodaten/tempus.sqlite3` | API-Suite vollständig inkl. AN-08 (73 Fälle) | 69 bestanden, 3 Abweichung (RR-08, RR-12, FE-13), 1 nicht ausgeführt (AN-06, nur HTTPS) |
| S | `20261219_184613_g01` | Server g01 | API-Suite vollständig inkl. langsamer Fälle (72 Fälle, vor Aufnahme von AN-08) | 60 bestanden, 3 Abweichung (RR-08, FE-13, LT-04), 9 nicht ausgeführt (nur lokal, Annahme A5) |
| T | `20261219_185517_g01` (Gegenprobe `20261219_185517_lokal`) | g01 | Nachlauf AN-08 (Serverzeit, neu) | g01 Abweichung (+222 s), lokal bestanden |
| UL | `20261219_183929_lokal_ui` | lokal | Geräte- und Oberflächenfälle headless (11 Fälle) | 11 bestanden |
| US | `20261219_184907_g01_ui` | Server g01 | Geräte- und Oberflächenfälle headless (11 Fälle) | 9 bestanden, 2 Abweichung (UI-04, UI-09) |
| C | `ui/screenshots/g01-20261219/` | Server g01, sichtbarer Chrome | UI-01 … UI-03, Stempeluhr, Monatsauswertung als Mitarbeit; UI-05 Rollenansichten PL, EL, HR, Administration (25 Bilder) | bestanden, Beobachtung Serverzeit |

Frühere Läufe vom 19.12. (`20261219_182111_lokal`, `20261219_184359_lokal`, `20261219_182228_g01`, `20261219_182337_g01`, `20261219_182545_g01_ui`, `20261219_182607_lokal_ui`, `20261219_183158_lokal`) sind Zwischenstände desselben Tages vor den neuen Fällen bzw. vor Testkorrekturen; sie bestätigen dieselben Abweichungen.

Art: **API** = Systemtest über die Schnittstelle (`api/run.mjs`), **Unit** = Komponententest (`unit/`), **Geräte/UI headless** = `api/ui-geraete.mjs`, **Chrome** = manuell geführter Oberflächentest (`ui/UI-Testfaelle.md`), **statisch** = Code-Durchsicht.

## 1. Funktionale Anforderungen F01–F23

| Anf. | Inhalt (kurz) | Testfälle | Art | Status 19.12.2026 | Lücke / Bemerkung |
|---|---|---|---|---|---|
| F01 | Arbeitszeit buchen, ändern, löschen | ZE-01, ZE-02, ZE-03, FE-07, FE-09, FE-15, GP-01 … GP-03, UI-01 … UI-03 | API, Geräte, Chrome | bestanden (L, S, UL, US, C) | — |
| F02 | Zeiten prüfen (Datum, Ende ≤ jetzt, 24:00, Pause) | ZE-04, ZE-06, FE-01, FE-02, FE-04, FE-05, FE-06, FE-08, FE-14, FE-18, FE-19, UI-06, KT | API, Unit, UI headless, Chrome | bestanden (K, L, S, US, C) | Meldung zu Datum in der Zukunft unspezifisch (B-06); Zukunftsprüfung auf g01 um 3 min 42 s verschoben (B-05) |
| F03 | Buchungskonflikte | FE-03, ZE-04, ZE-08, AB-03 (Buchung am Ferientag), MA-02 (abgeschlossener Monat), LT-02, UI-06 | API, UI headless | bestanden (L, S, US); MA-02 nur L | — |
| F04 | Stempeluhr | ZE-05, ZE-07, ZE-08, UI-07, AN-08, Chrome Stempeluhr | API, UI headless, Chrome | bestanden (L, S, US, C); AN-08 bestanden (L), Abweichung auf g01 (T) | Startzeit auf g01 4 min zu spät (B-05) |
| F05 | Stopp über Mitternacht | ZE-09 (neu) | API, lokal (Uhrzeile direkt in der DB-Kopie) | bestanden (L); nicht ausgeführt auf S | Lücke vom 11.12. geschlossen; auf dem Server nicht ausführbar (Serveruhr) |
| F06 | Journal und Übersicht, 240-min-Beispiel | ZE-01, AB-01, UI-01, UI-08 | API, Chrome, UI headless | bestanden (L, S, US, C) | — |
| F07 | Wochenplan datieren | AB-12 (neu), FE-23 (neu), RR-09 | API | bestanden (L); RR-09 auch S; AB-12/FE-23 nicht ausgeführt auf S (A5) | Lücke vom 11.12. geschlossen |
| F08 | Zeitkonto, Monatsvorschau | AB-02, AB-10 (neu), KT | API, Unit | bestanden (K, L, S) | — |
| F09 | Abwesenheit beantragen | FE-11, FE-12, FE-17 (neu), FE-20 (neu), AB-03 | API | bestanden (L, S) | — |
| F10 | Über Anträge entscheiden | RR-05, RR-06, RR-13 (neu), FE-21 (neu) | API | bestanden (L, S) | — |
| F11 | Abwesenheitsarten, Abnahmebeispiel 8 h | AB-03, AB-04, AB-05, AB-08 (neu, Krankheit), AB-09 (neu, Sabbatical), AB-11 (neu, Abnahmebeispiel), KT | API, Unit | bestanden (K, L, S); AB-11 nur L | Abnahmebeispiel: Ferien [480, 480, 0], Gleitzeitabbau [480, 0, −480] (L) |
| F12 | Monatsauswertung, Druck, CSV | UI-08 (neu, CSV), UI-10 (neu, Druck/PDF), Chrome Monatsauswertung | UI headless, Chrome | bestanden (UL, US, C) | Lücke vom 11.12. geschlossen |
| F13 | Zeitmonat abschliessen | MA-01, MA-02, MA-03 (neu), RR-07 | API | MA-01, RR-07 bestanden (L, S); MA-02, MA-03 nur L (A5) | — |
| F14 | Abschluss wieder öffnen | MA-02, RR-12 (neu) | API, lokal | MA-02 bestanden (L); RR-12 Abweichung (L) → B-01 | — |
| F15 | Projektstunden je Rolle | RR-02, AB-01, UI-11 (neu), UI-05 Chrome | API, UI headless, Chrome | bestanden (L, S, UL, US, C) | Gleichnamige Personen im Projektbericht (B-03) |
| F16 | Projekte und Leitung verwalten | RR-09, RR-11, FE-23 (neu, doppelter Projektname) | API | RR-09 bestanden (L, S); RR-11, FE-23 nur L | — |
| F17 | Änderungsprotokoll | ZE-10 (neu) | API | bestanden (L, S) | Lücke vom 11.12. geschlossen; Zeitstempel auf g01 um 3 min 42 s verschoben (B-05) |
| F18 | HR-Stundenliste, Druck, CSV | AB-07, UI-09 (neu, CSV), UI-10 (Druck) | API, UI headless | AB-07, UI-10 bestanden (L, S, UL, US); UI-09 Abweichung auf US (B-03) | Lücke vom 11.12. geschlossen |
| F19 | Grundlohn | AB-06, AB-11 (neu), KT | API, Unit | bestanden (K, L, S); AB-11 nur L | Abnahmebeispiel 240.00 (L, K) |
| F20 | Auszahlung, Grenzen der Beträge | AB-06, FE-16, FE-22 (neu), KT | API, Unit | bestanden (K, L, S) | Auszahlung 225.00 (L, K) |
| F21 | Lohnblatt speichern, schützen, drucken | AB-06, AB-11, MA-02, RR-08, RR-12, UI-10 | API, UI headless | AB-06, UI-10 bestanden; AB-11, MA-02 bestanden (L); RR-08 Abweichung (L, S), RR-12 Abweichung (L) → B-01 | Lücke Druck/PDF vom 11.12. geschlossen |
| F22 | Konten anlegen | FE-23 (neu), RR-09 | API | FE-23 bestanden (L); RR-09 bestanden (L, S) | Lücke vom 11.12. geschlossen (nur lokal, A5) |
| F23 | Anmelden, Abmelden, Passwortwechsel | AN-01, AN-03, AN-05, LT-04 | API | AN-01, AN-03 bestanden (L, S); AN-05 bestanden (L); LT-04 Abweichung (S) → B-02 | — |

## 2. Qualitätsanforderungen Q01–Q08

| Anf. | Inhalt (kurz) | Testfälle | Art | Status 19.12.2026 | Lücke / Bemerkung |
|---|---|---|---|---|---|
| Q01 | Sitzung 12 h, Sperre nach 10 Fehlversuchen, PBKDF2, Cookie | AN-02, AN-03, statisch (PBKDF2 210 000 Iterationen) | API, statisch | bestanden (L, S) | Sitzungsablauf nach 12 h nicht getestet (Testdauer) |
| Q02 | Rechte serverseitig, X-Tempus, Herkunft, Cache, Hosts, Einbettung | RR-01 … RR-13, AN-04, AN-07 (neu) | API | bestanden ausser RR-08, RR-12 (B-01) | Lücke Hosts/CSP vom 11.12. geschlossen |
| Q03 | Oberfläche passt sich an, Person und Monat sichtbar, Meldungen bezeichnen Anlass | GP-01 … GP-03, UI-04, UI-06 (neu), UI-10, UI-11 (neu), UI-12 (neu), FE-01 … FE-23, Chrome UI-03 | UI headless, Chrome, API | überwiegend bestanden; Abweichungen UI-04/UI-09 (B-03), FE-13 (B-04), Beobachtung B-06 | Lücke vom 11.12. (Meldungen in der Oberfläche) geschlossen |
| Q04 | Portable Windows-Ausgabe | — | — | nicht getestet | Betrieb beim Kunden; Restrisiko siehe Testbericht |
| Q05 | Mehrere Geräte über HTTPS, Demopasswort gesperrt | GP-01 … GP-03 (über HTTPS g01), AN-06 | Geräte, API | bestanden (S, US) | echte iOS/Android-Geräte nicht getestet |
| Q06 | Gleichzeitige Änderungen konsistent | LT-01, LT-02, LT-03 | API (Last) | bestanden (L, S) | — |
| Q07 | Ausgangsstand und Sicherung | — (lokale Läufe starten aus `Demodaten/tempus.sqlite3`) | — | nicht getestet | Datensicherung/Neustart ohne Arbeitskopie nicht geprüft |
| Q08 | Ältere Datenbestände, Entwicklungsbetrieb | Konfiguration `--Port`, `--DataDir`, `--NoBrowser` bei jedem lokalen Lauf genutzt | indirekt | Entwicklungsbetrieb bestätigt; Migration nicht getestet | Migration älterer Bestände nicht getestet |
| Abnahmegrösse | Antwortzeit und Last (offen) | LT-01, LT-04, GP-01 … GP-03 gegen Annahme A1 | API, Geräte | LT-01 bestanden; LT-04 Abweichung (S) → B-02 | Grenzwerte weiterhin von der Auftraggeberschaft zu bestätigen (Frage 1) |

## 3. Lücken vom 11.12.2026 und wie sie geschlossen wurden

| Lücke (11.12.) | Neuer Testfall 19.12. | Status |
|---|---|---|
| F05 Stopp über Mitternacht | ZE-09 | geschlossen (lokal bestanden) |
| F12, F18, F21 Druckansicht und CSV | UI-08, UI-09, UI-10 | geschlossen (UI-09 zeigt B-03 auch im CSV) |
| F17 Änderungsprotokoll | ZE-10 | geschlossen |
| F07 Wochenplan datieren | AB-12, FE-23 | geschlossen (lokal) |
| F16, F22 Verwaltung mit gültigen/ungültigen Werten | FE-23 | geschlossen (lokal) |
| Q02 Hosts, Inhaltsrichtlinie | AN-07 | geschlossen |
| Q03 Meldungen und Rollenansichten in der Oberfläche | UI-06, UI-11, UI-12 | geschlossen |
| F11/F21 Abnahmebeispiele durchgehend über die API | AB-11 | geschlossen (lokal) |
| HR-Selbstbearbeitung Wiederöffnen | RR-12 | geschlossen, zeigt Ausweitung von B-01 |
| Serverzeit (neu erkannt bei Chrome-Test) | AN-08 | neu, Abweichung auf g01 (B-05) |
| weiterhin offen | Q04, Q07, Q08-Migration, Sitzungsablauf 12 h, echte Mobilgeräte | siehe Testbericht, Abschnitt «Nicht getestet» |

## 4. Erwartungen der Auftraggeberschaft → Risiko, Testziel, prüfbares Soll, Testfall

| Erwartung (Auftraggebergespräch) | Risiko | Testziel | Prüfbares Soll | Testfälle |
|---|---|---|---|---|
| «Zeiten einfach und zuverlässig erfassen – auch im Homeoffice und unterwegs» | R3 | Erfassen, Ändern, Löschen funktioniert auf drei Geräteprofilen; Buchung bleibt gespeichert | HTTP 204; Journal zeigt Werte; nach neuer Anmeldung unverändert; Anmeldung und Speichern ≤ 5 s je Profil; kein horizontales Scrollen | ZE-01 … ZE-10, GP-01 … GP-03, UI-01, UI-02, UI-07, UI-12 |
| «Monatsabrechnungen und Projektsummen müssen stimmen – Teilzeit, Abwesenheiten, Korrekturen» | R1 | Summen und Saldi gegen unabhängig nachgerechnete Werte | 240 min für 08:00–12:30/30; Korrektur: Projekt −240/+180; Teilzeit-Soll = Σ Wochenplan; Ferien +Tagesplan, Differenz 0; Gleitzeitabbau −Tagesplan; Lohn 240.00/225.00 | AB-01 … AB-12, UI-08 … UI-10, KT |
| «Niemand darf Arbeitszeiten oder Personaldaten einsehen oder verändern ohne Berechtigung» | R2 | Rollen-Rechte-Matrix serverseitig | erlaubt → 200/204; verboten → 403 und Daten unverändert; HR nicht für sich selbst (A3) | RR-01 … RR-13, UI-04, UI-11, AN-07 |
| «Fehleingaben verständlich melden, gespeicherte Daten nicht verlieren» | R4 | Ungültige Eingaben abgewiesen mit Meldung, Daten vorher = nachher | HTTP 400; Meldung nennt Anlass; Journal/Anträge/Summen unverändert | FE-01 … FE-23, UI-03, UI-06 |
| «Mehrere gleichzeitig: ausreichend schnell und stabil» | R5 | Antwortzeit und Stabilität bei 20 Personen | Annahme A1: p95 ≤ 2 s Lesen/Schreiben, Anmeldung p95 ≤ 3 s, 0 Fehler, höchstens eine Konfliktbuchung | LT-01 … LT-04 |
| «Zuerst Abläufe testen, deren Ausfall Betrieb oder Abrechnung stark beeinträchtigt» | R1–R7 | Reihenfolge nach Risikozahl | Ausführung R3 → R1 → R2 → R4 → R6 → R7 → R5; Prio-1-Fälle vollständig | Testkonzept Abschnitt 1, Reihenfolge in `run.mjs` |
| «Fehler nachvollziehbar, kritische Probleme frühzeitig» | alle | Befunde reproduzierbar mit Testfall, Daten, Nachweis | Befund mit Soll, Ist, Schritten, Testdaten, Nachweis, Hinweis für die Entwicklung; kritisch/hoch sofort melden | `Befunde.md`, Protokolle, `http-log.jsonl` |
| «Klare Empfehlung mit offenen Fehlern, Restrisiken, nicht getesteten Bereichen» | alle | Entscheidungsgrundlage | Empfehlung Ja / Ja unter Bedingungen / Nein mit Bedingungen, Befunden und Lücken | `Testbericht_und_Empfehlung.md` |

## 5. Raster-Selbstcheck (Nachweis je Teilaspekt)

| Kriterium | Teilaspekt | Nachweis (Datei / Stelle) | erfüllt |
|---|---|---|---|
| Risiken und Prioritäten | alle Risikobereiche erfasst | `Testkonzept.md` Abschnitt 1, R1–R7 | ja |
| | Folgen beschrieben | `Testkonzept.md` Abschnitt 1, Spalte «Mögliche Folge» | ja |
| | Reihenfolge und Tiefe abgeleitet | `Testkonzept.md` Abschnitt 1, Risikozahl, Prio, Testtiefe, Reihenfolge | ja |
| Testziele | jedes Risiko mit Testziel | `Testkonzept.md` Abschnitt 2 | ja |
| | prüfbares Soll je Ziel | `Testkonzept.md` Abschnitt 2, Spalte «Prüfbares Soll»; Abschnitt 6 | ja |
| | offene Fragen und Annahmen | `Testkonzept.md` 2.1 (A1–A5), 2.2 (Fragen 1–5) | ja |
| Testmethoden | Methode je Ziel | `Testkonzept.md` Abschnitt 3 | ja |
| | Werkzeuge, manuell/automatisiert begründet | `Testkonzept.md` Abschnitt 3, Spalte «Begründung», Werkzeuge | ja |
| | Normal-, Grenz-, Fehlerfälle | `Testkonzept.md` 5.3; `api/daten/testdaten.json` | ja |
| Zeiterfassung | Erfassen und Ändern | ZE-01, ZE-02 (L, S), UI-01, UI-02 (C) | ja |
| | Büro, Homeoffice, unterwegs | GP-01 … GP-03 (US, UL) | ja |
| | Buchungen bleiben gespeichert | ZE-01 Prüfschritt «nach neuer Anmeldung» (L, S), GP Prüfschritt «serverseitig gespeichert» | ja |
| Abrechnung | Projektsumme und Monatstotal nach Korrektur | AB-01 (L, S) | ja |
| | Gleitzeitsaldo bei Teilzeit | AB-02 (L, S) | ja |
| | Monatsabrechnung mit Abwesenheit, nachgerechnet | AB-03 … AB-05, AB-08, AB-09, AB-11 mit Orakel `api/lib/werkzeug.mjs` | ja |
| Rollenrechte | Testkonten und Sollrechte je Rolle | `Testkonzept.md` 5.1, 5.2 | ja |
| | erlaubte Zugriffe eigen/projekt/übergreifend | RR-01, RR-02, RR-03, RR-13, UI-11, UI-05 (C) | ja |
| | unzulässiges Lesen und Ändern mit getrennten Rollen | RR-01, RR-03 … RR-10, RR-12 | ja |
| Fehleingaben | ungültige Eingabe | FE-01 … FE-23 | ja |
| | Meldung erklärt Ursache | FE-Prüfschritt «Meldung nennt Ursache», UI-06, Chrome UI-03 | ja |
| | gespeicherte Daten vorher/nachher | FE-Prüfschritt «Gespeicherte Daten unverändert», UI-06 | ja |
| Gleichzeitige Nutzung | definierte gleichzeitige Aktionen | LT-01 (20 × 3 Durchgänge lesen/buchen/korrigieren/löschen), LT-02, LT-04 | ja |
| | Antwortzeiten gegen Soll | LT-01, LT-04 gegen A1 (`Testkonzept.md` Abschnitt 6) | ja |
| | Stabilität (Fehler, Abbrüche, Datenverlust) | LT-01 (0 Fehler, keine Restbuchungen), LT-02, LT-03 | ja |
| Wiederholbarkeit | konkrete Prüfschritte und Sollwerte | jedes Protokoll «Details je Fall»; `ui/UI-Testfaelle.md` | ja |
| | Rollen, Testdaten, Ausgangszustand wiederherstellbar | `api/daten/testdaten.json`, Aufräumen `M450-AUTO`, `api/spuren.mjs`, frische DB-Kopie (`README.md`) | ja |
| | andere Person kann wiederholen | `README.md` Schritt-für-Schritt | ja |
| Ergebnisnachweise | Lauf, Version, Status, Ist je Fall | Protokollkopf (Commit, SHA-256-Vergleich), Tabellen je Fall | ja |
| | Abweichungen reproduzierbar / Bestandenes belegt | `Befunde.md` (Schritte, Testdaten, Nachweis), Screenshots, `http-log.jsonl` | ja |
| | Empfehlung berücksichtigt Befunde, Lücken, Restrisiken | `Testbericht_und_Empfehlung.md` | ja |
