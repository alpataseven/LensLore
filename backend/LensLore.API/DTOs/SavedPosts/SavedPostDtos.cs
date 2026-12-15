using System.ComponentModel.DataAnnotations;

namespace LensLore.API.DTOs.SavedPosts;

public class UpdateSavedPostRequest
{
    [Required(ErrorMessage = "Etiket zorunludur.")]
    public string Tag { get; set; } = "";
}

public record SavedPostResponse(
    int PostId,
    string Title,
    string City,
    string? ImageUrl,
    string Tag,
    DateTimeOffset SavedAt);
