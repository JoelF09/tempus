# M450-Test · Testsuite Tempus 1.1.0

Modul M450 · INA3b · Gruppe 1 · Stand 19.12.2026 (Testläufe 10., 11. und Gesamttest 19.12.2026)

Dieser Ordner enthält ausschliesslich Tests. Die Anwendung Tempus wird nicht verändert; Abweichungen stehen als Befund in [Befunde.md](Befunde.md).

| Dokument | Inhalt |
|---|---|
| [Testkonzept.md](Testkonzept.md) | Risiken, Testziele, Methoden, Umgebung, Testdaten, Kriterien, Testfallkatalog |
| [Abdeckung.md](Abdeckung.md) | Anforderung F01–F23, Q01–Q08 → Testfälle → Art → Status; Erwartungen der Auftraggeberschaft; Raster-Selbstcheck |
| [ui/UI-Testfaelle.md](ui/UI-Testfaelle.md) | Oberflächentestfälle im Chrome mit Screenshots |
| [Befunde.md](Befunde.md) | Gefundene Fehler mit Soll, Ist, Schritten, Schweregrad und Nachweis |
| [Testbericht_und_Empfehlung.md](Testbericht_und_Empfehlung.md) | Ergebnisse je Risiko, Restrisiken, Einführungsempfehlung |
| `ergebnisse/` | Ein Ordner je Lauf mit `protokoll.md`, Rohdaten und Screenshots |

## Aufgabenverteilung

| Person | GitHub | Beitrag |
|---|---|---|
| Joel Felix | JoelF09 | Testsuite (API, Komponenten, Geräteprofile), Testläufe |
| Rejan | Rejanmeme | Testkonzept und Risiken geprüft |
| Rithush Vijiyarathan | Vijiyarathan-Rithush | Chrome-Tests und Screenshots gesichtet, Testbericht |

Testläufe vom 10. und 11.12.2026; Gesamttest mit neuen Fällen am 19.12.2026.

## Aufbau

```
M450-Test/
├─ api/                    Systemtests über die API (Node.js, keine Pakete)
│  ├─ run.mjs              Testlauf R1–R7 → ergebnisse/<Lauf>_<Ziel>/
│  ├─ ui-geraete.mjs       Oberfläche headless: Büro/Homeoffice/unterwegs, UI-04, UI-06 … UI-12
│  ├─ spuren.mjs           listet (und entfernt mit --aufraeumen) verbliebene M450-AUTO-Testdaten
│  ├─ faelle/              Testfälle je Risiko
│  ├─ lib/                 HTTP, Protokoll, Rechen-Orakel (werkzeug.mjs), Oberflächenfälle (ui-faelle.mjs)
│  └─ daten/testdaten.json Testkonten je Rolle, Markierung, Leistungs-Soll
├─ unit/Tempus.Core.Tests/ Komponententests der Rechenregeln (xUnit)
├─ ui/                     Oberflächentestfälle im Chrome + Screenshots
├─ ergebnisse/             Protokolle aller Läufe
└─ .env.example            Vorlage für Zugangsdaten (echte Werte nur in .env)
```

## Voraussetzungen

* Node.js ≥ 22.5 (getestet mit 22.14; ZE-09 nutzt das eingebaute `node:sqlite`, die Warnung «ExperimentalWarning: SQLite» ist normal), keine npm-Pakete nötig
* .NET 10 SDK oder neuer (Komponententests und lokale Instanz; getestet mit SDK 11.0.101)
* Google Chrome oder Microsoft Edge (für `ui-geraete.mjs`; anderer Pfad über `CHROME_PATH`)

## Zugangsdaten

`.env.example` nach `.env` kopieren und die Werte aus der Datei «Testumgebung» selbst eintragen. `.env` ist über die `.gitignore` des Repositorys ausgeschlossen. Die Skripte geben Zugangsdaten nie aus; das HTTP-Log enthält keine Passwörter und keine Cookies.

## Testdaten

| Was | Wo | Inhalt |
|---|---|---|
| Testkonten je Rolle, Lastkonten, Leistungs-Soll (Annahme A1) | [api/daten/testdaten.json](api/daten/testdaten.json) | Konten für g01 (`vorname.nachname`) und lokal (`nora`, `luca`, `hr`, `admin` …), 20 Lastkonten je Ziel, Grenzwerte p95 |
| Ausgangsdatenbank lokal | `Demodaten/tempus.sqlite3` (Repository-Stamm) | 50 fiktive Personen, 3 Projekte, 1 896 Buchungen; Demopasswort siehe Haupt-README |
| Normal-, Grenz- und Fehlerfälle | [Testkonzept.md](Testkonzept.md), Abschnitt 5.3, und die Fälle in `api/faelle/` | z. B. 08:00–12:30 mit 30 min Pause, Ende 24:00, Pause «dreissig» |
| Sollwerte der Abrechnung | `api/lib/werkzeug.mjs` | werden unabhängig nachgerechnet, nicht aus Tempus übernommen |

