using System.ComponentModel.DataAnnotations;

namespace LensLore.API.DTOs.Users;

public class UpdateProfileRequest
{
    [StringLength(100, ErrorMessage = "Ad en fazla 100 karakter olabilir.")]
    public string? DisplayName { get; set; }

    [Required(ErrorMessage = "Kullanıcı adı zorunludur.")]
    [StringLength(50, MinimumLength = 3, ErrorMessage = "Kullanıcı adı 3-50 karakter olmalıdır.")]
    [RegularExpression("^[^@]*$", ErrorMessage = "Kullanıcı adı @ içeremez.")]
    public string Username { get; set; } = "";

    [StringLength(500, ErrorMessage = "Biyografi en fazla 500 karakter olabilir.")]
    public string? Bio { get; set; }

    [StringLength(200, ErrorMessage = "Web sitesi en fazla 200 karakter olabilir.")]
    public string? Website { get; set; }

    [StringLength(100, ErrorMessage = "Konum en fazla 100 karakter olabilir.")]
    public string? Location { get; set; }

    [StringLength(100, ErrorMessage = "Instagram adı en fazla 100 karakter olabilir.")]
    public string? Instagram { get; set; }

    [StringLength(100, ErrorMessage = "Twitter adı en fazla 100 karakter olabilir.")]
    public string? Twitter { get; set; }

    [StringLength(500, ErrorMessage = "Profil fotoğrafı adresi çok uzun.")]
    public string? ProfilePhotoUrl { get; set; }

    [StringLength(500, ErrorMessage = "Kapak fotoğrafı adresi çok uzun.")]
    public string? CoverPhotoUrl { get; set; }
}

public record UserProfileResponse
{
    public Guid Id { get; init; }
    public required string Username { get; init; }
    public string? DisplayName { get; init; }
    public string? Bio { get; init; }
    public string? Website { get; init; }
    public string? Location { get; init; }
    public string? Instagram { get; init; }
    public string? Twitter { get; init; }
    public string? ProfilePhotoUrl { get; init; }
    public string? CoverPhotoUrl { get; init; }
    public int FollowerCount { get; init; }
    public int FollowingCount { get; init; }
    public bool IsFollowedByCurrentUser { get; init; }
}

public record UserSummaryResponse(Guid Id, string Username, string? DisplayName, string? ProfilePhotoUrl);

public record FollowResponse(bool Following, int FollowerCount);

public record ImageUploadResponse(string Url);
