# Testprotokoll 20261219_183158_lokal

| Angabe | Wert |
|---|---|
| Testobjekt | Tempus 1.1.0 (Quellstand bc47d2c) |
| Ziel | http://127.0.0.1:5184 (Login-Schema lokal) |
| Beginn / Ende | 2026-12-19T18:31:58.925Z / 2026-12-19T18:33:04.368Z |
| Testrechner | DESKTOP-4N8V83S · win32 · Node v22.14.0 |
| Ausgelieferte Oberfläche = Repository (SHA-256) | index.html: ja; tempus.js: ja; tempus.css: ja |
| Serverdatum (heute) | 2026-12-19 |
| Aufruf | node run.mjs --nur ZE-08,ZE-09,ZE-10,AB-08,AB-09,AB-10,AB-11,AB-12,RR-12,RR-13,FE-17,FE-18,FE-19,FE-20,FE-21,FE-22,FE-23,MA-03,AN-07 |
| Aufräumen nach dem Lauf | keine Restspuren gefunden |
| Ergebnis | 19 Fälle: 17 bestanden, 2 Abweichung, 0 blockiert, 0 nicht ausgeführt |

## Übersicht

| ID | Risiko | Titel | Rolle | Status | Dauer |
|---|---|---|---|---|---|
| ZE-08 | R3 Zeiterfassung | Manuelle Buchung, die sich mit der laufenden Stempeluhr überschneidet, wird abgewiesen; direkt anschliessend ist zulässig | Mitarbeit | **bestanden** | 63109 ms |
| ZE-09 | R3 Zeiterfassung | Stempeluhr über Mitternacht: Stopp mit Pause abgewiesen, Stopp ohne Pause teilt an der Tagesgrenze | Mitarbeit | **bestanden** | 138 ms |
| ZE-10 | R3 Zeiterfassung | Änderungsprotokoll: neuester Vorgang zuerst mit Zeitpunkt, handelnder Person und Aktion, höchstens 50 Einträge, Einsicht nach Journalrecht | Mitarbeit + HR | **bestanden** | 30 ms |
| AB-08 | R1 Abrechnung | Monatsabrechnung Teilzeit mit bewilligter Abwesenheit «Krankheit» | Mitarbeit Teilzeit + HR | **bestanden** | 111 ms |
| AB-09 | R1 Abrechnung | Monatsabrechnung Teilzeit mit bewilligter Abwesenheit «Sabbatical» | Mitarbeit Teilzeit + HR | **bestanden** | 121 ms |
| AB-10 | R1 Abrechnung | Monatsvorschau: Soll bis heute und Soll des ganzen Monats getrennt, zukünftige Tage ohne Differenz | Mitarbeit Teilzeit | **bestanden** | 5 ms |
| AB-11 | R1 Abrechnung | Abnahmebeispiele F11 und F21 durchgehend: 7 h 30 Arbeit + 30 min Ferien-Gutschrift × CHF 30.00 = 240.00, Auszahlung 225.00; Ferien/Gleitzeitabbau bei 8 h Plan | Administration (Konto), Mitarbeit (neues Konto), HR | **bestanden** | 296 ms |
| AB-12 | R1 Abrechnung | Wochenplan datieren: neuer Plan gilt ab seinem Datum, Soll nachgerechnet; Änderung im abgeschlossenen Monat und vor Eintritt abgewiesen | Administration, HR | **bestanden** | 145 ms |
| RR-12 | R2 Rollenrechte | HR darf das eigene definitive Lohnblatt nicht wieder öffnen (nur Administration) | Administration (Vorbereitung), HR | **Abweichung** | 46 ms |
| RR-13 | R2 Rollenrechte | Administration entscheidet den eigenen Antrag (positiv: eigene HR-Vorgänge erlaubt) | Administration | **bestanden** | 29 ms |
| FE-17 | R4 Fehleingaben | Abwesenheitsantrag, der einen offenen Antrag überschneidet | Mitarbeit | **bestanden** | 32 ms |
| FE-18 | R4 Fehleingaben | Buchung am Tag vor dem Eintritt | Mitarbeit | **bestanden** | 38 ms |
| FE-19 | R4 Fehleingaben | Buchung heute mit Ende 10 Minuten nach der aktuellen Uhrzeit | Mitarbeit | **bestanden** | 33 ms |
| FE-20 | R4 Fehleingaben | Abwesenheitsantrag vor dem Eintritt | Mitarbeit | **bestanden** | 39 ms |
| FE-21 | R4 Fehleingaben | HR bewilligt Ferien an einem Tag mit bestehender Arbeitsbuchung | Mitarbeit + HR | **bestanden** | 50 ms |
| FE-22 | R4 Fehleingaben | Lohnblatt: Abzüge grösser als Brutto, Betrag über 1 Million CHF, unbekanntes Lohnmodell | HR | **bestanden** | 18 ms |
| FE-23 | R4 Fehleingaben | Verwaltung: ungültige Konten, Wochenpläne und doppelte Projektnamen; gültige Grenzwerte | Administration | **bestanden** | 147 ms |
| MA-03 | R6 Monatsabschluss | Abschluss verhindert bei offenem Antrag im Monat und vor dem Eintritt | HR + Mitarbeit Teilzeit | **bestanden** | 28 ms |
| AN-07 | R7 Anmeldung/Sitzung | Zugelassene Hosts, Inhaltsrichtlinie und Cache-Verbot auch bei Fehlerantworten | nicht angemeldet / Mitarbeit | **Abweichung** | 25 ms |

## Details je Fall

### ZE-08 · Manuelle Buchung, die sich mit der laufenden Stempeluhr überschneidet, wird abgewiesen; direkt anschliessend ist zulässig

