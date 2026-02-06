using backend.Data;
using backend.Models;

namespace backend.Services
{
    public class DataSeeder
    {
        private readonly ApplicationDbContext _context;

        public DataSeeder(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task SeedAsync()
        {
            // Check if data already exists
            if (_context.Products.Any())
                return;

            var products = new List<Product>
            {
                new Product
                {
                    Name = "CREAX Energy Drink - Original",
                    Description = "The original CREAX energy drink with a powerful blend of caffeine, taurine, and B-vitamins. Perfect for boosting your energy and focus.",
                    Price = 2.99m,
                    StockQuantity = 100,
                    MaxOrderQuantity = 24,
                    Category = "Energy Drinks",
                    ImageUrl = "/CREAX-frontlabel.png",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow
                },
                new Product
                {
                    Name = "CREAX Energy Drink - Sugar Free",
                    Description = "All the energy without the sugar. CREAX Sugar Free delivers the same powerful boost with zero calories.",
                    Price = 3.29m,
                    StockQuantity = 75,
                    MaxOrderQuantity = 24,
                    Category = "Energy Drinks",
                    ImageUrl = "/CREAX-backlabel.png",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow
                },
                new Product
                {
                    Name = "CREAX Energy 12-Pack",
                    Description = "Stock up and save with our 12-pack of CREAX Original energy drinks. Perfect for sharing or keeping at home.",
                    Price = 29.99m,
                    StockQuantity = 25,
                    MaxOrderQuantity = 5,
                    Category = "Bulk Packs",
                    ImageUrl = "/CREAX-frontlabel.png",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow
                },
                new Product
                {
                    Name = "CREAX Mixed Variety 6-Pack",
                    Description = "Try both flavors with our variety pack - 3 Original and 3 Sugar Free CREAX energy drinks.",
                    Price = 17.99m,
                    StockQuantity = 40,
                    MaxOrderQuantity = 10,
                    Category = "Variety Packs",
                    ImageUrl = "/CREAX-frontlabel.png",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow
                },
                new Product
                {
                    Name = "CREAX Premium Energy - Limited Edition",
                    Description = "Our premium limited edition formula with enhanced ingredients including guarana, ginseng, and natural flavors.",
                    Price = 4.99m,
                    StockQuantity = 20,
                    MaxOrderQuantity = 12,
                    Category = "Premium",
                    ImageUrl = "/CREAX-backlabel.png",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow
                }
            };

            _context.Products.AddRange(products);
            await _context.SaveChangesAsync();
        }
    }
} 