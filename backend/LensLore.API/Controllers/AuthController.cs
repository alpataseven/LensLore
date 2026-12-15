using LensLore.API.DTOs.Auth;
using LensLore.API.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace LensLore.API.Controllers;

[ApiController]
[Route("api/v1/auth")]
public class AuthController(IAuthService authService) : ControllerBase
{
    [HttpPost("register")]
    public async Task<MessageResponse> Register(RegisterRequest request, CancellationToken ct)
    {
        await authService.RegisterAsync(request, ct);
        return new MessageResponse("Kayıt işlemi başarıyla tamamlandı.");
    }

    [HttpPost("login")]
    public async Task<LoginResponse> Login(LoginRequest request, CancellationToken ct) =>
        new(await authService.LoginAsync(request, ct));
}
