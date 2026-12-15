namespace LensLore.API.Services.Interfaces;

public interface IImageStorage
{
    /// <summary>Görseli doğrulayıp kaydeder, "/uploads/..." biçiminde göreli adresini döner.</summary>
    Task<string> SaveAsync(IFormFile file, CancellationToken ct);

    void Delete(string? url);
}
