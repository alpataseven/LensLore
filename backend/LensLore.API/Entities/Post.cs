namespace LensLore.API.Entities;

public class Post
{
    public int Id { get; set; }
    public Guid UserId { get; set; }
    public User User { get; set; } = null!;

    public required string Title { get; set; }
    public required string City { get; set; }
    public required string Category { get; set; }
    public required string Description { get; set; }
    public string? Location { get; set; }
    public double? Latitude { get; set; }
    public double? Longitude { get; set; }
    public string? ImageUrl { get; set; }
    public string? PhotographerTip { get; set; }

    public string? DeviceType { get; set; }
    public string? DeviceModel { get; set; }
    public string? Lens { get; set; }
    public string? Aperture { get; set; }
    public string? ShutterSpeed { get; set; }
    public string? Iso { get; set; }

    public bool IsDraft { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;

    public ICollection<Like> Likes { get; } = [];
    public ICollection<SavedPost> SavedPosts { get; } = [];
}
