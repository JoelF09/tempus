# M450-Test · Testsuite Tempus 1.1.0

Modul M450 · INA3b · Gruppe 1 · Stand 11.12.2026

Dieser Ordner enthält ausschliesslich Tests. Die Anwendung Tempus wird nicht verändert; Abweichungen stehen als Befund in [Befunde.md](Befunde.md).

| Dokument | Inhalt |
|---|---|
| [Testkonzept.md](Testkonzept.md) | Risiken, Testziele, Methoden, Umgebung, Testdaten, Kriterien, Testfallkatalog |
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

Erstellt mit Unterstützung von Claude (KI-Assistent); Testläufe vom 10. und 11.12.2026.

## Aufbau

```
M450-Test/
├─ api/                    Systemtests über die API (Node.js, keine Pakete)
│  ├─ run.mjs              Testlauf R1–R7 → ergebnisse/<Lauf>_<Ziel>/
│  ├─ ui-geraete.mjs       Oberfläche in Büro/Homeoffice/unterwegs (headless Chrome, Emulation)
│  ├─ faelle/              Testfälle je Risiko
│  ├─ lib/                 HTTP, Protokoll, unabhängiges Rechen-Orakel (werkzeug.mjs)
│  └─ daten/testdaten.json Testkonten je Rolle, Markierung, Leistungs-Soll
├─ unit/Tempus.Core.Tests/ Komponententests der Rechenregeln (xUnit)
├─ ui/                     Oberflächentestfälle im Chrome + Screenshots
├─ ergebnisse/             Protokolle aller Läufe
└─ .env.example            Vorlage für Zugangsdaten (echte Werte nur in .env)
```

## Voraussetzungen

* Node.js ≥ 20 (getestet mit 22.14), keine npm-Pakete nötig
* .NET 10 SDK (Komponententests und lokale Instanz)
* Google Chrome oder Microsoft Edge (für `ui-geraete.mjs`; anderer Pfad über `CHROME_PATH`)

## Zugangsdaten

`.env.example` nach `.env` kopieren und die Werte aus der Datei «Testumgebung» selbst eintragen. `.env` ist über die `.gitignore` des Repositorys ausgeschlossen. Die Skripte geben Zugangsdaten nie aus; das HTTP-Log enthält keine Passwörter und keine Cookies.

## Ausführen

Lokale Instanz mit Demodaten (Kopie, damit `Demodaten/` unverändert bleibt):

```powershell
New-Item -ItemType Directory -Force M450-Test\lokal-daten; Copy-Item Demodaten\tempus.sqlite3 M450-Test\lokal-daten\
```

```powershell
dotnet run --project Tempus.Web -- --Port 5184 --DataDir M450-Test\lokal-daten --NoBrowser true
```

Systemtests (im Ordner `M450-Test\api`):

```powershell
node run.mjs
```

```powershell
node run.mjs --nur RR-08,FE-13
```

```powershell
node ui-geraete.mjs
```

Ziel lokal statt Server: in `.env` `TEMPUS_URL=http://127.0.0.1:5184` und `TEMPUS_SCHEMA=lokal` setzen (oder als Umgebungsvariable). `--ohne-langsam` überspringt ZE-07 (wartet 61 s).

Komponententests (im Repository-Stamm):

```powershell
dotnet test M450-Test\unit\Tempus.Core.Tests --logger "trx;LogFileName=komponententest.trx"
```

## Regeln für den gemeinsamen Testserver

* Alle Testdaten tragen die Markierung `M450-AUTO` in der Bemerkung und werden vor und nach jedem Lauf entfernt.
* Auf dem Server werden keine Monatsabschlüsse, Projektleitungen und Passwörter verändert (Annahme A5); diese Fälle laufen nur lokal.
* API-Suite und Oberflächentests nie gleichzeitig laufen lassen: Das Aufräumen der einen Suite entfernt die Testbuchungen der anderen.

## Ergebnis lesen

`run.mjs` endet mit Exit-Code 1, wenn ein Fall abweicht. Jeder Lauf legt `ergebnisse/<JJJJMMTT_hhmmss>_<Ziel>/` an (Zeitstempel in UTC): `protokoll.md` (Kopf mit Version und SHA-256-Vergleich, Übersicht, Prüfschritte je Fall), `ergebnisse.json`, `http-log.jsonl`.
