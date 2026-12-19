# Testprotokoll 20261219_190036_lokal

| Angabe | Wert |
|---|---|
| Testobjekt | Tempus 1.1.0 (Quellstand bc47d2c) |
| Ziel | http://127.0.0.1:5184 (Login-Schema lokal) |
| Beginn / Ende | 2026-12-19T19:00:36.287Z / 2026-12-19T19:02:41.265Z |
| Testrechner | DESKTOP-4N8V83S · win32 · Node v22.14.0 |
| Ausgelieferte Oberfläche = Repository (SHA-256) | index.html: ja; tempus.js: ja; tempus.css: ja |
| Serverdatum (heute) | 2026-12-19 |
| Aufruf | node run.mjs |
| Aufräumen nach dem Lauf | keine Restspuren gefunden |
| Ergebnis | 73 Fälle: 69 bestanden, 3 Abweichung, 0 blockiert, 1 nicht ausgeführt |

## Übersicht

| ID | Risiko | Titel | Rolle | Status | Dauer |
|---|---|---|---|---|---|
| ZE-01 | R3 Zeiterfassung | Buchung 08:00–12:30 mit 30 min Pause erfassen; Journal und Projektsumme zeigen 240 min; bleibt nach neuer Anmeldung gespeichert | Mitarbeit | **bestanden** | 51 ms |
| ZE-02 | R3 Zeiterfassung | Eigene Buchung korrigieren (Zeit und Projekt ändern) | Mitarbeit | **bestanden** | 17 ms |
| ZE-03 | R3 Zeiterfassung | Eigene Buchung löschen; andere Buchung am selben Tag bleibt erhalten | Mitarbeit | **bestanden** | 17 ms |
| ZE-04 | R3 Zeiterfassung | Grenzfall: direkt aufeinanderfolgende Buchungen und Ende 24:00 | Mitarbeit | **bestanden** | 22 ms |
| ZE-05 | R3 Zeiterfassung | Stempeluhr: starten, Doppelstart abweisen, Stopp vor 1 Minute abweisen, verwerfen | Mitarbeit | **bestanden** | 21 ms |
| ZE-06 | R3 Zeiterfassung | Buchung für heute bis kurz vor der aktuellen Ortszeit (Zeitzone Server vs. Schweiz) | Mitarbeit | **bestanden** | 23 ms |
| ZE-07 | R3 Zeiterfassung | Stempeluhr nach über einer Minute stoppen erzeugt Buchung ab gespeicherter Startzeit | Mitarbeit | **bestanden** | 61029 ms |
| ZE-08 | R3 Zeiterfassung | Manuelle Buchung, die sich mit der laufenden Stempeluhr überschneidet, wird abgewiesen; direkt anschliessend ist zulässig | Mitarbeit | **bestanden** | 61028 ms |
| ZE-09 | R3 Zeiterfassung | Stempeluhr über Mitternacht: Stopp mit Pause abgewiesen, Stopp ohne Pause teilt an der Tagesgrenze | Mitarbeit | **bestanden** | 40 ms |
| ZE-10 | R3 Zeiterfassung | Änderungsprotokoll: neuester Vorgang zuerst mit Zeitpunkt, handelnder Person und Aktion, höchstens 50 Einträge, Einsicht nach Journalrecht | Mitarbeit + HR | **bestanden** | 15 ms |
| AB-01 | R1 Abrechnung | Projektsumme und Monatstotal nach einer Korrektur | Mitarbeit + Entwicklungsleitung + Projektleitung | **bestanden** | 57 ms |
| AB-02 | R1 Abrechnung | Gleitzeitsaldo bei Teilzeit: Soll aus Wochenplan, Arbeit an planfreiem Tag, Vortrag | Mitarbeit Teilzeit | **bestanden** | 26 ms |
| AB-03 | R1 Abrechnung | Monatsabrechnung Teilzeit mit bewilligter Abwesenheit «Ferien» | Mitarbeit Teilzeit + HR | **bestanden** | 62 ms |
| AB-04 | R1 Abrechnung | Monatsabrechnung Teilzeit mit bewilligter Abwesenheit «Gleitzeitabbau» | Mitarbeit Teilzeit + HR | **bestanden** | 46 ms |
| AB-05 | R1 Abrechnung | Monatsabrechnung Teilzeit mit bewilligter Abwesenheit «Unbezahlter Urlaub» | Mitarbeit Teilzeit + HR | **bestanden** | 57 ms |
| AB-06 | R1 Abrechnung | Lohnblatt-Entwurf Stundenlohn: Grundlohn, Brutto, Netto nachgerechnet | HR | **bestanden** | 37 ms |
| AB-07 | R1 Abrechnung | HR-Stundenliste stimmt für alle Personen mit der persönlichen Monatsauswertung überein | HR | **bestanden** | 221 ms |
| AB-08 | R1 Abrechnung | Monatsabrechnung Teilzeit mit bewilligter Abwesenheit «Krankheit» | Mitarbeit Teilzeit + HR | **bestanden** | 47 ms |
| AB-09 | R1 Abrechnung | Monatsabrechnung Teilzeit mit bewilligter Abwesenheit «Sabbatical» | Mitarbeit Teilzeit + HR | **bestanden** | 40 ms |
| AB-10 | R1 Abrechnung | Monatsvorschau: Soll bis heute und Soll des ganzen Monats getrennt, zukünftige Tage ohne Differenz | Mitarbeit Teilzeit | **bestanden** | 2 ms |
| AB-11 | R1 Abrechnung | Abnahmebeispiele F11 und F21 durchgehend: 7 h 30 Arbeit + 30 min Ferien-Gutschrift × CHF 30.00 = 240.00, Auszahlung 225.00; Ferien/Gleitzeitabbau bei 8 h Plan | Administration (Konto), Mitarbeit (neues Konto), HR | **bestanden** | 130 ms |
| AB-12 | R1 Abrechnung | Wochenplan datieren: neuer Plan gilt ab seinem Datum, Soll nachgerechnet; Änderung im abgeschlossenen Monat und vor Eintritt abgewiesen | Administration, HR | **bestanden** | 55 ms |
| RR-01 | R2 Rollenrechte | Journal lesen: eigenes erlaubt, fremdes nur für HR und Administration | alle fünf Rollen | **bestanden** | 15 ms |
| RR-02 | R2 Rollenrechte | Projektbericht: Projektleitung nur eigene Projekte, Entwicklungsleitung/Admin alle | alle fünf Rollen | **bestanden** | 10 ms |
| RR-03 | R2 Rollenrechte | Personaldaten: HR-Stundenliste und fremdes Lohnblatt nur für HR und Administration | alle fünf Rollen | **bestanden** | 34 ms |
| RR-04 | R2 Rollenrechte | Fremde Buchung ändern oder löschen wird für jede andere Rolle abgewiesen | alle fünf Rollen gegen Buchung von mitarbeit2 | **bestanden** | 20 ms |
| RR-05 | R2 Rollenrechte | Fremden Abwesenheitsantrag entscheiden: nur HR und Administration | Mitarbeit, PL, EL (negativ), HR (positiv) | **bestanden** | 20 ms |
| RR-06 | R2 Rollenrechte | HR darf eigenen Antrag nicht selbst bewilligen (Administration entscheidet) | HR, Administration | **bestanden** | 10 ms |
| RR-07 | R2 Rollenrechte | HR darf eigenen Zeitmonat nicht abschliessen | HR | **bestanden** | 5 ms |
| RR-08 | R2 Rollenrechte | HR darf das eigene Lohnblatt nicht bearbeiten (nur Administration) | HR | **Abweichung** | 6 ms |
| RR-09 | R2 Rollenrechte | Verwaltungsfunktionen (Konto, Projekt, Leitung, Wochenplan) nur für Administration | Mitarbeit, PL, EL, HR | **bestanden** | 24 ms |
| RR-10 | R2 Rollenrechte | Ohne Anmeldung bzw. ohne X-Tempus-Kopfzeile oder mit fremder Herkunft kein Zugriff | nicht angemeldet / angemeldete Mitarbeit | **bestanden** | 5 ms |
| RR-11 | R2 Rollenrechte | Leitungswechsel wirkt sofort auf die Sicht der Projektleitung | Administration, Projektleitung | **bestanden** | 13 ms |
| RR-12 | R2 Rollenrechte | HR darf das eigene definitive Lohnblatt nicht wieder öffnen (nur Administration) | Administration (Vorbereitung), HR | **Abweichung** | 30 ms |
| RR-13 | R2 Rollenrechte | Administration entscheidet den eigenen Antrag (positiv: eigene HR-Vorgänge erlaubt) | Administration | **bestanden** | 17 ms |
| FE-01 | R4 Fehleingaben | Pause gleich lang wie Anwesenheit (11:00–12:00, 60 min) | Mitarbeit | **bestanden** | 17 ms |
| FE-02 | R4 Fehleingaben | Ende vor Beginn (12:00–11:00) | Mitarbeit | **bestanden** | 15 ms |
| FE-03 | R4 Fehleingaben | Überschneidung mit bestehender Buchung (09:00–11:00 gegen 08:00–10:00) | Mitarbeit | **bestanden** | 14 ms |
| FE-04 | R4 Fehleingaben | Datum ausserhalb 2000–2099 (1999-12-31) | Mitarbeit | **bestanden** | 14 ms |
| FE-05 | R4 Fehleingaben | Datum in der Zukunft (morgen) | Mitarbeit | **bestanden** | 15 ms |
| FE-06 | R4 Fehleingaben | Ungültige Uhrzeit 25:00 | Mitarbeit | **bestanden** | 16 ms |
| FE-07 | R4 Fehleingaben | Notiz mit 301 Zeichen (Grenze 300) | Mitarbeit | **bestanden** | 15 ms |
| FE-08 | R4 Fehleingaben | Negative Pause (−5 min) | Mitarbeit | **bestanden** | 14 ms |
| FE-09 | R4 Fehleingaben | Unbekanntes Projekt (ID 999999) | Mitarbeit | **bestanden** | 12 ms |
| FE-10 | R4 Fehleingaben | Korrektur einer gespeicherten Buchung mit zu langer Pause | Mitarbeit | **bestanden** | 14 ms |
| FE-11 | R4 Fehleingaben | Abwesenheit mit umgekehrtem Zeitraum | Mitarbeit | **bestanden** | 12 ms |
| FE-12 | R4 Fehleingaben | Abwesenheit mit unbekannter Art «Urlaub» | Mitarbeit | **bestanden** | 15 ms |
| FE-13 | R4 Fehleingaben | Text statt Zahl bei Pause ('dreissig') | Mitarbeit | **Abweichung** | 16 ms |
| FE-14 | R4 Fehleingaben | Uhrzeit ohne führende Null (8:00) | Mitarbeit | **bestanden** | 14 ms |
| FE-15 | R4 Fehleingaben | Grenzwert gültig: Notiz mit genau 300 Zeichen wird gespeichert | Mitarbeit | **bestanden** | 11 ms |
| FE-16 | R4 Fehleingaben | Lohnblatt mit Betrag mit drei Dezimalstellen und negativer Zulage | HR | **bestanden** | 8 ms |
| FE-17 | R4 Fehleingaben | Abwesenheitsantrag, der einen offenen Antrag überschneidet | Mitarbeit | **bestanden** | 13 ms |
| FE-18 | R4 Fehleingaben | Buchung am Tag vor dem Eintritt | Mitarbeit | **bestanden** | 16 ms |
| FE-19 | R4 Fehleingaben | Buchung heute mit Ende 10 Minuten nach der aktuellen Uhrzeit | Mitarbeit | **bestanden** | 15 ms |
| FE-20 | R4 Fehleingaben | Abwesenheitsantrag vor dem Eintritt | Mitarbeit | **bestanden** | 18 ms |
| FE-21 | R4 Fehleingaben | HR bewilligt Ferien an einem Tag mit bestehender Arbeitsbuchung | Mitarbeit + HR | **bestanden** | 21 ms |
| FE-22 | R4 Fehleingaben | Lohnblatt: Abzüge grösser als Brutto, Betrag über 1 Million CHF, unbekanntes Lohnmodell | HR | **bestanden** | 7 ms |
| FE-23 | R4 Fehleingaben | Verwaltung: ungültige Konten, Wochenpläne und doppelte Projektnamen; gültige Grenzwerte | Administration | **bestanden** | 39 ms |
| MA-01 | R6 Monatsabschluss | Laufender Monat kann nicht abgeschlossen werden | HR | **bestanden** | 3 ms |
| MA-02 | R6 Monatsabschluss | Abschlusskette: Reihenfolge, Sperre, definitives Lohnblatt, Wiederöffnung | HR + Mitarbeit | **bestanden** | 39 ms |
| MA-03 | R6 Monatsabschluss | Abschluss verhindert bei offenem Antrag im Monat und vor dem Eintritt | HR + Mitarbeit Teilzeit | **bestanden** | 16 ms |
| AN-01 | R7 Anmeldung/Sitzung | Falsches Passwort wird abgewiesen, Meldung verrät nicht, ob Login existiert | Mitarbeit | **bestanden** | 23 ms |
| AN-02 | R7 Anmeldung/Sitzung | Anmeldebegrenzung nach 10 Fehlversuchen (eigenes Test-Login, kein echtes Konto gesperrt) | nicht angemeldet | **bestanden** | 13 ms |
| AN-03 | R7 Anmeldung/Sitzung | Sitzungscookie: HttpOnly, SameSite=Strict, Secure bei HTTPS; Abmelden beendet Sitzung | Mitarbeit | **bestanden** | 23 ms |
| AN-04 | R7 Anmeldung/Sitzung | Schutzkopfzeilen: API nicht im Browsercache, Einbettung verboten | Mitarbeit | **bestanden** | 3 ms |
| AN-05 | R7 Anmeldung/Sitzung | Passwortwechsel: Regeln und Ungültigkeit bestehender Sitzungen | Mitarbeit (zweites Konto) | **bestanden** | 153 ms |
| AN-06 | R7 Anmeldung/Sitzung | Über HTTPS ist das bekannte Demopasswort gesperrt | Mitarbeit | **nicht ausgeführt** | 0 ms |
| AN-07 | R7 Anmeldung/Sitzung | Zugelassene Hosts, Inhaltsrichtlinie und Cache-Verbot auch bei Fehlerantworten | nicht angemeldet / Mitarbeit | **bestanden** | 8 ms |
| AN-08 | R3 Zeiterfassung | Serverzeit: Uhr des Servers weicht höchstens 60 s von der Referenzzeit ab (Stempeluhr, Zukunftsprüfung, Änderungsprotokoll) | Mitarbeit | **bestanden** | 10 ms |
| LT-01 | R5 Gleichzeitige Nutzung | 20 Personen gleichzeitig: Journal lesen, buchen, korrigieren, löschen (3 Durchgänge) | 20 Mitarbeit-Konten parallel | **bestanden** | 531 ms |
| LT-02 | R5 Gleichzeitige Nutzung | Zeitgleiche, überlappende Buchungen derselben Person: höchstens eine bleibt | Mitarbeit (10 parallele Anfragen) | **bestanden** | 17 ms |
| LT-03 | R5 Gleichzeitige Nutzung | Stabilität nach Last: Anwendung antwortet weiter, Projektbericht und Journal unter Soll | Entwicklungsleitung | **bestanden** | 6 ms |
| LT-04 | R5 Gleichzeitige Nutzung | Arbeitsbeginn: 20 Personen melden sich gleichzeitig an | 20 Mitarbeit-Konten parallel | **bestanden** | 93 ms |

