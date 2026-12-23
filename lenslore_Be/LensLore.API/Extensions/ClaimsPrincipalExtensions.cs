using System.Security.Claims;

namespace LensLore.API.Extensions;

public static class ClaimsPrincipalExtensions
{
    /// <summary>Giriş yapmış kullanıcının Id'si; anonim isteklerde null.</summary>
    public static Guid? FindUserId(this ClaimsPrincipal principal) =>
        Guid.TryParse(principal.FindFirstValue("id"), out var id) ? id : null;

    /// <summary>[Authorize] ile korunan uç noktalar için.</summary>
    public static Guid GetUserId(this ClaimsPrincipal principal) =>
        principal.FindUserId() ?? throw new InvalidOperationException("Token içinde geçerli bir 'id' claim'i yok.");
}
