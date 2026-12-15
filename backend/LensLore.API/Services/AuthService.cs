using System.Text;
using LensLore.API.Data;
using LensLore.API.DTOs.Auth;
using LensLore.API.Entities;
using LensLore.API.Middleware;
using LensLore.API.Options;
using LensLore.API.Services.Interfaces;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace LensLore.API.Services;

public class AuthService(AppDbContext db, IPasswordHasher<User> passwordHasher, IOptions<JwtOptions> jwtOptions) : IAuthService
{
    public async Task RegisterAsync(RegisterRequest request, CancellationToken ct)
    {
        var username = request.Username.Trim();
        var email = request.Email.Trim().ToLowerInvariant();

        if (await db.Users.AnyAsync(u => u.Email == email, ct))
            throw ApiException.Conflict("Bu e-posta adresi zaten kayıtlı.");
        if (await db.Users.AnyAsync(u => u.Username == username, ct))
            throw ApiException.Conflict("Bu kullanıcı adı zaten alınmış.");

        var user = new User { Username = username, Email = email, DisplayName = username };
        user.PasswordHash = passwordHasher.HashPassword(user, request.Password);

        db.Users.Add(user);
        await db.SaveChangesAsync(ct);
    }

    public async Task<string> LoginAsync(LoginRequest request, CancellationToken ct)
    {
        var identifier = request.UsernameOrEmail.Trim();
        var email = identifier.ToLowerInvariant();

        var user = await db.Users.FirstOrDefaultAsync(u => u.Username == identifier || u.Email == email, ct);
        if (user is null ||
            passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.Password) == PasswordVerificationResult.Failed)
        {
            throw ApiException.Unauthorized("Kullanıcı adı/e-posta veya şifre hatalı.");
        }

        return GenerateJwtToken(user);
    }

    // "id" ve "username" claim adlarını mobil uygulama (utils/auth.ts) okur.
    private string GenerateJwtToken(User user)
    {
        var jwt = jwtOptions.Value;
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt.Key));

        return new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
        {
            Issuer = jwt.Issuer,
            Audience = jwt.Audience,
            Expires = DateTime.UtcNow.AddDays(jwt.ExpiresInDays),
            Claims = new Dictionary<string, object>
            {
                ["id"] = user.Id.ToString(),
                ["username"] = user.Username,
            },
            SigningCredentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256),
        });
    }
}