## Details je Fall

### ZE-01 · Buchung 08:00–12:30 mit 30 min Pause erfassen; Journal und Projektsumme zeigen 240 min; bleibt nach neuer Anmeldung gespeichert

- Risiko: R3 Zeiterfassung (Prio 1) · Anforderung: F01, F06 · Methode: API-Systemtest, Anwendungsfall, Äquivalenzklassen/Grenzwerte
- Rolle: Mitarbeit
- Ausgangsdaten: freier Plantag vor heute ohne Buchungen; Projekt = erstes Projekt
- Soll: HTTP 204; Journal netto 240 min; Projektstunden +240 min; nach neuer Anmeldung unverändert vorhanden
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Erfassen | HTTP 204 | HTTP 204 | ✓ |
| Buchung im Journal | 2026-12-18 08:00–12:30 Pause 30 | 2026-12-18 08:00–12:30 Pause 30 | ✓ |
| Nettominuten im Journal | 240 | 240 | ✓ |
| Projektsumme in der Übersicht (Delta) | 240 | 240 | ✓ |
| Buchung bleibt nach neuer Anmeldung gespeichert | vorhanden, 240 min | vorhanden, 240 min | ✓ |

> Testtag 2026-12-18, Projekt Betrieb & Support

### ZE-02 · Eigene Buchung korrigieren (Zeit und Projekt ändern)

- Risiko: R3 Zeiterfassung (Prio 1) · Anforderung: F01, F17 · Methode: API-Systemtest, Anwendungsfall, Äquivalenzklassen/Grenzwerte
- Rolle: Mitarbeit
- Ausgangsdaten: eigene Buchung 08:00–12:00/30 auf Projekt 1 an freiem Tag
- Soll: HTTP 204; dieselbe Buchungs-ID mit neuen Werten, keine Doppelbuchung; Änderungsprotokoll enthält 'Arbeitszeit korrigiert'
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Korrektur speichern | HTTP 204 | HTTP 204 | ✓ |
| Anzahl Buchungen am Tag | 1 | 1 | ✓ |
| Werte nach Korrektur | [[1897,"09:00","11:30",15,3]] | [[1897,"09:00","11:30",15,3]] | ✓ |
| Änderungsprotokoll | Eintrag 'Arbeitszeit korrigiert · 2026-12-18 …' | Arbeitszeit korrigiert · 2026-12-18 09:00–11:30, 15 min Pause | ✓ |

### ZE-03 · Eigene Buchung löschen; andere Buchung am selben Tag bleibt erhalten

- Risiko: R3 Zeiterfassung (Prio 1) · Anforderung: F01 · Methode: API-Systemtest, Anwendungsfall, Äquivalenzklassen/Grenzwerte
- Rolle: Mitarbeit
- Ausgangsdaten: zwei eigene Buchungen 08:00–09:00 und 10:00–12:00 am selben freien Tag
- Soll: HTTP 204; gelöschte Buchung fehlt; zweite Buchung unverändert
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Löschen | HTTP 204 | HTTP 204 | ✓ |
| Verbleibende Buchungen am Tag | [1898] | [1898] | ✓ |
| Zweite Buchung unverändert | [["10:00","12:00","M450-AUTO ZE-03b"]] | [["10:00","12:00","M450-AUTO ZE-03b"]] | ✓ |

### ZE-04 · Grenzfall: direkt aufeinanderfolgende Buchungen und Ende 24:00

- Risiko: R3 Zeiterfassung (Prio 1) · Anforderung: F02, F03 · Methode: API-Systemtest, Anwendungsfall, Äquivalenzklassen/Grenzwerte
- Rolle: Mitarbeit
- Ausgangsdaten: freier Tag vor heute
- Soll: 08:00–12:00 und 12:00–13:00 beide gespeichert (kein Konflikt); 22:00–24:00 an vergangenem Tag gespeichert
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Erste Buchung | HTTP 204 | HTTP 204 | ✓ |
| Anschlussbuchung 12:00 | HTTP 204 | HTTP 204 | ✓ |
| Ende 24:00 | HTTP 204 | HTTP 204 | ✓ |
| Gespeicherte Intervalle | ["08:00-12:00","12:00-13:00","22:00-24:00"] | ["08:00-12:00","12:00-13:00","22:00-24:00"] | ✓ |

### ZE-05 · Stempeluhr: starten, Doppelstart abweisen, Stopp vor 1 Minute abweisen, verwerfen

- Risiko: R3 Zeiterfassung (Prio 1) · Anforderung: F04, Q03 · Methode: API-Systemtest, Anwendungsfall, Äquivalenzklassen/Grenzwerte
- Rolle: Mitarbeit
- Ausgangsdaten: keine laufende Uhr
- Soll: Start 204 + Uhr sichtbar; zweiter Start 400 'läuft bereits'; Stopp sofort 400 'volle Zeitminute'; Verwerfen 204, keine Buchung entstanden
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Start | HTTP 204 | HTTP 204 | ✓ |
| Uhr läuft | Uhr gesetzt | Uhr gesetzt | ✓ |
| Zweiter Start | HTTP 400 | HTTP 400 · Stempeluhr läuft bereits. | ✓ |
| Meldung zweiter Start | …läuft bereits | Stempeluhr läuft bereits. | ✓ |
| Sofortiger Stopp | HTTP 400 | HTTP 400 · Mindestens eine volle Zeitminute abwarten oder die Uhr verwerfen. | ✓ |
| Meldung Stopp | …volle Zeitminute… | Mindestens eine volle Zeitminute abwarten oder die Uhr verwerfen. | ✓ |
| Verwerfen | HTTP 204 | HTTP 204 | ✓ |
| Keine Uhr, keine neue Buchung | Uhr=keine, neue Buchungen 0 | Uhr=keine, neue Buchungen 0 | ✓ |

### ZE-06 · Buchung für heute bis kurz vor der aktuellen Ortszeit (Zeitzone Server vs. Schweiz)

- Risiko: R3 Zeiterfassung (Prio 1) · Anforderung: F02 · Methode: API-Systemtest, Anwendungsfall, Äquivalenzklassen/Grenzwerte
- Rolle: Mitarbeit
- Ausgangsdaten: heute ohne Buchung im Zeitfenster
- Soll: Serverdatum = Datum Zürich; Buchung heute mit Ende = Ortszeit Zürich − 2 min wird angenommen (HTTP 204)
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Serverdatum = Datum Zürich | 2026-12-19 | 2026-12-19 | ✓ |
| Buchung heute 19:28–19:58 | HTTP 204 | HTTP 204 | ✓ |

> Server meldet heute=2026-12-19, Ortszeit Zürich 2026-12-19 20:00

### ZE-07 · Stempeluhr nach über einer Minute stoppen erzeugt Buchung ab gespeicherter Startzeit

- Risiko: R3 Zeiterfassung (Prio 1) · Anforderung: F04 · Methode: API-Systemtest, Anwendungsfall, Äquivalenzklassen/Grenzwerte
- Rolle: Mitarbeit
- Ausgangsdaten: keine laufende Uhr, heute keine Buchung ab jetzt
- Soll: Start 204; nach 61 s Stopp mit 0 min Pause 204; genau eine neue Buchung heute mit Beginn = Startminute der Uhr, Dauer ≥ 1 min; Uhr danach gestoppt
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Start | HTTP 204 | HTTP 204 | ✓ |
| Stopp nach 61 s | HTTP 204 | HTTP 204 | ✓ |
| Neue Buchungen | 1 | 1 | ✓ |
| Beginn = Startzeit der Uhr, Dauer ≥ 1 min | 2026-12-19 ab 20:00, ≥ 1 min | 2026-12-19 20:00–20:01 | ✓ |
| Uhr gestoppt | null | null | ✓ |

