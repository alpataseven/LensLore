using LensLore.API.DTOs.SavedPosts;

namespace LensLore.API.Services.Interfaces;

public interface ISavedPostService
{
    Task<List<SavedPostResponse>> GetAllAsync(Guid userId, string? tag, CancellationToken ct);
    Task SaveAsync(int postId, Guid userId, CancellationToken ct);
    Task UpdateTagAsync(int postId, Guid userId, string tag, CancellationToken ct);
    Task RemoveAsync(int postId, Guid userId, CancellationToken ct);
}
