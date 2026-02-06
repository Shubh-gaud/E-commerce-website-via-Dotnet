using System.ComponentModel.DataAnnotations;

namespace backend.DTOs;

public class CreatePaymentIntentDto
{
    [Required]
    public int OrderId { get; set; }
    
    [Required]
    [Range(0.01, double.MaxValue)]
    public decimal Amount { get; set; }
    
    [Required]
    [MaxLength(3)]
    public string Currency { get; set; } = "usd";
    
    [MaxLength(500)]
    public string? Description { get; set; }
    
    [MaxLength(1000)]
    public string? Metadata { get; set; }
}

public class PaymentIntentResponseDto
{
    public string PaymentIntentId { get; set; } = string.Empty;
    public string ClientSecret { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string Currency { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public int OrderId { get; set; }
}

public class ConfirmPaymentDto
{
    [Required]
    public string PaymentIntentId { get; set; } = string.Empty;
    
    [Required]
    public int OrderId { get; set; }
}

public class WebhookEventDto
{
    public string EventType { get; set; } = string.Empty;
    public string PaymentIntentId { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? FailureReason { get; set; }
    public DateTime EventTime { get; set; }
} 