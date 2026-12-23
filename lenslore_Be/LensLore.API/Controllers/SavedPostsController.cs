using LensLore.API.DTOs.SavedPosts;
using LensLore.API.Extensions;
using LensLore.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LensLore.API.Controllers;

[ApiController]
[Authorize]
[Route("api/v1/savedposts")]
public class SavedPostsController(ISavedPostService savedPostService) : ControllerBase
{
    [HttpGet]
    public Task<List<SavedPostResponse>> GetAll([FromQuery] string? tag, CancellationToken ct) =>
        savedPostService.GetAllAsync(User.GetUserId(), tag, ct);

    [HttpPost("{postId:int}")]
    public async Task<IActionResult> Save(int postId, CancellationToken ct)
    {
        await savedPostService.SaveAsync(postId, User.GetUserId(), ct);
        return NoContent();
    }

    [HttpPatch("{postId:int}")]
    public async Task<IActionResult> UpdateTag(int postId, UpdateSavedPostRequest request, CancellationToken ct)
    {
        await savedPostService.UpdateTagAsync(postId, User.GetUserId(), request.Tag, ct);
        return NoContent();
    }

    [HttpDelete("{postId:int}")]
    public async Task<IActionResult> Remove(int postId, CancellationToken ct)
    {
        await savedPostService.RemoveAsync(postId, User.GetUserId(), ct);
        return NoContent();
    }
}
