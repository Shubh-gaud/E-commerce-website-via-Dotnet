using System.ComponentModel.DataAnnotations;

namespace backend.Models;

public class Product
{
    public int Id { get; set; }
    
    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;
    
    [MaxLength(500)]
    public string Description { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(50)]
    public string SKU { get; set; } = string.Empty;
    
    [Required]
    [Range(0, double.MaxValue)]
    public decimal Price { get; set; }
    
    [Required]
    [Range(0, int.MaxValue)]
    public int StockQuantity { get; set; }
    
    [Range(0, int.MaxValue)]
    public int ReorderLevel { get; set; } = 10;
    
    [Range(0, int.MaxValue)]
    public int MaxOrderQuantity { get; set; } = 999;
    
    public bool IsActive { get; set; } = true;
    
    [MaxLength(500)]
    public string ImageUrl { get; set; } = string.Empty;
    
    [MaxLength(100)]
    public string Category { get; set; } = string.Empty;
    
    public decimal Weight { get; set; } = 0;
    
    [MaxLength(50)]
    public string WeightUnit { get; set; } = "g";
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    
    // Navigation properties
    public virtual ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
    
    // Computed properties
    public bool IsLowStock => StockQuantity <= ReorderLevel;
    public bool IsOutOfStock => StockQuantity <= 0;
    public bool IsAvailable => IsActive && !IsOutOfStock;
} 