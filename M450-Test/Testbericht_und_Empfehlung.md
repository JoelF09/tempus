# Testbericht und Einführungsempfehlung Tempus 1.1.0

**Modul M450 · INA3b · Gruppe 1** · Stand 11.12.2026 · Grundlage: [Testkonzept.md](Testkonzept.md), [Befunde.md](Befunde.md), [ui/UI-Testfaelle.md](ui/UI-Testfaelle.md), Protokolle in `ergebnisse/`

## 1. Empfehlung

**Einführung unter Auflagen empfohlen.** Die geschäftskritischen Abläufe Zeiterfassung, Monatsabrechnung, Gleitzeit bei Teilzeit, Abwesenheiten und Projektsummen rechnen in allen Tests exakt nach den unabhängig nachgerechneten Sollwerten. Gespeicherte Daten gingen bei keiner Fehleingabe und keiner parallelen Nutzung verloren. Die Erfassung funktioniert im Büro, im Homeoffice und unterwegs (Smartphone mit Mobilfunk) deutlich unter 5 s. Vor dem produktiven Einsatz müssen folgende Auflagen erfüllt sein:

1. **B-01 beheben oder bewusst akzeptieren:** HR darf das eigene Lohnblatt heute selbst bearbeiten. Bis zur Korrektur organisatorisch regeln: Lohnblätter von HR-Personen erstellt ausschliesslich die Administration, Kontrolle über das Änderungsprotokoll.
2. **B-02 auf der Zielhardware messen:** 20 gleichzeitige Anmeldungen dauern auf dem Testserver rund 11.5 s (p95). Mit `node run.mjs --nur LT-04` vor der Einführung auf dem produktiven Rechner wiederholen; Soll p95 ≤ 3 s.
3. **B-03 entschärfen:** Gleichnamige Personen eindeutig benennen (z. B. «Martina Müller (HR)»), bis die Auswahl das Login anzeigt.
4. **Offene Fragen** aus dem Testkonzept (Leistungsgrenzen A1, Auslegung A3) durch die Auftraggeberschaft bestätigen lassen.

B-04 (gering, nur über die Schnittstelle erreichbar) kann nach der Einführung behoben werden.

## 2. Testläufe und Version (11.12.2026)

| Lauf | Ziel | Umfang | Ergebnis | Protokoll |
|---|---|---|---|---|
| API | Server g01 | 53 Fälle R1–R7 | **47 bestanden, 3 Abweichung (RR-08, FE-13, LT-04), 3 nicht ausgeführt** (RR-11, MA-02, AN-05 nur lokal, Annahme A5) | `ergebnisse/20261211_075800_g01/` |
| API | lokal, Demodaten | 53 Fälle R1–R7 | 50 bestanden, 2 Abweichung (RR-08, FE-13), 1 nicht ausgeführt (AN-06 nur HTTPS) | `ergebnisse/20261211_080006_lokal/` |
| Oberfläche, Geräteprofile | Server g01 | GP-01 … GP-03, UI-04 | 3 bestanden, 1 Abweichung (UI-04) | `ergebnisse/20261211_080744_g01_ui/` |
| Oberfläche, Geräteprofile | lokal | GP-01 … GP-03, UI-04 | 4 bestanden | `ergebnisse/20261211_080720_lokal_ui/` |
| Oberfläche im Chrome | lokal | UI-01, UI-02, UI-03, UI-05 (14 Screenshots) | 4 bestanden | `ui/UI-Testfaelle.md`, `ui/screenshots/` |
| Oberfläche im Chrome | Server g01 | UI-01 … UI-05 (18 Screenshots; Anmeldung durch Joel Felix) | 4 bestanden, 1 Abweichung (UI-04) | `ui/UI-Testfaelle.md` Durchgang B, `ui/screenshots/g01/` |
| Komponenten | `Tempus.Core` | 26 Testmethoden, 59 Ausführungen | 59 bestanden | `ergebnisse/20261211_085851_komponententest/komponententest.trx` |

Ordnernamen der API- und Geräteläufe tragen die Zeit in UTC (07:58 UTC = 08:58 Schweizer Zeit). Version: Tempus 1.1.0, Quellstand `009b57c`. Die vom Server ausgelieferten Dateien `index.html`, `tempus.js` und `tempus.css` sind per SHA-256 identisch mit dem Repository (Protokollkopf).

Die Ergebnisse vom 11.12.2026 bestätigen den ersten Durchgang vom 10.12.2026 (gleiche Befunde, gleiche bestandene Fälle).

## 3. Ergebnis je Risiko