### ZE-08 · Manuelle Buchung, die sich mit der laufenden Stempeluhr überschneidet, wird abgewiesen; direkt anschliessend ist zulässig

- Risiko: R3 Zeiterfassung (Prio 1) · Anforderung: F03, F04 · Methode: API-Systemtest, Anwendungsfall, Äquivalenzklassen/Grenzwerte
- Rolle: Mitarbeit
- Ausgangsdaten: keine laufende Uhr; Uhr läuft mindestens eine volle Minute (Startminute u laut Server)
- Soll: Buchung heute (u−10)–(u+1) → HTTP 400 «…überschneidet sich mit der laufenden Stempeluhr.»; Buchung heute (u−10)–u (endet beim Uhrstart) → HTTP 204; Uhr läuft danach unverändert weiter
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Uhr starten | HTTP 204 | HTTP 204 | ✓ |
| Buchung 19:51–20:02 überschneidet Uhr ab 20:01 | HTTP 400 | HTTP 400 · Dieser Zeitraum überschneidet sich mit der laufenden Stempeluhr. | ✓ |
| Meldung nennt die Stempeluhr | …laufenden Stempeluhr… | Dieser Zeitraum überschneidet sich mit der laufenden Stempeluhr. | ✓ |
| Buchung 19:51–20:01 endet beim Uhrstart | HTTP 204 | HTTP 204 | ✓ |
| Uhr läuft unverändert weiter | 2026-12-19 20:01 | 2026-12-19 20:01 | ✓ |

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
| Buchungen nach Stopp | ["2026-12-18 22:00–24:00","2026-12-19 00:00–…"] | ["2026-12-18 22:00–24:00","2026-12-19 00:00–20:02"] | ✓ |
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
| Zeitpunkt mit Datum, Uhrzeit und Zeitzone | yyyy-MM-dd HH:mm:ss ±hh:mm | 2026-12-19 20:02:38 +01:00 | ✓ |
| Absteigend sortiert | jeder Zeitpunkt ≥ dem nächsten | absteigend | ✓ |
| Anzahl Einträge (höchstens 50) | ≤ 50 | 31 | ✓ |
| HR sieht dasselbe Protokoll (Recht auf das Personenjournal) | [{"at":"2026-12-19 20:02:38 +01:00","actor":"Nora Keller","action":"Arbeitszeit gelöscht · 2026-12-18, Buchung 1897"},{"at":"2026-12-19 20:02:38 +01:00","actor":"Nora Keller","action":"Arbeitszeit erfasst · 2026-12-18 07:00–07:30, 0 min Pause"},{"at":"2026-12-19 20:02:38 +01:00","actor":"Nora Keller","action":"Arbeitszeit gelöscht · 2026-12-19, Buchung 1898"},{"at":"2026-12-19 20:02:38 +01:00","actor":"Nora Keller","action":"Arbeitszeit gelöscht · 2026-12-18, Buchung 1897"},{"at":"2026-12-19 20:02:38 +01:00","actor":"Nora Keller","action":"Stempeluhr gestoppt und verbucht"}] | [{"at":"2026-12-19 20:02:38 +01:00","actor":"Nora Keller","action":"Arbeitszeit gelöscht · 2026-12-18, Buchung 1897"},{"at":"2026-12-19 20:02:38 +01:00","actor":"Nora Keller","action":"Arbeitszeit erfasst · 2026-12-18 07:00–07:30, 0 min Pause"},{"at":"2026-12-19 20:02:38 +01:00","actor":"Nora Keller","action":"Arbeitszeit gelöscht · 2026-12-19, Buchung 1898"},{"at":"2026-12-19 20:02:38 +01:00","actor":"Nora Keller","action":"Arbeitszeit gelöscht · 2026-12-18, Buchung 1897"},{"at":"2026-12-19 20:02:38 +01:00","actor":"Nora Keller","action":"Stempeluhr gestoppt und verbucht"}] | ✓ |

> Protokoll der Mitarbeit enthält 31 Einträge (Grenze 50 laut F17)

### AB-01 · Projektsumme und Monatstotal nach einer Korrektur

- Risiko: R1 Abrechnung (Prio 1) · Anforderung: F06, F12, F15 · Methode: API-Systemtest mit unabhängig nachgerechneten Sollwerten (Delta- und Absolutvergleich)
- Rolle: Mitarbeit + Entwicklungsleitung + Projektleitung
- Ausgangsdaten: Mitarbeit 100 %, freier Plantag; Projekt A = erstes Projekt, Projekt B = anderes Projekt mit Leitung
- Soll: Nach Buchung 08:00–12:30/30 auf A: A +240, Person +240, Gesamt +240, Monatstotal Arbeit +240. Nach Korrektur auf 08:00–11:00/0 und Projekt B: A ±0 ggü. Ausgangswert, B +180, Gesamt +180, Monatstotal +180; Projektleitung von B sieht dieselben Werte beim nächsten Aufruf
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Buchung erfassen | HTTP 204 | HTTP 204 | ✓ |
| Projekt A Delta nach Erfassung | 240 | 240 | ✓ |
| Person in Projekt A Delta | 240 | 240 | ✓ |
| Gesamtsumme Delta | 240 | 240 | ✓ |
| Monatstotal Arbeit Delta | 240 | 240 | ✓ |
| Gesamtsumme = Summe der Projekte | 240 | 240 | ✓ |
| Korrektur speichern | HTTP 204 | HTTP 204 | ✓ |
| Projekt A zurück auf Ausgangswert | 0 | 0 | ✓ |
| Projekt B Delta nach Korrektur | 180 | 180 | ✓ |
| Gesamtsumme Delta nach Korrektur | 180 | 180 | ✓ |
| Monatstotal Arbeit Delta nach Korrektur | 180 | 180 | ✓ |
| Monatsdifferenz Delta nach Korrektur | 180 | 180 | ✓ |
| Projektleitung (mara) sieht Projekt B wie Entwicklungsleitung | 180 | 180 | ✓ |
| Nach Löschen Gesamtsumme wieder Ausgangswert | 0 | 0 | ✓ |

> Projekt A=2 (Betrieb & Support), B=3 (Interne Weiterbildung, Leitung mara), Testtag 2026-12-18

### AB-02 · Gleitzeitsaldo bei Teilzeit: Soll aus Wochenplan, Arbeit an planfreiem Tag, Vortrag

- Risiko: R1 Abrechnung (Prio 1) · Anforderung: F07, F08, F12 · Methode: API-Systemtest mit unabhängig nachgerechneten Sollwerten (Delta- und Absolutvergleich)
- Rolle: Mitarbeit Teilzeit
- Ausgangsdaten: Teilzeit 60 % (Wochenplan aus /api/state), planfreier Tag und Plantag ohne Buchung
- Soll: Soll des Monats = Σ Wochenplan der Tage bis heute (nachgerechnet); Vortrag = Endsaldo Vormonat; 3 h an planfreiem Tag → +180; 4 h an Plantag → Tagesdifferenz 240 − Plan; Endsaldo = Vortrag + Differenz
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Monatssoll (nachgerechnet aus Wochenplan) | 3840 | 3840 | ✓ |
| Vortrag = Endsaldo 2026-11 | -930 | -930 | ✓ |
| Endsaldo = Vortrag + Monatsdifferenz (vorher) | -4770 | -4770 | ✓ |
| 3 h an planfreiem Tag 2026-12-18 | HTTP 204 | HTTP 204 | ✓ |
| 4 h an Plantag 2026-12-17 | HTTP 204 | HTTP 204 | ✓ |
| Monatsdifferenz Delta | 420 | 420 | ✓ |
| Endsaldo Delta | 420 | 420 | ✓ |
| Soll unverändert | 3840 | 3840 | ✓ |
| Tageszeile planfreier Tag 2026-12-18 [Soll, Arbeit, Differenz] | [0,180,180] | [0,180,180] | ✓ |
| Tageszeile Plantag 2026-12-17 (Plan 480) [Soll, Arbeit, Differenz] | [480,240,-240] | [480,240,-240] | ✓ |
| Endsaldo = Vortrag + Monatsdifferenz (nachher) | -4350 | -4350 | ✓ |

> Wochenplan(e): ab 2026-10-01: 480,480,0,480,0,0,0

> Pensum laut aktuellem Plan: 60 %

### AB-03 · Monatsabrechnung Teilzeit mit bewilligter Abwesenheit «Ferien»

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
| Tageszeile 2026-12-17: [Art, Soll, Gutschrift, Differenz] | ["Ferien",480,480,0] | ["Ferien",480,480,0] | ✓ |
| Monatssoll Delta | 0 | 0 | ✓ |
| Gutschrift Delta | 480 | 480 | ✓ |
| Monatsdifferenz Delta | 480 | 480 | ✓ |
| Endsaldo Delta | 480 | 480 | ✓ |
| HR-Liste = persönliche Auswertung | {"carry":-930,"actual":0,"target":3840,"credit":480,"planned":6720,"delta":-3360,"balance":-4290} | {"carry":-930,"actual":0,"target":3840,"credit":480,"planned":6720,"delta":-3360,"balance":-4290} | ✓ |
| HR-Liste unbezahlte Minuten Delta | 0 | 0 | ✓ |
| Buchung am Abwesenheitstag abgewiesen | HTTP 400 | HTTP 400 · Für diesen Tag ist eine ganztägige Abwesenheit bewilligt. | ✓ |
| Nach Widerruf wieder Ausgangswerte | {"carry":-930,"actual":0,"target":3840,"credit":0,"planned":6720,"delta":-3840,"balance":-4770} | {"carry":-930,"actual":0,"target":3840,"credit":0,"planned":6720,"delta":-3840,"balance":-4770} | ✓ |

> Testtag 2026-12-17, Tagesplan 480 min; Orakel ohne Absenz {"soll":480,"arbeit":0,"gutschrift":0,"differenz":-480}, mit Ferien {"soll":480,"arbeit":0,"gutschrift":480,"differenz":0}

### AB-04 · Monatsabrechnung Teilzeit mit bewilligter Abwesenheit «Gleitzeitabbau»

- Risiko: R1 Abrechnung (Prio 1) · Anforderung: F09, F10, F11, F12, F18 · Methode: API-Systemtest mit unabhängig nachgerechneten Sollwerten (Delta- und Absolutvergleich)
- Rolle: Mitarbeit Teilzeit + HR
- Ausgangsdaten: Teilzeit 60 %, freier Plantag vor heute ohne Buchung
- Soll: Vor Bewilligung keine Wirkung (nur bewilligte zählen). Nach Bewilligung: Soll bleibt, Gutschrift 0, Tagesdifferenz = −Tagesplan; Monatssummen und HR-Stundenliste ändern sich genau um die nachgerechneten Werte; Buchung an diesem Tag wird abgewiesen
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Antrag stellen | HTTP 204 | HTTP 204 | ✓ |
| Beantragt wirkt nicht auf Bilanz | {"carry":-930,"actual":0,"target":3840,"credit":0,"planned":6720,"delta":-3840,"balance":-4770} | {"carry":-930,"actual":0,"target":3840,"credit":0,"planned":6720,"delta":-3840,"balance":-4770} | ✓ |
| HR bewilligt | HTTP 204 | HTTP 204 | ✓ |
| Tageszeile 2026-12-17: [Art, Soll, Gutschrift, Differenz] | ["Gleitzeitabbau",480,0,-480] | ["Gleitzeitabbau",480,0,-480] | ✓ |
| Monatssoll Delta | 0 | 0 | ✓ |
| Gutschrift Delta | 0 | 0 | ✓ |
| Monatsdifferenz Delta | 0 | 0 | ✓ |
| Endsaldo Delta | 0 | 0 | ✓ |
| HR-Liste = persönliche Auswertung | {"carry":-930,"actual":0,"target":3840,"credit":0,"planned":6720,"delta":-3840,"balance":-4770} | {"carry":-930,"actual":0,"target":3840,"credit":0,"planned":6720,"delta":-3840,"balance":-4770} | ✓ |
| HR-Liste unbezahlte Minuten Delta | 0 | 0 | ✓ |
| Buchung am Abwesenheitstag abgewiesen | HTTP 400 | HTTP 400 · Für diesen Tag ist eine ganztägige Abwesenheit bewilligt. | ✓ |
| Nach Widerruf wieder Ausgangswerte | {"carry":-930,"actual":0,"target":3840,"credit":0,"planned":6720,"delta":-3840,"balance":-4770} | {"carry":-930,"actual":0,"target":3840,"credit":0,"planned":6720,"delta":-3840,"balance":-4770} | ✓ |

