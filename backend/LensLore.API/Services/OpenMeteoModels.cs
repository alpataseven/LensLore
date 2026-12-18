using System.Text.Json.Serialization;

namespace LensLore.API.Services;

internal record GeocodingResult(List<GeoLocation>? Results);

internal record GeoLocation(string Name, double Latitude, double Longitude);

internal record ForecastResult(DailyForecast? Daily);

internal record DailyForecast(
    [property: JsonPropertyName("weather_code")] List<int?>? WeatherCode,
    [property: JsonPropertyName("temperature_2m_max")] List<double?>? TemperatureMax,
    [property: JsonPropertyName("temperature_2m_min")] List<double?>? TemperatureMin,
    [property: JsonPropertyName("apparent_temperature_max")] List<double?>? FeelsLike,
    [property: JsonPropertyName("relative_humidity_2m_mean")] List<double?>? Humidity,
    [property: JsonPropertyName("precipitation_probability_max")] List<double?>? PrecipitationProbability);