- Risiko: R3 Zeiterfassung (Prio 1) · Anforderung: F03, F04 · Methode: API-Systemtest, Anwendungsfall, Äquivalenzklassen/Grenzwerte
- Rolle: Mitarbeit
- Ausgangsdaten: keine laufende Uhr; Uhr läuft mindestens eine volle Minute (Startminute u laut Server)
- Soll: Buchung heute (u−10)–(u+1) → HTTP 400 «…überschneidet sich mit der laufenden Stempeluhr.»; Buchung heute (u−10)–u (endet beim Uhrstart) → HTTP 204; Uhr läuft danach unverändert weiter
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Uhr starten | HTTP 204 | HTTP 204 | ✓ |
| Buchung 19:22–19:33 überschneidet Uhr ab 19:32 | HTTP 400 | HTTP 400 · Dieser Zeitraum überschneidet sich mit der laufenden Stempeluhr. | ✓ |
| Meldung nennt die Stempeluhr | …laufenden Stempeluhr… | Dieser Zeitraum überschneidet sich mit der laufenden Stempeluhr. | ✓ |
| Buchung 19:22–19:32 endet beim Uhrstart | HTTP 204 | HTTP 204 | ✓ |
| Uhr läuft unverändert weiter | 2026-12-19 19:32 | 2026-12-19 19:32 | ✓ |

### ZE-09 · Stempeluhr über Mitternacht: Stopp mit Pause abgewiesen, Stopp ohne Pause teilt an der Tagesgrenze

- Risiko: R3 Zeiterfassung (Prio 1) · Anforderung: F05 · Methode: API-Systemtest; Ausgangszustand «Uhr seit gestern 22:00» als Testdatum in der lokalen Datenbank-Kopie hergestellt (statt die Systemuhr zu verstellen)
- Rolle: Mitarbeit
- Ausgangsdaten: lokale Kopie: Uhr der Mitarbeit mit Start gestern 22:00 (Tabelle timers), gestern 22:00–24:00 ohne Buchung
- Soll: Stopp mit 15 min Pause → HTTP 400 «Über Mitternacht ohne Pause stoppen …»; Stopp mit 0 min → HTTP 204; Buchung gestern 22:00–24:00 (120 min) und Buchung heute 00:00 bis aktuelle Minute; Uhr gestoppt
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Ausgangszustand: Uhr läuft seit gestern 22:00 | 2026-12-18 22:00 | 2026-12-18 22:00 | ✓ |
| Stopp mit 15 min Pause | HTTP 400 | HTTP 400 · Über Mitternacht ohne Pause stoppen und die Pause anschliessend am richtigen Tag nachtragen. | ✓ |
| Meldung | …ohne Pause stoppen… | Über Mitternacht ohne Pause stoppen und die Pause anschliessend am richtigen Tag nachtragen. | ✓ |
| Stopp ohne Pause | HTTP 204 | HTTP 204 | ✓ |
| Buchungen nach Stopp | ["2026-12-18 22:00–24:00","2026-12-19 00:00–…"] | ["2026-12-18 22:00–24:00","2026-12-19 00:00–19:33"] | ✓ |
| Uhr gestoppt | null | null | ✓ |

### ZE-10 · Änderungsprotokoll: neuester Vorgang zuerst mit Zeitpunkt, handelnder Person und Aktion, höchstens 50 Einträge, Einsicht nach Journalrecht

- Risiko: R3 Zeiterfassung (Prio 1) · Anforderung: F17 · Methode: API-Systemtest, Anwendungsfall, Äquivalenzklassen/Grenzwerte
- Rolle: Mitarbeit + HR
- Ausgangsdaten: freier Plantag; bestehendes Protokoll der Mitarbeit
- Soll: Nach Erfassen und Löschen einer Buchung: audit[0] = 'Arbeitszeit gelöscht · Tag, Buchung id', audit[1] = 'Arbeitszeit erfasst · Tag 07:00–07:30 …', Zeitpunkt yyyy-MM-dd HH:mm:ss ±hh:mm, Person = Name der Mitarbeit; Einträge absteigend; Anzahl = min(50, alle); HR sieht dasselbe Protokoll
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Buchung erfassen | HTTP 204 | HTTP 204 | ✓ |
| Buchung löschen | HTTP 204 | HTTP 204 | ✓ |
| Neuester Eintrag | Arbeitszeit gelöscht · 2026-12-18, Buchung 1897 | Arbeitszeit gelöscht · 2026-12-18, Buchung 1897 | ✓ |
| Zweitneuester Eintrag | Arbeitszeit erfasst · 2026-12-18 07:00–07:30, 0 min Pause | Arbeitszeit erfasst · 2026-12-18 07:00–07:30, 0 min Pause | ✓ |
| Handelnde Person | Nora Keller | Nora Keller | ✓ |
| Zeitpunkt mit Datum, Uhrzeit und Zeitzone | yyyy-MM-dd HH:mm:ss ±hh:mm | 2026-12-19 19:33:03 +01:00 | ✓ |
| Absteigend sortiert | jeder Zeitpunkt ≥ dem nächsten | absteigend | ✓ |
| Anzahl Einträge (höchstens 50) | ≤ 50 | 50 | ✓ |
| HR sieht dasselbe Protokoll (Recht auf das Personenjournal) | [{"at":"2026-12-19 19:33:03 +01:00","actor":"Nora Keller","action":"Arbeitszeit gelöscht · 2026-12-18, Buchung 1897"},{"at":"2026-12-19 19:33:03 +01:00","actor":"Nora Keller","action":"Arbeitszeit erfasst · 2026-12-18 07:00–07:30, 0 min Pause"},{"at":"2026-12-19 19:33:03 +01:00","actor":"Nora Keller","action":"Arbeitszeit gelöscht · 2026-12-19, Buchung 1898"},{"at":"2026-12-19 19:33:03 +01:00","actor":"Nora Keller","action":"Arbeitszeit gelöscht · 2026-12-18, Buchung 1897"},{"at":"2026-12-19 19:33:03 +01:00","actor":"Nora Keller","action":"Stempeluhr gestoppt und verbucht"}] | [{"at":"2026-12-19 19:33:03 +01:00","actor":"Nora Keller","action":"Arbeitszeit gelöscht · 2026-12-18, Buchung 1897"},{"at":"2026-12-19 19:33:03 +01:00","actor":"Nora Keller","action":"Arbeitszeit erfasst · 2026-12-18 07:00–07:30, 0 min Pause"},{"at":"2026-12-19 19:33:03 +01:00","actor":"Nora Keller","action":"Arbeitszeit gelöscht · 2026-12-19, Buchung 1898"},{"at":"2026-12-19 19:33:03 +01:00","actor":"Nora Keller","action":"Arbeitszeit gelöscht · 2026-12-18, Buchung 1897"},{"at":"2026-12-19 19:33:03 +01:00","actor":"Nora Keller","action":"Stempeluhr gestoppt und verbucht"}] | ✓ |