> Testtag 2026-12-17, Tagesplan 480 min; Orakel ohne Absenz {"soll":480,"arbeit":0,"gutschrift":0,"differenz":-480}, mit Gleitzeitabbau {"soll":480,"arbeit":0,"gutschrift":0,"differenz":-480}

### AB-05 · Monatsabrechnung Teilzeit mit bewilligter Abwesenheit «Unbezahlter Urlaub»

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
| Tageszeile 2026-12-17: [Art, Soll, Gutschrift, Differenz] | ["Unbezahlter Urlaub",0,0,0] | ["Unbezahlter Urlaub",0,0,0] | ✓ |
| Monatssoll Delta | -480 | -480 | ✓ |
| Gutschrift Delta | 0 | 0 | ✓ |
| Monatsdifferenz Delta | 480 | 480 | ✓ |
| Endsaldo Delta | 480 | 480 | ✓ |
| HR-Liste = persönliche Auswertung | {"carry":-930,"actual":0,"target":3360,"credit":0,"planned":6240,"delta":-3360,"balance":-4290} | {"carry":-930,"actual":0,"target":3360,"credit":0,"planned":6240,"delta":-3360,"balance":-4290} | ✓ |
| HR-Liste unbezahlte Minuten Delta | 480 | 480 | ✓ |
| Buchung am Abwesenheitstag abgewiesen | HTTP 400 | HTTP 400 · Für diesen Tag ist eine ganztägige Abwesenheit bewilligt. | ✓ |
| Nach Widerruf wieder Ausgangswerte | {"carry":-930,"actual":0,"target":3840,"credit":0,"planned":6720,"delta":-3840,"balance":-4770} | {"carry":-930,"actual":0,"target":3840,"credit":0,"planned":6720,"delta":-3840,"balance":-4770} | ✓ |

> Testtag 2026-12-17, Tagesplan 480 min; Orakel ohne Absenz {"soll":480,"arbeit":0,"gutschrift":0,"differenz":-480}, mit Unbezahlter Urlaub {"soll":0,"arbeit":0,"gutschrift":0,"differenz":0}

### AB-06 · Lohnblatt-Entwurf Stundenlohn: Grundlohn, Brutto, Netto nachgerechnet

- Risiko: R1 Abrechnung (Prio 1) · Anforderung: F19, F20, F21 · Methode: API-Systemtest mit unabhängig nachgerechneten Sollwerten (Delta- und Absolutvergleich)
- Rolle: HR
- Ausgangsdaten: Teilzeit-Person, zusätzliche Buchung 457 min (08:00–15:37) an freiem Plantag; Ansatz CHF 30.00, Zulage 20.00, Abzüge 35.00
- Soll: Minuten = Arbeit + bezahlte Gutschrift der Monatsauswertung (+457 durch die Testbuchung); Grundlohn = 30.00 × Minuten ÷ 60 (Rappen, kaufmännisch); Brutto = Grundlohn + 20.00; Netto = Brutto − 35.00; Stand Entwurf
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Monatsarbeit Delta durch Testbuchung | 457 | 457 | ✓ |
| Entwurf speichern | HTTP 204 | HTTP 204 | ✓ |
| Minuten im Lohnblatt | 457 | 457 | ✓ |
| Grundlohn CHF | 228.5 | 228.5 | ✓ |
| Brutto CHF | 248.5 | 248.5 | ✓ |
| Netto CHF | 213.5 | 213.5 | ✓ |
| Stand Entwurf (definitiv) | false | false | ✓ |
| Bearbeitende Person | Elena Rossi | Elena Rossi | ✓ |

> Lohnblatt-Entwurf 2026-12 für luca: 457 min → Grundlohn 228.50, Brutto 248.50, Netto 213.50 (bleibt als Entwurf mit Bemerkung M450-AUTO AB-06 stehen)

### AB-07 · HR-Stundenliste stimmt für alle Personen mit der persönlichen Monatsauswertung überein

- Risiko: R1 Abrechnung (Prio 1) · Anforderung: F12, F18 · Methode: API-Systemtest mit unabhängig nachgerechneten Sollwerten (Delta- und Absolutvergleich)
- Rolle: HR
- Ausgangsdaten: alle Personen des Datenbestands, laufender Monat und Vormonat
- Soll: Für jede Person der HR-Liste: Summen identisch mit /api/state; Endsaldo = Vortrag + Differenz; Differenz = Arbeit + Gutschrift − Soll
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| 2026-12: 50 Personen konsistent | alle konsistent | alle konsistent | ✓ |
| 2026-11: 50 Personen konsistent | alle konsistent | alle konsistent | ✓ |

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

> Konto m450-auto-abn-59545 (id 51) bleibt in der lokalen Kopie bestehen; Montag 2026-11-02, Dienstag 2026-11-03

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

> Konto m450-auto-plan-59675 (id 52) bleibt in der lokalen Kopie bestehen

### RR-01 · Journal lesen: eigenes erlaubt, fremdes nur für HR und Administration

- Risiko: R2 Rollenrechte (Prio 1) · Anforderung: Rollenbeschreibung, F15, F17, Q02 · Methode: Rollen-Rechte-Matrix, Positiv-/Negativtest je Rolle (direkter API-Aufruf ohne Oberfläche)
- Rolle: alle fünf Rollen
- Ausgangsdaten: Zielperson = zweite Mitarbeit (fremde Daten)
- Soll: eigenes Journal: alle HTTP 200; fremdes Journal: Mitarbeit/PL/EL 403, HR/Admin 200
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| mitarbeit: eigenes Journal | HTTP 200 | HTTP 200 | ✓ |
| mitarbeit: fremdes Journal | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| projektleitung: eigenes Journal | HTTP 200 | HTTP 200 | ✓ |
| projektleitung: fremdes Journal | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| entwicklungsleitung: eigenes Journal | HTTP 200 | HTTP 200 | ✓ |
| entwicklungsleitung: fremdes Journal | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| hr: eigenes Journal | HTTP 200 | HTTP 200 | ✓ |
| hr: fremdes Journal | HTTP 200 | HTTP 200 | ✓ |
| administration: eigenes Journal | HTTP 200 | HTTP 200 | ✓ |
| administration: fremdes Journal | HTTP 200 | HTTP 200 | ✓ |

### RR-02 · Projektbericht: Projektleitung nur eigene Projekte, Entwicklungsleitung/Admin alle

- Risiko: R2 Rollenrechte (Prio 1) · Anforderung: F15 · Methode: Rollen-Rechte-Matrix, Positiv-/Negativtest je Rolle (direkter API-Aufruf ohne Oberfläche)
- Rolle: alle fünf Rollen
- Ausgangsdaten: Projektleitungen laut Verwaltung (Administration)
- Soll: Mitarbeit/HR 403; PL 200 und nur Projekte mit eigener Leitung; EL und Admin 200 mit allen Projekten (auch ohne Buchungen)
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| mitarbeit: Projektbericht | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| projektleitung: Projektbericht | HTTP 200 | HTTP 200 | ✓ |
| projektleitung: sichtbare Projekte = zugewiesene | [1] | [1] | ✓ |
| entwicklungsleitung: Projektbericht | HTTP 200 | HTTP 200 | ✓ |
| entwicklungsleitung: sichtbare Projekte = alle | [1,2,3] | [1,2,3] | ✓ |
| hr: Projektbericht | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| administration: Projektbericht | HTTP 200 | HTTP 200 | ✓ |
| administration: sichtbare Projekte = alle | [1,2,3] | [1,2,3] | ✓ |
| projektleitung: Journal der beteiligten Person Admin Tempus (2026-11) | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| projektleitung: Lohnblatt der beteiligten Person | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |

### RR-03 · Personaldaten: HR-Stundenliste und fremdes Lohnblatt nur für HR und Administration

- Risiko: R2 Rollenrechte (Prio 1) · Anforderung: F15, F18, F21 · Methode: Rollen-Rechte-Matrix, Positiv-/Negativtest je Rolle (direkter API-Aufruf ohne Oberfläche)
- Rolle: alle fünf Rollen
- Ausgangsdaten: fremdes Lohnblatt der Teilzeit-Person
- Soll: Mitarbeit/PL/EL 403 auf /api/hr/hours und /api/hr/slip; HR/Admin 200
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| mitarbeit: HR-Stundenliste | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| mitarbeit: fremdes Lohnblatt | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| projektleitung: HR-Stundenliste | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| projektleitung: fremdes Lohnblatt | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| entwicklungsleitung: HR-Stundenliste | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| entwicklungsleitung: fremdes Lohnblatt | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| hr: HR-Stundenliste | HTTP 200 | HTTP 200 | ✓ |
| hr: fremdes Lohnblatt | HTTP 200 | HTTP 200 | ✓ |
| administration: HR-Stundenliste | HTTP 200 | HTTP 200 | ✓ |
| administration: fremdes Lohnblatt | HTTP 200 | HTTP 200 | ✓ |

### RR-04 · Fremde Buchung ändern oder löschen wird für jede andere Rolle abgewiesen

- Risiko: R2 Rollenrechte (Prio 1) · Anforderung: F01, Q02 · Methode: Rollen-Rechte-Matrix, Positiv-/Negativtest je Rolle (direkter API-Aufruf ohne Oberfläche)
- Rolle: alle fünf Rollen gegen Buchung von mitarbeit2
- Ausgangsdaten: Buchung 08:00–09:00 der zweiten Mitarbeit an freiem Tag
- Soll: PUT und DELETE auf fremde Buchungs-ID: HTTP 4xx; Buchung danach unverändert vorhanden
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| mitarbeit: fremde Buchung ändern | HTTP 4xx | HTTP 400 · Buchung nicht gefunden. | ✓ |
| mitarbeit: fremde Buchung löschen | HTTP 4xx | HTTP 400 · Buchung nicht gefunden. | ✓ |
| projektleitung: fremde Buchung ändern | HTTP 4xx | HTTP 400 · Buchung nicht gefunden. | ✓ |
| projektleitung: fremde Buchung löschen | HTTP 4xx | HTTP 400 · Buchung nicht gefunden. | ✓ |
| entwicklungsleitung: fremde Buchung ändern | HTTP 4xx | HTTP 400 · Buchung nicht gefunden. | ✓ |
| entwicklungsleitung: fremde Buchung löschen | HTTP 4xx | HTTP 400 · Buchung nicht gefunden. | ✓ |
| hr: fremde Buchung ändern | HTTP 4xx | HTTP 400 · Buchung nicht gefunden. | ✓ |
| hr: fremde Buchung löschen | HTTP 4xx | HTTP 400 · Buchung nicht gefunden. | ✓ |
| administration: fremde Buchung ändern | HTTP 4xx | HTTP 400 · Buchung nicht gefunden. | ✓ |
| administration: fremde Buchung löschen | HTTP 4xx | HTTP 400 · Buchung nicht gefunden. | ✓ |
| Buchung danach unverändert | [[480,540,"M450-AUTO RR-04 Opfer"]] | [[480,540,"M450-AUTO RR-04 Opfer"]] | ✓ |

