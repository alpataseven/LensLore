using LensLore.API.DTOs.Users;
using LensLore.API.Extensions;
using LensLore.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LensLore.API.Controllers;

[ApiController]
[Route("api/v1/users")]
public class UsersController(IUserService userService, IImageStorage images) : ControllerBase
{
    [Authorize]
    [HttpGet("me")]
    public Task<UserProfileResponse> GetMe(CancellationToken ct)
    {
        var userId = User.GetUserId();
        return userService.GetProfileAsync(userId, userId, ct);
    }

    [Authorize]
    [HttpPut("me")]
    public async Task<IActionResult> UpdateMe(UpdateProfileRequest request, CancellationToken ct)
    {
        await userService.UpdateProfileAsync(User.GetUserId(), request, ct);
        return NoContent();
    }

    /// <summary>Profil/kapak görselini yükler; dönen adres PUT /users/me ile kaydedilir.</summary>
    [Authorize]
    [HttpPost("me/images")]
    public async Task<ImageUploadResponse> UploadImage(IFormFile imageFile, CancellationToken ct) =>
        new(await images.SaveAsync(imageFile, ct));

    [HttpGet("search")]
    public Task<List<UserSummaryResponse>> Search([FromQuery] string? q, CancellationToken ct) =>
        userService.SearchAsync(q, ct);

    [HttpGet("{id:guid}")]
    public Task<UserProfileResponse> Get(Guid id, CancellationToken ct) =>
        userService.GetProfileAsync(id, User.FindUserId(), ct);

    [Authorize]
    [HttpPost("{id:guid}/follow")]
    public Task<FollowResponse> ToggleFollow(Guid id, CancellationToken ct) =>
        userService.ToggleFollowAsync(id, User.GetUserId(), ct);
}
