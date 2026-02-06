using Microsoft.AspNetCore.Mvc;
using backend.Services;
using backend.DTOs;
using Stripe;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PaymentController : ControllerBase
{
    private readonly IPaymentService _paymentService;
    private readonly ILogger<PaymentController> _logger;
    private readonly IConfiguration _configuration;

    public PaymentController(
        IPaymentService paymentService, 
        ILogger<PaymentController> logger,
        IConfiguration configuration)
    {
        _paymentService = paymentService;
        _logger = logger;
        _configuration = configuration;
    }

    // POST: api/payment/create-intent
    [HttpPost("create-intent")]
    public async Task<ActionResult<PaymentIntentResponseDto>> CreatePaymentIntent(CreatePaymentIntentDto request)
    {
        try
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var result = await _paymentService.CreatePaymentIntentAsync(request);
            return Ok(result);
        }
        catch (ArgumentException ex)
        {
            _logger.LogWarning(ex, "Invalid payment intent request for Order {OrderId}", request.OrderId);
            return BadRequest(new { success = false, message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogError(ex, "Payment processing error for Order {OrderId}", request.OrderId);
            return BadRequest(new { success = false, message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error creating payment intent for Order {OrderId}", request.OrderId);
            return StatusCode(500, new { success = false, message = "An unexpected error occurred" });
        }
    }

    // POST: api/payment/confirm
    [HttpPost("confirm")]
    public async Task<ActionResult> ConfirmPayment(ConfirmPaymentDto request)
    {
        try
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var success = await _paymentService.ConfirmPaymentAsync(request.PaymentIntentId, request.OrderId);
            
            if (success)
            {
                return Ok(new { success = true, message = "Payment confirmed successfully" });
            }
            else
            {
                return BadRequest(new { success = false, message = "Payment confirmation failed" });
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error confirming payment for Order {OrderId}", request.OrderId);
            return StatusCode(500, new { success = false, message = "An unexpected error occurred" });
        }
    }

    // GET: api/payment/status/{orderId}
    [HttpGet("status/{orderId}")]
    public async Task<ActionResult<object>> GetPaymentStatus(int orderId)
    {
        try
        {
            var status = await _paymentService.GetPaymentStatusAsync(orderId);
            return Ok(new { orderId, paymentStatus = status });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting payment status for Order {OrderId}", orderId);
            return StatusCode(500, new { success = false, message = "An unexpected error occurred" });
        }
    }

    // POST: api/payment/webhook
    [HttpPost("webhook")]
    public async Task<ActionResult> HandleWebhook()
    {
        try
        {
            var json = await new StreamReader(HttpContext.Request.Body).ReadToEndAsync();
            var stripeSignature = Request.Headers["Stripe-Signature"];

            if (string.IsNullOrEmpty(stripeSignature))
            {
                _logger.LogWarning("Webhook received without Stripe signature");
                return BadRequest("Missing Stripe signature");
            }

            var webhookSecret = Environment.GetEnvironmentVariable("STRIPE_WEBHOOK_SECRET") 
                ?? _configuration["Stripe:WebhookSecret"];
            if (string.IsNullOrEmpty(webhookSecret))
            {
                _logger.LogError("Stripe webhook secret not configured");
                return StatusCode(500, "Webhook not configured");
            }

            // Verify the webhook signature
            Event stripeEvent;
            try
            {
                stripeEvent = EventUtility.ConstructEvent(json, stripeSignature, webhookSecret);
            }
            catch (StripeException ex)
            {
                _logger.LogWarning(ex, "Webhook signature verification failed");
                return BadRequest("Invalid signature");
            }

            // Handle the event
            if (stripeEvent.Type.StartsWith("payment_intent."))
            {
                var paymentIntent = stripeEvent.Data.Object as PaymentIntent;
                if (paymentIntent != null)
                {
                    var success = await _paymentService.HandleWebhookAsync(
                        paymentIntent.Id,
                        stripeEvent.Type,
                        paymentIntent.Status,
                        paymentIntent.LastPaymentError?.Message
                    );

                    if (success)
                    {
                        _logger.LogInformation("Webhook processed successfully: {EventType} for {PaymentIntentId}", 
                            stripeEvent.Type, paymentIntent.Id);
                    }
                    else
                    {
                        _logger.LogWarning("Webhook processing failed: {EventType} for {PaymentIntentId}", 
                            stripeEvent.Type, paymentIntent.Id);
                    }
                }
            }
            else
            {
                _logger.LogInformation("Unhandled webhook event type: {EventType}", stripeEvent.Type);
            }

            return Ok();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error processing webhook");
            return StatusCode(500, "Webhook processing failed");
        }
    }

    // GET: api/payment/public-key
    [HttpGet("public-key")]
    public ActionResult<object> GetPublicKey()
    {
        try
        {
            var publicKey = Environment.GetEnvironmentVariable("STRIPE_PUBLISHABLE_KEY") 
                ?? _configuration["Stripe:PublishableKey"];
            
            // Check if we're in development mode with mock keys
            var isDevelopmentMode = string.IsNullOrEmpty(publicKey) || 
                                  publicKey.Contains("123456") || 
                                  publicKey == "pk_test_your_stripe_publishable_key" ||
                                  publicKey == "";

            if (isDevelopmentMode)
            {
                // Return a mock publishable key for development
                var mockPublicKey = "pk_test_mock_development_key_123456789";
                _logger.LogInformation("Returning mock Stripe publishable key for development");
                return Ok(new { publicKey = mockPublicKey });
            }

            if (string.IsNullOrEmpty(publicKey))
            {
                _logger.LogError("Stripe publishable key not configured");
                return StatusCode(500, new { success = false, message = "Payment system not configured" });
            }

            return Ok(new { publicKey });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting Stripe public key");
            return StatusCode(500, new { success = false, message = "An unexpected error occurred" });
        }
    }
} 