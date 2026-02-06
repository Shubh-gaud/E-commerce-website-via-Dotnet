using System.ComponentModel.DataAnnotations;

namespace backend.DTOs;

public class CreateProductDto
{
    [Required(ErrorMessage = "Product name is required")]
    [MaxLength(100, ErrorMessage = "Name cannot exceed 100 characters")]
    public string Name { get; set; } = string.Empty;
    
    [MaxLength(500, ErrorMessage = "Description cannot exceed 500 characters")]
    public string Description { get; set; } = string.Empty;
    
    [Required(ErrorMessage = "SKU is required")]
    [MaxLength(50, ErrorMessage = "SKU cannot exceed 50 characters")]
    public string SKU { get; set; } = string.Empty;
    
    [Required(ErrorMessage = "Price is required")]
    [Range(0.01, double.MaxValue, ErrorMessage = "Price must be greater than 0")]
    public decimal Price { get; set; }
    
    [Required(ErrorMessage = "Stock quantity is required")]
    [Range(0, int.MaxValue, ErrorMessage = "Stock quantity cannot be negative")]
    public int StockQuantity { get; set; }
    
    [Range(0, int.MaxValue, ErrorMessage = "Reorder level cannot be negative")]
    public int ReorderLevel { get; set; } = 10;
    
    [Range(1, int.MaxValue, ErrorMessage = "Max order quantity must be at least 1")]
    public int MaxOrderQuantity { get; set; } = 999;
    
    public bool IsActive { get; set; } = true;
    
    [MaxLength(500, ErrorMessage = "Image URL cannot exceed 500 characters")]
    public string ImageUrl { get; set; } = string.Empty;
    
    [MaxLength(100, ErrorMessage = "Category cannot exceed 100 characters")]
    public string Category { get; set; } = string.Empty;
    
    [Range(0, double.MaxValue, ErrorMessage = "Weight cannot be negative")]
    public decimal Weight { get; set; } = 0;
    
    [MaxLength(50, ErrorMessage = "Weight unit cannot exceed 50 characters")]
    public string WeightUnit { get; set; } = "g";
}

public class UpdateProductDto
{
    [Required(ErrorMessage = "Product name is required")]
    [MaxLength(100, ErrorMessage = "Name cannot exceed 100 characters")]
    public string Name { get; set; } = string.Empty;
    
    [MaxLength(500, ErrorMessage = "Description cannot exceed 500 characters")]
    public string Description { get; set; } = string.Empty;
    
    [Required(ErrorMessage = "Price is required")]
    [Range(0.01, double.MaxValue, ErrorMessage = "Price must be greater than 0")]
    public decimal Price { get; set; }
    
    [Required(ErrorMessage = "Stock quantity is required")]
    [Range(0, int.MaxValue, ErrorMessage = "Stock quantity cannot be negative")]
    public int StockQuantity { get; set; }
    
    [Range(0, int.MaxValue, ErrorMessage = "Reorder level cannot be negative")]
    public int ReorderLevel { get; set; } = 10;
    
    [Range(1, int.MaxValue, ErrorMessage = "Max order quantity must be at least 1")]
    public int MaxOrderQuantity { get; set; } = 999;
    
    public bool IsActive { get; set; } = true;
    
    [MaxLength(500, ErrorMessage = "Image URL cannot exceed 500 characters")]
    public string ImageUrl { get; set; } = string.Empty;
    
    [MaxLength(100, ErrorMessage = "Category cannot exceed 100 characters")]
    public string Category { get; set; } = string.Empty;
    
    [Range(0, double.MaxValue, ErrorMessage = "Weight cannot be negative")]  
    public decimal Weight { get; set; } = 0;
    
    [MaxLength(50, ErrorMessage = "Weight unit cannot exceed 50 characters")]
    public string WeightUnit { get; set; } = "g";
}

public class ProductResponseDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string SKU { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int StockQuantity { get; set; }
    public int ReorderLevel { get; set; }
    public int MaxOrderQuantity { get; set; }
    public bool IsActive { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public decimal Weight { get; set; }
    public string WeightUnit { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public bool IsLowStock { get; set; }
    public bool IsOutOfStock { get; set; }
    public bool IsAvailable { get; set; }
}

public class StockAdjustmentDto
{
    [Required(ErrorMessage = "Adjustment quantity is required")]
    public int AdjustmentQuantity { get; set; }
    
    [MaxLength(200, ErrorMessage = "Reason cannot exceed 200 characters")]
    public string Reason { get; set; } = string.Empty;
} 