> Protokoll der Mitarbeit enthält 50 Einträge (Grenze 50 laut F17)

### AB-08 · Monatsabrechnung Teilzeit mit bewilligter Abwesenheit «Krankheit»

- Risiko: R1 Abrechnung (Prio 1) · Anforderung: F09, F10, F11, F12, F18 · Methode: API-Systemtest mit unabhängig nachgerechneten Sollwerten (Delta- und Absolutvergleich)
- Rolle: Mitarbeit Teilzeit + HR
- Ausgangsdaten: Teilzeit 60 %, freier Plantag vor heute ohne Buchung
- Soll: Vor Bewilligung keine Wirkung (nur bewilligte zählen). Nach Bewilligung: Gutschrift = Tagesplan, Tagesdifferenz 0; Monatssummen und HR-Stundenliste ändern sich genau um die nachgerechneten Werte; Buchung an diesem Tag wird abgewiesen
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Antrag stellen | HTTP 204 | HTTP 204 | ✓ |
| Beantragt wirkt nicht auf Bilanz | {"carry":-930,"actual":0,"target":3840,"credit":0,"planned":6720,"delta":-3840,"balance":-4770} | {"carry":-930,"actual":0,"target":3840,"credit":0,"planned":6720,"delta":-3840,"balance":-4770} | ✓ |
| HR bewilligt | HTTP 204 | HTTP 204 | ✓ |
| Tageszeile 2026-12-17: [Art, Soll, Gutschrift, Differenz] | ["Krankheit",480,480,0] | ["Krankheit",480,480,0] | ✓ |
| Monatssoll Delta | 0 | 0 | ✓ |
| Gutschrift Delta | 480 | 480 | ✓ |
| Monatsdifferenz Delta | 480 | 480 | ✓ |
| Endsaldo Delta | 480 | 480 | ✓ |
| HR-Liste = persönliche Auswertung | {"carry":-930,"actual":0,"target":3840,"credit":480,"planned":6720,"delta":-3360,"balance":-4290} | {"carry":-930,"actual":0,"target":3840,"credit":480,"planned":6720,"delta":-3360,"balance":-4290} | ✓ |
| HR-Liste unbezahlte Minuten Delta | 0 | 0 | ✓ |
| Buchung am Abwesenheitstag abgewiesen | HTTP 400 | HTTP 400 · Für diesen Tag ist eine ganztägige Abwesenheit bewilligt. | ✓ |
| Nach Widerruf wieder Ausgangswerte | {"carry":-930,"actual":0,"target":3840,"credit":0,"planned":6720,"delta":-3840,"balance":-4770} | {"carry":-930,"actual":0,"target":3840,"credit":0,"planned":6720,"delta":-3840,"balance":-4770} | ✓ |

> Testtag 2026-12-17, Tagesplan 480 min; Orakel ohne Absenz {"soll":480,"arbeit":0,"gutschrift":0,"differenz":-480}, mit Krankheit {"soll":480,"arbeit":0,"gutschrift":480,"differenz":0}

### AB-09 · Monatsabrechnung Teilzeit mit bewilligter Abwesenheit «Sabbatical»

- Risiko: R1 Abrechnung (Prio 1) · Anforderung: F09, F10, F11, F12, F18 · Methode: API-Systemtest mit unabhängig nachgerechneten Sollwerten (Delta- und Absolutvergleich)
- Rolle: Mitarbeit Teilzeit + HR
- Ausgangsdaten: Teilzeit 60 %, freier Plantag vor heute ohne Buchung
- Soll: Vor Bewilligung keine Wirkung (nur bewilligte zählen). Nach Bewilligung: Soll 0, Gutschrift 0, unbezahlte Minuten in HR-Liste = Tagesplan; Monatssummen und HR-Stundenliste ändern sich genau um die nachgerechneten Werte; Buchung an diesem Tag wird abgewiesen
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Antrag stellen | HTTP 204 | HTTP 204 | ✓ |
| Beantragt wirkt nicht auf Bilanz | {"carry":-930,"actual":0,"target":3840,"credit":0,"planned":6720,"delta":-3840,"balance":-4770} | {"carry":-930,"actual":0,"target":3840,"credit":0,"planned":6720,"delta":-3840,"balance":-4770} | ✓ |
| HR bewilligt | HTTP 204 | HTTP 204 | ✓ |
| Tageszeile 2026-12-17: [Art, Soll, Gutschrift, Differenz] | ["Sabbatical",0,0,0] | ["Sabbatical",0,0,0] | ✓ |
| Monatssoll Delta | -480 | -480 | ✓ |
| Gutschrift Delta | 0 | 0 | ✓ |
| Monatsdifferenz Delta | 480 | 480 | ✓ |
| Endsaldo Delta | 480 | 480 | ✓ |
| HR-Liste = persönliche Auswertung | {"carry":-930,"actual":0,"target":3360,"credit":0,"planned":6240,"delta":-3360,"balance":-4290} | {"carry":-930,"actual":0,"target":3360,"credit":0,"planned":6240,"delta":-3360,"balance":-4290} | ✓ |
| HR-Liste unbezahlte Minuten Delta | 480 | 480 | ✓ |
| Buchung am Abwesenheitstag abgewiesen | HTTP 400 | HTTP 400 · Für diesen Tag ist eine ganztägige Abwesenheit bewilligt. | ✓ |
| Nach Widerruf wieder Ausgangswerte | {"carry":-930,"actual":0,"target":3840,"credit":0,"planned":6720,"delta":-3840,"balance":-4770} | {"carry":-930,"actual":0,"target":3840,"credit":0,"planned":6720,"delta":-3840,"balance":-4770} | ✓ |

