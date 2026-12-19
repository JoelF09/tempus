# Testprotokoll 20261219_185517_g01

| Angabe | Wert |
|---|---|
| Testobjekt | Tempus 1.1.0 (Quellstand bc47d2c) |
| Ziel | https://g01.ina3b.gbssg.ch (Login-Schema server) |
| Beginn / Ende | 2026-12-19T18:55:18.002Z / 2026-12-19T18:55:23.499Z |
| Testrechner | DESKTOP-4N8V83S · win32 · Node v22.14.0 |
| Ausgelieferte Oberfläche = Repository (SHA-256) | index.html: ja; tempus.js: ja; tempus.css: ja |
| Serverdatum (heute) | 2026-12-19 |
| Aufruf | node run.mjs --nur AN-08 |
| Aufräumen nach dem Lauf | keine Restspuren gefunden |
| Ergebnis | 1 Fälle: 0 bestanden, 1 Abweichung, 0 blockiert, 0 nicht ausgeführt |

## Übersicht

| ID | Risiko | Titel | Rolle | Status | Dauer |
|---|---|---|---|---|---|
| AN-08 | R3 Zeiterfassung | Serverzeit: Uhr des Servers weicht höchstens 60 s von der Referenzzeit ab (Stempeluhr, Zukunftsprüfung, Änderungsprotokoll) | Mitarbeit | **Abweichung** | 78 ms |

## Details je Fall

### AN-08 · Serverzeit: Uhr des Servers weicht höchstens 60 s von der Referenzzeit ab (Stempeluhr, Zukunftsprüfung, Änderungsprotokoll)

- Risiko: R3 Zeiterfassung (Prio 1) · Anforderung: F04, F05, F17 · Methode: Vergleich der Serverzeit (HTTP-Kopfzeile Date, Startzeit der Stempeluhr) mit der per NTP synchronisierten Uhr des Testrechners
- Rolle: Mitarbeit
- Ausgangsdaten: Testrechner mit Windows-Zeitsynchronisation (NTP); Stempeluhr der Mitarbeit gestoppt
- Soll: Abweichung der HTTP-Kopfzeile Date ≤ 60 s; Startzeit einer jetzt gestarteten Stempeluhr = aktuelle Schweizer Ortszeit ± 1 min; Uhr danach verworfen
- Status: **Abweichung**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Abweichung HTTP-Kopfzeile Date gegenüber Referenz | ≤ 60 s | +222 s (Server 2026-12-19T18:59:05.000Z, Referenz 2026-12-19T18:55:23.041Z) | ✗ |
| Stempeluhr starten | HTTP 204 | HTTP 204 | ✓ |
| Startzeit der Stempeluhr = Schweizer Ortszeit (± 1 min) | 2026-12-19 19:55 | 2026-12-19 19:59 (+4 min) | ✗ |
| Stempeluhr verwerfen | HTTP 204 | HTTP 204 | ✓ |

> Referenz: Uhr des Testrechners (Windows-Zeitdienst, NTP). Abweichung Date-Kopfzeile 222 s; Auflösung der Kopfzeile 1 s.
