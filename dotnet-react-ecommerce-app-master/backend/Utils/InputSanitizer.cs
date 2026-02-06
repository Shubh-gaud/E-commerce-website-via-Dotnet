using System.Text.RegularExpressions;
using System.Text;

namespace backend.Utils;

public static class InputSanitizer
{
    private static readonly Dictionary<string, string> HtmlEntities = new()
    {
        { "&", "&amp;" },
        { "<", "&lt;" },
        { ">", "&gt;" },
        { "\"", "&quot;" },
        { "'", "&#x27;" },
        { "/", "&#x2F;" }
    };

    /// <summary>
    /// Sanitizes input by encoding HTML entities and removing dangerous characters
    /// </summary>
    public static string SanitizeInput(string input)
    {
        if (string.IsNullOrWhiteSpace(input))
            return string.Empty;

        // Trim whitespace
        var sanitized = input.Trim();

        // Remove null characters and control characters
        sanitized = Regex.Replace(sanitized, @"[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]", "");

        // Encode HTML entities
        foreach (var entity in HtmlEntities)
        {
            sanitized = sanitized.Replace(entity.Key, entity.Value);
        }

        // Remove script tags and their content
        sanitized = Regex.Replace(sanitized, @"<script[^>]*>.*?</script>", "", RegexOptions.IgnoreCase);

        // Remove javascript: protocol
        sanitized = Regex.Replace(sanitized, @"javascript:", "", RegexOptions.IgnoreCase);

        // Remove on* event handlers
        sanitized = Regex.Replace(sanitized, @"\bon\w+\s*=", "", RegexOptions.IgnoreCase);

        return sanitized;
    }

    /// <summary>
    /// Sanitizes and validates email addresses
    /// </summary>
    public static string SanitizeEmail(string email)
    {
        if (string.IsNullOrWhiteSpace(email))
            return string.Empty;

        var sanitized = email.Trim().ToLowerInvariant();
        
        // Remove any potential malicious characters
        sanitized = Regex.Replace(sanitized, @"[^\w@.-]", "");
        
        return sanitized;
    }

    /// <summary>
    /// Sanitizes phone numbers by keeping only digits, spaces, hyphens, parentheses, and plus signs
    /// </summary>
    public static string SanitizePhone(string phone)
    {
        if (string.IsNullOrWhiteSpace(phone))
            return string.Empty;

        var sanitized = phone.Trim();
        
        // Keep only valid phone number characters
        sanitized = Regex.Replace(sanitized, @"[^\d\s\-\(\)\+]", "");
        
        return sanitized;
    }

    /// <summary>
    /// Sanitizes names by allowing only letters, spaces, hyphens, periods, and apostrophes
    /// </summary>
    public static string SanitizeName(string name)
    {
        if (string.IsNullOrWhiteSpace(name))
            return string.Empty;

        var sanitized = name.Trim();
        
        // Keep only valid name characters
        sanitized = Regex.Replace(sanitized, @"[^a-zA-Z\s\-\.']", "");
        
        // Remove multiple consecutive spaces
        sanitized = Regex.Replace(sanitized, @"\s+", " ");
        
        return sanitized;
    }

    /// <summary>
    /// Sanitizes addresses by allowing alphanumeric, spaces, and common address characters
    /// </summary>
    public static string SanitizeAddress(string address)
    {
        if (string.IsNullOrWhiteSpace(address))
            return string.Empty;

        var sanitized = address.Trim();
        
        // Keep only valid address characters
        sanitized = Regex.Replace(sanitized, @"[^a-zA-Z0-9\s\-\.,#]", "");
        
        // Remove multiple consecutive spaces
        sanitized = Regex.Replace(sanitized, @"\s+", " ");
        
        return sanitized;
    }

    /// <summary>
    /// Sanitizes ZIP/postal codes
    /// </summary>
    public static string SanitizeZipCode(string zipCode)
    {
        if (string.IsNullOrWhiteSpace(zipCode))
            return string.Empty;

        var sanitized = zipCode.Trim().ToUpperInvariant();
        
        // Keep only alphanumeric, spaces, and hyphens
        sanitized = Regex.Replace(sanitized, @"[^a-zA-Z0-9\s\-]", "");
        
        return sanitized;
    }
} 