| Risiko (Prio) | Was geprüft wurde | Ergebnis | Befunde / Lücken |
|---|---|---|---|
| R1 Abrechnung (1) | Projektsumme und Monatstotal vor und nach Korrektur inkl. Projektwechsel (AB-01); Gleitzeit Teilzeit 60 % mit Soll aus Wochenplan, Vortrag und planfreiem Tag (AB-02); Ferien, Gleitzeitabbau, unbezahlter Urlaub mit nachgerechneten Tageswerten und HR-Liste (AB-03 … AB-05); Lohnblatt mit Rundung (AB-06); HR-Liste = Einzelauswertung für alle 50 Personen in zwei Monaten (AB-07); Abnahmebeispiele F06, F11, F21 als Komponententests (KT-01, KT-11, KT-20); Summen in der Oberfläche (UI-01, UI-02) | **erfüllt** | B-03 (Verwechslungsgefahr); Krankheit und Sabbatical nur als Komponententest |
| R2 Rollenrechte (1) | Rollen-Rechte-Matrix mit allen fünf Rollen, direkter API-Aufruf, ohne Sitzung, ohne Schutzkopfzeile, fremde Origin (RR-01 … RR-10); Leitungswechsel lokal (RR-11); sichtbare Bereiche je Rolle im Chrome (UI-05) | **weitgehend erfüllt** | **B-01** (HR eigenes Lohnblatt) |
| R3 Zeiterfassung (1) | Erfassen, Korrigieren, Löschen, Dauerhaftigkeit nach neuer Anmeldung, Anschlussbuchung, Ende 24:00, Stempeluhr inkl. Stopp nach 61 s, Buchung heute (ZE-01 … ZE-07); im Chrome erfassen, neu anmelden, korrigieren, löschen (UI-01 … UI-03); Büro, Homeoffice, unterwegs mit Emulation auf g01: Anmeldung 534–847 ms, Speichern 92–256 ms (GP-01 … GP-03) | **erfüllt** | Stopp über Mitternacht (F05) nicht getestet; nur emulierte Mobilgeräte |
| R4 Fehleingaben (2) | 16 ungültige Eingaben mit Prüfung der Meldung und Vorher-Nachher-Vergleich (FE-01 … FE-16); Überschneidung und zu lange Pause in der Oberfläche mit verständlicher Meldung (UI-03, GP-01 … GP-03) | **erfüllt** | B-04 (nur API) |
| R5 Gleichzeitige Nutzung (2) | 20 Personen × 3 Durchgänge auf g01: Lesen p95 148 ms, Schreiben p95 208 ms, 0 Fehler, keine Restbuchungen (LT-01); 10 zeitgleiche Konfliktbuchungen → genau 1 gespeichert (LT-02); Stabilität nach Last (LT-03); Anmeldespitze (LT-04) | **teilweise erfüllt** | **B-02** (Anmeldung p95 11.5 s) |
| R6 Monatsabschluss (2) | Laufender Monat nicht abschliessbar (MA-01, g01); vollständige Kette Reihenfolge → Sperre → definitives Lohnblatt → Wiederöffnung (MA-02, lokal) | **erfüllt** | MA-02 nicht auf dem Server (Annahme A5) |
| R7 Anmeldung/Sitzung (3) | Gleiche Meldung bei falschem Login, Sperre nach 10 Versuchen, Cookie-Merkmale, Abmelden, Schutzkopfzeilen, Demopasswort über HTTPS gesperrt (AN-01 … AN-06); Passwortwechsel lokal | **erfüllt** | Sitzungsablauf 12 h nicht getestet |

## 4. Nicht getestete Bereiche und Restrisiken

| Bereich | Restrisiko | Vorschlag |
|---|---|---|
| Stempeluhr über Mitternacht (F05) | mittel für Nachtarbeit | vor Einführung manuell an einem Abend prüfen |
| Druck und CSV-Export (F12, F18, F21) | gering | Sichtprüfung durch HR bei der Schulung |
| Echte Smartphones (iOS Safari, Android) | gering bis mittel | Stichprobe mit je einem Gerät |
| Datensicherung, Wiederherstellung, Migration (Q04, Q07, Q08) | mittel | Sicherungskonzept beim Betrieb festlegen und einmal testen |
| Leistung auf produktiver Hardware | mittel (siehe B-02) | LT-01 und LT-04 dort wiederholen |
| Sitzungsablauf nach 12 h | gering | — |

## 5. Hinweise zum Testvorgehen

* Alle Sollwerte der Abrechnung werden im Test unabhängig nachgerechnet (`api/lib/werkzeug.mjs`) und nicht aus der Anwendung übernommen.
* Testdaten tragen die Markierung `M450-AUTO` und werden vor und nach jedem Fall entfernt. Verbleibende neutrale Spuren auf g01: Abwesenheitsanträge im Status *Widerrufen* / *Abgelehnt* / *Zurückgezogen*, Lohnblatt-Entwürfe Dezember für `luca.meier` und `elena.rossi`, Einträge im Änderungsprotokoll.
* Die Leistungsgrenzen sind eine Annahme der Gruppe (A1), weil das Pflichtenheft keine festlegt.