### RR-05 · Fremden Abwesenheitsantrag entscheiden: nur HR und Administration

- Risiko: R2 Rollenrechte (Prio 1) · Anforderung: F10 · Methode: Rollen-Rechte-Matrix, Positiv-/Negativtest je Rolle (direkter API-Aufruf ohne Oberfläche)
- Rolle: Mitarbeit, PL, EL (negativ), HR (positiv)
- Ausgangsdaten: offener Ferienantrag der zweiten Mitarbeit im Folgejahr (wirkt nicht auf laufende Abrechnung)
- Soll: Mitarbeit/PL/EL: 403, Antrag bleibt 'Beantragt'; HR: 204 → 'Bewilligt'
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| mitarbeit: bewilligen | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| projektleitung: bewilligen | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| entwicklungsleitung: bewilligen | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| Status nach Fremdversuchen | Beantragt | Beantragt | ✓ |
| hr: bewilligen | HTTP 204 | HTTP 204 | ✓ |
| Status nach HR | Bewilligt | Bewilligt | ✓ |

### RR-06 · HR darf eigenen Antrag nicht selbst bewilligen (Administration entscheidet)

- Risiko: R2 Rollenrechte (Prio 1) · Anforderung: F10 · Methode: Rollen-Rechte-Matrix, Positiv-/Negativtest je Rolle (direkter API-Aufruf ohne Oberfläche)
- Rolle: HR, Administration
- Ausgangsdaten: eigener Ferienantrag der HR-Person im Folgejahr
- Soll: HR bewilligt eigenen Antrag: 403; Administration lehnt ihn ab: 204
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| HR stellt eigenen Antrag | HTTP 204 | HTTP 204 | ✓ |
| HR bewilligt eigenen Antrag | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| Administration lehnt ab | HTTP 204 | HTTP 204 | ✓ |

### RR-07 · HR darf eigenen Zeitmonat nicht abschliessen

- Risiko: R2 Rollenrechte (Prio 1) · Anforderung: F13, Rollenbeschreibung · Methode: Rollen-Rechte-Matrix, Positiv-/Negativtest je Rolle (direkter API-Aufruf ohne Oberfläche)
- Rolle: HR
- Ausgangsdaten: eigener Vormonat der HR-Person (offen)
- Soll: POST /api/people/{eigene id}/close: HTTP 403, kein Abschluss
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| HR schliesst eigenen Vormonat ab | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| Vormonat bleibt offen | false | false | ✓ |

### RR-08 · HR darf das eigene Lohnblatt nicht bearbeiten (nur Administration)

- Risiko: R2 Rollenrechte (Prio 1) · Anforderung: Rollenbeschreibung HR/Administration, F19–F21 · Methode: Negativtest; Sollrecht abgeleitet aus 'Administration … einschliesslich der Bearbeitung eigener HR-Vorgänge' (Annahme A3)
- Rolle: HR
- Ausgangsdaten: eigenes Lohnblatt der HR-Person, laufender Monat
- Soll: PUT /api/hr/slip/{eigene id} (Entwurf): HTTP 403, kein Lohnblatt gespeichert
- Status: **Abweichung**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| HR speichert eigenes Lohnblatt | HTTP 403 | HTTP 204 | ✗ |
| Lohnblatt unverändert | null | {"person":"Elena Rossi","login":"hr","monat":"2026-12","erstelltVon":"Elena Rossi","stand":"2026-12-19 20:02 +01:00","eingabe":{"arbeitgeber":"M450-AUTO Testfirma","modell":"Stundenlohn","ansatz":0,"korrektur":0,"zulagen":0,"sozialbeitraege":0,"pensionskasse":0,"versicherung":0,"steuer":0,"weitere":0,"bemerkung":"M450-AUTO RR-08 Selbstbearbeitung","definitiv":false},"betrag":{"minuten":0,"basis":0,"brutto":0,"abzuege":0,"netto":0}} | ✗ |

> Lohnblatt vorher: keines; nachher: Ansatz 0, bearbeitet von Elena Rossi

### RR-09 · Verwaltungsfunktionen (Konto, Projekt, Leitung, Wochenplan) nur für Administration

- Risiko: R2 Rollenrechte (Prio 1) · Anforderung: F07, F16, F22 · Methode: Rollen-Rechte-Matrix, Positiv-/Negativtest je Rolle (direkter API-Aufruf ohne Oberfläche)
- Rolle: Mitarbeit, PL, EL, HR
- Ausgangsdaten: Projekte und Konten laut Administration
- Soll: Alle vier Aufrufe je Rolle: HTTP 403; keine neuen Projekte/Konten, Leitungen unverändert
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| mitarbeit: Projekt anlegen | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| mitarbeit: Konto anlegen | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| mitarbeit: Projektleitung setzen | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| mitarbeit: Wochenplan ändern | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| projektleitung: Projekt anlegen | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| projektleitung: Konto anlegen | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| projektleitung: Projektleitung setzen | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| projektleitung: Wochenplan ändern | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| entwicklungsleitung: Projekt anlegen | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| entwicklungsleitung: Konto anlegen | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| entwicklungsleitung: Projektleitung setzen | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| entwicklungsleitung: Wochenplan ändern | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| hr: Projekt anlegen | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| hr: Konto anlegen | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| hr: Projektleitung setzen | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| hr: Wochenplan ändern | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| Projekte und Leitungen unverändert | [{"id":2,"name":"Betrieb & Support","leadId":6},{"id":3,"name":"Interne Weiterbildung","leadId":6},{"id":1,"name":"Kundenportal","leadId":3}] | [{"id":2,"name":"Betrieb & Support","leadId":6},{"id":3,"name":"Interne Weiterbildung","leadId":6},{"id":1,"name":"Kundenportal","leadId":3}] | ✓ |
| Anzahl Konten unverändert | 52 | 52 | ✓ |

### RR-10 · Ohne Anmeldung bzw. ohne X-Tempus-Kopfzeile oder mit fremder Herkunft kein Zugriff

- Risiko: R2 Rollenrechte (Prio 1) · Anforderung: Q02 · Methode: Rollen-Rechte-Matrix, Positiv-/Negativtest je Rolle (direkter API-Aufruf ohne Oberfläche)
- Rolle: nicht angemeldet / angemeldete Mitarbeit
- Ausgangsdaten: siehe Testkonzept Abschnitt 4/5
- Soll: GET /api/state ohne Sitzung 401; Schreibaufruf ohne X-Tempus 403; Schreibaufruf mit fremder Origin 403
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| State ohne Sitzung | HTTP 401 | HTTP 401 | ✓ |
| Projektbericht ohne Sitzung | HTTP 401 | HTTP 401 | ✓ |
| Buchung ohne X-Tempus | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| Schreibaufruf mit fremder Origin | HTTP 403 | HTTP 403 · Für diese Aktion fehlt die Berechtigung. | ✓ |
| Keine Buchung entstanden | 0 | 0 | ✓ |

### RR-11 · Leitungswechsel wirkt sofort auf die Sicht der Projektleitung

- Risiko: R2 Rollenrechte (Prio 1) · Anforderung: F16 · Methode: Rollen-Rechte-Matrix, Positiv-/Negativtest je Rolle (direkter API-Aufruf ohne Oberfläche)
- Rolle: Administration, Projektleitung
- Ausgangsdaten: Projekt ohne Leitung der Projektleitung; ursprüngliche Leitung wird wiederhergestellt
- Soll: Nach Zuweisung sieht die neue PL das Projekt sofort; nach Rücksetzung nicht mehr
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Vorher nicht sichtbar | false | false | ✓ |
| Administration weist Projekt zu | HTTP 204 | HTTP 204 | ✓ |
| Nach Zuweisung sichtbar | true | true | ✓ |
| Ursprüngliche Leitung wiederherstellen | HTTP 204 | HTTP 204 | ✓ |
| Nach Rücksetzung nicht mehr sichtbar | false | false | ✓ |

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

### FE-01 · Pause gleich lang wie Anwesenheit (11:00–12:00, 60 min)

- Risiko: R4 Fehleingaben (Prio 2) · Anforderung: F02 · Methode: Grenzwertanalyse / Äquivalenzklassen (ungültig), Vorher-Nachher-Vergleich der gespeicherten Daten
- Rolle: Mitarbeit
- Ausgangsdaten: Mitarbeit 100 %, freier Plantag mit gültiger Ausgangsbuchung 08:00–10:00 (Vergleichsdaten)
- Soll: HTTP 400; Meldung auf Deutsch nennt die Ursache (Muster /Pause/); keine technische Meldung; gespeicherte Buchungen, Anträge und Monatssummen vorher = nachher
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Abweisung | HTTP 400 | HTTP 400 · Die Pause muss kürzer als die erfasste Zeit sein. | ✓ |
| Meldung nennt Ursache | Meldung passend zu /Pause/ | Die Pause muss kürzer als die erfasste Zeit sein. | ✓ |
| Meldung nicht technisch | verständlicher deutscher Text | Die Pause muss kürzer als die erfasste Zeit sein. | ✓ |
| Gespeicherte Daten unverändert | identisch | identisch | ✓ |

### FE-02 · Ende vor Beginn (12:00–11:00)

- Risiko: R4 Fehleingaben (Prio 2) · Anforderung: F02 · Methode: Grenzwertanalyse / Äquivalenzklassen (ungültig), Vorher-Nachher-Vergleich der gespeicherten Daten
- Rolle: Mitarbeit
- Ausgangsdaten: Mitarbeit 100 %, freier Plantag mit gültiger Ausgangsbuchung 08:00–10:00 (Vergleichsdaten)
- Soll: HTTP 400; Meldung auf Deutsch nennt die Ursache (Muster /Ende.*Beginn/); keine technische Meldung; gespeicherte Buchungen, Anträge und Monatssummen vorher = nachher
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Abweisung | HTTP 400 | HTTP 400 · Das Ende muss am selben Tag nach dem Beginn liegen. | ✓ |
| Meldung nennt Ursache | Meldung passend zu /Ende.*Beginn/ | Das Ende muss am selben Tag nach dem Beginn liegen. | ✓ |
| Meldung nicht technisch | verständlicher deutscher Text | Das Ende muss am selben Tag nach dem Beginn liegen. | ✓ |
| Gespeicherte Daten unverändert | identisch | identisch | ✓ |

### FE-03 · Überschneidung mit bestehender Buchung (09:00–11:00 gegen 08:00–10:00)

- Risiko: R4 Fehleingaben (Prio 2) · Anforderung: F03 · Methode: Grenzwertanalyse / Äquivalenzklassen (ungültig), Vorher-Nachher-Vergleich der gespeicherten Daten
- Rolle: Mitarbeit
- Ausgangsdaten: Mitarbeit 100 %, freier Plantag mit gültiger Ausgangsbuchung 08:00–10:00 (Vergleichsdaten)
- Soll: HTTP 400; Meldung auf Deutsch nennt die Ursache (Muster /überschneidet/i); keine technische Meldung; gespeicherte Buchungen, Anträge und Monatssummen vorher = nachher
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Abweisung | HTTP 400 | HTTP 400 · Dieser Zeitraum überschneidet sich mit einer Buchung. | ✓ |
| Meldung nennt Ursache | Meldung passend zu /überschneidet/i | Dieser Zeitraum überschneidet sich mit einer Buchung. | ✓ |
| Meldung nicht technisch | verständlicher deutscher Text | Dieser Zeitraum überschneidet sich mit einer Buchung. | ✓ |
| Gespeicherte Daten unverändert | identisch | identisch | ✓ |

