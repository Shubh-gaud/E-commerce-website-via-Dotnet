using System.Net;

namespace backend.Middleware;

public class RateLimitingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<RateLimitingMiddleware> _logger;
    private static readonly Dictionary<string, List<DateTime>> _requests = new();
    private static readonly object _lock = new object();
    
    // Rate limit: 100 requests per minute per IP (increased for development)
    private const int MaxRequests = 100;
    private readonly TimeSpan TimeWindow = TimeSpan.FromMinutes(1);

    public RateLimitingMiddleware(RequestDelegate next, ILogger<RateLimitingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var clientIP = GetClientIP(context);
        
        if (!IsRequestAllowed(clientIP))
        {
            _logger.LogWarning("Rate limit exceeded for IP: {ClientIP}", clientIP);
            
            context.Response.StatusCode = (int)HttpStatusCode.TooManyRequests;
            context.Response.ContentType = "application/json";
            
            var response = new
            {
                success = false,
                message = "Too many requests. Please try again later.",
                error = "Rate limit exceeded"
            };
            
            await context.Response.WriteAsync(System.Text.Json.JsonSerializer.Serialize(response));
            return;
        }

        await _next(context);
    }

    private string GetClientIP(HttpContext context)
    {
        // Check for forwarded headers first (for reverse proxies/load balancers)
        var forwardedFor = context.Request.Headers["X-Forwarded-For"].FirstOrDefault();
        if (!string.IsNullOrEmpty(forwardedFor))
        {
            return forwardedFor.Split(',').FirstOrDefault()?.Trim();
        }

        var realIP = context.Request.Headers["X-Real-IP"].FirstOrDefault();
        if (!string.IsNullOrEmpty(realIP))
        {
            return realIP;
        }

        // Fallback to connection remote IP
        return context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
    }

    private bool IsRequestAllowed(string clientIP)
    {
        lock (_lock)
        {
            var now = DateTime.UtcNow;
            
            // Initialize or get existing request list for this IP
            if (!_requests.ContainsKey(clientIP))
            {
                _requests[clientIP] = new List<DateTime>();
            }

            var clientRequests = _requests[clientIP];
            
            // Remove old requests outside the time window
            clientRequests.RemoveAll(requestTime => now - requestTime > TimeWindow);
            
            // Check if under the limit
            if (clientRequests.Count >= MaxRequests)
            {
                return false;
            }

            // Add current request
            clientRequests.Add(now);
            return true;
        }
    }
} 