> Testtag 2026-12-17, Tagesplan 480 min; Orakel ohne Absenz {"soll":480,"arbeit":0,"gutschrift":0,"differenz":-480}, mit Sabbatical {"soll":0,"arbeit":0,"gutschrift":0,"differenz":0}

### AB-10 · Monatsvorschau: Soll bis heute und Soll des ganzen Monats getrennt, zukünftige Tage ohne Differenz

- Risiko: R1 Abrechnung (Prio 1) · Anforderung: F08, F12 · Methode: API-Systemtest mit unabhängig nachgerechneten Sollwerten (Delta- und Absolutvergleich)
- Rolle: Mitarbeit Teilzeit
- Ausgangsdaten: Teilzeit 60 %, laufender Monat
- Soll: Soll bis Stichtag = Σ Wochenplan bis heute (nachgerechnet); Soll ganzer Monat = Σ Wochenplan aller Tage des Monats; Tage nach heute: Differenz leer (null), Tage bis heute mit Differenz; Summe der Tagesdifferenzen = Monatsdifferenz
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Soll bis Stichtag (heute) | 3840 | 3840 | ✓ |
| Soll ganzer Monat (Monatsvorschau) | 6720 | 6720 | ✓ |
| Tage nach heute ohne Differenz | 12 Tage mit Differenz null | 12 Tage mit Differenz null | ✓ |
| Tage bis heute mit Differenz | 19 | 19 | ✓ |
| Σ Tagesdifferenzen = Monatsdifferenz | -3840 | -3840 | ✓ |

### AB-11 · Abnahmebeispiele F11 und F21 durchgehend: 7 h 30 Arbeit + 30 min Ferien-Gutschrift × CHF 30.00 = 240.00, Auszahlung 225.00; Ferien/Gleitzeitabbau bei 8 h Plan

- Risiko: R1 Abrechnung (Prio 1) · Anforderung: F11, F12, F13, F19, F20, F21 · Methode: API-Systemtest mit unabhängig nachgerechneten Sollwerten (Delta- und Absolutvergleich)
- Rolle: Administration (Konto), Mitarbeit (neues Konto), HR
- Ausgangsdaten: lokal neues Konto «M450-AUTO Abnahme», Eintritt 1. Tag des Vormonats, Wochenplan Mo 30 min, Di–Fr 480 min; Vormonat: Di 08:00–15:30 gebucht, Mo Ferien bewilligt; laufender Monat: erster Mi Ferien, erster Do Gleitzeitabbau
- Soll: Vormonat: Arbeit 450, Gutschrift 30; Lohnblatt Stundenlohn 30.00, Zulage 20.00, Abzüge 35.00 → Minuten 480, Grundlohn 240.00, Brutto 260.00, Netto 225.00; definitiv erst nach Monatsabschluss; danach geschützt (400); Wiederöffnen Lohnblatt und Monat 204. Laufender Monat: Ferien-Tag [Soll 480, Gutschrift 480, Differenz 0], Gleitzeitabbau-Tag [480, 0, −480]
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Administration legt Konto an | HTTP 204 | HTTP 204 | ✓ |
| Buchung 2026-11-03 08:00–15:30 | HTTP 204 | HTTP 204 | ✓ |
| Ferien 2026-11-02 beantragt | HTTP 204 | HTTP 204 | ✓ |
| HR bewilligt | HTTP 204 | HTTP 204 | ✓ |
| Vormonat Arbeit / Gutschrift | [450,30] | [450,30] | ✓ |
| Lohnblatt-Entwurf speichern | HTTP 204 | HTTP 204 | ✓ |
| Abnahmebeispiel F21 [Minuten, Grundlohn, Brutto, Netto] | [480,240,260,225] | [480,240,260,225] | ✓ |
| Orakel = Abnahmebeispiel | [480,240,260,225] | [480,240,260,225] | ✓ |
| Definitiv ohne Monatsabschluss | HTTP 400 | HTTP 400 · Für ein definitives Lohnblatt muss der Zeitmonat abgeschlossen sein. | ✓ |
| Monat 2026-11 abschliessen | HTTP 204 | HTTP 204 | ✓ |
| Definitiv speichern | HTTP 204 | HTTP 204 | ✓ |
| Stand definitiv, Beträge unverändert | [true,225] | [true,225] | ✓ |
| Definitives Lohnblatt erneut speichern (geschützt) | HTTP 400 | HTTP 400 · Das definitive Lohnblatt zuerst wieder öffnen. | ✓ |
| Lohnblatt wieder öffnen | HTTP 204 | HTTP 204 | ✓ |
| Monat 2026-11 wieder öffnen | HTTP 204 | HTTP 204 | ✓ |
| HR bewilligt Ferien 2026-12-02 | HTTP 204 | HTTP 204 | ✓ |
| HR bewilligt Gleitzeitabbau 2026-12-03 | HTTP 204 | HTTP 204 | ✓ |
| F11 Ferien 2026-12-02 bei 8 h Plan [Soll, Gutschrift, Differenz] | [480,480,0] | [480,480,0] | ✓ |
| F11 Gleitzeitabbau 2026-12-03 bei 8 h Plan [Soll, Gutschrift, Differenz] | [480,0,-480] | [480,0,-480] | ✓ |

