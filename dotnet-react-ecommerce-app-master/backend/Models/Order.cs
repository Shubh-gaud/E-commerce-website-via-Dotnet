using System.ComponentModel.DataAnnotations;
using System.Text.RegularExpressions;

namespace backend.Models;

public class Order
{
    public int Id { get; set; }
    
    [Required]
    [MaxLength(100)]
    [EmailAddress]
    public string CustomerEmail { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(100)]
    [MinLength(2)]
    public string CustomerName { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(500)]
    [MinLength(5)]
    public string ShippingAddress { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(100)]
    [MinLength(2)]
    public string City { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(50)]
    [MinLength(2)]
    public string State { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(20)]
    public string ZipCode { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(50)]
    public string Country { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(20)]
    public string Phone { get; set; } = string.Empty;
    
    public DateTime OrderDate { get; set; } = DateTime.UtcNow;
    
    [Required]
    [Range(0, double.MaxValue)]
    public decimal TotalAmount { get; set; }
    
    public string Status { get; set; } = "Pending";
    
    // Stripe Payment Fields
    [MaxLength(100)]
    public string? StripePaymentIntentId { get; set; }
    
    [MaxLength(50)]
    public string? StripePaymentMethodId { get; set; }
    
    [MaxLength(50)]
    public string PaymentStatus { get; set; } = "Pending"; // Pending, Processing, Succeeded, Failed, Canceled
    
    public DateTime? PaymentDate { get; set; }
    
    [MaxLength(500)]
    public string? PaymentFailureReason { get; set; }
    
    // Navigation properties
    public virtual ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
    
    // Computed properties
    public int TotalItems => OrderItems.Sum(oi => oi.Quantity);
    
    public bool IsPaymentCompleted => PaymentStatus == "Succeeded";
    public bool IsPaymentFailed => PaymentStatus == "Failed";
    public bool IsPaymentPending => PaymentStatus == "Pending" || PaymentStatus == "Processing";
} 