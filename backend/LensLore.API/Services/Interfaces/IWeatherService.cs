using LensLore.API.DTOs.Weather;

namespace LensLore.API.Services.Interfaces;

    public interface IWeatherService
    {
        Task<WeatherResponse> GetAsync(string cityName, DateOnly date,
        CancellationToken ct);
    }