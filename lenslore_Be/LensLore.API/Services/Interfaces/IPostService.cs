using LensLore.API.DTOs.Posts;

namespace LensLore.API.Services.Interfaces;

public interface IPostService
{
    Task<List<PostResponse>> GetAllAsync(PostQuery query, Guid? currentUserId, CancellationToken ct);
    Task<List<PostResponse>> GetByUserAsync(Guid userId, Guid? currentUserId, CancellationToken ct);
    Task<PostResponse> GetAsync(int id, Guid? currentUserId, CancellationToken ct);
    Task<int> CreateAsync(CreatePostRequest request, Guid userId, CancellationToken ct);
    Task UpdateAsync(int id, UpdatePostRequest request, Guid userId, CancellationToken ct);
    Task DeleteAsync(int id, Guid userId, CancellationToken ct);
    Task<LikeResponse> ToggleLikeAsync(int id, Guid userId, CancellationToken ct);
}
