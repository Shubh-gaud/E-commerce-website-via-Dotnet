using Stripe;
using backend.Data;
using backend.DTOs;
using Microsoft.EntityFrameworkCore;

namespace backend.Services;

public interface IPaymentService
{
    Task<PaymentIntentResponseDto> CreatePaymentIntentAsync(CreatePaymentIntentDto request);
    Task<bool> ConfirmPaymentAsync(string paymentIntentId, int orderId);
    Task<bool> HandleWebhookAsync(string paymentIntentId, string eventType, string status, string? failureReason = null);
    Task<string> GetPaymentStatusAsync(int orderId);
}

public class PaymentService : IPaymentService
{
    private readonly ApplicationDbContext _context;
    private readonly ILogger<PaymentService> _logger;
    private readonly IConfiguration _configuration;

    public PaymentService(
        ApplicationDbContext context, 
        ILogger<PaymentService> logger,
        IConfiguration configuration)
    {
        _context = context;
        _logger = logger;
        _configuration = configuration;
        
        // Set Stripe API key from environment or configuration
        var stripeSecretKey = Environment.GetEnvironmentVariable("STRIPE_SECRET_KEY") 
            ?? _configuration["Stripe:SecretKey"];
        
        if (!string.IsNullOrEmpty(stripeSecretKey))
        {
            StripeConfiguration.ApiKey = stripeSecretKey;
        }
    }

    public async Task<PaymentIntentResponseDto> CreatePaymentIntentAsync(CreatePaymentIntentDto request)
    {
        try
        {
            // Get the order to validate it exists and get details
            var order = await _context.Orders
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .FirstOrDefaultAsync(o => o.Id == request.OrderId);

            if (order == null)
            {
                throw new ArgumentException("Order not found");
            }

            // Validate the amount matches the order total
            if (Math.Abs(request.Amount - order.TotalAmount) > 0.01m)
            {
                throw new ArgumentException("Payment amount does not match order total");
            }

            // Check if we're in development mode with mock keys
            var secretKey = Environment.GetEnvironmentVariable("STRIPE_SECRET_KEY") 
                ?? _configuration["Stripe:SecretKey"];
            var isDevelopmentMode = string.IsNullOrEmpty(secretKey) || 
                                  secretKey.Contains("123456") || 
                                  secretKey == "sk_test_your_stripe_secret_key" ||
                                  secretKey == "";

            if (isDevelopmentMode)
            {
                // Create mock payment intent for development
                var mockPaymentIntentId = $"pi_mock_{Guid.NewGuid().ToString("N")[..16]}";
                var mockClientSecret = $"{mockPaymentIntentId}_secret_mock";

                // Update order with mock payment intent ID
                order.StripePaymentIntentId = mockPaymentIntentId;
                order.PaymentStatus = "Processing";
                await _context.SaveChangesAsync();

                _logger.LogInformation("Mock payment intent created for development - Order {OrderId}: {PaymentIntentId}", 
                    order.Id, mockPaymentIntentId);

                return new PaymentIntentResponseDto
                {
                    PaymentIntentId = mockPaymentIntentId,
                    ClientSecret = mockClientSecret,
                    Amount = request.Amount,
                    Currency = request.Currency,
                    Status = "requires_payment_method",
                    OrderId = order.Id
                };
            }

            // Create real payment intent with Stripe
            var service = new PaymentIntentService();
            var options = new PaymentIntentCreateOptions
            {
                Amount = (long)(request.Amount * 100), // Stripe uses cents
                Currency = request.Currency.ToLower(),
                Description = request.Description ?? $"Payment for Order #{order.Id}",
                Metadata = new Dictionary<string, string>
                {
                    { "order_id", order.Id.ToString() },
                    { "customer_email", order.CustomerEmail },
                    { "customer_name", order.CustomerName }
                },
                AutomaticPaymentMethods = new PaymentIntentAutomaticPaymentMethodsOptions
                {
                    Enabled = true
                }
            };

            var paymentIntent = await service.CreateAsync(options);

            // Update order with payment intent ID
            order.StripePaymentIntentId = paymentIntent.Id;
            order.PaymentStatus = "Processing";
            await _context.SaveChangesAsync();

            _logger.LogInformation("Payment intent created successfully for Order {OrderId}: {PaymentIntentId}", 
                order.Id, paymentIntent.Id);

            return new PaymentIntentResponseDto
            {
                PaymentIntentId = paymentIntent.Id,
                ClientSecret = paymentIntent.ClientSecret,
                Amount = request.Amount,
                Currency = request.Currency,
                Status = paymentIntent.Status,
                OrderId = order.Id
            };
        }
        catch (StripeException ex)
        {
            _logger.LogError(ex, "Stripe error creating payment intent for Order {OrderId}", request.OrderId);
            throw new InvalidOperationException($"Payment processing error: {ex.Message}");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating payment intent for Order {OrderId}", request.OrderId);
            throw;
        }
    }