> Konto m450-auto-abn-83348 (id 51) bleibt in der lokalen Kopie bestehen; Montag 2026-11-02, Dienstag 2026-11-03

### AB-12 · Wochenplan datieren: neuer Plan gilt ab seinem Datum, Soll nachgerechnet; Änderung im abgeschlossenen Monat und vor Eintritt abgewiesen

- Risiko: R1 Abrechnung (Prio 1) · Anforderung: F07, F08 · Methode: API-Systemtest mit unabhängig nachgerechneten Sollwerten (Delta- und Absolutvergleich)
- Rolle: Administration, HR
- Ausgangsdaten: lokal neues Konto «M450-AUTO Plan», Eintritt 1. Tag des Vormonats, Wochenplan Mo–Fr 480
- Soll: Plan ab dem 10. des laufenden Monats Mo–Fr 240 → HTTP 204; Tage vor dem 10. Soll 480, ab dem 10. Soll 240; Monatssoll = Σ nachgerechnet aus beiden Plänen; Plan vor Eintritt → 400; nach Abschluss des Vormonats Plan ab Vormonat-15 → 400 «abgeschlossenen Monat»
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Konto anlegen | HTTP 204 | HTTP 204 | ✓ |
| Neuer Plan ab 2026-12-10 (Mo–Fr 240) | HTTP 204 | HTTP 204 | ✓ |
| Monatssoll bis heute (nachgerechnet aus beiden Plänen) | 5040 | 5040 | ✓ |
| Arbeitstage vor dem Plandatum: Soll | alle 480 | 480 | ✓ |
| Arbeitstage ab dem Plandatum: Soll | alle 240 | 240 | ✓ |
| Plan vor Eintritt | HTTP 400 | HTTP 400 · Pensum beginnt vor dem Eintritt. | ✓ |
| Vormonat 2026-11 abschliessen | HTTP 204 | HTTP 204 | ✓ |
| Plan mit Wirkung auf abgeschlossenen Monat | HTTP 400 | HTTP 400 · Der Zeitraum enthält einen abgeschlossenen Monat. | ✓ |
| Meldung | …abgeschlossenen Monat… | Der Zeitraum enthält einen abgeschlossenen Monat. | ✓ |
| Pläne danach unverändert | 2 | 2 | ✓ |

> Konto m450-auto-plan-83645 (id 52) bleibt in der lokalen Kopie bestehen

### RR-12 · HR darf das eigene definitive Lohnblatt nicht wieder öffnen (nur Administration)

- Risiko: R2 Rollenrechte (Prio 1) · Anforderung: Rollenbeschreibung HR/Administration, F14, F21 · Methode: Negativtest (Nachtest B-01, Erweiterung); Sollrecht aus Annahme A3
- Rolle: Administration (Vorbereitung), HR
- Ausgangsdaten: lokal: Administration schliesst alle offenen Monate der HR-Person bis zum Vormonat ab und speichert ein definitives Lohnblatt für den Vormonat
- Soll: Administration: Abschlüsse und definitives Lohnblatt HTTP 204; HR öffnet eigenes definitives Lohnblatt: HTTP 403, Lohnblatt bleibt definitiv; Administration öffnet es: HTTP 204
- Status: **Abweichung**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Administration schliesst 2026-10 der HR-Person ab | HTTP 204 | HTTP 204 | ✓ |
| Administration schliesst 2026-11 der HR-Person ab | HTTP 204 | HTTP 204 | ✓ |
| Administration speichert definitives Lohnblatt 2026-11 | HTTP 204 | HTTP 204 | ✓ |
| HR öffnet eigenes definitives Lohnblatt | HTTP 403 | HTTP 204 | ✗ |
| Lohnblatt bleibt definitiv | true | false | ✗ |

> Nach dem Versuch: definitiv=false, bearbeitet von Elena Rossi

### RR-13 · Administration entscheidet den eigenen Antrag (positiv: eigene HR-Vorgänge erlaubt)

- Risiko: R2 Rollenrechte (Prio 1) · Anforderung: F10, Rollenbeschreibung Administration · Methode: Rollen-Rechte-Matrix, Positiv-/Negativtest je Rolle (direkter API-Aufruf ohne Oberfläche)
- Rolle: Administration
- Ausgangsdaten: eigener Ferienantrag der Administration im Folgejahr (wirkt nicht auf laufende Abrechnung)
- Soll: Administration bewilligt eigenen Antrag: HTTP 204, Status Bewilligt; Widerruf: HTTP 204, Status Widerrufen
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Administration stellt eigenen Antrag | HTTP 204 | HTTP 204 | ✓ |
| Administration bewilligt eigenen Antrag | HTTP 204 | HTTP 204 | ✓ |
| Status | Bewilligt | Bewilligt | ✓ |
| Administration widerruft | HTTP 204 | HTTP 204 | ✓ |
| Status nach Widerruf | Widerrufen | Widerrufen | ✓ |

### FE-17 · Abwesenheitsantrag, der einen offenen Antrag überschneidet

