using System.Text.RegularExpressions;

namespace backend.Utils;

public static class AdminCredentialValidator
{
    /// <summary>
    /// Validates and sanitizes admin username
    /// </summary>
    public static (bool IsValid, string SanitizedUsername, List<string> Errors) ValidateUsername(string username)
    {
        var errors = new List<string>();
        
        if (string.IsNullOrWhiteSpace(username))
        {
            errors.Add("Username is required");
            return (false, string.Empty, errors);
        }

        // Sanitize username - remove potentially dangerous characters
        var sanitized = InputSanitizer.SanitizeInput(username.Trim());
        
        // Additional username-specific sanitization
        sanitized = Regex.Replace(sanitized, @"[^\w\-\.]", ""); // Only allow alphanumeric, hyphens, dots
        
        // Username validation rules
        if (sanitized.Length < 3)
        {
            errors.Add("Username must be at least 3 characters long");
        }
        
        if (sanitized.Length > 50)
        {
            errors.Add("Username cannot exceed 50 characters");
        }
        
        if (!Regex.IsMatch(sanitized, @"^[a-zA-Z0-9][a-zA-Z0-9\-\.]*[a-zA-Z0-9]$") && sanitized.Length > 1)
        {
            errors.Add("Username must start and end with alphanumeric characters");
        }
        
        if (Regex.IsMatch(sanitized, @"[\-\.]{2,}"))
        {
            errors.Add("Username cannot contain consecutive hyphens or dots");
        }

        // Check for reserved usernames
        var reservedUsernames = new[] { "admin", "administrator", "root", "system", "guest", "test", "demo" };
        if (reservedUsernames.Contains(sanitized.ToLower()) && sanitized.ToLower() != "shopai-admin" && sanitized.ToLower() != "shopai-demo")
        {
            errors.Add("Username is reserved. Please choose a different username");
        }

        return (errors.Count == 0, sanitized, errors);
    }

    /// <summary>
    /// Validates admin password for strong security requirements
    /// </summary>
    public static (bool IsValid, List<string> Errors) ValidatePassword(string password)
    {
        var errors = new List<string>();
        
        if (string.IsNullOrWhiteSpace(password))
        {
            errors.Add("Password is required");
            return (false, errors);
        }

        // Check minimum length
        if (password.Length < 8)
        {
            errors.Add("Password must be at least 8 characters long");
        }

        // Check maximum length (prevent DoS attacks)
        if (password.Length > 128)
        {
            errors.Add("Password cannot exceed 128 characters");
        }

        // Check for at least one uppercase letter
        if (!password.Any(char.IsUpper))
        {
            errors.Add("Password must contain at least one uppercase letter");
        }

        // Check for at least one lowercase letter
        if (!password.Any(char.IsLower))
        {
            errors.Add("Password must contain at least one lowercase letter");
        }

        // Check for at least one digit
        if (!password.Any(char.IsDigit))
        {
            errors.Add("Password must contain at least one number");
        }

        // Check for at least one special character
        if (!password.Any(c => "!@#$%^&*()_+-=[]{}|;:,.<>?".Contains(c)))
        {
            errors.Add("Password must contain at least one special character (!@#$%^&*()_+-=[]{}|;:,.<>?)");
        }

        // Check for common weak patterns
        if (ContainsCommonWeakPatterns(password))
        {
            errors.Add("Password contains common weak patterns. Please choose a stronger password");
        }

        // Check for username in password (this would be called separately with username context)
        
        return (errors.Count == 0, errors);
    }

    /// <summary>
    /// Validates admin credentials together (username + password)
    /// </summary>
    public static (bool IsValid, string SanitizedUsername, List<string> Errors) ValidateCredentials(string username, string password)
    {
        var allErrors = new List<string>();
        
        var (isUsernameValid, sanitizedUsername, usernameErrors) = ValidateUsername(username);
        var (isPasswordValid, passwordErrors) = ValidatePassword(password);
        
        allErrors.AddRange(usernameErrors);
        allErrors.AddRange(passwordErrors);

        // Check if password contains username
        if (isUsernameValid && isPasswordValid && 
            password.ToLower().Contains(sanitizedUsername.ToLower()))
        {
            allErrors.Add("Password cannot contain the username");
        }

        return (allErrors.Count == 0, sanitizedUsername, allErrors);
    }

    /// <summary>
    /// Checks for common weak password patterns
    /// </summary>
    private static bool ContainsCommonWeakPatterns(string password)
    {
        var weakPatterns = new[]
        {
            @"123456",
            @"password",
            @"admin",
            @"qwerty",
            @"abc",
            @"111111",
            @"000000",
            @"(?i)admin123",
            @"(?i)password123",
            @"(?i)123456789",
            @"12345678"
        };

        return weakPatterns.Any(pattern => 
            Regex.IsMatch(password, pattern, RegexOptions.IgnoreCase));
    }

    /// <summary>
    /// Sanitizes admin login input to prevent injection attacks
    /// </summary>
    public static (string SanitizedUsername, string SanitizedPassword) SanitizeLoginInput(string username, string password)
    {
        var sanitizedUsername = string.IsNullOrWhiteSpace(username) 
            ? string.Empty 
            : InputSanitizer.SanitizeInput(username.Trim());
            
        // For passwords, we only trim and remove null characters to preserve special characters needed for validation
        var sanitizedPassword = string.IsNullOrWhiteSpace(password) 
            ? string.Empty 
            : password.Trim().Replace("\0", "");

        return (sanitizedUsername, sanitizedPassword);
    }
} 