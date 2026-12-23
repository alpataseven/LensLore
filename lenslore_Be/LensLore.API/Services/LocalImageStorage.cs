using LensLore.API.Middleware;
using LensLore.API.Services.Interfaces;

namespace LensLore.API.Services;

public class LocalImageStorage(IWebHostEnvironment environment) : IImageStorage
{
    private const long MaxBytes = 10 * 1024 * 1024;
    private const string UrlPrefix = "/uploads/";

    private static readonly byte[] JpegSignature = [0xFF, 0xD8, 0xFF];
    private static readonly byte[] PngSignature = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A];
    private static readonly byte[] RiffSignature = "RIFF"u8.ToArray();
    private static readonly byte[] WebpSignature = "WEBP"u8.ToArray();

    private readonly string _directory = Path.Combine(
        environment.WebRootPath ?? Path.Combine(environment.ContentRootPath, "wwwroot"), "uploads");

    public async Task<string> SaveAsync(IFormFile file, CancellationToken ct)
    {
        if (file.Length == 0)
            throw ApiException.BadRequest("Görsel dosyası boş.");
        if (file.Length > MaxBytes)
            throw ApiException.BadRequest("Görsel en fazla 10 MB olabilir.");

        await using var source = file.OpenReadStream();
        var header = new byte[12];
        await source.ReadAtLeastAsync(header, header.Length, throwOnEndOfStream: false, ct);

        // İstemcinin bildirdiği ad ve türe güvenilmez; uzantı dosya içeriğinden belirlenir.
        var extension = DetectExtension(header)
            ?? throw ApiException.BadRequest("Yalnızca JPEG, PNG ve WebP görseller yüklenebilir.");
        source.Position = 0;

        Directory.CreateDirectory(_directory);
        var fileName = $"{Guid.NewGuid():N}{extension}";
        await using var target = File.Create(Path.Combine(_directory, fileName));
        await source.CopyToAsync(target, ct);

        return UrlPrefix + fileName;
    }

    public void Delete(string? url)
    {
        if (url is null || !url.StartsWith(UrlPrefix, StringComparison.Ordinal))
            return;

        File.Delete(Path.Combine(_directory, Path.GetFileName(url)));
    }

    private static string? DetectExtension(ReadOnlySpan<byte> header)
    {
        if (header.StartsWith(JpegSignature))
            return ".jpg";
        if (header.StartsWith(PngSignature))
            return ".png";
        if (header.StartsWith(RiffSignature) && header[8..].StartsWith(WebpSignature))
            return ".webp";
        return null;
    }
}
