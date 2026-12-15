namespace LensLore.API.Entities;

public class User
{
    public Guid Id { get; set; }
    public required string Username { get; set; }
    public required string Email { get; set; }
    public string PasswordHash { get; set; } = "";
    public string? DisplayName { get; set; }
    public string? Bio { get; set; }
    public string? Website { get; set; }
    public string? Location { get; set; }
    public string? Instagram { get; set; }
    public string? Twitter { get; set; }
    public string? ProfilePhotoUrl { get; set; }
    public string? CoverPhotoUrl { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset UpdatedAt { get; set; } = DateTimeOffset.UtcNow;
    public bool IsDeleted { get; set; } = false;
    public DateTimeOffset? DeletedAt { get; set; }

    public ICollection<Post> Posts { get; } = [];

    /// <summary>Bu kullanıcıyı takip edenler.</summary>
    public ICollection<Follow> Followers { get; } = [];

    /// <summary>Bu kullanıcının takip ettikleri.</summary>
    public ICollection<Follow> Following { get; } = [];
}
