using LensLore.API.DTOs.Posts;
using LensLore.API.Extensions;
using LensLore.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LensLore.API.Controllers;

[ApiController]
[Route("api/v1/posts")]
public class PostsController(IPostService postService) : ControllerBase
{
    [HttpGet]
    public Task<List<PostResponse>> GetAll([FromQuery] PostQuery query, CancellationToken ct) =>
        postService.GetAllAsync(query, User.FindUserId(), ct);

    [HttpGet("user/{userId:guid}")]
    public Task<List<PostResponse>> GetByUser(Guid userId, CancellationToken ct) =>
        postService.GetByUserAsync(userId, User.FindUserId(), ct);

    [HttpGet("{id:int}")]
    public Task<PostResponse> Get(int id, CancellationToken ct) =>
        postService.GetAsync(id, User.FindUserId(), ct);

    [Authorize]
    [HttpPost("create")]
    public async Task<CreatePostResponse> Create([FromForm] CreatePostRequest request, CancellationToken ct)
    {
        var id = await postService.CreateAsync(request, User.GetUserId(), ct);
        return new CreatePostResponse(id, request.IsDraft ? "Taslak kaydedildi." : "Gönderi paylaşıldı.");
    }

    [Authorize]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, UpdatePostRequest request, CancellationToken ct)
    {
        await postService.UpdateAsync(id, request, User.GetUserId(), ct);
        return NoContent();
    }

    [Authorize]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        await postService.DeleteAsync(id, User.GetUserId(), ct);
        return NoContent();
    }

    [Authorize]
    [HttpPost("{id:int}/like")]
    public Task<LikeResponse> ToggleLike(int id, CancellationToken ct) =>
        postService.ToggleLikeAsync(id, User.GetUserId(), ct);
}