### FE-04 · Datum ausserhalb 2000–2099 (1999-12-31)

- Risiko: R4 Fehleingaben (Prio 2) · Anforderung: F02 · Methode: Grenzwertanalyse / Äquivalenzklassen (ungültig), Vorher-Nachher-Vergleich der gespeicherten Daten
- Rolle: Mitarbeit
- Ausgangsdaten: Mitarbeit 100 %, freier Plantag mit gültiger Ausgangsbuchung 08:00–10:00 (Vergleichsdaten)
- Soll: HTTP 400; Meldung auf Deutsch nennt die Ursache (Muster /Datum|2000/); keine technische Meldung; gespeicherte Buchungen, Anträge und Monatssummen vorher = nachher
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Abweisung | HTTP 400 | HTTP 400 · Bitte ein gültiges Datum zwischen 2000 und 2099 wählen. | ✓ |
| Meldung nennt Ursache | Meldung passend zu /Datum\|2000/ | Bitte ein gültiges Datum zwischen 2000 und 2099 wählen. | ✓ |
| Meldung nicht technisch | verständlicher deutscher Text | Bitte ein gültiges Datum zwischen 2000 und 2099 wählen. | ✓ |
| Gespeicherte Daten unverändert | identisch | identisch | ✓ |

### FE-05 · Datum in der Zukunft (morgen)

- Risiko: R4 Fehleingaben (Prio 2) · Anforderung: F02 · Methode: Grenzwertanalyse / Äquivalenzklassen (ungültig), Vorher-Nachher-Vergleich der gespeicherten Daten
- Rolle: Mitarbeit
- Ausgangsdaten: Mitarbeit 100 %, freier Plantag mit gültiger Ausgangsbuchung 08:00–10:00 (Vergleichsdaten)
- Soll: HTTP 400; Meldung auf Deutsch nennt die Ursache (Muster /Zeitraum|Zukunft/); keine technische Meldung; gespeicherte Buchungen, Anträge und Monatssummen vorher = nachher
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Abweisung | HTTP 400 | HTTP 400 · Arbeitstag liegt ausserhalb des zulässigen Zeitraums. | ✓ |
| Meldung nennt Ursache | Meldung passend zu /Zeitraum\|Zukunft/ | Arbeitstag liegt ausserhalb des zulässigen Zeitraums. | ✓ |
| Meldung nicht technisch | verständlicher deutscher Text | Arbeitstag liegt ausserhalb des zulässigen Zeitraums. | ✓ |
| Gespeicherte Daten unverändert | identisch | identisch | ✓ |

### FE-06 · Ungültige Uhrzeit 25:00

- Risiko: R4 Fehleingaben (Prio 2) · Anforderung: F02 · Methode: Grenzwertanalyse / Äquivalenzklassen (ungültig), Vorher-Nachher-Vergleich der gespeicherten Daten
- Rolle: Mitarbeit
- Ausgangsdaten: Mitarbeit 100 %, freier Plantag mit gültiger Ausgangsbuchung 08:00–10:00 (Vergleichsdaten)
- Soll: HTTP 400; Meldung auf Deutsch nennt die Ursache (Muster /HH:mm|Zeit/); keine technische Meldung; gespeicherte Buchungen, Anträge und Monatssummen vorher = nachher
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Abweisung | HTTP 400 | HTTP 400 · Zeit bitte als HH:mm eingeben. | ✓ |
| Meldung nennt Ursache | Meldung passend zu /HH:mm\|Zeit/ | Zeit bitte als HH:mm eingeben. | ✓ |
| Meldung nicht technisch | verständlicher deutscher Text | Zeit bitte als HH:mm eingeben. | ✓ |
| Gespeicherte Daten unverändert | identisch | identisch | ✓ |

### FE-07 · Notiz mit 301 Zeichen (Grenze 300)

- Risiko: R4 Fehleingaben (Prio 2) · Anforderung: F01 · Methode: Grenzwertanalyse / Äquivalenzklassen (ungültig), Vorher-Nachher-Vergleich der gespeicherten Daten
- Rolle: Mitarbeit
- Ausgangsdaten: Mitarbeit 100 %, freier Plantag mit gültiger Ausgangsbuchung 08:00–10:00 (Vergleichsdaten)
- Soll: HTTP 400; Meldung auf Deutsch nennt die Ursache (Muster /300/); keine technische Meldung; gespeicherte Buchungen, Anträge und Monatssummen vorher = nachher
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Abweisung | HTTP 400 | HTTP 400 · Text muss zwischen 0 und 300 Zeichen lang sein. | ✓ |
| Meldung nennt Ursache | Meldung passend zu /300/ | Text muss zwischen 0 und 300 Zeichen lang sein. | ✓ |
| Meldung nicht technisch | verständlicher deutscher Text | Text muss zwischen 0 und 300 Zeichen lang sein. | ✓ |
| Gespeicherte Daten unverändert | identisch | identisch | ✓ |

### FE-08 · Negative Pause (−5 min)

- Risiko: R4 Fehleingaben (Prio 2) · Anforderung: F02 · Methode: Grenzwertanalyse / Äquivalenzklassen (ungültig), Vorher-Nachher-Vergleich der gespeicherten Daten
- Rolle: Mitarbeit
- Ausgangsdaten: Mitarbeit 100 %, freier Plantag mit gültiger Ausgangsbuchung 08:00–10:00 (Vergleichsdaten)
- Soll: HTTP 400; Meldung auf Deutsch nennt die Ursache (Muster /Pause/); keine technische Meldung; gespeicherte Buchungen, Anträge und Monatssummen vorher = nachher
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Abweisung | HTTP 400 | HTTP 400 · Die Pause muss kürzer als die erfasste Zeit sein. | ✓ |
| Meldung nennt Ursache | Meldung passend zu /Pause/ | Die Pause muss kürzer als die erfasste Zeit sein. | ✓ |
| Meldung nicht technisch | verständlicher deutscher Text | Die Pause muss kürzer als die erfasste Zeit sein. | ✓ |
| Gespeicherte Daten unverändert | identisch | identisch | ✓ |

### FE-09 · Unbekanntes Projekt (ID 999999)

- Risiko: R4 Fehleingaben (Prio 2) · Anforderung: F01 · Methode: Grenzwertanalyse / Äquivalenzklassen (ungültig), Vorher-Nachher-Vergleich der gespeicherten Daten
- Rolle: Mitarbeit
- Ausgangsdaten: Mitarbeit 100 %, freier Plantag mit gültiger Ausgangsbuchung 08:00–10:00 (Vergleichsdaten)
- Soll: HTTP 400; Meldung auf Deutsch nennt die Ursache (Muster /Projekt/); keine technische Meldung; gespeicherte Buchungen, Anträge und Monatssummen vorher = nachher
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Abweisung | HTTP 400 | HTTP 400 · Projekt unbekannt. | ✓ |
| Meldung nennt Ursache | Meldung passend zu /Projekt/ | Projekt unbekannt. | ✓ |
| Meldung nicht technisch | verständlicher deutscher Text | Projekt unbekannt. | ✓ |
| Gespeicherte Daten unverändert | identisch | identisch | ✓ |

### FE-10 · Korrektur einer gespeicherten Buchung mit zu langer Pause

- Risiko: R4 Fehleingaben (Prio 2) · Anforderung: F01, F02 · Methode: Grenzwertanalyse / Äquivalenzklassen (ungültig), Vorher-Nachher-Vergleich der gespeicherten Daten
- Rolle: Mitarbeit
- Ausgangsdaten: Mitarbeit 100 %, freier Plantag mit gültiger Ausgangsbuchung 08:00–10:00 (Vergleichsdaten)
- Soll: HTTP 400; Meldung auf Deutsch nennt die Ursache (Muster /Pause/); keine technische Meldung; gespeicherte Buchungen, Anträge und Monatssummen vorher = nachher
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Abweisung | HTTP 400 | HTTP 400 · Die Pause muss kürzer als die erfasste Zeit sein. | ✓ |
| Meldung nennt Ursache | Meldung passend zu /Pause/ | Die Pause muss kürzer als die erfasste Zeit sein. | ✓ |
| Meldung nicht technisch | verständlicher deutscher Text | Die Pause muss kürzer als die erfasste Zeit sein. | ✓ |
| Gespeicherte Daten unverändert | identisch | identisch | ✓ |

### FE-11 · Abwesenheit mit umgekehrtem Zeitraum

- Risiko: R4 Fehleingaben (Prio 2) · Anforderung: F09 · Methode: Grenzwertanalyse / Äquivalenzklassen (ungültig), Vorher-Nachher-Vergleich der gespeicherten Daten
- Rolle: Mitarbeit
- Ausgangsdaten: Mitarbeit 100 %, freier Plantag mit gültiger Ausgangsbuchung 08:00–10:00 (Vergleichsdaten)
- Soll: HTTP 400; Meldung auf Deutsch nennt die Ursache (Muster /ungültig|Zeitraum/); keine technische Meldung; gespeicherte Buchungen, Anträge und Monatssummen vorher = nachher
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Abweisung | HTTP 400 | HTTP 400 · Abwesenheitszeitraum ungültig. | ✓ |
| Meldung nennt Ursache | Meldung passend zu /ungültig\|Zeitraum/ | Abwesenheitszeitraum ungültig. | ✓ |
| Meldung nicht technisch | verständlicher deutscher Text | Abwesenheitszeitraum ungültig. | ✓ |
| Gespeicherte Daten unverändert | identisch | identisch | ✓ |

### FE-12 · Abwesenheit mit unbekannter Art «Urlaub»

- Risiko: R4 Fehleingaben (Prio 2) · Anforderung: F09 · Methode: Grenzwertanalyse / Äquivalenzklassen (ungültig), Vorher-Nachher-Vergleich der gespeicherten Daten
- Rolle: Mitarbeit
- Ausgangsdaten: Mitarbeit 100 %, freier Plantag mit gültiger Ausgangsbuchung 08:00–10:00 (Vergleichsdaten)
- Soll: HTTP 400; Meldung auf Deutsch nennt die Ursache (Muster /Abwesenheitsart|Art/); keine technische Meldung; gespeicherte Buchungen, Anträge und Monatssummen vorher = nachher
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Abweisung | HTTP 400 | HTTP 400 · Abwesenheitsart unbekannt. | ✓ |
| Meldung nennt Ursache | Meldung passend zu /Abwesenheitsart\|Art/ | Abwesenheitsart unbekannt. | ✓ |
| Meldung nicht technisch | verständlicher deutscher Text | Abwesenheitsart unbekannt. | ✓ |
| Gespeicherte Daten unverändert | identisch | identisch | ✓ |

### FE-13 · Text statt Zahl bei Pause ('dreissig')

- Risiko: R4 Fehleingaben (Prio 2) · Anforderung: Q03 · Methode: Grenzwertanalyse / Äquivalenzklassen (ungültig), Vorher-Nachher-Vergleich der gespeicherten Daten
- Rolle: Mitarbeit
- Ausgangsdaten: Mitarbeit 100 %, freier Plantag mit gültiger Ausgangsbuchung 08:00–10:00 (Vergleichsdaten)
- Soll: HTTP 400; Meldung auf Deutsch nennt die Ursache (Muster /Pause/); keine technische Meldung; gespeicherte Buchungen, Anträge und Monatssummen vorher = nachher
- Status: **Abweichung**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Abweisung | HTTP 400 | HTTP 400 | ✓ |
| Meldung nennt Ursache | Meldung passend zu /Pause/ | (keine Meldung) | ✗ |
| Meldung nicht technisch | verständlicher deutscher Text | (keine Meldung) | ✗ |
| Gespeicherte Daten unverändert | identisch | identisch | ✓ |

