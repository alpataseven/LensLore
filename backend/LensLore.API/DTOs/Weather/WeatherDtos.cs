using System.ComponentModel.DataAnnotations;

namespace LensLore.API.DTOs.Weather;

    public class WeatherQuery
    {
        [Required(ErrorMessage = "Şehir Adı Zorunludur.")]
        [StringLength(100, ErrorMessage = "Şehir Adı 100 karakterden uzun olamaz.")]
        public string CityName { get; set; } = "";

        [Required(ErrorMessage = "Tarih zorunludur.")]
        public DateOnly? Date { get; set; }
    }

    public record WeatherResponse(
        string CityName,
        DateOnly Date,
        double TemperatureMax,
        double TemperatureMin,
        double? FeelsLike,
        double? Humidity,
        double? PrecipitationProbability,
        int WeatherCode,
        string Description,
        bool IsBadWeather
    );