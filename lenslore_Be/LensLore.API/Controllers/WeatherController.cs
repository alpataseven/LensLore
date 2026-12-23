using LensLore.API.DTOs.Weather;
using LensLore.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LensLore.API.Controllers;

[ApiController]
[Authorize]
[Route("api/v1/weather")]
public class WeatherController(IWeatherService weatherService) : ControllerBase
{
    [HttpGet]
    public Task<WeatherResponse> Get([FromQuery] WeatherQuery query, CancellationToken ct) => 
        weatherService.GetAsync(query.CityName, query.Date!.Value, ct);
}