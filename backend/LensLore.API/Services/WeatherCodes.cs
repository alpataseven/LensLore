namespace LensLore.API.Services;

internal static class WeatherCodes
{
    public static (string Description, bool IsBad)Describe(int code) => code switch
    {
        0 => ("Açık", false),
        1 => ("Az bulutlu", false),
        2 => ("Parçalı bulutlu", false),
        3 => ("Kapalı", false),
        45 or 48 => ("Sisli", false),
        >= 51 and <= 57 => ("Çisenti", true),
        >= 61 and <= 67 => ("Yağmurlu", true),
        >= 71 and <= 77 => ("Karlı", true),
        >= 80 and <= 82 => ("Sağanak yağışlı", true),
        85 or 86 => ("Kar sağanağı", true),
        >= 95 and <= 99 => ("Fırtınalı", true),
        _ => ("Bilinmiyor", false),
    };
}