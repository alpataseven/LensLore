using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;

namespace LensLore.API.DTOs.Posts;

// Formdaki UserId alanı bilerek alınmaz; gönderinin sahibi her zaman token'dan okunur.
public class CreatePostRequest
{
    [Required(ErrorMessage = "Başlık zorunludur.")]
    [StringLength(150, ErrorMessage = "Başlık en fazla 150 karakter olabilir.")]
    public string Title { get; set; } = "";

    [Required(ErrorMessage = "Şehir zorunludur.")]
    [StringLength(100, ErrorMessage = "Şehir en fazla 100 karakter olabilir.")]
    public string City { get; set; } = "";

    [Required(ErrorMessage = "Kategori zorunludur.")]
    [StringLength(50, ErrorMessage = "Kategori en fazla 50 karakter olabilir.")]
    public string Category { get; set; } = "";

    [Required(ErrorMessage = "Açıklama zorunludur.")]
    [StringLength(4000, ErrorMessage = "Açıklama en fazla 4000 karakter olabilir.")]
    public string Description { get; set; } = "";

    [StringLength(200, ErrorMessage = "Konum en fazla 200 karakter olabilir.")]
    public string? Location { get; set; }

    // Mobil uygulama bu alanı "Latidude" yazımıyla gönderiyor (app/(tabs)/create.tsx).
    [FromForm(Name = "Latidude")]
    [Range(-90.0, 90.0, ErrorMessage = "Geçersiz enlem.")]
    public double? Latitude { get; set; }

    [Range(-180.0, 180.0, ErrorMessage = "Geçersiz boylam.")]
    public double? Longitude { get; set; }

    [StringLength(1000, ErrorMessage = "İpucu en fazla 1000 karakter olabilir.")]
    public string? PhotographerTip { get; set; }

    [StringLength(50, ErrorMessage = "Cihaz türü çok uzun.")]
    public string? DeviceType { get; set; }

    [StringLength(100, ErrorMessage = "Cihaz modeli çok uzun.")]
    public string? DeviceModel { get; set; }

    [StringLength(100, ErrorMessage = "Lens bilgisi çok uzun.")]
    public string? Lens { get; set; }

    [StringLength(50, ErrorMessage = "Diyafram bilgisi çok uzun.")]
    public string? Aperture { get; set; }

    [StringLength(50, ErrorMessage = "Perde hızı bilgisi çok uzun.")]
    public string? ShutterSpeed { get; set; }

    [StringLength(50, ErrorMessage = "ISO bilgisi çok uzun.")]
    public string? Iso { get; set; }

    public bool IsDraft { get; set; }

    public IFormFile? ImageFile { get; set; }
}

public class UpdatePostRequest
{
    [Required(ErrorMessage = "Başlık zorunludur.")]
    [StringLength(150, ErrorMessage = "Başlık en fazla 150 karakter olabilir.")]
    public string Title { get; set; } = "";

    [Required(ErrorMessage = "Kategori zorunludur.")]
    [StringLength(50, ErrorMessage = "Kategori en fazla 50 karakter olabilir.")]
    public string Category { get; set; } = "";

    [Required(ErrorMessage = "Açıklama zorunludur.")]
    [StringLength(4000, ErrorMessage = "Açıklama en fazla 4000 karakter olabilir.")]
    public string Description { get; set; } = "";

    [StringLength(1000, ErrorMessage = "İpucu en fazla 1000 karakter olabilir.")]
    public string? PhotographerTip { get; set; }
}

public class PostQuery
{
    public string? City { get; set; }
    public string? Category { get; set; }
    public int? ExcludeId { get; set; }
}

public record PostResponse
{
    public int Id { get; init; }
    public Guid UserId { get; init; }
    public required string Username { get; init; }
    public required string Title { get; init; }
    public required string City { get; init; }
    public required string Category { get; init; }
    public required string Description { get; init; }
    public string? Location { get; init; }
    public double? Latitude { get; init; }
    public double? Longitude { get; init; }
    public string? ImageUrl { get; init; }
    public string? PhotographerTip { get; init; }
    public string? DeviceType { get; init; }
    public string? DeviceModel { get; init; }
    public string? Lens { get; init; }
    public string? Aperture { get; init; }
    public string? ShutterSpeed { get; init; }
    public string? Iso { get; init; }
    public bool IsDraft { get; init; }
    public DateTimeOffset CreatedAt { get; init; }
    public int LikeCount { get; init; }
    public bool LikedByCurrentUser { get; init; }
}

public record CreatePostResponse(int Id, string Message);

public record LikeResponse(bool Liked, int LikeCount);
