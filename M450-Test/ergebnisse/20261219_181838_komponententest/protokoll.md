# Komponententest 20261219_181838

| Angabe | Wert |
|---|---|
| Testobjekt | Tempus.Core (Quellstand bc47d2c = Tempus 1.1.0, 009b57c unverändert) |
| Aufruf | dotnet test M450-Test\unit\Tempus.Core.Tests --logger "trx;LogFileName=komponententest.trx" |
| Werkzeug | .NET SDK 11.0.101, xUnit 2.9 |
| Zeiten (TRX) | creation="2026-12-19T19:18:28.7023366+01:00" queuing="2026-12-19T19:18:28.7023369+01:00" start="2026-12-19T19:18:25.1687528+01:00" finish="2026-12-19T19:18:28.7873816+01:00"  |
| Zähler (TRX) | total="59" executed="59" passed="59" failed="0" error="0" timeout="0" aborted="0" inconclusive="0" passedButRunAborted="0" notRunnable="0" notExecuted="0" disconnected="0" warning="0" completed="0" inProgress="0" pending="0"  |
| Ergebnis | 59 Ausführungen, 59 bestanden, 0 nicht bestanden |

## Ausführungen

| Test | Ergebnis |
|---|---|
| KT-01 F06: 08:00–12:30 mit 30 min Pause ergibt 240 Arbeitsminuten | bestanden |
| KT-02 F02: gültige Daten an den Bereichsgrenzen(text: "2000-01-01") | bestanden |
| KT-02 F02: gültige Daten an den Bereichsgrenzen(text: "2024-02-29") | bestanden |
| KT-02 F02: gültige Daten an den Bereichsgrenzen(text: "2099-12-31") | bestanden |
| KT-03 F02: ungültige Daten werden mit verständlicher Meldung abgewiesen(text: "") | bestanden |
| KT-03 F02: ungültige Daten werden mit verständlicher Meldung abgewiesen(text: "11.12.2026") | bestanden |
| KT-03 F02: ungültige Daten werden mit verständlicher Meldung abgewiesen(text: "1999-12-31") | bestanden |
| KT-03 F02: ungültige Daten werden mit verständlicher Meldung abgewiesen(text: "2026-02-29") | bestanden |
| KT-03 F02: ungültige Daten werden mit verständlicher Meldung abgewiesen(text: "2100-01-01") | bestanden |
| KT-03 F02: ungültige Daten werden mit verständlicher Meldung abgewiesen(text: null) | bestanden |
| KT-04 F02: Uhrzeiten HH:mm und 24:00 als Ende(text: "00:00", ende: False, erwartet: 0) | bestanden |
| KT-04 F02: Uhrzeiten HH:mm und 24:00 als Ende(text: "23:59", ende: False, erwartet: 1439) | bestanden |
| KT-04 F02: Uhrzeiten HH:mm und 24:00 als Ende(text: "24:00", ende: True, erwartet: 1440) | bestanden |
| KT-05 F02: ungültige Uhrzeiten (25:00, 8:00, 24:00 als Beginn, Text)(text: "12:60", ende: False) | bestanden |
| KT-05 F02: ungültige Uhrzeiten (25:00, 8:00, 24:00 als Beginn, Text)(text: "24:00", ende: False) | bestanden |
| KT-05 F02: ungültige Uhrzeiten (25:00, 8:00, 24:00 als Beginn, Text)(text: "25:00", ende: True) | bestanden |
| KT-05 F02: ungültige Uhrzeiten (25:00, 8:00, 24:00 als Beginn, Text)(text: "8:00", ende: False) | bestanden |
| KT-05 F02: ungültige Uhrzeiten (25:00, 8:00, 24:00 als Beginn, Text)(text: "acht", ende: False) | bestanden |
| KT-06 F02: Grenzwerte Pause (0 und Dauer − 1 gültig)(von: 0, bis: 1440, pause: 0, erwartet: 1440) | bestanden |
| KT-06 F02: Grenzwerte Pause (0 und Dauer − 1 gültig)(von: 480, bis: 540, pause: 0, erwartet: 60) | bestanden |
| KT-06 F02: Grenzwerte Pause (0 und Dauer − 1 gültig)(von: 480, bis: 540, pause: 59, erwartet: 1) | bestanden |
| KT-07 F02: Pause = Dauer bzw. negativ wird abgewiesen(von: 480, bis: 540, pause: -1) | bestanden |
| KT-07 F02: Pause = Dauer bzw. negativ wird abgewiesen(von: 480, bis: 540, pause: 60) | bestanden |
| KT-08 F02: Ende vor oder gleich Beginn wird abgewiesen(von: -1, bis: 60) | bestanden |
| KT-08 F02: Ende vor oder gleich Beginn wird abgewiesen(von: 0, bis: 1441) | bestanden |
| KT-08 F02: Ende vor oder gleich Beginn wird abgewiesen(von: 540, bis: 540) | bestanden |
| KT-08 F02: Ende vor oder gleich Beginn wird abgewiesen(von: 600, bis: 540) | bestanden |
| KT-09 F08: Wochentag-Index Montag=0 bis Sonntag=6(tag: "2026-12-07", index: 0) | bestanden |
| KT-09 F08: Wochentag-Index Montag=0 bis Sonntag=6(tag: "2026-12-11", index: 4) | bestanden |
| KT-09 F08: Wochentag-Index Montag=0 bis Sonntag=6(tag: "2026-12-13", index: 6) | bestanden |
| KT-10 F11: Tageswert je Abwesenheitsart bei 8 h Plan ohne Arbeit(art: "Ferien", soll: 480, gutschrift: 480, differenz: 0) | bestanden |
| KT-10 F11: Tageswert je Abwesenheitsart bei 8 h Plan ohne Arbeit(art: "Gleitzeitabbau", soll: 480, gutschrift: 0, differenz: -480) | bestanden |
| KT-10 F11: Tageswert je Abwesenheitsart bei 8 h Plan ohne Arbeit(art: "Krankheit", soll: 480, gutschrift: 480, differenz: 0) | bestanden |
| KT-10 F11: Tageswert je Abwesenheitsart bei 8 h Plan ohne Arbeit(art: "Sabbatical", soll: 0, gutschrift: 0, differenz: 0) | bestanden |
| KT-10 F11: Tageswert je Abwesenheitsart bei 8 h Plan ohne Arbeit(art: "Unbezahlter Urlaub", soll: 0, gutschrift: 0, differenz: 0) | bestanden |
| KT-10 F11: Tageswert je Abwesenheitsart bei 8 h Plan ohne Arbeit(art: null, soll: 480, gutschrift: 0, differenz: -480) | bestanden |
| KT-11 F11 Abnahmebeispiel: Ferien +8 h Gutschrift, Differenz 0; Gleitzeitabbau −8 h | bestanden |
| KT-12 F08: Arbeit an planfreiem Tag erhöht den Saldo | bestanden |
| KT-13 F08: Teilzeit 60 % (288 min) mit 4 h Arbeit ergibt −48 | bestanden |
| KT-14 F11: alle fünf Abwesenheitsarten sind bekannt | bestanden |
| KT-15 F07: 40 Stunden entsprechen 100 % (2400 min) | bestanden |
| KT-20 F21 Abnahmebeispiel: 7 h 30 + 30 min Gutschrift × 30.00 = 240.00; Netto 225.00 | bestanden |
| KT-21 F19: Stundenlohn einmal kaufmännisch auf Rappen gerundet(ansatz: 0.029999999999999999, minuten: 10, erwartet: 0.01) | bestanden |
| KT-21 F19: Stundenlohn einmal kaufmännisch auf Rappen gerundet(ansatz: 0.089999999999999997, minuten: 10, erwartet: 0.02) | bestanden |
| KT-21 F19: Stundenlohn einmal kaufmännisch auf Rappen gerundet(ansatz: 25.030000000000001, minuten: 1, erwartet: 0.41999999999999998) | bestanden |
| KT-21 F19: Stundenlohn einmal kaufmännisch auf Rappen gerundet(ansatz: 30, minuten: 457, erwartet: 228.5) | bestanden |
| KT-21 F19: Stundenlohn einmal kaufmännisch auf Rappen gerundet(ansatz: 33.329999999999998, minuten: 60, erwartet: 33.329999999999998) | bestanden |
| KT-22 F19: Monatslohn unabhängig von den Minuten | bestanden |
| KT-23 F20: alle Abzüge werden summiert | bestanden |
| KT-24 F20: negative Korrektur ist erlaubt | bestanden |
| KT-25 F20: drei Dezimalstellen oder negative Beträge (ausser Korrektur) werden abgewiesen(ansatz: 1000000.01, zulagen: 0, steuer: 0) | bestanden |
| KT-25 F20: drei Dezimalstellen oder negative Beträge (ausser Korrektur) werden abgewiesen(ansatz: 30, zulagen: -10, steuer: 0) | bestanden |
| KT-25 F20: drei Dezimalstellen oder negative Beträge (ausser Korrektur) werden abgewiesen(ansatz: 30, zulagen: 0, steuer: -1) | bestanden |
| KT-25 F20: drei Dezimalstellen oder negative Beträge (ausser Korrektur) werden abgewiesen(ansatz: 30.004999999999999, zulagen: 0, steuer: 0) | bestanden |
| KT-26 F20: Grenzwert 1 000 000.00 CHF ist gültig | bestanden |
| KT-27 F20: Abzüge grösser als Brutto werden abgewiesen | bestanden |
| KT-28 F20: Netto genau 0 ist zulässig | bestanden |
| KT-29 F19: unbekanntes Lohnmodell wird abgewiesen | bestanden |
| KT-30 F19: negative Minuten werden abgewiesen | bestanden |
