using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;
using backend.DTOs;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly ILogger<ProductController> _logger;

    public ProductController(ApplicationDbContext context, ILogger<ProductController> logger)
    {
        _context = context;
        _logger = logger;
    }

    // GET: api/product
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ProductResponseDto>>> GetProducts(
        [FromQuery] bool includeInactive = false,
        [FromQuery] string? category = null,
        [FromQuery] bool lowStockOnly = false)
    {
        try
        {
            var query = _context.Products.AsQueryable();

            if (!includeInactive)
                query = query.Where(p => p.IsActive);

            if (!string.IsNullOrEmpty(category))
                query = query.Where(p => p.Category.ToLower() == category.ToLower());

            if (lowStockOnly)
                query = query.Where(p => p.StockQuantity <= p.ReorderLevel);

            var products = await query.OrderBy(p => p.Name).ToListAsync();

            var productDtos = products.Select(p => new ProductResponseDto
            {
                Id = p.Id,
                Name = p.Name,
                Description = p.Description,
                SKU = p.SKU,
                Price = p.Price,
                StockQuantity = p.StockQuantity,
                ReorderLevel = p.ReorderLevel,
                MaxOrderQuantity = p.MaxOrderQuantity,
                IsActive = p.IsActive,
                ImageUrl = p.ImageUrl,
                Category = p.Category,
                Weight = p.Weight,
                WeightUnit = p.WeightUnit,
                CreatedAt = p.CreatedAt,
                UpdatedAt = p.UpdatedAt,
                IsLowStock = p.IsLowStock,
                IsOutOfStock = p.IsOutOfStock,
                IsAvailable = p.IsAvailable
            }).ToList();

            return Ok(productDtos);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving products");
            return StatusCode(500, new { success = false, message = "Error retrieving products" });
        }
    }

    // GET: api/product/{id}
    [HttpGet("{id}")]
    public async Task<ActionResult<ProductResponseDto>> GetProduct(int id)
    {
        try
        {
            var product = await _context.Products.FindAsync(id);

            if (product == null)
            {
                return NotFound(new { success = false, message = "Product not found" });
            }

            var productDto = new ProductResponseDto
            {
                Id = product.Id,
                Name = product.Name,
                Description = product.Description,
                SKU = product.SKU,
                Price = product.Price,
                StockQuantity = product.StockQuantity,
                ReorderLevel = product.ReorderLevel,
                MaxOrderQuantity = product.MaxOrderQuantity,
                IsActive = product.IsActive,
                ImageUrl = product.ImageUrl,
                Category = product.Category,
                Weight = product.Weight,
                WeightUnit = product.WeightUnit,
                CreatedAt = product.CreatedAt,
                UpdatedAt = product.UpdatedAt,
                IsLowStock = product.IsLowStock,
                IsOutOfStock = product.IsOutOfStock,
                IsAvailable = product.IsAvailable
            };

            return Ok(productDto);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving product with ID: {ProductId}", id);
            return StatusCode(500, new { success = false, message = "Error retrieving product" });
        }
    }

    // POST: api/product
    [HttpPost]
    [Authorize(Policy = "AdminOnly")]
    public async Task<ActionResult<ProductResponseDto>> CreateProduct(CreateProductDto createProductDto)
    {
        try
        {
            if (!ModelState.IsValid)
            {
                var errors = ModelState
                    .Where(x => x.Value.Errors.Count > 0)
                    .ToDictionary(
                        kvp => kvp.Key,
                        kvp => kvp.Value.Errors.Select(e => e.ErrorMessage).ToArray()
                    );

                return BadRequest(new
                {
                    success = false,
                    message = "Validation failed",
                    errors = errors
                });
            }

            // Check if SKU already exists
            if (await _context.Products.AnyAsync(p => p.SKU == createProductDto.SKU))
            {
                return BadRequest(new
                {
                    success = false,
                    message = "A product with this SKU already exists",
                    errors = new { SKU = new[] { "SKU must be unique" } }
                });
            }

            var product = new Product
            {
                Name = createProductDto.Name,
                Description = createProductDto.Description,
                SKU = createProductDto.SKU,
                Price = createProductDto.Price,
                StockQuantity = createProductDto.StockQuantity,
                ReorderLevel = createProductDto.ReorderLevel,
                MaxOrderQuantity = createProductDto.MaxOrderQuantity,
                IsActive = createProductDto.IsActive,
                ImageUrl = createProductDto.ImageUrl,
                Category = createProductDto.Category,
                Weight = createProductDto.Weight,
                WeightUnit = createProductDto.WeightUnit,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Products.Add(product);
            await _context.SaveChangesAsync();

            _logger.LogInformation("Product created successfully with ID: {ProductId}", product.Id);

            var productDto = new ProductResponseDto
            {
                Id = product.Id,
                Name = product.Name,
                Description = product.Description,
                SKU = product.SKU,
                Price = product.Price,
                StockQuantity = product.StockQuantity,
                ReorderLevel = product.ReorderLevel,
                MaxOrderQuantity = product.MaxOrderQuantity,
                IsActive = product.IsActive,
                ImageUrl = product.ImageUrl,
                Category = product.Category,
                Weight = product.Weight,
                WeightUnit = product.WeightUnit,
                CreatedAt = product.CreatedAt,
                UpdatedAt = product.UpdatedAt,
                IsLowStock = product.IsLowStock,
                IsOutOfStock = product.IsOutOfStock,
                IsAvailable = product.IsAvailable
            };

            return CreatedAtAction(nameof(GetProduct), new { id = product.Id }, productDto);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating product");
            return StatusCode(500, new { success = false, message = "Error creating product" });
        }
    }

    // PUT: api/product/{id}
    [HttpPut("{id}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<ActionResult> UpdateProduct(int id, UpdateProductDto updateProductDto)
    {
        try
        {
            if (!ModelState.IsValid)
            {
                var errors = ModelState
                    .Where(x => x.Value.Errors.Count > 0)
                    .ToDictionary(
                        kvp => kvp.Key,
                        kvp => kvp.Value.Errors.Select(e => e.ErrorMessage).ToArray()
                    );

                return BadRequest(new
                {
                    success = false,
                    message = "Validation failed",
                    errors = errors
                });
            }

            var product = await _context.Products.FindAsync(id);
            if (product == null)
            {
                return NotFound(new { success = false, message = "Product not found" });
            }

            // Update product properties
            product.Name = updateProductDto.Name;
            product.Description = updateProductDto.Description;
            product.Price = updateProductDto.Price;
            product.StockQuantity = updateProductDto.StockQuantity;
            product.ReorderLevel = updateProductDto.ReorderLevel;
            product.MaxOrderQuantity = updateProductDto.MaxOrderQuantity;
            product.IsActive = updateProductDto.IsActive;
            product.ImageUrl = updateProductDto.ImageUrl;
            product.Category = updateProductDto.Category;
            product.Weight = updateProductDto.Weight;
            product.WeightUnit = updateProductDto.WeightUnit;
            product.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            _logger.LogInformation("Product updated successfully with ID: {ProductId}", id);

            return Ok(new { success = true, message = "Product updated successfully" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating product with ID: {ProductId}", id);
            return StatusCode(500, new { success = false, message = "Error updating product" });
        }
    }

    // DELETE: api/product/{id}
    [HttpDelete("{id}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<ActionResult> DeleteProduct(int id)
    {
        try
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null)
            {
                return NotFound(new { success = false, message = "Product not found" });
            }

            // Check if product has associated orders
            var hasOrders = await _context.OrderItems.AnyAsync(oi => oi.ProductId == id);
            if (hasOrders)
            {
                // Soft delete - just deactivate the product
                product.IsActive = false;
                product.UpdatedAt = DateTime.UtcNow;
                await _context.SaveChangesAsync();

                _logger.LogInformation("Product soft-deleted (deactivated) with ID: {ProductId}", id);
                return Ok(new { success = true, message = "Product deactivated successfully" });
            }
            else
            {
                // Hard delete if no orders exist
                _context.Products.Remove(product);
                await _context.SaveChangesAsync();

                _logger.LogInformation("Product hard-deleted with ID: {ProductId}", id);
                return Ok(new { success = true, message = "Product deleted successfully" });
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting product with ID: {ProductId}", id);
            return StatusCode(500, new { success = false, message = "Error deleting product" });
        }
    }

    // POST: api/product/{id}/adjust-stock
    [HttpPost("{id}/adjust-stock")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<ActionResult> AdjustStock(int id, StockAdjustmentDto adjustmentDto)
    {
        try
        {
            if (!ModelState.IsValid)
            {
                var errors = ModelState
                    .Where(x => x.Value.Errors.Count > 0)
                    .ToDictionary(
                        kvp => kvp.Key,
                        kvp => kvp.Value.Errors.Select(e => e.ErrorMessage).ToArray()
                    );

                return BadRequest(new
                {
                    success = false,
                    message = "Validation failed",
                    errors = errors
                });
            }

            var product = await _context.Products.FindAsync(id);
            if (product == null)
            {
                return NotFound(new { success = false, message = "Product not found" });
            }

            var newStockQuantity = product.StockQuantity + adjustmentDto.AdjustmentQuantity;
            if (newStockQuantity < 0)
            {
                return BadRequest(new
                {
                    success = false,
                    message = "Stock adjustment would result in negative inventory",
                    currentStock = product.StockQuantity,
                    adjustmentRequested = adjustmentDto.AdjustmentQuantity
                });
            }

            var oldQuantity = product.StockQuantity;
            product.StockQuantity = newStockQuantity;
            product.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            _logger.LogInformation("Stock adjusted for product {ProductId}: {OldQuantity} -> {NewQuantity} (Adjustment: {Adjustment}, Reason: {Reason})",
                id, oldQuantity, newStockQuantity, adjustmentDto.AdjustmentQuantity, adjustmentDto.Reason);

            return Ok(new
            {
                success = true,
                message = "Stock adjusted successfully",
                oldQuantity = oldQuantity,
                newQuantity = newStockQuantity,
                adjustment = adjustmentDto.AdjustmentQuantity,
                reason = adjustmentDto.Reason
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error adjusting stock for product with ID: {ProductId}", id);
            return StatusCode(500, new { success = false, message = "Error adjusting stock" });
        }
    }

    // GET: api/product/categories
    [HttpGet("categories")]
    public async Task<ActionResult<IEnumerable<string>>> GetCategories()
    {
        try
        {
            var categories = await _context.Products
                .Where(p => !string.IsNullOrEmpty(p.Category))
                .Select(p => p.Category)
                .Distinct()
                .OrderBy(c => c)
                .ToListAsync();

            return Ok(categories);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving product categories");
            return StatusCode(500, new { success = false, message = "Error retrieving categories" });
        }
    }

    // GET: api/product/low-stock
    [HttpGet("low-stock")]
    public async Task<ActionResult<IEnumerable<ProductResponseDto>>> GetLowStockProducts()
    {
        try
        {
            var products = await _context.Products
                .Where(p => p.IsActive && p.StockQuantity <= p.ReorderLevel)
                .OrderBy(p => p.StockQuantity)
                .ToListAsync();

            var productDtos = products.Select(p => new ProductResponseDto
            {
                Id = p.Id,
                Name = p.Name,
                Description = p.Description,
                SKU = p.SKU,
                Price = p.Price,
                StockQuantity = p.StockQuantity,
                ReorderLevel = p.ReorderLevel,
                MaxOrderQuantity = p.MaxOrderQuantity,
                IsActive = p.IsActive,
                ImageUrl = p.ImageUrl,
                Category = p.Category,
                Weight = p.Weight,
                WeightUnit = p.WeightUnit,
                CreatedAt = p.CreatedAt,
                UpdatedAt = p.UpdatedAt,
                IsLowStock = p.IsLowStock,
                IsOutOfStock = p.IsOutOfStock,
                IsAvailable = p.IsAvailable
            }).ToList();

            return Ok(productDtos);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving low stock products");
            return StatusCode(500, new { success = false, message = "Error retrieving low stock products" });
        }
    }
} 