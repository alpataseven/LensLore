using System.ComponentModel.DataAnnotations;

namespace LensLore.API.Options;

public class JwtOptions
{
    public const string SectionName = "Jwt";

    [Required(ErrorMessage = "Jwt:Key tanımlı değil. lenslore_Be/README.md içindeki user-secrets adımına bakın.")]
    [MinLength(32, ErrorMessage = "Jwt:Key en az 32 karakter olmalı.")]
    public string Key { get; set; } = "";

    [Required]
    public string Issuer { get; set; } = "";

    [Required]
    public string Audience { get; set; } = "";

    [Range(1, 365)]
    public int ExpiresInDays { get; set; } = 30;
}
