using LensLore.API.DTOs.Users;

namespace LensLore.API.Services.Interfaces;

public interface IUserService
{
    Task<UserProfileResponse> GetProfileAsync(Guid id, Guid? currentUserId, CancellationToken ct);
    Task<List<UserSummaryResponse>> SearchAsync(string? text, CancellationToken ct);
    Task UpdateProfileAsync(Guid id, UpdateProfileRequest request, CancellationToken ct);
    Task<FollowResponse> ToggleFollowAsync(Guid targetId, Guid currentUserId, CancellationToken ct);
}