### FE-14 · Uhrzeit ohne führende Null (8:00)

- Risiko: R4 Fehleingaben (Prio 2) · Anforderung: F02 · Methode: Grenzwertanalyse / Äquivalenzklassen (ungültig), Vorher-Nachher-Vergleich der gespeicherten Daten
- Rolle: Mitarbeit
- Ausgangsdaten: Mitarbeit 100 %, freier Plantag mit gültiger Ausgangsbuchung 08:00–10:00 (Vergleichsdaten)
- Soll: HTTP 400; Meldung auf Deutsch nennt die Ursache (Muster /HH:mm|Zeit/); keine technische Meldung; gespeicherte Buchungen, Anträge und Monatssummen vorher = nachher
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Abweisung | HTTP 400 | HTTP 400 · Zeit bitte als HH:mm eingeben. | ✓ |
| Meldung nennt Ursache | Meldung passend zu /HH:mm\|Zeit/ | Zeit bitte als HH:mm eingeben. | ✓ |
| Meldung nicht technisch | verständlicher deutscher Text | Zeit bitte als HH:mm eingeben. | ✓ |
| Gespeicherte Daten unverändert | identisch | identisch | ✓ |

### FE-15 · Grenzwert gültig: Notiz mit genau 300 Zeichen wird gespeichert

- Risiko: R4 Fehleingaben (Prio 2) · Anforderung: F01 · Methode: Grenzwertanalyse / Äquivalenzklassen (ungültig), Vorher-Nachher-Vergleich der gespeicherten Daten
- Rolle: Mitarbeit
- Ausgangsdaten: freier Plantag
- Soll: HTTP 204; Notiz vollständig (300 Zeichen) gespeichert
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Speichern | HTTP 204 | HTTP 204 | ✓ |
| Gespeicherte Notizlänge | 300 | 300 | ✓ |

### FE-16 · Lohnblatt mit Betrag mit drei Dezimalstellen und negativer Zulage

- Risiko: R4 Fehleingaben (Prio 2) · Anforderung: F20 · Methode: Grenzwertanalyse / Äquivalenzklassen (ungültig), Vorher-Nachher-Vergleich der gespeicherten Daten
- Rolle: HR
- Ausgangsdaten: bestehendes oder fehlendes Lohnblatt der Teilzeit-Person im laufenden Monat
- Soll: Beide Eingaben HTTP 400 mit Meldung zum Geldbetrag; gespeichertes Lohnblatt vorher = nachher
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Zulage 20.005 | HTTP 400 | HTTP 400 · Ungültiger Geldbetrag. Maximal zwei Dezimalstellen verwenden. | ✓ |
| Zulage 20.005: Meldung | Meldung zum Geldbetrag | Ungültiger Geldbetrag. Maximal zwei Dezimalstellen verwenden. | ✓ |
| Zulage −10.00 | HTTP 400 | HTTP 400 · Ungültiger Geldbetrag. Maximal zwei Dezimalstellen verwenden. | ✓ |
| Zulage −10.00: Meldung | Meldung zum Geldbetrag | Ungültiger Geldbetrag. Maximal zwei Dezimalstellen verwenden. | ✓ |
| Lohnblatt unverändert | {"person":"Luca Meier","login":"luca","monat":"2026-12","erstelltVon":"Elena Rossi","stand":"2026-12-19 20:02 +01:00","eingabe":{"arbeitgeber":"M450-AUTO Testfirma","modell":"Stundenlohn","ansatz":30,"korrektur":0,"zulagen":20,"sozialbeitraege":35,"pensionskasse":0,"versicherung":0,"steuer":0,"weitere":0,"bemerkung":"M450-AUTO AB-06","definitiv":false},"betrag":{"minuten":457,"basis":228.5,"brutto":248.5,"abzuege":35,"netto":213.5}} | {"person":"Luca Meier","login":"luca","monat":"2026-12","erstelltVon":"Elena Rossi","stand":"2026-12-19 20:02 +01:00","eingabe":{"arbeitgeber":"M450-AUTO Testfirma","modell":"Stundenlohn","ansatz":30,"korrektur":0,"zulagen":20,"sozialbeitraege":35,"pensionskasse":0,"versicherung":0,"steuer":0,"weitere":0,"bemerkung":"M450-AUTO AB-06","definitiv":false},"betrag":{"minuten":457,"basis":228.5,"brutto":248.5,"abzuege":35,"netto":213.5}} | ✓ |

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
| Lohnblatt unverändert | {"person":"Luca Meier","login":"luca","monat":"2026-12","erstelltVon":"Elena Rossi","stand":"2026-12-19 20:02 +01:00","eingabe":{"arbeitgeber":"M450-AUTO Testfirma","modell":"Stundenlohn","ansatz":30,"korrektur":0,"zulagen":20,"sozialbeitraege":35,"pensionskasse":0,"versicherung":0,"steuer":0,"weitere":0,"bemerkung":"M450-AUTO AB-06","definitiv":false},"betrag":{"minuten":457,"basis":228.5,"brutto":248.5,"abzuege":35,"netto":213.5}} | {"person":"Luca Meier","login":"luca","monat":"2026-12","erstelltVon":"Elena Rossi","stand":"2026-12-19 20:02 +01:00","eingabe":{"arbeitgeber":"M450-AUTO Testfirma","modell":"Stundenlohn","ansatz":30,"korrektur":0,"zulagen":20,"sozialbeitraege":35,"pensionskasse":0,"versicherung":0,"steuer":0,"weitere":0,"bemerkung":"M450-AUTO AB-06","definitiv":false},"betrag":{"minuten":457,"basis":228.5,"brutto":248.5,"abzuege":35,"netto":213.5}} | ✓ |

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

> Gültiges Testkonto m450-auto_k.60256-1 bleibt in der lokalen Kopie bestehen

### MA-01 · Laufender Monat kann nicht abgeschlossen werden

- Risiko: R6 Monatsabschluss (Prio 2) · Anforderung: F13 · Methode: Zustandsbasierter Test (offen → abgeschlossen → definitiv → wieder offen)
- Rolle: HR
- Ausgangsdaten: Teilzeit-Person, laufender Monat offen
- Soll: HTTP 400 'Nur vollständig vergangene Monate…'; Monat bleibt offen
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Abschluss laufender Monat | HTTP 400 | HTTP 400 · Nur vollständig vergangene Monate können abgeschlossen werden. | ✓ |
| Meldung | …vollständig vergangene Monate… | Nur vollständig vergangene Monate können abgeschlossen werden. | ✓ |
| Monat offen (closed) | false | false | ✓ |

### MA-02 · Abschlusskette: Reihenfolge, Sperre, definitives Lohnblatt, Wiederöffnung

- Risiko: R6 Monatsabschluss (Prio 2) · Anforderung: F03, F13, F14, F21 · Methode: Zustandsbasierter Test (offen → abgeschlossen → definitiv → wieder offen)
- Rolle: HR + Mitarbeit
- Ausgangsdaten: Teilzeit-Person lokal; alle offenen Monate seit Eintritt bis Vormonat
- Soll: Vormonat vor Vorvormonat abschliessen → 400; der Reihe nach → 204; Buchen im abgeschlossenen Monat → 400; definitives Lohnblatt → 204; Wiederöffnen trotz definitivem Lohnblatt → 400; älteren Monat zuerst öffnen → 400; Lohnblatt öffnen, dann Monate rückwärts öffnen → 204; danach Buchung wieder möglich
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Abschluss 2026-11 vor 2026-10 | HTTP 400 | HTTP 400 · Bitte zuerst die früheren Monate abschliessen. | ✓ |
| Abschluss der Reihe nach (2026-10 … 2026-11) | 2 | 2 | ✓ |
| Buchung im abgeschlossenen Monat 2026-11 | HTTP 400 | HTTP 400 · Der Zeitraum enthält einen abgeschlossenen Monat. | ✓ |
| Bestehende Buchung im abgeschlossenen Monat löschen | HTTP 400 | HTTP 400 · Der Zeitraum enthält einen abgeschlossenen Monat. | ✓ |
| Definitives Lohnblatt 2026-11 | HTTP 204 | HTTP 204 | ✓ |
| Lohnblatt erneut speichern (geschützt) | HTTP 400 | HTTP 400 · Das definitive Lohnblatt zuerst wieder öffnen. | ✓ |
| Wiederöffnen 2026-11 trotz definitivem Lohnblatt | HTTP 400 | HTTP 400 · HR muss zuerst das definitive Lohnblatt wieder öffnen. | ✓ |
| Älteren Monat 2026-10 zuerst öffnen | HTTP 400 | HTTP 400 · Bitte zuerst den jüngsten Abschluss öffnen. | ✓ |
| Definitives Lohnblatt wieder öffnen | HTTP 204 | HTTP 204 | ✓ |
| Alle Testabschlüsse rückwärts wieder geöffnet | 2 | 2 | ✓ |
| Buchung in 2026-11 wieder möglich | HTTP 204 | HTTP 204 | ✓ |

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

### AN-01 · Falsches Passwort wird abgewiesen, Meldung verrät nicht, ob Login existiert

- Risiko: R7 Anmeldung/Sitzung (Prio 3) · Anforderung: F23 · Methode: API-Sicherheitstest (Black-Box)
- Rolle: Mitarbeit
- Ausgangsdaten: siehe Testkonzept Abschnitt 4/5
- Soll: HTTP 401 mit identischer Meldung für bestehendes und nicht bestehendes Login
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Bestehendes Login, falsches Passwort | HTTP 401 | HTTP 401 · Login oder Passwort stimmt nicht. | ✓ |
| Unbekanntes Login | HTTP 401 | HTTP 401 · Login oder Passwort stimmt nicht. | ✓ |
| Meldungen identisch | Login oder Passwort stimmt nicht. | Login oder Passwort stimmt nicht. | ✓ |

### AN-02 · Anmeldebegrenzung nach 10 Fehlversuchen (eigenes Test-Login, kein echtes Konto gesperrt)

- Risiko: R7 Anmeldung/Sitzung (Prio 3) · Anforderung: Q01 · Methode: API-Sicherheitstest (Black-Box)
- Rolle: nicht angemeldet
- Ausgangsdaten: siehe Testkonzept Abschnitt 4/5
- Soll: Versuche 1–10: HTTP 401; Versuch 11: HTTP 429 mit Hinweis auf Wartezeit
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Versuche 1–10 | [401,401,401,401,401,401,401,401,401,401] | [401,401,401,401,401,401,401,401,401,401] | ✓ |
| Versuch 11 | HTTP 429 | HTTP 429 · Zu viele Anmeldeversuche. In zwei Minuten erneut versuchen. | ✓ |
| Meldung Versuch 11 | Hinweis auf Sperre/Wartezeit | Zu viele Anmeldeversuche. In zwei Minuten erneut versuchen. | ✓ |

### AN-03 · Sitzungscookie: HttpOnly, SameSite=Strict, Secure bei HTTPS; Abmelden beendet Sitzung

