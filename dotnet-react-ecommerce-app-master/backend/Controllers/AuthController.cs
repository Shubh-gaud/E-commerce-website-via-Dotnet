using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using backend.Utils;
using System.ComponentModel.DataAnnotations;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly ILogger<AuthController> _logger;
    private readonly IConfiguration _configuration;

    // Demo admin credentials with hashed passwords
    // Updated with secure passwords that meet strong requirements
    private static readonly Dictionary<string, string> DemoAdminCredentials;

    // Static constructor to generate proper hashes
    static AuthController()
    {
        DemoAdminCredentials = new Dictionary<string, string>
        {
            // Username: shopai-admin, Password: ShopAI123!
            ["shopai-admin"] = PasswordHasher.HashPassword("ShopAI123!"),
            
            // Username: shopai-demo, Password: Demo456!@
            ["shopai-demo"] = PasswordHasher.HashPassword("Demo456!@")
        };
    }

    public AuthController(ILogger<AuthController> logger, IConfiguration configuration)
    {
        _logger = logger;
        _configuration = configuration;
    }

    [HttpPost("admin-login")]
    public ActionResult<object> AdminLogin([FromBody] AdminLoginRequest request)
    {
        try
        {
            // Basic null/empty validation
            if (request == null || string.IsNullOrWhiteSpace(request.Username) || string.IsNullOrWhiteSpace(request.Password))
            {
                return BadRequest(new { 
                    success = false, 
                    message = "Username and password are required",
                    errors = new { 
                        username = request?.Username == null || string.IsNullOrWhiteSpace(request.Username) ? new[] { "Username is required" } : null,
                        password = request?.Password == null || string.IsNullOrWhiteSpace(request.Password) ? new[] { "Password is required" } : null
                    }
                });
            }

            // Sanitize input to prevent injection attacks
            var (sanitizedUsername, sanitizedPassword) = AdminCredentialValidator.SanitizeLoginInput(request.Username, request.Password);

            // Validate credentials with strong requirements
            var (isValid, validatedUsername, errors) = AdminCredentialValidator.ValidateCredentials(sanitizedUsername, sanitizedPassword);

            if (!isValid)
            {
                _logger.LogWarning("Failed admin login attempt - validation failed for username: {Username}. Errors: {Errors}", 
                    sanitizedUsername, string.Join(", ", errors));
                
                return BadRequest(new { 
                    success = false, 
                    message = "Invalid credentials format",
                    errors = new { 
                        general = errors.ToArray()
                    }
                });
            }

            // Check if username exists in demo credentials (use sanitized and validated username)
            if (!DemoAdminCredentials.TryGetValue(validatedUsername.ToLower(), out var hashedPassword))
            {
                _logger.LogWarning("Failed admin login attempt for unknown username: {Username}", validatedUsername);
                return Unauthorized(new { success = false, message = "Invalid credentials" });
            }

            // Verify password using BCrypt
            if (!PasswordHasher.VerifyPassword(sanitizedPassword, hashedPassword))
            {
                _logger.LogWarning("Failed admin login attempt for username: {Username} - incorrect password", validatedUsername);
                return Unauthorized(new { success = false, message = "Invalid credentials" });
            }

            // Generate JWT token
            var token = GenerateJwtToken(validatedUsername, "Admin");

            _logger.LogInformation("Successful admin login for username: {Username}", validatedUsername);
            
            return Ok(new
            {
                success = true,
                token = token,
                expiresAt = DateTime.UtcNow.AddHours(8),
                message = "Login successful",
                username = validatedUsername
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during admin login");
            return StatusCode(500, new { success = false, message = "Login failed due to server error" });
        }
    }

    [HttpPost("verify-token")]
    public ActionResult<object> VerifyToken()
    {
        // Token verification is handled by the JWT middleware
        // If we reach here, the token is valid
        return Ok(new { success = true, message = "Token is valid" });
    }

    [HttpGet("demo-credentials")]
    public ActionResult<object> GetDemoCredentials()
    {
        // This endpoint is for demo purposes only - shows available test accounts
        // In a real application, this would never exist!
        return Ok(new
        {
            message = "Demo admin credentials (for testing only)",
            accounts = new[]
            {
                new { username = "shopai-admin", password = "ShopAI123!", note = "Secure admin account - meets all password requirements" },
                new { username = "shopai-demo", password = "Demo456!@", note = "Secure demo account - meets all password requirements" }
            },
            passwordRequirements = new
            {
                minLength = 8,
                maxLength = 128,
                requireUppercase = true,
                requireLowercase = true,
                requireNumbers = true,
                requireSpecialChars = true,
                noCommonPatterns = true,
                noUsernameInPassword = true
            },
            warning = "These are demo credentials only. In production, use secure password management and never expose credentials."
        });
    }

    [HttpPost("validate-credentials")]
    public ActionResult<object> ValidateCredentials([FromBody] ValidateCredentialsRequest request)
    {
        // Endpoint for frontend to validate credentials before login attempt
        if (request == null)
        {
            return BadRequest(new { success = false, message = "Request body is required" });
        }

        var (sanitizedUsername, sanitizedPassword) = AdminCredentialValidator.SanitizeLoginInput(request.Username ?? "", request.Password ?? "");
        var (isValid, validatedUsername, errors) = AdminCredentialValidator.ValidateCredentials(sanitizedUsername, sanitizedPassword);

        return Ok(new
        {
            success = true,
            isValid = isValid,
            errors = errors,
            sanitizedUsername = validatedUsername
        });
    }

    private string GenerateJwtToken(string username, string role)
    {
        var jwtSecret = Environment.GetEnvironmentVariable("JWT_SECRET_KEY") 
            ?? _configuration["Jwt:SecretKey"] 
            ?? "YourSuperSecretKeyThatShouldBeInEnvironmentVariables!";

        var key = Encoding.ASCII.GetBytes(jwtSecret);
        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(new[]
            {
                new Claim(ClaimTypes.Name, username),
                new Claim(ClaimTypes.Role, role),
                new Claim("admin", "true")
            }),
            Expires = DateTime.UtcNow.AddHours(8),
            SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature),
            Issuer = Environment.GetEnvironmentVariable("JWT_ISSUER") ?? "ShopAI",
            Audience = Environment.GetEnvironmentVariable("JWT_AUDIENCE") ?? "ShopAI"
        };

        var tokenHandler = new JwtSecurityTokenHandler();
        var token = tokenHandler.CreateToken(tokenDescriptor);
        return tokenHandler.WriteToken(token);
    }
}

public class AdminLoginRequest
{
    [Required(ErrorMessage = "Username is required")]
    public string Username { get; set; } = string.Empty;
    
    [Required(ErrorMessage = "Password is required")]
    public string Password { get; set; } = string.Empty;
}

public class ValidateCredentialsRequest
{
    public string? Username { get; set; }
    public string? Password { get; set; }
} 