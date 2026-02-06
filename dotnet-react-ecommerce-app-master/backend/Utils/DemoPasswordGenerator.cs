using BCrypt.Net;

namespace backend.Utils;

/// <summary>
/// Utility class for generating BCrypt hashes for demo passwords
/// This is used during development to generate the hashes that are hardcoded in the AuthController
/// </summary>
public static class DemoPasswordGenerator
{
    /// <summary>
    /// Generates BCrypt hashes for secure demo passwords that meet strong password requirements
    /// Run this method during development to generate new hashes
    /// </summary>
    public static void GenerateSecureDemoHashes()
    {
        // Updated demo credentials with secure but simple passwords
        var demoPasswords = new Dictionary<string, string>
        {
            ["shopai-admin"] = "ShopAI123!",    // Simple but secure: uppercase, lowercase, numbers, special char
            ["shopai-demo"] = "Demo456!@",      // Simple but secure: uppercase, lowercase, numbers, special char
        };

        Console.WriteLine("=== SECURE DEMO PASSWORD HASHES ===");
        Console.WriteLine("Copy these hashes to the DemoAdminCredentials dictionary in AuthController.cs");
        Console.WriteLine("These passwords meet strong security requirements:");
        Console.WriteLine("- At least 8 characters");
        Console.WriteLine("- Uppercase and lowercase letters");
        Console.WriteLine("- Numbers and special characters");
        Console.WriteLine("- No common weak patterns");
        Console.WriteLine();

        foreach (var (username, password) in demoPasswords)
        {
            var hash = BCrypt.Net.BCrypt.HashPassword(password, BCrypt.Net.BCrypt.GenerateSalt(12));
            Console.WriteLine($"// Username: {username}, Password: {password}");
            Console.WriteLine($"[\"{username}\"] = \"{hash}\",");
            Console.WriteLine();
        }

        Console.WriteLine("=== VALIDATION CHECK ===");
        foreach (var (username, password) in demoPasswords)
        {
            var (isValid, validatedUsername, errors) = AdminCredentialValidator.ValidateCredentials(username, password);
            Console.WriteLine($"{username}: {(isValid ? "✅ VALID" : "❌ INVALID")}");
            if (!isValid)
            {
                foreach (var error in errors)
                {
                    Console.WriteLine($"  - {error}");
                }
            }
        }

        Console.WriteLine("=== END SECURE DEMO PASSWORD HASHES ===");
    }

    /// <summary>
    /// Generates BCrypt hashes for legacy demo passwords (for backward compatibility)
    /// </summary>
    public static void GenerateLegacyDemoHashes()
    {
        var demoPasswords = new Dictionary<string, string>
        {
            ["admin"] = "admin123",
            ["demo"] = "demo123",
            ["test"] = "test123"
        };

        Console.WriteLine("=== LEGACY DEMO PASSWORD HASHES (NOT SECURE) ===");
        Console.WriteLine("These passwords do NOT meet strong security requirements!");
        Console.WriteLine("Use GenerateSecureDemoHashes() instead for production.");
        Console.WriteLine();

        foreach (var (username, password) in demoPasswords)
        {
            var hash = BCrypt.Net.BCrypt.HashPassword(password, BCrypt.Net.BCrypt.GenerateSalt(12));
            Console.WriteLine($"// Username: {username}, Password: {password}");
            Console.WriteLine($"[\"{username}\"] = \"{hash}\",");
            Console.WriteLine();
        }

        Console.WriteLine("=== END LEGACY DEMO PASSWORD HASHES ===");
    }

    /// <summary>
    /// Generates a single BCrypt hash for a given password
    /// </summary>
    /// <param name="password">The password to hash</param>
    /// <returns>BCrypt hash of the password</returns>
    public static string GenerateHash(string password)
    {
        return BCrypt.Net.BCrypt.HashPassword(password, BCrypt.Net.BCrypt.GenerateSalt(12));
    }

    /// <summary>
    /// Verifies that a password matches its hash (for testing purposes)
    /// </summary>
    /// <param name="password">The plain text password</param>
    /// <param name="hash">The BCrypt hash</param>
    /// <returns>True if the password matches the hash</returns>
    public static bool VerifyHash(string password, string hash)
    {
        return BCrypt.Net.BCrypt.Verify(password, hash);
    }

    /// <summary>
    /// Generates a random secure password that meets all requirements
    /// </summary>
    public static string GenerateSecurePassword(int length = 12)
    {
        if (length < 8) length = 8;
        
        var lowercase = "abcdefghijklmnopqrstuvwxyz";
        var uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        var numbers = "0123456789";
        var special = "!@#$%^&*()_+-=[]{}|;:,.<>?";
        
        var random = new Random();
        var password = new List<char>();
        
        // Ensure at least one character from each required category
        password.Add(lowercase[random.Next(lowercase.Length)]);
        password.Add(uppercase[random.Next(uppercase.Length)]);
        password.Add(numbers[random.Next(numbers.Length)]);
        password.Add(special[random.Next(special.Length)]);
        
        // Fill the rest randomly
        var allChars = lowercase + uppercase + numbers + special;
        for (int i = 4; i < length; i++)
        {
            password.Add(allChars[random.Next(allChars.Length)]);
        }
        
        // Shuffle the password
        for (int i = password.Count - 1; i > 0; i--)
        {
            int j = random.Next(i + 1);
            (password[i], password[j]) = (password[j], password[i]);
        }
        
        return new string(password.ToArray());
    }
} 