// M450 Komponententests: Lohnblatt (Pflichtenheft F19, F20, F21). Testfall-IDs KT-xx siehe Testkonzept.
using Tempus.Core;
using Xunit;

namespace Tempus.Core.Tests;

public class LohnTests
{
    static LohnEingabe Eingabe(decimal ansatz = 30m, string modell = "Stundenlohn", decimal korrektur = 0, decimal zulagen = 0,
        decimal sozial = 0, decimal pk = 0, decimal vers = 0, decimal steuer = 0, decimal weitere = 0) =>
        new("Testfirma", modell, ansatz, korrektur, zulagen, sozial, pk, vers, steuer, weitere, "", false);

    [Fact(DisplayName = "KT-20 F21 Abnahmebeispiel: 7 h 30 + 30 min Gutschrift × 30.00 = 240.00; Netto 225.00")]
    public void Abnahmebeispiel_F21()
    {
        var b = Lohn.Berechne(Eingabe(zulagen: 20m, steuer: 35m), 450 + 30);
        Assert.Equal(240.00m, b.Basis);
        Assert.Equal(260.00m, b.Brutto);
        Assert.Equal(35.00m, b.Abzuege);
        Assert.Equal(225.00m, b.Netto);
    }

    [Theory(DisplayName = "KT-21 F19: Stundenlohn einmal kaufmännisch auf Rappen gerundet")]
    [InlineData(30.00, 457, 228.50)]
    [InlineData(25.03, 1, 0.42)]    // 0.41716… → 0.42
    [InlineData(0.03, 10, 0.01)]    // 0.005 → 0.01 (Mitte aufrunden)
    [InlineData(0.09, 10, 0.02)]    // 0.015 → 0.02
    [InlineData(33.33, 60, 33.33)]
    public void Stundenlohn_Rundung(double ansatz, int minuten, double erwartet) =>
        Assert.Equal((decimal)erwartet, Lohn.Berechne(Eingabe((decimal)ansatz), minuten).Basis);

    [Fact(DisplayName = "KT-22 F19: Monatslohn unabhängig von den Minuten")]
    public void Monatslohn() => Assert.Equal(5000m, Lohn.Berechne(Eingabe(5000m, "Monatslohn"), 1).Basis);

    [Fact(DisplayName = "KT-23 F20: alle Abzüge werden summiert")]
    public void Abzuege() =>
        Assert.Equal(15m, Lohn.Berechne(Eingabe(100m, "Monatslohn", sozial: 1, pk: 2, vers: 3, steuer: 4, weitere: 5), 0).Abzuege);

    [Fact(DisplayName = "KT-24 F20: negative Korrektur ist erlaubt")]
    public void Korrektur_negativ() => Assert.Equal(90m, Lohn.Berechne(Eingabe(100m, "Monatslohn", korrektur: -10m), 0).Brutto);

    [Theory(DisplayName = "KT-25 F20: drei Dezimalstellen oder negative Beträge (ausser Korrektur) werden abgewiesen")]
    [InlineData(30.005, 0, 0)]
    [InlineData(30, -10, 0)]
    [InlineData(30, 0, -1)]
    [InlineData(1000000.01, 0, 0)]
    public void Betraege_ungueltig(double ansatz, double zulagen, double steuer) =>
        Assert.Contains("Geldbetrag", Assert.Throws<Fachfehler>(() =>
            Lohn.Berechne(Eingabe((decimal)ansatz, "Monatslohn", zulagen: (decimal)zulagen, steuer: (decimal)steuer), 0)).Message);

    [Fact(DisplayName = "KT-26 F20: Grenzwert 1 000 000.00 CHF ist gültig")]
    public void Grenzwert_Million() => Assert.Equal(1000000m, Lohn.Berechne(Eingabe(1000000m, "Monatslohn"), 0).Basis);

    [Fact(DisplayName = "KT-27 F20: Abzüge grösser als Brutto werden abgewiesen")]
    public void Abzuege_zu_gross() =>
        Assert.Contains("übersteigen", Assert.Throws<Fachfehler>(() => Lohn.Berechne(Eingabe(100m, "Monatslohn", steuer: 100.01m), 0)).Message);

    [Fact(DisplayName = "KT-28 F20: Netto genau 0 ist zulässig")]
    public void Netto_null() => Assert.Equal(0m, Lohn.Berechne(Eingabe(100m, "Monatslohn", steuer: 100m), 0).Netto);

    [Fact(DisplayName = "KT-29 F19: unbekanntes Lohnmodell wird abgewiesen")]
    public void Modell_unbekannt() =>
        Assert.Contains("Lohnmodell", Assert.Throws<Fachfehler>(() => Lohn.Berechne(Eingabe(modell: "Akkord"), 60)).Message);

    [Fact(DisplayName = "KT-30 F19: negative Minuten werden abgewiesen")]
    public void Minuten_negativ() => Assert.Throws<Fachfehler>(() => Lohn.Berechne(Eingabe(), -1));
}