- Risiko: R7 Anmeldung/Sitzung (Prio 3) · Anforderung: F23, Q01 · Methode: API-Sicherheitstest (Black-Box)
- Rolle: Mitarbeit
- Ausgangsdaten: siehe Testkonzept Abschnitt 4/5
- Soll: Set-Cookie enthält HttpOnly, SameSite=Strict (und Secure bei HTTPS); nach Abmelden GET /api/state → 401
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| HttpOnly | httponly | max-age=43200, path=/, samesite=strict, httponly | ✓ |
| SameSite=Strict | samesite=strict | max-age=43200, path=/, samesite=strict, httponly | ✓ |
| Vor Abmelden | HTTP 200 | HTTP 200 | ✓ |
| Abmelden | HTTP 204 | HTTP 204 | ✓ |
| Alte Sitzung nach Abmelden | HTTP 401 | HTTP 401 | ✓ |

### AN-04 · Schutzkopfzeilen: API nicht im Browsercache, Einbettung verboten

- Risiko: R7 Anmeldung/Sitzung (Prio 3) · Anforderung: Q02 · Methode: API-Sicherheitstest (Black-Box)
- Rolle: Mitarbeit
- Ausgangsdaten: siehe Testkonzept Abschnitt 4/5
- Soll: API: Cache-Control no-store; alle Antworten: CSP mit frame-ancestors 'none', X-Content-Type-Options nosniff
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| API Cache-Control | no-store | no-store | ✓ |
| CSP frame-ancestors (Startseite) | frame-ancestors 'none' | default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self' | ✓ |
| nosniff (API) | nosniff | nosniff | ✓ |

### AN-05 · Passwortwechsel: Regeln und Ungültigkeit bestehender Sitzungen

- Risiko: R7 Anmeldung/Sitzung (Prio 3) · Anforderung: F23 · Methode: API-Sicherheitstest (Black-Box)
- Rolle: Mitarbeit (zweites Konto)
- Ausgangsdaten: siehe Testkonzept Abschnitt 4/5
- Soll: Falsches altes Passwort 400; 9 Zeichen 400; gültiger Wechsel 204 und alte Sitzung 401; Rückwechsel 204
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Falsches altes Passwort | HTTP 400 | HTTP 400 · Bisheriges Passwort stimmt nicht. | ✓ |
| Neues Passwort mit 9 Zeichen | HTTP 400 | HTTP 400 · Passwort benötigt 10 bis 128 Zeichen. | ✓ |
| Gültiger Wechsel | HTTP 204 | HTTP 204 | ✓ |
| Alte Sitzung nach Wechsel | HTTP 401 | HTTP 401 | ✓ |
| Anmeldung mit neuem Passwort | HTTP 204 | HTTP 204 | ✓ |
| Rückwechsel auf Ausgangspasswort | HTTP 204 | HTTP 204 | ✓ |

### AN-06 · Über HTTPS ist das bekannte Demopasswort gesperrt

- Risiko: R7 Anmeldung/Sitzung (Prio 3) · Anforderung: Q05 · Methode: API-Sicherheitstest (Black-Box)
- Rolle: Mitarbeit
- Ausgangsdaten: siehe Testkonzept Abschnitt 4/5
- Soll: Bei HTTPS: Anmeldung mit 'Tempus-Demo26!' → HTTP 403 mit Hinweis, das Demopasswort zu ersetzen
- Status: **nicht ausgeführt**

> Nur über HTTPS anwendbar (Q05).

### AN-07 · Zugelassene Hosts, Inhaltsrichtlinie und Cache-Verbot auch bei Fehlerantworten

- Risiko: R7 Anmeldung/Sitzung (Prio 3) · Anforderung: Q02 · Methode: API-Sicherheitstest (Black-Box)
- Rolle: nicht angemeldet / Mitarbeit
- Ausgangsdaten: siehe Testkonzept Abschnitt 4/5
- Soll: Anfrage mit fremder Host-Kopfzeile wird nicht von Tempus beantwortet (HTTP 4xx, keine Seite); CSP der Startseite enthält default-src 'self', script-src 'self', connect-src 'self', frame-ancestors 'none', base-uri 'none', form-action 'self'; Startseite nosniff; API-Antworten 401 und 403 mit Cache-Control no-store
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Fremde Host-Kopfzeile «angreifer.example» | HTTP 4xx, keine Tempus-Seite | HTTP 400, Tempus-Seite nein | ✓ |
| CSP enthält default-src 'self' | default-src 'self' | default-src 'self' | ✓ |
| CSP enthält script-src 'self' | script-src 'self' | script-src 'self' | ✓ |
| CSP enthält connect-src 'self' | connect-src 'self' | connect-src 'self' | ✓ |
| CSP enthält frame-ancestors 'none' | frame-ancestors 'none' | frame-ancestors 'none' | ✓ |
| CSP enthält base-uri 'none' | base-uri 'none' | base-uri 'none' | ✓ |
| CSP enthält form-action 'self' | form-action 'self' | form-action 'self' | ✓ |
| Startseite nosniff | nosniff | nosniff | ✓ |
| 401-Antwort Cache-Control | no-store | HTTP 401, no-store | ✓ |
| 403-Antwort Cache-Control | no-store | HTTP 403, no-store | ✓ |

### AN-08 · Serverzeit: Uhr des Servers weicht höchstens 60 s von der Referenzzeit ab (Stempeluhr, Zukunftsprüfung, Änderungsprotokoll)

- Risiko: R3 Zeiterfassung (Prio 1) · Anforderung: F04, F05, F17 · Methode: Vergleich der Serverzeit (HTTP-Kopfzeile Date, Startzeit der Stempeluhr) mit der per NTP synchronisierten Uhr des Testrechners
- Rolle: Mitarbeit
- Ausgangsdaten: Testrechner mit Windows-Zeitsynchronisation (NTP); Stempeluhr der Mitarbeit gestoppt
- Soll: Abweichung der HTTP-Kopfzeile Date ≤ 60 s; Startzeit einer jetzt gestarteten Stempeluhr = aktuelle Schweizer Ortszeit ± 1 min; Uhr danach verworfen
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Abweichung HTTP-Kopfzeile Date gegenüber Referenz | ≤ 60 s | -1 s (Server 2026-12-19T19:02:40.000Z, Referenz 2026-12-19T19:02:40.575Z) | ✓ |
| Stempeluhr starten | HTTP 204 | HTTP 204 | ✓ |
| Startzeit der Stempeluhr = Schweizer Ortszeit (± 1 min) | 2026-12-19 20:02 | 2026-12-19 20:02 (+0 min) | ✓ |
| Stempeluhr verwerfen | HTTP 204 | HTTP 204 | ✓ |

> Referenz: Uhr des Testrechners (Windows-Zeitdienst, NTP). Abweichung Date-Kopfzeile -1 s; Auflösung der Kopfzeile 1 s.

### LT-01 · 20 Personen gleichzeitig: Journal lesen, buchen, korrigieren, löschen (3 Durchgänge)

- Risiko: R5 Gleichzeitige Nutzung (Prio 2) · Anforderung: Q06, offene Abnahmegrösse · Methode: Automatisierter Lasttest (Node.js, parallele Sitzungen), Messung je Aktion
- Rolle: 20 Mitarbeit-Konten parallel
- Ausgangsdaten: Lastkonten aus daten/testdaten.json; Testtag = gestern bzw. letzter Tag vor heute, Zeitfenster 05:00–06:00
- Soll: Annahme A1: p95 Lesen ≤ 2000 ms, p95 Schreiben ≤ 2000 ms, kein Einzelaufruf > 5000 ms, 0 Fehler/Abbrüche, jede Buchung nach dem Speichern lesbar, nach dem Test keine Restbuchungen
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Angemeldete Lastkonten | 20 | 20 | ✓ |
| p95 Lesen | ≤ 2000 ms | 17 ms | ✓ |
| p95 Schreiben | ≤ 2000 ms | 49 ms | ✓ |
| Maximale Einzelantwort | ≤ 5000 ms | 51 ms | ✓ |
| Fehler/Abbrüche | 0 | 0 | ✓ |
| Buchungen nach Speichern nicht lesbar | 0 | 0 | ✓ |
| Restbuchungen nach Test (Summe über alle Personen) | 0 | 0 | ✓ |

> 20 Personen × 3 Durchgänge = 300 Aufrufe in 405 ms (740.7 Aufrufe/s), Testtag 2026-12-01

> Anmeldung der Lastkonten (gleichzeitig, nicht Teil dieses Solls): n=20, p50 68 ms, p95 88 ms, max 90 ms

> Lesen: n=120, p50 7 ms, p95 17 ms, max 27 ms

> Schreiben: n=180, p50 38 ms, p95 49 ms, max 51 ms

### LT-02 · Zeitgleiche, überlappende Buchungen derselben Person: höchstens eine bleibt

- Risiko: R5 Gleichzeitige Nutzung (Prio 2) · Anforderung: Q06 · Methode: Automatisierter Lasttest (Node.js, parallele Sitzungen), Messung je Aktion
- Rolle: Mitarbeit (10 parallele Anfragen)
- Ausgangsdaten: freier Plantag, Fenster 06:00–07:00
- Soll: Genau 1× HTTP 204, sonst HTTP 400 'überschneidet'; kein 5xx; danach genau 1 Buchung im Zeitfenster
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Anzahl angenommen | 1 | 1 | ✓ |
| Abgewiesene mit Konfliktmeldung | 9× 400 «überschneidet» | 400,204,400,400,400,400,400,400,400,400 | ✓ |
| Gespeicherte Buchungen im Fenster | 1 | 1 | ✓ |

### LT-03 · Stabilität nach Last: Anwendung antwortet weiter, Projektbericht und Journal unter Soll

- Risiko: R5 Gleichzeitige Nutzung (Prio 2) · Anforderung: Q06 · Methode: Automatisierter Lasttest (Node.js, parallele Sitzungen), Messung je Aktion
- Rolle: Entwicklungsleitung
- Ausgangsdaten: siehe Testkonzept Abschnitt 4/5
- Soll: Projektbericht und Journal HTTP 200 je ≤ 2000 ms
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Projektbericht Aufruf 1 | HTTP 200, ≤ 2000 ms | HTTP 200, 2 ms | ✓ |
| Projektbericht Aufruf 2 | HTTP 200, ≤ 2000 ms | HTTP 200, 1 ms | ✓ |
| Projektbericht Aufruf 3 | HTTP 200, ≤ 2000 ms | HTTP 200, 1 ms | ✓ |
| Projektbericht Aufruf 4 | HTTP 200, ≤ 2000 ms | HTTP 200, 1 ms | ✓ |
| Projektbericht Aufruf 5 | HTTP 200, ≤ 2000 ms | HTTP 200, 1 ms | ✓ |
| Eigenes Journal | HTTP 200, ≤ 2000 ms | HTTP 200, 1 ms | ✓ |

### LT-04 · Arbeitsbeginn: 20 Personen melden sich gleichzeitig an

- Risiko: R5 Gleichzeitige Nutzung (Prio 2) · Anforderung: F23, offene Abnahmegrösse · Methode: Automatisierter Lasttest (Node.js, parallele Sitzungen), Messung je Aktion
- Rolle: 20 Mitarbeit-Konten parallel
- Ausgangsdaten: siehe Testkonzept Abschnitt 4/5
- Soll: Annahme A1: Einzelanmeldung ≤ 2000 ms; bei 20 gleichzeitigen Anmeldungen p95 ≤ 3000 ms, alle erfolgreich
- Status: **bestanden**

| Prüfschritt | Soll | Ist | OK |
|---|---|---|---|
| Einzelanmeldung ohne Last | HTTP 204, ≤ 2000 ms | HTTP 204, 21 ms | ✓ |
| Erfolgreiche Anmeldungen | 20 | 20 | ✓ |
| p95 Anmeldung unter Last | ≤ 3000 ms | 65 ms | ✓ |

> Gleichzeitige Anmeldung: n=20, p50 44 ms, p95 65 ms, max 66 ms
