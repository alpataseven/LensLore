using LensLore.API.DTOs.Auth;

namespace LensLore.API.Services.Interfaces;

public interface IAuthService
{
    Task RegisterAsync(RegisterRequest request, CancellationToken ct);
    Task<string> LoginAsync(LoginRequest request, CancellationToken ct);
}
