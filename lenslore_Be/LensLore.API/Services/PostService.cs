using System.Linq.Expressions;
using LensLore.API.Data;
using LensLore.API.DTOs.Posts;
using LensLore.API.Entities;
using LensLore.API.Middleware;
using LensLore.API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace LensLore.API.Services;

public class PostService(AppDbContext db, IImageStorage images) : IPostService
{
    public Task<List<PostResponse>> GetAllAsync(PostQuery query, Guid? currentUserId, CancellationToken ct)
    {
        var posts = db.Posts.Where(p => !p.IsDraft);

        if (!string.IsNullOrWhiteSpace(query.City))
            posts = posts.Where(p => p.City == query.City);
        if (!string.IsNullOrWhiteSpace(query.Category))
            posts = posts.Where(p => p.Category == query.Category);
        if (query.ExcludeId is { } excludeId)
            posts = posts.Where(p => p.Id != excludeId);

        return posts.OrderByDescending(p => p.CreatedAt).Select(ToResponse(currentUserId)).ToListAsync(ct);
    }

    public Task<List<PostResponse>> GetByUserAsync(Guid userId, Guid? currentUserId, CancellationToken ct) =>
        VisibleTo(currentUserId)
            .Where(p => p.UserId == userId)
            .OrderByDescending(p => p.CreatedAt)
            .Select(ToResponse(currentUserId))
            .ToListAsync(ct);

    public async Task<PostResponse> GetAsync(int id, Guid? currentUserId, CancellationToken ct) =>
        await VisibleTo(currentUserId)
            .Where(p => p.Id == id)
            .Select(ToResponse(currentUserId))
            .FirstOrDefaultAsync(ct)
        ?? throw NotFound();

    public async Task<int> CreateAsync(CreatePostRequest request, Guid userId, CancellationToken ct)
    {
        if (!request.IsDraft && request.ImageFile is null)
            throw ApiException.BadRequest("Gönderiyi yayınlamak için bir fotoğraf seçin.");

        var imageUrl = request.ImageFile is null ? null : await images.SaveAsync(request.ImageFile, ct);

        var post = new Post
        {
            UserId = userId,
            Title = request.Title.Trim(),
            City = request.City.Trim(),
            Category = request.Category,
            Description = request.Description.Trim(),
            Location = request.Location,
            Latitude = request.Latitude,
            Longitude = request.Longitude,
            ImageUrl = imageUrl,
            PhotographerTip = request.PhotographerTip,
            DeviceType = request.DeviceType,
            DeviceModel = request.DeviceModel,
            Lens = request.Lens,
            Aperture = request.Aperture,
            ShutterSpeed = request.ShutterSpeed,
            Iso = request.Iso,
            IsDraft = request.IsDraft,
        };

        try
        {
            db.Posts.Add(post);
            await db.SaveChangesAsync(ct);
        }
        catch
        {
            images.Delete(imageUrl);
            throw;
        }

        return post.Id;
    }

    public async Task UpdateAsync(int id, UpdatePostRequest request, Guid userId, CancellationToken ct)
    {
        var post = await GetOwnedAsync(id, userId, ct);

        post.Title = request.Title.Trim();
        post.Category = request.Category;
        post.Description = request.Description.Trim();
        post.PhotographerTip = request.PhotographerTip;

        await db.SaveChangesAsync(ct);
    }

    public async Task DeleteAsync(int id, Guid userId, CancellationToken ct)
    {
        var post = await GetOwnedAsync(id, userId, ct);

        db.Posts.Remove(post);
        await db.SaveChangesAsync(ct);
        images.Delete(post.ImageUrl);
    }

    public async Task<LikeResponse> ToggleLikeAsync(int id, Guid userId, CancellationToken ct)
    {
        if (!await VisibleTo(userId).AnyAsync(p => p.Id == id, ct))
            throw NotFound();

        var removed = await db.Likes.Where(l => l.PostId == id && l.UserId == userId).ExecuteDeleteAsync(ct);
        if (removed == 0)
        {
            db.Likes.Add(new Like { PostId = id, UserId = userId });
            await db.SaveChangesAsync(ct);
        }

        var likeCount = await db.Likes.CountAsync(l => l.PostId == id, ct);
        return new LikeResponse(removed == 0, likeCount);
    }

    // Taslakları yalnızca sahibi görebilir.
    private IQueryable<Post> VisibleTo(Guid? currentUserId) =>
        db.Posts.Where(p => !p.IsDraft || p.UserId == currentUserId);

    private async Task<Post> GetOwnedAsync(int id, Guid userId, CancellationToken ct)
    {
        var post = await VisibleTo(userId).FirstOrDefaultAsync(p => p.Id == id, ct) ?? throw NotFound();
        if (post.UserId != userId)
            throw ApiException.Forbidden("Bu gönderi üzerinde işlem yapma yetkiniz yok.");
        return post;
    }

    private static ApiException NotFound() => ApiException.NotFound("Gönderi bulunamadı.");

    private static Expression<Func<Post, PostResponse>> ToResponse(Guid? currentUserId) => p => new PostResponse
    {
        Id = p.Id,
        UserId = p.UserId,
        Username = p.User.Username,
        Title = p.Title,
        City = p.City,
        Category = p.Category,
        Description = p.Description,
        Location = p.Location,
        Latitude = p.Latitude,
        Longitude = p.Longitude,
        ImageUrl = p.ImageUrl,
        PhotographerTip = p.PhotographerTip,
        DeviceType = p.DeviceType,
        DeviceModel = p.DeviceModel,
        Lens = p.Lens,
        Aperture = p.Aperture,
        ShutterSpeed = p.ShutterSpeed,
        Iso = p.Iso,
        IsDraft = p.IsDraft,
        CreatedAt = p.CreatedAt,
        LikeCount = p.Likes.Count,
        LikedByCurrentUser = p.Likes.Any(l => l.UserId == currentUserId),
    };
}
