namespace LensLore.API.Entities;

public class SavedPost
{
    public Guid UserId { get; set; }
    public User User { get; set; } = null!;
    public int PostId { get; set; }
    public Post Post { get; set; } = null!;
    public string Tag { get; set; } = SavedPostTags.Planned;
    public DateTimeOffset SavedAt { get; set; } = DateTimeOffset.UtcNow;
}

/// <summary>Mobil uygulamanın kullandığı etiket değerleri.</summary>
public static class SavedPostTags
{
    public const string Planned = "PLANLANAN";
    public const string AiRoute = "AI ROUTE";
    public const string Completed = "TAMAMLANDI";

    public static bool IsValid(string tag) => tag is Planned or AiRoute or Completed;
}
