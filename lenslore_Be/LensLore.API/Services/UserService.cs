using LensLore.API.Data;
using LensLore.API.DTOs.Users;
using LensLore.API.Entities;
using LensLore.API.Middleware;
using LensLore.API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace LensLore.API.Services;

public class UserService(AppDbContext db) : IUserService
{
    private const int SearchLimit = 20;

    public async Task<UserProfileResponse> GetProfileAsync(Guid id, Guid? currentUserId, CancellationToken ct) =>
        await db.Users
            .Where(u => u.Id == id)
            .Select(u => new UserProfileResponse
            {
                Id = u.Id,
                Username = u.Username,
                DisplayName = u.DisplayName,
                Bio = u.Bio,
                Website = u.Website,
                Location = u.Location,
                Instagram = u.Instagram,
                Twitter = u.Twitter,
                ProfilePhotoUrl = u.ProfilePhotoUrl,
                CoverPhotoUrl = u.CoverPhotoUrl,
                FollowerCount = u.Followers.Count,
                FollowingCount = u.Following.Count,
                IsFollowedByCurrentUser = u.Followers.Any(f => f.FollowerId == currentUserId),
            })
            .FirstOrDefaultAsync(ct)
        ?? throw NotFound();

    public async Task<List<UserSummaryResponse>> SearchAsync(string? text, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(text))
            return [];

        var term = text.Trim();
        return await db.Users
            .Where(u => u.Username.Contains(term) || (u.DisplayName != null && u.DisplayName.Contains(term)))
            .OrderBy(u => u.Username)
            .Take(SearchLimit)
            .Select(u => new UserSummaryResponse(u.Id, u.Username, u.DisplayName, u.ProfilePhotoUrl))
            .ToListAsync(ct);
    }

    public async Task UpdateProfileAsync(Guid id, UpdateProfileRequest request, CancellationToken ct)
    {
        EnsureServableUrl(request.ProfilePhotoUrl);
        EnsureServableUrl(request.CoverPhotoUrl);

        var user = await db.Users.FirstOrDefaultAsync(u => u.Id == id, ct) ?? throw NotFound();

        var username = request.Username.Trim();
        if (await db.Users.AnyAsync(u => u.Username == username && u.Id != id, ct))
            throw ApiException.Conflict("Bu kullanıcı adı zaten alınmış.");

        user.Username = username;
        user.DisplayName = request.DisplayName;
        user.Bio = request.Bio;
        user.Website = request.Website;
        user.Location = request.Location;
        user.Instagram = request.Instagram;
        user.Twitter = request.Twitter;
        user.ProfilePhotoUrl = request.ProfilePhotoUrl;
        user.CoverPhotoUrl = request.CoverPhotoUrl;

        await db.SaveChangesAsync(ct);
    }

    public async Task<FollowResponse> ToggleFollowAsync(Guid targetId, Guid currentUserId, CancellationToken ct)
    {
        if (targetId == currentUserId)
            throw ApiException.BadRequest("Kendinizi takip edemezsiniz.");
        if (!await db.Users.AnyAsync(u => u.Id == targetId, ct))
            throw NotFound();

        var removed = await db.Follows
            .Where(f => f.FollowerId == currentUserId && f.FollowedId == targetId)
            .ExecuteDeleteAsync(ct);
        if (removed == 0)
        {
            db.Follows.Add(new Follow { FollowerId = currentUserId, FollowedId = targetId });
            await db.SaveChangesAsync(ct);
        }

        var followerCount = await db.Follows.CountAsync(f => f.FollowedId == targetId, ct);
        return new FollowResponse(removed == 0, followerCount);
    }

    // Telefondaki yerel yollar (file://...) başka cihazlarda açılamaz; görsel önce yüklenmelidir.
    private static void EnsureServableUrl(string? url)
    {
        if (string.IsNullOrEmpty(url) ||
            url.StartsWith("/uploads/", StringComparison.Ordinal) ||
            url.StartsWith("https://", StringComparison.OrdinalIgnoreCase) ||
            url.StartsWith("http://", StringComparison.OrdinalIgnoreCase))
        {
            return;
        }

        throw ApiException.BadRequest("Fotoğraf kaydedilemedi: görselin önce sunucuya yüklenmesi gerekiyor.");
    }

    private static ApiException NotFound() => ApiException.NotFound("Kullanıcı bulunamadı.");
}