- Risiko: R4 Fehleingaben (Prio 2) · Anforderung: F09 · Methode: Grenzwertanalyse / Äquivalenzklassen (ungültig), Vorher-Nachher-Vergleich der gespeicherten Daten
- Rolle: Mitarbeit
- Ausgangsdaten: offener Ferienantrag der Mitarbeit im Folgejahr (2 Tage)
- Soll: Zweiter, überlappender Antrag: HTTP 400 «…überschneidet sich mit einer bestehenden Abwesenheit.»; Anträge und Buchungen vorher = nachher; eigener offener Antrag lässt sich zurückziehen (204, Status Zurückgezogen)
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Erster Antrag | HTTP 204 | HTTP 204 | ✓ |
| Überlappender Antrag | HTTP 400 | HTTP 400 · Der Zeitraum überschneidet sich mit einer bestehenden Abwesenheit. | ✓ |
| Meldung nennt Überschneidung | …überschneidet… | Der Zeitraum überschneidet sich mit einer bestehenden Abwesenheit. | ✓ |
| Gespeicherte Daten unverändert | identisch | identisch | ✓ |
| Eigenen offenen Antrag zurückziehen | HTTP 204 | HTTP 204 | ✓ |
| Status | Zurückgezogen | Zurückgezogen | ✓ |

### FE-18 · Buchung am Tag vor dem Eintritt

- Risiko: R4 Fehleingaben (Prio 2) · Anforderung: F02 · Methode: Grenzwertanalyse / Äquivalenzklassen (ungültig), Vorher-Nachher-Vergleich der gespeicherten Daten
- Rolle: Mitarbeit
- Ausgangsdaten: Mitarbeit 100 %, freier Plantag mit gültiger Ausgangsbuchung 08:00–10:00 (Vergleichsdaten)
- Soll: HTTP 400; Meldung auf Deutsch nennt die Ursache (Muster /Zeitraum|Eintritt/); keine technische Meldung; gespeicherte Buchungen, Anträge und Monatssummen vorher = nachher
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Abweisung | HTTP 400 | HTTP 400 · Arbeitstag liegt ausserhalb des zulässigen Zeitraums. | ✓ |
| Meldung nennt Ursache | Meldung passend zu /Zeitraum\|Eintritt/ | Arbeitstag liegt ausserhalb des zulässigen Zeitraums. | ✓ |
| Meldung nicht technisch | verständlicher deutscher Text | Arbeitstag liegt ausserhalb des zulässigen Zeitraums. | ✓ |
| Gespeicherte Daten unverändert | identisch | identisch | ✓ |

### FE-19 · Buchung heute mit Ende 10 Minuten nach der aktuellen Uhrzeit

- Risiko: R4 Fehleingaben (Prio 2) · Anforderung: F02 · Methode: Grenzwertanalyse / Äquivalenzklassen (ungültig), Vorher-Nachher-Vergleich der gespeicherten Daten
- Rolle: Mitarbeit
- Ausgangsdaten: Mitarbeit 100 %, freier Plantag mit gültiger Ausgangsbuchung 08:00–10:00 (Vergleichsdaten)
- Soll: HTTP 400; Meldung auf Deutsch nennt die Ursache (Muster /Zukunft/); keine technische Meldung; gespeicherte Buchungen, Anträge und Monatssummen vorher = nachher
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Abweisung | HTTP 400 | HTTP 400 · Das Ende liegt in der Zukunft. | ✓ |
| Meldung nennt Ursache | Meldung passend zu /Zukunft/ | Das Ende liegt in der Zukunft. | ✓ |
| Meldung nicht technisch | verständlicher deutscher Text | Das Ende liegt in der Zukunft. | ✓ |
| Gespeicherte Daten unverändert | identisch | identisch | ✓ |

### FE-20 · Abwesenheitsantrag vor dem Eintritt

- Risiko: R4 Fehleingaben (Prio 2) · Anforderung: F09 · Methode: Grenzwertanalyse / Äquivalenzklassen (ungültig), Vorher-Nachher-Vergleich der gespeicherten Daten
- Rolle: Mitarbeit
- Ausgangsdaten: Mitarbeit 100 %, freier Plantag mit gültiger Ausgangsbuchung 08:00–10:00 (Vergleichsdaten)
- Soll: HTTP 400; Meldung auf Deutsch nennt die Ursache (Muster /ungültig|Eintritt/); keine technische Meldung; gespeicherte Buchungen, Anträge und Monatssummen vorher = nachher
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Abweisung | HTTP 400 | HTTP 400 · Abwesenheitszeitraum ungültig. | ✓ |
| Meldung nennt Ursache | Meldung passend zu /ungültig\|Eintritt/ | Abwesenheitszeitraum ungültig. | ✓ |
| Meldung nicht technisch | verständlicher deutscher Text | Abwesenheitszeitraum ungültig. | ✓ |
| Gespeicherte Daten unverändert | identisch | identisch | ✓ |

### FE-21 · HR bewilligt Ferien an einem Tag mit bestehender Arbeitsbuchung

- Risiko: R4 Fehleingaben (Prio 2) · Anforderung: F10 · Methode: Grenzwertanalyse / Äquivalenzklassen (ungültig), Vorher-Nachher-Vergleich der gespeicherten Daten
- Rolle: Mitarbeit + HR
- Ausgangsdaten: Buchung 08:00–10:00 an freiem Plantag, Ferienantrag für denselben Tag
- Soll: Bewilligung HTTP 400 «Im Zeitraum bestehen Arbeitsbuchungen …»; Antrag bleibt Beantragt; Buchung und Monatssummen unverändert
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Antrag für Tag mit Buchung | HTTP 204 | HTTP 204 | ✓ |
| HR bewilligt | HTTP 400 | HTTP 400 · Im Zeitraum bestehen Arbeitsbuchungen. Zuerst durch die betreffende Person klären lassen. | ✓ |
| Meldung nennt die Arbeitsbuchungen | …Arbeitsbuchungen… | Im Zeitraum bestehen Arbeitsbuchungen. Zuerst durch die betreffende Person klären lassen. | ✓ |
| Gespeicherte Daten unverändert (Antrag weiter Beantragt) | identisch | identisch | ✓ |

