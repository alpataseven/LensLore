using System.Text.Json;
using LensLore.API.DTOs.Weather;
using LensLore.API.Middleware;
using LensLore.API.Services.Interfaces;
using Microsoft.Extensions.Caching.Memory;

namespace LensLore.API.Services;

public class OpenMeteoWeatherService(
    HttpClient http,
    IMemoryCache cache,
    ILogger<OpenMeteoWeatherService> logger) : IWeatherService
{
    private const int MaxForecastDays = 15;

    public async Task<WeatherResponse> GetAsync(string cityName, DateOnly date, CancellationToken ct)
    {
        ValidateDate(date);

        var city = cityName.Split(',')[0].Trim();
        if (city.Length == 0)
            throw ApiException.BadRequest("Şehir adı boş olamaz.");

        var location = await GetLocationAsync(city, ct);
        return await GetWeatherAsync(location, date, ct);
    }

    private static void ValidateDate(DateOnly date)
    {
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        if (date < today)
            throw ApiException.BadRequest("Geçmiş tarih için hava durumu alınamaz.");
        if (date > today.AddDays(MaxForecastDays))
            throw ApiException.BadRequest($"Hava durumu en fazla {MaxForecastDays} gün sonrası için alınabilir.");
    }

    private async Task<GeoLocation> GetLocationAsync(string city, CancellationToken ct)
    {
        var cacheKey = $"geo:{city.ToLowerInvariant()}";
        if (cache.TryGetValue(cacheKey, out GeoLocation? cached) && cached is not null)
            return cached;
        
        var url = "https://geocoding-api.open-meteo.com/v1/search?" 
        + $"name={Uri.EscapeDataString(city)}&count=1&language=tr";

        var result = await FetchAsync<GeocodingResult>(url, ct);
        var location = result.Results?.FirstOrDefault()
        ?? throw ApiException.NotFound($"Şehir bulunamadı: {city}");

        cache.Set(cacheKey, location, TimeSpan.FromHours(24));
        return location;
    }

    private async Task<WeatherResponse> GetWeatherAsync(GeoLocation location, DateOnly date, CancellationToken ct)
    {
        var url = FormattableString.Invariant(
            $"https://api.open-meteo.com/v1/forecast?latitude={location.Latitude}&longitude={location.Longitude}&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,precipitation_probability_max,relative_humidity_2m_mean&timezone=auto&start_date={date:yyyy-MM-dd}&end_date={date:yyyy-MM-dd}");

        if (cache.TryGetValue(url, out WeatherResponse? cached) && cached is not null)
            return cached;

        var daily = (await FetchAsync<ForecastResult>(url, ct)).Daily;
        if (daily?.WeatherCode?.FirstOrDefault() is not {} code || 
        daily.TemperatureMax?.FirstOrDefault() is not {} max ||
        daily.TemperatureMin?.FirstOrDefault() is not {} min)
            throw ApiException.NotFound("Hava durumu verisi bulunamadı.");
        
        var (description, isBad) = WeatherCodes.Describe(code);

        var response = new WeatherResponse(
            location.Name,
            date,
            max,
            min,
            daily.FeelsLike?.FirstOrDefault(),
            daily.Humidity?.FirstOrDefault(),
            daily.PrecipitationProbability?.FirstOrDefault(),
            code,
            description,
            isBad
        );
        cache.Set(url, response, TimeSpan.FromMinutes(30));
        return response;
    }

    private async Task<T> FetchAsync<T>(string url, CancellationToken ct) where T : class
    {
        try
        {
            return await http.GetFromJsonAsync<T>(url, ct) 
            ?? throw new JsonException("JSON verisi boş döndü.");
        }
        catch (Exception ex) when (ex is HttpRequestException or JsonException || 
        (ex is OperationCanceledException && !ct.IsCancellationRequested))
        {
            logger.LogWarning(ex, "Hava durumu API çağrısı başarısız");
            throw new ApiException(StatusCodes.Status503ServiceUnavailable, "Hava durumu servisi geçici olarak kullanılamıyor.");
        }
    }
}