Testbuchungen tragen in der Bemerkung die Markierung `M450-AUTO` und werden vor und nach jedem Fall gelöscht. Testtage wählt das Skript zur Laufzeit (freie Tage im laufenden Monat), deshalb lassen sich die Tests jederzeit wiederholen.

## Ausführen

Alle Befehle in PowerShell. Ausgangspunkt ist der Repository-Stamm (`tempus\`).

### Variante A: lokal (empfohlen zum Nachvollziehen, ohne Zugangsdaten)

1. Ausgangsdatenbank frisch kopieren. Vor jedem lokalen Lauf wiederholen, damit der Ausgangszustand gleich ist (Tempus vorher beenden):

```powershell
New-Item -ItemType Directory -Force M450-Test\lokal-daten; Copy-Item -Force Demodaten\tempus.sqlite3 M450-Test\lokal-daten\
```

2. Tempus lokal starten (Fenster offen lassen). Der Datenordner muss als **absoluter Pfad** angegeben werden, sonst legt Tempus ihn relativ zu `Tempus.Web` an; `--no-launch-profile` verhindert, dass eine lokale `Tempus.Web\Properties\launchSettings.json` (Visual Studio) andere Einstellungen setzt:

```powershell
dotnet run --project Tempus.Web --no-launch-profile -- --Port 5184 --DataDir "$PWD\M450-Test\lokal-daten" --NoBrowser true
```

3. In einem zweiten Fenster die Systemtests starten. Ziel lokal ist die Voreinstellung, wenn keine `.env` existiert. Liegt eine `.env` mit dem Server vor, setzen die ersten beiden Befehle das Ziel für dieses Fenster auf lokal:

```powershell
$env:TEMPUS_URL = "http://127.0.0.1:5184"; $env:TEMPUS_SCHEMA = "lokal"
```

```powershell
cd M450-Test\api; node run.mjs
```

```powershell
node ui-geraete.mjs
```

### Variante B: Gruppen-Testserver g01

1. `M450-Test\.env.example` nach `M450-Test\.env` kopieren und die Zugangsdaten selbst eintragen (siehe Abschnitt «Zugangsdaten»). `TEMPUS_URL=https://g01.ina3b.gbssg.ch` und `TEMPUS_SCHEMA=server` bleiben so.
2. Im Ordner `M450-Test\api`:

```powershell
node run.mjs
```

```powershell
node ui-geraete.mjs
```

### Weitere Aufrufe

| Aufruf | Zweck |
|---|---|
| `node run.mjs --nur RR-08,FE-13` | nur einzelne Fälle, z. B. zum Nachprüfen eines Befunds |
| `node run.mjs --nur LT-04` | Anmeldespitze (B-02), z. B. auf der Zielhardware |
| `node run.mjs --ohne-langsam` | überspringt ZE-07 und ZE-08, die je 61 s warten |
| `node run.mjs --nur AN-08` | Serverzeit gegen die Uhr des Testrechners (B-05); der Testrechner muss per NTP synchronisiert sein |
| `node ui-geraete.mjs --nur UI-06,UI-10` | nur einzelne Oberflächenfälle |
| `node spuren.mjs` | listet alle `M450-AUTO`-Daten der Test- und Lastkonten (nur lesend) |
| `node spuren.mjs --aufraeumen` | entfernt alles Entfernbare (Buchungen in offenen Monaten, Stempeluhr, offene/bewilligte Anträge) |

### Komponententests (lokal, ohne Server)

Im Repository-Stamm:

```powershell
dotnet test M450-Test\unit\Tempus.Core.Tests --logger "trx;LogFileName=komponententest.trx"
```

Die TRX-Datei liegt danach in `M450-Test\unit\Tempus.Core.Tests\TestResults\`. Für den Nachweis in einen neuen Ordner `ergebnisse\<JJJJMMTT_hhmmss>_komponententest\` kopieren.

### Oberflächentests im Chrome (manuell)

Die Fälle UI-01 bis UI-05 stehen mit Rolle, Ausgangsdaten, Schritten und Soll in [ui/UI-Testfaelle.md](ui/UI-Testfaelle.md). Sie werden von Hand im Chrome ausgeführt, lokal (Durchgang A) und auf g01 (Durchgang B am 11.12., Durchgang C am 19.12.). Jeder Schritt wird mit einem Screenshot in `ui/screenshots/` belegt. Die Fälle UI-06 bis UI-12 (Meldungen, Stempeluhr, CSV, Druck/PDF, Rollenansichten, schmale Bildschirme) laufen automatisiert mit `node ui-geraete.mjs`.

## g01 oder lokal: was läuft wo

| | Server g01 | lokal |
|---|---|---|
| Daten | Kopie Produktivsystem, Konten `vorname.nachname` | Kopie von `Demodaten/tempus.sqlite3` |
| Zugangsdaten | nötig (`.env`) | keine, Demopasswort |
| Zweck | Testumgebung laut Auftrag, echte Antwortzeiten, Namensdoppel (B-03) | Gegenprobe, ob ein Fehler an Tempus oder am Server liegt; verändernde Fälle |
| RR-11 Leitungswechsel, RR-12 und MA-02/MA-03 Monatsabschluss, AB-11/AB-12 neue Konten und Wochenpläne, FE-23 Verwaltung, AN-05 Passwortwechsel, ZE-09 Uhr über Mitternacht (Uhr-Zeile in der lokalen DB-Kopie) | **nicht ausgeführt** (Skript überspringt sie automatisch, Kennzeichen `nurLokal`) | ausgeführt |
| AN-06 Demopasswort über HTTPS gesperrt | ausgeführt | nicht ausgeführt (lokal kein HTTPS) |

Diese Fälle verändern Monatsabschlüsse, Projektleitungen, Konten, Wochenpläne und Passwörter oder setzen den Ausgangszustand direkt in der Datenbank. Diese lassen sich auf dem gemeinsamen Server nicht sicher zurücksetzen und würden andere Gruppen stören (Annahme A5). Deshalb laufen sie nur lokal.

## Regeln für den gemeinsamen Testserver

* Alle Testdaten tragen die Markierung `M450-AUTO` in der Bemerkung und werden vor und nach jedem Lauf entfernt.
* Die verändernden Fälle (siehe oben) nur lokal.
* Nach jedem Lauf zur Kontrolle `node spuren.mjs` ausführen: «aktiv entfernbar: 0» erwartet.
* API-Suite und Oberflächentests nie gleichzeitig laufen lassen: Das Aufräumen der einen Suite entfernt die Testbuchungen der anderen.

## Erwartete Ergebnisse

Solange Tempus 1.1.0 unverändert ist, liefert ein neuer Lauf dieselben Status wie die Läufe des Gesamttests vom 19.12.2026:

| Lauf | Erwartung | Abweichungen = Befunde | Nachweis 19.12.2026 |
|---|---|---|---|
| `node run.mjs` gegen g01 | 72 Fälle ohne AN-08: 60 bestanden, 3 Abweichung, 9 nicht ausgeführt (nur lokal); AN-08 zusätzlich Abweichung | RR-08 (B-01), FE-13 (B-04), LT-04 (B-02), AN-08 (B-05, solange die Serveruhr vorgeht) | `ergebnisse/20261219_184613_g01/` (72 Fälle, ohne AN-08) und `ergebnisse/20261219_185517_g01/` (AN-08) |
| `node run.mjs` lokal | 73 Fälle: 69 bestanden, 3 Abweichung, 1 nicht ausgeführt (AN-06, nur HTTPS) | RR-08, RR-12 (B-01), FE-13 (B-04) | `ergebnisse/20261219_190036_lokal/` |
| `node ui-geraete.mjs` gegen g01 | 11 Fälle: 9 bestanden, 2 Abweichung | UI-04, UI-09 (B-03) | `ergebnisse/20261219_184907_g01_ui/` |
| `node ui-geraete.mjs` lokal | 11 Fälle bestanden | – | `ergebnisse/20261219_183929_lokal_ui/` |
| `dotnet test` | 59 von 59 bestanden (26 Testmethoden) | – | `ergebnisse/20261219_181838_komponententest/` |

Mit `--ohne-langsam` zählen ZE-07 und ZE-08 zusätzlich als «nicht ausgeführt». Messwerte (Antwortzeiten) schwanken je nach Auslastung; auf g01 lag p95 der 20 gleichzeitigen Anmeldungen am 19.12.2026 in drei Läufen bei 10 408–10 998 ms (Soll ≤ 3 000 ms), lokal bei 65 ms. Die Läufe vom 10. und 11.12.2026 bleiben als Vergleich in `ergebnisse/`.

## Ergebnis lesen

`run.mjs` endet mit Exit-Code 1, wenn ein Fall abweicht, und mit Exit-Code 2, wenn Zugangsdaten für den Server fehlen. Jeder Lauf legt `ergebnisse/<JJJJMMTT_hhmmss>_<Ziel>/` an (Zeitstempel in UTC): `protokoll.md` (Kopf mit Version, Quellstand und SHA-256-Vergleich der ausgelieferten Oberfläche, Übersicht, Prüfschritte mit Soll und Ist je Fall), `ergebnisse.json`, `http-log.jsonl`.
