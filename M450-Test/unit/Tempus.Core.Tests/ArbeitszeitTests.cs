// M450 Komponententests: Rechenregeln Arbeitszeit, Gleitzeit und Abwesenheiten (Pflichtenheft F02, F06, F08, F11).
// Testfall-IDs KT-xx entsprechen dem Testkonzept, Abschnitt 8.
using Tempus.Core;
using Xunit;

namespace Tempus.Core.Tests;

public class ArbeitszeitTests
{
    // --- F06 Abnahmebeispiel ---------------------------------------------------
    [Fact(DisplayName = "KT-01 F06: 08:00–12:30 mit 30 min Pause ergibt 240 Arbeitsminuten")]
    public void Abnahmebeispiel_F06() =>
        Assert.Equal(240, Arbeitszeit.Netto(Arbeitszeit.Minute("08:00"), Arbeitszeit.Minute("12:30", true), 30));

    // --- F02 Datum ---------------------------------------------------------------
    [Theory(DisplayName = "KT-02 F02: gültige Daten an den Bereichsgrenzen")]
    [InlineData("2000-01-01")]
    [InlineData("2099-12-31")]
    [InlineData("2024-02-29")]
    public void Datum_gueltig(string text) => Assert.Equal(text, Arbeitszeit.Datum(text).Iso());

    [Theory(DisplayName = "KT-03 F02: ungültige Daten werden mit verständlicher Meldung abgewiesen")]
    [InlineData("1999-12-31")]
    [InlineData("2100-01-01")]
    [InlineData("2026-02-29")]
    [InlineData("11.12.2026")]
    [InlineData("")]
    [InlineData(null)]
    public void Datum_ungueltig(string? text)
    {
        var ex = Assert.Throws<Fachfehler>(() => Arbeitszeit.Datum(text));
        Assert.Contains("2000 und 2099", ex.Message);
    }

    // --- F02 Uhrzeit ---------------------------------------------------------------
    [Theory(DisplayName = "KT-04 F02: Uhrzeiten HH:mm und 24:00 als Ende")]
    [InlineData("00:00", false, 0)]
    [InlineData("23:59", false, 1439)]
    [InlineData("24:00", true, 1440)]
    public void Minute_gueltig(string text, bool ende, int erwartet) => Assert.Equal(erwartet, Arbeitszeit.Minute(text, ende));

    [Theory(DisplayName = "KT-05 F02: ungültige Uhrzeiten (25:00, 8:00, 24:00 als Beginn, Text)")]
    [InlineData("25:00", true)]
    [InlineData("8:00", false)]
    [InlineData("24:00", false)]
    [InlineData("12:60", false)]
    [InlineData("acht", false)]
    public void Minute_ungueltig(string text, bool ende)
    {
        var ex = Assert.Throws<Fachfehler>(() => Arbeitszeit.Minute(text, ende));
        Assert.Contains("HH:mm", ex.Message);
    }

    // --- F02 Pause und Reihenfolge -------------------------------------------------
    [Theory(DisplayName = "KT-06 F02: Grenzwerte Pause (0 und Dauer − 1 gültig)")]
    [InlineData(480, 540, 0, 60)]
    [InlineData(480, 540, 59, 1)]
    [InlineData(0, 1440, 0, 1440)]
    public void Netto_gueltig(int von, int bis, int pause, int erwartet) => Assert.Equal(erwartet, Arbeitszeit.Netto(von, bis, pause));

    [Theory(DisplayName = "KT-07 F02: Pause = Dauer bzw. negativ wird abgewiesen")]
    [InlineData(480, 540, 60)]
    [InlineData(480, 540, -1)]
    public void Netto_Pause_ungueltig(int von, int bis, int pause) =>
        Assert.Contains("Pause", Assert.Throws<Fachfehler>(() => Arbeitszeit.Netto(von, bis, pause)).Message);

    [Theory(DisplayName = "KT-08 F02: Ende vor oder gleich Beginn wird abgewiesen")]
    [InlineData(600, 540)]
    [InlineData(540, 540)]
    [InlineData(-1, 60)]
    [InlineData(0, 1441)]
    public void Netto_Reihenfolge_ungueltig(int von, int bis) =>
        Assert.Contains("Ende", Assert.Throws<Fachfehler>(() => Arbeitszeit.Netto(von, bis, 0)).Message);

    // --- F08 Wochentag ---------------------------------------------------------------
    [Theory(DisplayName = "KT-09 F08: Wochentag-Index Montag=0 bis Sonntag=6")]
    [InlineData("2026-12-07", 0)]
    [InlineData("2026-12-11", 4)]
    [InlineData("2026-12-13", 6)]
    public void Wochentag(string tag, int index) => Assert.Equal(index, Arbeitszeit.Wochentag(Arbeitszeit.Datum(tag)));

    // --- F08/F11 Tageswert je Abwesenheitsart ------------------------------------------
    [Theory(DisplayName = "KT-10 F11: Tageswert je Abwesenheitsart bei 8 h Plan ohne Arbeit")]
    [InlineData(null, 480, 0, -480)]
    [InlineData("Ferien", 480, 480, 0)]
    [InlineData("Krankheit", 480, 480, 0)]
    [InlineData("Gleitzeitabbau", 480, 0, -480)]
    [InlineData("Unbezahlter Urlaub", 0, 0, 0)]
    [InlineData("Sabbatical", 0, 0, 0)]
    public void Tageswert_Abwesenheit(string? art, int soll, int gutschrift, int differenz)
    {
        var w = Arbeitszeit.Berechne(480, 0, art);
        Assert.Equal((480, soll, 0, gutschrift, differenz), (w.Plan, w.Soll, w.Arbeit, w.Gutschrift, w.Differenz));
    }

    [Fact(DisplayName = "KT-11 F11 Abnahmebeispiel: Ferien +8 h Gutschrift, Differenz 0; Gleitzeitabbau −8 h")]
    public void Abnahmebeispiel_F11()
    {
        Assert.Equal((480, 0), (Arbeitszeit.Berechne(480, 0, "Ferien").Gutschrift, Arbeitszeit.Berechne(480, 0, "Ferien").Differenz));
        Assert.Equal(-480, Arbeitszeit.Berechne(480, 0, "Gleitzeitabbau").Differenz);
    }

    [Fact(DisplayName = "KT-12 F08: Arbeit an planfreiem Tag erhöht den Saldo")]
    public void Planfreier_Tag() => Assert.Equal(180, Arbeitszeit.Berechne(0, 180, null).Differenz);

    [Fact(DisplayName = "KT-13 F08: Teilzeit 60 % (288 min) mit 4 h Arbeit ergibt −48")]
    public void Teilzeit_Tag() => Assert.Equal(-48, Arbeitszeit.Berechne(288, 240, null).Differenz);

    [Fact(DisplayName = "KT-14 F11: alle fünf Abwesenheitsarten sind bekannt")]
    public void Abwesenheitsarten() =>
        Assert.Equal(new[] { "Ferien", "Krankheit", "Unbezahlter Urlaub", "Sabbatical", "Gleitzeitabbau" }, Arbeitszeit.Abwesenheitsarten);

    [Fact(DisplayName = "KT-15 F07: 40 Stunden entsprechen 100 % (2400 min)")]
    public void Vollzeit() => Assert.Equal(2400, Arbeitszeit.VollzeitWoche);
}
