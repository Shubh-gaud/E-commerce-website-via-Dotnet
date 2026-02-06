using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;
using backend.DTOs;
using backend.Services;
using System.ComponentModel.DataAnnotations;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrderController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly ILogger<OrderController> _logger;
    private readonly IEmailService _emailService;

    public OrderController(ApplicationDbContext context, ILogger<OrderController> logger, IEmailService emailService)
    {
        _context = context;
        _logger = logger;
        _emailService = emailService;
    }

    // POST: api/order
    [HttpPost]
    public async Task<ActionResult> CreateOrder(CreateOrderDto createOrderDto)
    {
        using var transaction = await _context.Database.BeginTransactionAsync();
        try
        {
            // Validate model state first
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
                    message = "Validation failed. Please correct the errors and try again.",
                    errors = errors
                });
            }

            // Additional business logic validation (DTO validation handles format validation)
            if (!IsValidCountry(createOrderDto.Country))
            {
                return BadRequest(new
                {
                    success = false,
                    message = "Invalid country selected.",
                    errors = new { Country = new[] { "Please select a valid country from the available options." } }
                });
            }

            // Validate order items
            if (!createOrderDto.Items.Any())
            {
                return BadRequest(new
                {
                    success = false,
                    message = "Order must contain at least one item.",
                    errors = new { Items = new[] { "At least one item is required" } }
                });
            }

            var orderItems = new List<OrderItem>();
            decimal totalAmount = 0;

            // Process each order item
            foreach (var itemDto in createOrderDto.Items)
            {
                var product = await _context.Products.FindAsync(itemDto.ProductId);
                if (product == null)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = $"Product with ID {itemDto.ProductId} was not found.",
                        errors = new { Items = new[] { $"Product {itemDto.ProductId} not found" } }
                    });
                }

                if (!product.IsAvailable)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = $"Product '{product.Name}' is not available for purchase.",
                        errors = new { Items = new[] { $"Product '{product.Name}' is not available" } }
                    });
                }

                if (itemDto.Quantity > product.StockQuantity)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = $"Insufficient stock for '{product.Name}'. Available: {product.StockQuantity}, Requested: {itemDto.Quantity}",
                        errors = new { Items = new[] { $"Insufficient stock for '{product.Name}'" } }
                    });
                }

                if (itemDto.Quantity > product.MaxOrderQuantity)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = $"Maximum order quantity for '{product.Name}' is {product.MaxOrderQuantity}.",
                        errors = new { Items = new[] { $"Exceeds max order quantity for '{product.Name}'" } }
                    });
                }

                // Create order item
                var orderItem = new OrderItem
                {
                    ProductId = product.Id,
                    Quantity = itemDto.Quantity,
                    UnitPrice = product.Price,
                    TotalPrice = product.Price * itemDto.Quantity
                };

                orderItems.Add(orderItem);
                totalAmount += orderItem.TotalPrice;

                // Reserve inventory
                product.StockQuantity -= itemDto.Quantity;
                product.UpdatedAt = DateTime.UtcNow;
            }

            // Create order with validated DTO data
            var order = new Order
            {
                CustomerEmail = createOrderDto.CustomerEmail,
                CustomerName = createOrderDto.CustomerName,
                ShippingAddress = createOrderDto.ShippingAddress,
                City = createOrderDto.City,
                State = createOrderDto.State,
                ZipCode = createOrderDto.ZipCode,
                Country = createOrderDto.Country.Trim().ToUpperInvariant(),
                Phone = createOrderDto.Phone,
                OrderDate = DateTime.UtcNow,
                TotalAmount = totalAmount,
                Status = "Pending"
            };

            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

            // Add order items
            foreach (var orderItem in orderItems)
            {
                orderItem.OrderId = order.Id;
            }
            _context.OrderItems.AddRange(orderItems);
            await _context.SaveChangesAsync();

            await transaction.CommitAsync();

            _logger.LogInformation("Order created successfully with ID: {OrderId}, Total Items: {ItemCount}, Total Amount: {TotalAmount}",
                order.Id, orderItems.Count, totalAmount);

            // Load the order with all related data for email
            var orderWithItems = await _context.Orders
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                .FirstOrDefaultAsync(o => o.Id == order.Id);

            // Send order confirmation email (don't block the response if email fails)
            if (orderWithItems != null)
            {
                try
                {
                    await _emailService.SendOrderConfirmationEmailAsync(orderWithItems);
                    _logger.LogInformation("Order confirmation email sent for Order {OrderId}", order.Id);
                }
                catch (Exception emailEx)
                {
                    _logger.LogError(emailEx, "Failed to send order confirmation email for Order {OrderId}", order.Id);
                    // Don't fail the order creation if email fails
                }
            }

            // Return success response
            return Ok(new
            {
                success = true,
                orderId = order.Id,
                totalAmount = totalAmount,
                totalItems = orderItems.Sum(oi => oi.Quantity),
                message = "Order placed successfully!"
            });
        }
        catch (ValidationException ex)
        {
            await transaction.RollbackAsync();
            _logger.LogWarning("Validation error creating order: {Error}", ex.Message);
            return BadRequest(new
            {
                success = false,
                message = "Validation error occurred.",
                errors = new { General = new[] { ex.Message } }
            });
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync();
            _logger.LogError(ex, "Error creating order");
            return StatusCode(500, new
            {
                success = false,
                message = "An error occurred while processing your order. Please try again."
            });
        }
    }

    private static bool IsValidCountry(string country)
    {
        var validCountries = new[] { "US", "CA", "UK", "AU" };
        return validCountries.Contains(country);
    }

    // GET: api/order
    [HttpGet]
    [Authorize(Policy = "AdminOnly")]
    public async Task<ActionResult<IEnumerable<OrderResponseDto>>> GetOrders()
    {
        try
        {
            var orders = await _context.Orders
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                .OrderByDescending(o => o.OrderDate)
                .ToListAsync();

            var orderDtos = orders.Select(o => new OrderResponseDto
            {
                Id = o.Id,
                CustomerEmail = o.CustomerEmail,
                CustomerName = o.CustomerName,
                ShippingAddress = o.ShippingAddress,
                City = o.City,
                State = o.State,
                ZipCode = o.ZipCode,
                Country = o.Country,
                Phone = o.Phone,
                OrderDate = o.OrderDate,
                TotalAmount = o.TotalAmount,
                Status = o.Status,
                PaymentStatus = o.PaymentStatus,
                PaymentDate = o.PaymentDate,
                TotalItems = o.TotalItems,
                Items = o.OrderItems.Select(oi => new OrderItemResponseDto
                {
                    Id = oi.Id,
                    ProductId = oi.ProductId,
                    ProductName = oi.Product.Name,
                    ProductSKU = oi.Product.SKU,
                    Quantity = oi.Quantity,
                    UnitPrice = oi.UnitPrice,
                    TotalPrice = oi.TotalPrice
                }).ToList()
            }).ToList();

            return Ok(orderDtos);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving orders");
            return StatusCode(500, new { success = false, message = "Error retrieving orders" });
        }
    }

    // GET: api/order/{id}
    [HttpGet("{id}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<ActionResult<OrderResponseDto>> GetOrder(int id)
    {
        try
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null)
            {
                return NotFound(new { success = false, message = "Order not found" });
            }

            var orderDto = new OrderResponseDto
            {
                Id = order.Id,
                CustomerEmail = order.CustomerEmail,
                CustomerName = order.CustomerName,
                ShippingAddress = order.ShippingAddress,
                City = order.City,
                State = order.State,
                ZipCode = order.ZipCode,
                Country = order.Country,
                Phone = order.Phone,
                OrderDate = order.OrderDate,
                TotalAmount = order.TotalAmount,
                Status = order.Status,
                PaymentStatus = order.PaymentStatus,
                PaymentDate = order.PaymentDate,
                TotalItems = order.TotalItems,
                Items = order.OrderItems.Select(oi => new OrderItemResponseDto
                {
                    Id = oi.Id,
                    ProductId = oi.ProductId,
                    ProductName = oi.Product.Name,
                    ProductSKU = oi.Product.SKU,
                    Quantity = oi.Quantity,
                    UnitPrice = oi.UnitPrice,
                    TotalPrice = oi.TotalPrice
                }).ToList()
            };

            return Ok(orderDto);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving order with ID: {OrderId}", id);
            return StatusCode(500, new { success = false, message = "Error retrieving order" });
        }
    }

    // POST: api/order/{id}/cancel
    [HttpPost("{id}/cancel")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<ActionResult> CancelOrder(int id, CancelOrderDto cancelDto)
    {
        using var transaction = await _context.Database.BeginTransactionAsync();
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

            var order = await _context.Orders
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null)
            {
                return NotFound(new { success = false, message = "Order not found" });
            }

            // Only allow cancelling pending or failed orders
            if (order.Status != "Pending" && order.PaymentStatus != "Failed" && order.PaymentStatus != "Pending")
            {
                return BadRequest(new { 
                    success = false, 
                    message = "Only pending or failed orders can be cancelled",
                    currentStatus = order.Status,
                    paymentStatus = order.PaymentStatus
                });
            }

            // Restore inventory for each order item
            foreach (var orderItem in order.OrderItems)
            {
                if (orderItem.Product != null)
                {
                    orderItem.Product.StockQuantity += orderItem.Quantity;
                    orderItem.Product.UpdatedAt = DateTime.UtcNow;
                }
            }

            // Update order status
            order.Status = "Cancelled";
            order.PaymentStatus = "Canceled";
            
            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            _logger.LogInformation("Order cancelled successfully with ID: {OrderId}, Reason: {Reason}", 
                id, cancelDto.Reason);

            // Send email notification
            try
            {
                await _emailService.SendOrderCancellationEmailAsync(order, cancelDto.Reason);
            }
            catch (Exception emailEx)
            {
                _logger.LogWarning(emailEx, "Failed to send cancellation email for Order {OrderId}", id);
                // Don't fail the cancellation if email fails
            }

            return Ok(new { 
                success = true, 
                message = "Order cancelled successfully and customer has been notified via email!" 
            });
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync();
            _logger.LogError(ex, "Error cancelling order with ID: {OrderId}", id);
            return StatusCode(500, new { 
                success = false, 
                message = "An error occurred while cancelling the order. Please try again." 
            });
        }
    }
} 