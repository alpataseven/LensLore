using LensLore.API.Data;
using LensLore.API.DTOs.SavedPosts;
using LensLore.API.Entities;
using LensLore.API.Middleware;
using LensLore.API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace LensLore.API.Services;

public class SavedPostService(AppDbContext db) : ISavedPostService
{
    public Task<List<SavedPostResponse>> GetAllAsync(Guid userId, string? tag, CancellationToken ct)
    {
        var saved = db.SavedPosts.Where(s => s.UserId == userId);
        if (!string.IsNullOrWhiteSpace(tag))
            saved = saved.Where(s => s.Tag == tag);

        return saved
            .OrderByDescending(s => s.SavedAt)
            .Select(s => new SavedPostResponse(s.PostId, s.Post.Title, s.Post.City, s.Post.ImageUrl, s.Tag, s.SavedAt))
            .ToListAsync(ct);
    }

    public async Task SaveAsync(int postId, Guid userId, CancellationToken ct)
    {
        if (!await db.Posts.AnyAsync(p => p.Id == postId && (!p.IsDraft || p.UserId == userId), ct))
            throw ApiException.NotFound("Gönderi bulunamadı.");
        if (await db.SavedPosts.AnyAsync(s => s.PostId == postId && s.UserId == userId, ct))
            return;

        db.SavedPosts.Add(new SavedPost { PostId = postId, UserId = userId });
        await db.SaveChangesAsync(ct);
    }

    public async Task UpdateTagAsync(int postId, Guid userId, string tag, CancellationToken ct)
    {
        if (!SavedPostTags.IsValid(tag))
            throw ApiException.BadRequest("Geçersiz etiket.");

        var saved = await db.SavedPosts.FirstOrDefaultAsync(s => s.PostId == postId && s.UserId == userId, ct)
            ?? throw ApiException.NotFound("Kayıtlı gönderi bulunamadı.");

        saved.Tag = tag;
        await db.SaveChangesAsync(ct);
    }

    public Task RemoveAsync(int postId, Guid userId, CancellationToken ct) =>
        db.SavedPosts.Where(s => s.PostId == postId && s.UserId == userId).ExecuteDeleteAsync(ct);
}
