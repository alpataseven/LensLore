using System.ComponentModel.DataAnnotations;

namespace LensLore.API.DTOs.Auth;

public class RegisterRequest
{
    // E-posta ile giriş yapılabildiği için kullanıcı adı bir e-postaya benzeyemez.
    [Required(ErrorMessage = "Kullanıcı adı zorunludur.")]
    [StringLength(50, MinimumLength = 3, ErrorMessage = "Kullanıcı adı 3-50 karakter olmalıdır.")]
    [RegularExpression("^[^@]*$", ErrorMessage = "Kullanıcı adı @ içeremez.")]
    public string Username { get; set; } = "";

    [Required(ErrorMessage = "E-posta zorunludur.")]
    [EmailAddress(ErrorMessage = "Geçerli bir e-posta girin.")]
    [StringLength(256, ErrorMessage = "E-posta çok uzun.")]
    public string Email { get; set; } = "";

    [Required(ErrorMessage = "Şifre zorunludur.")]
    [StringLength(128, MinimumLength = 8, ErrorMessage = "Şifre 8-128 karakter olmalıdır.")]
    public string Password { get; set; } = "";
}

public class LoginRequest
{
    [Required(ErrorMessage = "Kullanıcı adı veya e-posta zorunludur.")]
    public string UsernameOrEmail { get; set; } = "";

    [Required(ErrorMessage = "Şifre zorunludur.")]
    public string Password { get; set; } = "";
}

public record LoginResponse(string Token);

public record MessageResponse(string Message);