    public async Task<bool> ConfirmPaymentAsync(string paymentIntentId, int orderId)
    {
        try
        {
            var order = await _context.Orders.FindAsync(orderId);
            if (order == null)
            {
                _logger.LogWarning("Order {OrderId} not found for payment confirmation", orderId);
                return false;
            }

            // Check if this is a mock payment intent (development mode)
            if (paymentIntentId.StartsWith("pi_mock_"))
            {
                // Mock successful payment for development
                order.PaymentStatus = "Succeeded";
                order.PaymentDate = DateTime.UtcNow;
                order.Status = "Confirmed";
                await _context.SaveChangesAsync();

                _logger.LogInformation("Mock payment confirmed for development - Order {OrderId}", orderId);
                return true;
            }

            // Get payment intent from Stripe
            var service = new PaymentIntentService();
            var paymentIntent = await service.GetAsync(paymentIntentId);

            // Update order based on payment status
            switch (paymentIntent.Status)
            {
                case "succeeded":
                    order.PaymentStatus = "Succeeded";
                    order.PaymentDate = DateTime.UtcNow;
                    order.Status = "Confirmed";
                    break;
                case "processing":
                    order.PaymentStatus = "Processing";
                    break;
                case "requires_payment_method":
                case "requires_confirmation":
                case "requires_action":
                    order.PaymentStatus = "Pending";
                    break;
                case "canceled":
                    order.PaymentStatus = "Canceled";
                    order.Status = "Canceled";
                    break;
                default:
                    order.PaymentStatus = "Failed";
                    order.Status = "Failed";
                    break;
            }

            await _context.SaveChangesAsync();

            _logger.LogInformation("Payment status updated for Order {OrderId}: {Status}", 
                orderId, paymentIntent.Status);

            return paymentIntent.Status == "succeeded";
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error confirming payment for Order {OrderId}", orderId);
            return false;
        }
    }

    public async Task<bool> HandleWebhookAsync(string paymentIntentId, string eventType, string status, string? failureReason = null)
    {
        try
        {
            var order = await _context.Orders
                .FirstOrDefaultAsync(o => o.StripePaymentIntentId == paymentIntentId);

            if (order == null)
            {
                _logger.LogWarning("Order not found for payment intent {PaymentIntentId}", paymentIntentId);
                return false;
            }

            // Update order status based on webhook event
            switch (eventType)
            {
                case "payment_intent.succeeded":
                    order.PaymentStatus = "Succeeded";
                    order.PaymentDate = DateTime.UtcNow;
                    order.Status = "Confirmed";
                    break;
                case "payment_intent.payment_failed":
                    order.PaymentStatus = "Failed";
                    order.Status = "Failed";
                    if (!string.IsNullOrEmpty(failureReason))
                    {
                        // You might want to store the failure reason in a field if you have one
                    }
                    break;
                case "payment_intent.canceled":
                    order.PaymentStatus = "Canceled";
                    order.Status = "Canceled";
                    break;
                case "payment_intent.processing":
                    order.PaymentStatus = "Processing";
                    break;
                default:
                    _logger.LogInformation("Unhandled webhook event type: {EventType}", eventType);
                    return true; // Don't fail for unhandled events
            }

            await _context.SaveChangesAsync();

            _logger.LogInformation("Webhook processed successfully for Order {OrderId}: {EventType}", 
                order.Id, eventType);

            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error processing webhook for payment intent {PaymentIntentId}", paymentIntentId);
            return false;
        }
    }

    public async Task<string> GetPaymentStatusAsync(int orderId)
    {
        try
        {
            var order = await _context.Orders.FindAsync(orderId);
            return order?.PaymentStatus ?? "Unknown";
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting payment status for Order {OrderId}", orderId);
            throw;
        }
    }
} 