### FE-22 · Lohnblatt: Abzüge grösser als Brutto, Betrag über 1 Million CHF, unbekanntes Lohnmodell

- Risiko: R4 Fehleingaben (Prio 2) · Anforderung: F20 · Methode: Grenzwertanalyse / Äquivalenzklassen (ungültig), Vorher-Nachher-Vergleich der gespeicherten Daten
- Rolle: HR
- Ausgangsdaten: bestehendes oder fehlendes Lohnblatt der Teilzeit-Person im laufenden Monat
- Soll: Je HTTP 400 mit verständlicher Meldung (Abzüge übersteigen / Geldbetrag / Lohnmodell); gespeichertes Lohnblatt vorher = nachher
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Abzüge 100.01 bei Brutto 100.00 | HTTP 400 | HTTP 400 · Abzüge oder Korrekturen übersteigen den Bruttolohn. | ✓ |
| Abzüge 100.01 bei Brutto 100.00: Meldung | /übersteigen/ | Abzüge oder Korrekturen übersteigen den Bruttolohn. | ✓ |
| Zulage 1 000 000.01 | HTTP 400 | HTTP 400 · Ungültiger Geldbetrag. Maximal zwei Dezimalstellen verwenden. | ✓ |
| Zulage 1 000 000.01: Meldung | /Geldbetrag/ | Ungültiger Geldbetrag. Maximal zwei Dezimalstellen verwenden. | ✓ |
| Lohnmodell «Akkord» | HTTP 400 | HTTP 400 · Lohnmodell unbekannt. | ✓ |
| Lohnmodell «Akkord»: Meldung | /Lohnmodell/ | Lohnmodell unbekannt. | ✓ |
| Lohnblatt unverändert | {"person":"Luca Meier","login":"luca","monat":"2026-12","erstelltVon":"Elena Rossi","stand":"2026-12-19 19:22 +01:00","eingabe":{"arbeitgeber":"M450-AUTO Testfirma","modell":"Stundenlohn","ansatz":30,"korrektur":0,"zulagen":20,"sozialbeitraege":35,"pensionskasse":0,"versicherung":0,"steuer":0,"weitere":0,"bemerkung":"M450-AUTO AB-06","definitiv":false},"betrag":{"minuten":457,"basis":228.5,"brutto":248.5,"abzuege":35,"netto":213.5}} | {"person":"Luca Meier","login":"luca","monat":"2026-12","erstelltVon":"Elena Rossi","stand":"2026-12-19 19:22 +01:00","eingabe":{"arbeitgeber":"M450-AUTO Testfirma","modell":"Stundenlohn","ansatz":30,"korrektur":0,"zulagen":20,"sozialbeitraege":35,"pensionskasse":0,"versicherung":0,"steuer":0,"weitere":0,"bemerkung":"M450-AUTO AB-06","definitiv":false},"betrag":{"minuten":457,"basis":228.5,"brutto":248.5,"abzuege":35,"netto":213.5}} | ✓ |

### FE-23 · Verwaltung: ungültige Konten, Wochenpläne und doppelte Projektnamen; gültige Grenzwerte

- Risiko: R4 Fehleingaben (Prio 2) · Anforderung: F07, F16, F22 · Methode: Grenzwertanalyse / Äquivalenzklassen (ungültig), Vorher-Nachher-Vergleich der gespeicherten Daten
- Rolle: Administration
- Ausgangsdaten: lokal; Projekte und Konten laut Administration
- Soll: Login mit Umlaut / Leerzeichen / bereits vergeben, Anfangssaldo ±600 001, Passwort 9 Zeichen, unbekannte Rolle, Wochenplan 2 401 min / Tag 1 441 min / 6 Werte, Projektname doppelt (Gross-/Kleinschreibung) → je HTTP 400 mit Meldung; Konten und Projekte danach unverändert. Gültige Grenzwerte (Login a–z0–9._-, Anfangssaldo +600 000, Wochenplan genau 2 400) → HTTP 204
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Login mit Umlaut «jürg.m» | HTTP 400 | HTTP 400 · Login nur mit a–z, Ziffern, Punkt, Bindestrich und Unterstrich. | ✓ |
| Login mit Umlaut «jürg.m»: Meldung | /Login/ | Login nur mit a–z, Ziffern, Punkt, Bindestrich und Unterstrich. | ✓ |
| Login mit Leerzeichen | HTTP 400 | HTTP 400 · Login nur mit a–z, Ziffern, Punkt, Bindestrich und Unterstrich. | ✓ |
| Login mit Leerzeichen: Meldung | /Login/ | Login nur mit a–z, Ziffern, Punkt, Bindestrich und Unterstrich. | ✓ |
| Login bereits vergeben (Teilzeit-Konto) | HTTP 400 | HTTP 400 · Login bereits vergeben. | ✓ |
| Login bereits vergeben (Teilzeit-Konto): Meldung | /vergeben/ | Login bereits vergeben. | ✓ |
| Anfangssaldo +600 001 | HTTP 400 | HTTP 400 · Anfangssaldo ausserhalb des Bereichs. | ✓ |
| Anfangssaldo +600 001: Meldung | /Anfangssaldo/ | Anfangssaldo ausserhalb des Bereichs. | ✓ |
| Anfangssaldo −600 001 | HTTP 400 | HTTP 400 · Anfangssaldo ausserhalb des Bereichs. | ✓ |
| Anfangssaldo −600 001: Meldung | /Anfangssaldo/ | Anfangssaldo ausserhalb des Bereichs. | ✓ |
| Passwort mit 9 Zeichen | HTTP 400 | HTTP 400 · Passwort benötigt 10 bis 128 Zeichen. | ✓ |
| Passwort mit 9 Zeichen: Meldung | /Passwort/ | Passwort benötigt 10 bis 128 Zeichen. | ✓ |
| Rolle «Chef» | HTTP 400 | HTTP 400 · Rolle unbekannt. | ✓ |
| Rolle «Chef»: Meldung | /Rolle/ | Rolle unbekannt. | ✓ |
| Wochenplan 2 401 min | HTTP 400 | HTTP 400 · Sieben Tageswerte in Minuten angeben, zusammen höchstens 40 Stunden. | ✓ |
| Wochenplan 2 401 min: Meldung | /40 Stunden\|Tageswerte/ | Sieben Tageswerte in Minuten angeben, zusammen höchstens 40 Stunden. | ✓ |
| Tageswert 1 441 min | HTTP 400 | HTTP 400 · Sieben Tageswerte in Minuten angeben, zusammen höchstens 40 Stunden. | ✓ |
| Tageswert 1 441 min: Meldung | /Tageswerte/ | Sieben Tageswerte in Minuten angeben, zusammen höchstens 40 Stunden. | ✓ |
| Wochenplan mit 6 Werten | HTTP 400 | HTTP 400 · Sieben Tageswerte in Minuten angeben, zusammen höchstens 40 Stunden. | ✓ |
| Wochenplan mit 6 Werten: Meldung | /Sieben\|Tageswerte/ | Sieben Tageswerte in Minuten angeben, zusammen höchstens 40 Stunden. | ✓ |
| Projekt «BETRIEB & SUPPORT» (Name schon vorhanden) | HTTP 400 | HTTP 400 · Projektname bereits vorhanden. | ✓ |
| Projekt: Meldung | …bereits vorhanden… | Projektname bereits vorhanden. | ✓ |
| Konten unverändert | 52 | 52 | ✓ |
| Projekte unverändert | [{"id":2,"name":"Betrieb & Support","leadId":6},{"id":3,"name":"Interne Weiterbildung","leadId":6},{"id":1,"name":"Kundenportal","leadId":3}] | [{"id":2,"name":"Betrieb & Support","leadId":6},{"id":3,"name":"Interne Weiterbildung","leadId":6},{"id":1,"name":"Kundenportal","leadId":3}] | ✓ |
| Gültig: Login mit Punkt, Bindestrich, Unterstrich, Anfangssaldo +600 000, Wochenplan genau 2 400 min | HTTP 204 | HTTP 204 | ✓ |
| Neues Konto mit Anfangssaldo 600 000 | 600000 | 600000 | ✓ |

