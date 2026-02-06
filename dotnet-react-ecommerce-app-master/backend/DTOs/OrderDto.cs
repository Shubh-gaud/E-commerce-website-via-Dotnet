using System.ComponentModel.DataAnnotations;
using System.Text.RegularExpressions;

namespace backend.DTOs;

public class CreateOrderDto
{
    [Required(ErrorMessage = "Customer email is required")]
    [EmailAddress(ErrorMessage = "Invalid email format")]
    [MaxLength(100, ErrorMessage = "Email cannot exceed 100 characters")]
    [RegularExpression(@"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$", 
        ErrorMessage = "Please enter a valid email address")]
    public string CustomerEmail { get; set; } = string.Empty;
    
    [Required(ErrorMessage = "Customer name is required")]
    [MaxLength(100, ErrorMessage = "Name cannot exceed 100 characters")]
    [MinLength(2, ErrorMessage = "Name must be at least 2 characters")]
    [RegularExpression(@"^[a-zA-Z\s\-\.\']+$", 
        ErrorMessage = "Name can only contain letters, spaces, hyphens, periods, and apostrophes")]
    public string CustomerName { get; set; } = string.Empty;
    
    [Required(ErrorMessage = "Shipping address is required")]
    [MaxLength(500, ErrorMessage = "Address cannot exceed 500 characters")]
    [MinLength(5, ErrorMessage = "Address must be at least 5 characters")]
    [RegularExpression(@"^[a-zA-Z0-9\s\-\.,#]+$", 
        ErrorMessage = "Address contains invalid characters")]
    public string ShippingAddress { get; set; } = string.Empty;
    
    [Required(ErrorMessage = "City is required")]
    [MaxLength(100, ErrorMessage = "City cannot exceed 100 characters")]
    [MinLength(2, ErrorMessage = "City must be at least 2 characters")]
    [RegularExpression(@"^[a-zA-Z\s\-\.\']+$", 
        ErrorMessage = "City can only contain letters, spaces, hyphens, periods, and apostrophes")]
    public string City { get; set; } = string.Empty;
    
    [Required(ErrorMessage = "State is required")]
    [MaxLength(50, ErrorMessage = "State cannot exceed 50 characters")]
    [MinLength(2, ErrorMessage = "State must be at least 2 characters")]
    [RegularExpression(@"^[a-zA-Z\s\-\.]+$", 
        ErrorMessage = "State can only contain letters, spaces, hyphens, and periods")]
    public string State { get; set; } = string.Empty;
    
    [Required(ErrorMessage = "ZIP code is required")]
    [MaxLength(20, ErrorMessage = "ZIP code cannot exceed 20 characters")]
    [RegularExpression(@"^[a-zA-Z0-9\s\-]+$", 
        ErrorMessage = "Please enter a valid ZIP/postal code")]
    public string ZipCode { get; set; } = string.Empty;
    
    [Required(ErrorMessage = "Country is required")]
    [MaxLength(50, ErrorMessage = "Country cannot exceed 50 characters")]
    [RegularExpression(@"^(US|CA|UK|AU)$", 
        ErrorMessage = "Please select a valid country")]
    public string Country { get; set; } = string.Empty;
    
    [Required(ErrorMessage = "Phone number is required")]
    [MaxLength(20, ErrorMessage = "Phone cannot exceed 20 characters")]
    [RegularExpression(@"^[\+]?[1-9][\d]{0,15}$", 
        ErrorMessage = "Please enter a valid phone number")]
    public string Phone { get; set; } = string.Empty;
    
    public List<OrderItemDto> Items { get; set; } = new List<OrderItemDto>();
}

public class OrderItemDto
{
    [Required(ErrorMessage = "Product ID is required")]
    public int ProductId { get; set; }
    
    [Required(ErrorMessage = "Quantity is required")]
    [Range(1, int.MaxValue, ErrorMessage = "Quantity must be at least 1")]
    public int Quantity { get; set; }
}

public class OrderResponseDto
{
    public int Id { get; set; }
    public string CustomerEmail { get; set; } = string.Empty;
    public string CustomerName { get; set; } = string.Empty;
    public string ShippingAddress { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string State { get; set; } = string.Empty;
    public string ZipCode { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public DateTime OrderDate { get; set; }
    public decimal TotalAmount { get; set; }
    public string Status { get; set; } = string.Empty;
    public string PaymentStatus { get; set; } = string.Empty;
    public DateTime? PaymentDate { get; set; }
    public List<OrderItemResponseDto> Items { get; set; } = new List<OrderItemResponseDto>();
    public int TotalItems { get; set; }
}

public class OrderItemResponseDto
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public string ProductSKU { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal TotalPrice { get; set; }
}

public class CancelOrderDto
{
    [Required(ErrorMessage = "Cancellation reason is required")]
    [MaxLength(500, ErrorMessage = "Reason cannot exceed 500 characters")]
    [MinLength(3, ErrorMessage = "Reason must be at least 3 characters")]
    public string Reason { get; set; } = string.Empty;
} 