> Gültiges Testkonto m450-auto_k.84081-1 bleibt in der lokalen Kopie bestehen

### MA-03 · Abschluss verhindert bei offenem Antrag im Monat und vor dem Eintritt

- Risiko: R6 Monatsabschluss (Prio 2) · Anforderung: F13 · Methode: Zustandsbasierter Test (offen → abgeschlossen → definitiv → wieder offen)
- Rolle: HR + Mitarbeit Teilzeit
- Ausgangsdaten: lokal: Teilzeit-Person, erster Monat seit Eintritt offen; offener Ferienantrag an einem Plantag ohne Buchung in diesem Monat
- Soll: Abschluss des Monats mit offenem Antrag → HTTP 400 «Zuerst offene Anträge …»; Monat vor dem Eintritt → HTTP 400 «Monat liegt vor dem Eintritt.»; Monat bleibt offen
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Ferienantrag 2026-10-01 (offen) | HTTP 204 | HTTP 204 | ✓ |
| Abschluss 2026-10 mit offenem Antrag | HTTP 400 | HTTP 400 · Zuerst offene Anträge oder die laufende Stempeluhr klären. | ✓ |
| Meldung | …offene Anträge… | Zuerst offene Anträge oder die laufende Stempeluhr klären. | ✓ |
| Monat bleibt offen | false | false | ✓ |
| Abschluss 2026-09 (vor Eintritt 2026-10-01) | HTTP 400 | HTTP 400 · Monat liegt vor dem Eintritt. | ✓ |
| Meldung vor Eintritt | …vor dem Eintritt… | Monat liegt vor dem Eintritt. | ✓ |

### AN-07 · Zugelassene Hosts, Inhaltsrichtlinie und Cache-Verbot auch bei Fehlerantworten

- Risiko: R7 Anmeldung/Sitzung (Prio 3) · Anforderung: Q02 · Methode: API-Sicherheitstest (Black-Box)
- Rolle: nicht angemeldet / Mitarbeit
- Ausgangsdaten: siehe Testkonzept Abschnitt 4/5
- Soll: Anfrage mit fremder Host-Kopfzeile wird nicht von Tempus beantwortet (HTTP 4xx, keine Seite); CSP der Startseite enthält default-src self, script-src self, connect-src self, frame-ancestors none, base-uri none, form-action self; Startseite nosniff; API-Antworten 401 und 403 mit Cache-Control no-store
- Status: **Abweichung**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Fremde Host-Kopfzeile «angreifer.example» | HTTP 4xx, keine Tempus-Seite | HTTP 400, Tempus-Seite nein | ✓ |
| CSP enthält default-src self | default-src self | default-src 'self' | ✗ |
| CSP enthält script-src self | script-src self | script-src 'self' | ✗ |
| CSP enthält connect-src self | connect-src self | connect-src 'self' | ✗ |
| CSP enthält frame-ancestors none | frame-ancestors none | frame-ancestors 'none' | ✗ |
| CSP enthält base-uri none | base-uri none | base-uri 'none' | ✗ |
| CSP enthält form-action self | form-action self | form-action 'self' | ✗ |
| Startseite nosniff | nosniff | nosniff | ✓ |
| 401-Antwort Cache-Control | no-store | HTTP 401, no-store | ✓ |
| 403-Antwort Cache-Control | no-store | HTTP 403, no-store | ✓ |
