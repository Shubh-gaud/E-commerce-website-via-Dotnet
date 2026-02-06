using System.Net;
using System.Net.Mail;
using backend.Models;

namespace backend.Services;

public interface IEmailService
{
    Task<bool> SendOrderConfirmationEmailAsync(Order order);
    Task<bool> SendOrderCancellationEmailAsync(Order order, string reason);
}

public class EmailService : IEmailService
{
    private readonly ILogger<EmailService> _logger;
    private readonly IConfiguration _configuration;
    private readonly bool _useMockEmail;

    public EmailService(ILogger<EmailService> logger, IConfiguration configuration)
    {
        _logger = logger;
        _configuration = configuration;
        _useMockEmail = _configuration.GetValue<bool>("Email:UseMockEmail", false);
    }

    public async Task<bool> SendOrderConfirmationEmailAsync(Order order)
    {
        try
        {
            var subject = $"Order Confirmation #{order.Id} - Thank You for Your Purchase!";
            var emailContent = GenerateConfirmationEmailContent(order);
            
            if (_useMockEmail)
            {
                _logger.LogInformation("Order Confirmation Email - To: {Email}, Subject: {Subject}", 
                    order.CustomerEmail, subject);
                _logger.LogInformation("Email Content: {Content}", emailContent);
                return true;
            }

            return await SendEmailAsync(order.CustomerEmail, subject, emailContent);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send confirmation email for Order {OrderId}", order.Id);
            return false;
        }
    }

    public async Task<bool> SendOrderCancellationEmailAsync(Order order, string reason)
    {
        try
        {
            var subject = $"Order #{order.Id} Cancelled";
            var emailContent = GenerateCancellationEmailContent(order, reason);
            
            if (_useMockEmail)
            {
                _logger.LogInformation("Order Cancellation Email - To: {Email}, Subject: {Subject}", 
                    order.CustomerEmail, subject);
                _logger.LogInformation("Email Content: {Content}", emailContent);
                return true;
            }

            return await SendEmailAsync(order.CustomerEmail, subject, emailContent);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send cancellation email for Order {OrderId}", order.Id);
            return false;
        }
    }

    private async Task<bool> SendEmailAsync(string toEmail, string subject, string htmlContent)
    {
        try
        {
            var smtpServer = _configuration["Email:SmtpServer"];
            var port = _configuration.GetValue<int>("Email:Port");
            var fromAddress = _configuration["Email:FromAddress"];
            var fromName = _configuration["Email:FromName"];
            var username = _configuration["Email:Username"];
            var password = _configuration["Email:Password"];
            var enableSsl = _configuration.GetValue<bool>("Email:EnableSsl");

            if (string.IsNullOrEmpty(smtpServer) || string.IsNullOrEmpty(fromAddress))
            {
                _logger.LogWarning("Email configuration is incomplete. Cannot send email.");
                return false;
            }

            using var smtpClient = new SmtpClient(smtpServer)
            {
                Port = port,
                EnableSsl = enableSsl,
                DeliveryMethod = SmtpDeliveryMethod.Network,
                UseDefaultCredentials = false
            };

            if (!string.IsNullOrEmpty(username) && !string.IsNullOrEmpty(password))
            {
                smtpClient.Credentials = new NetworkCredential(username, password);
            }

            using var mailMessage = new MailMessage
            {
                From = new MailAddress(fromAddress, fromName),
                Subject = subject,
                Body = htmlContent,
                IsBodyHtml = true
            };

            mailMessage.To.Add(toEmail);

            await smtpClient.SendMailAsync(mailMessage);
            _logger.LogInformation("Email sent successfully to {Email} with subject: {Subject}", toEmail, subject);
            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send email to {Email}", toEmail);
            return false;
        }
    }

    private string GenerateConfirmationEmailContent(Order order)
    {
        var orderItems = string.Join("", order.OrderItems.Select(item => $@"
            <tr>
                <td style='padding: 10px; border-bottom: 1px solid #eee;'>
                    <div>
                        <strong style='color: #333;'>{item.Product.Name}</strong>
                        <div style='font-size: 12px; color: #666;'>SKU: {item.Product.SKU}</div>
                    </div>
                </td>
                <td style='padding: 10px; border-bottom: 1px solid #eee; text-align: center;'>{item.Quantity}</td>
                <td style='padding: 10px; border-bottom: 1px solid #eee; text-align: right;'>${item.UnitPrice:F2}</td>
                <td style='padding: 10px; border-bottom: 1px solid #eee; text-align: right; font-weight: bold;'>${item.TotalPrice:F2}</td>
            </tr>"));

        return $@"
            <html>
            <body style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;'>
                <div style='background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; text-align: center;'>
                    <h1 style='color: white; margin: 0;'>CREAX</h1>
                </div>
                
                <div style='padding: 30px; background-color: #f8f9fa;'>
                    <h2 style='color: #333;'>Thank You for Your Order!</h2>
                    
                    <p style='color: #555; font-size: 16px;'>
                        Dear {order.CustomerName},
                    </p>
                    
                    <p style='color: #555; font-size: 16px;'>
                        Thank you for your purchase! We've received your order and are processing it now.
                    </p>
                    
                    <div style='background: white; padding: 20px; border-radius: 8px; margin: 20px 0;'>
                        <h3 style='color: #333; margin-top: 0;'>Order Details</h3>
                        <p><strong>Order ID:</strong> #{order.Id}</p>
                        <p><strong>Order Date:</strong> {order.OrderDate:MMM dd, yyyy}</p>
                        <p><strong>Payment Status:</strong> {order.PaymentStatus}</p>
                        
                        <h4 style='color: #333; margin-top: 20px;'>Items Ordered:</h4>
                        <table style='width: 100%; border-collapse: collapse;'>
                            <thead>
                                <tr style='background-color: #f8f9fa;'>
                                    <th style='padding: 10px; text-align: left; border-bottom: 2px solid #ddd;'>Product</th>
                                    <th style='padding: 10px; text-align: center; border-bottom: 2px solid #ddd;'>Qty</th>
                                    <th style='padding: 10px; text-align: right; border-bottom: 2px solid #ddd;'>Price</th>
                                    <th style='padding: 10px; text-align: right; border-bottom: 2px solid #ddd;'>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orderItems}
                            </tbody>
                        </table>
                        
                        <div style='margin-top: 20px; padding-top: 20px; border-top: 2px solid #ddd;'>
                            <div style='text-align: right;'>
                                <p style='margin: 5px 0; font-size: 18px;'><strong>Total: ${order.TotalAmount:F2}</strong></p>
                            </div>
                        </div>
                    </div>
                    
                    <div style='background: white; padding: 20px; border-radius: 8px; margin: 20px 0;'>
                        <h4 style='color: #333; margin-top: 0;'>Shipping Address</h4>
                        <p style='margin: 5px 0;'>{order.CustomerName}</p>
                        <p style='margin: 5px 0;'>{order.ShippingAddress}</p>
                        <p style='margin: 5px 0;'>{order.City}, {order.State} {order.ZipCode}</p>
                        <p style='margin: 5px 0;'>{order.Country}</p>
                        <p style='margin: 5px 0;'>Phone: {order.Phone}</p>
                    </div>
                    
                    <div style='background: #e3f2fd; padding: 15px; border-radius: 8px; margin: 20px 0;'>
                        <p style='color: #1976d2; margin: 0; font-weight: bold;'>
                            📦 What's Next?
                        </p>
                        <p style='color: #1976d2; margin: 5px 0 0 0;'>
                            We'll send you another email with tracking information once your order ships. Orders typically ship within 1-2 business days.
                        </p>
                    </div>
                    
                    <p style='color: #555; font-size: 16px;'>
                        If you have any questions about your order, please don't hesitate to contact our support team.
                    </p>
                    
                    <div style='text-align: center; margin-top: 30px;'>
                        <a href='http://localhost:5173' style='background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; font-weight: bold;'>
                            Continue Shopping
                        </a>
                    </div>
                </div>
                
                <div style='background: #333; color: white; padding: 20px; text-align: center; font-size: 14px;'>
                    <p style='margin: 0;'>Thank you for choosing CREAX</p>
                    <p style='margin: 5px 0 0 0; color: #ccc;'>This is an automated email. Please do not reply.</p>
                </div>
            </body>
            </html>";
    }

    private string GenerateCancellationEmailContent(Order order, string reason)
    {
        return $@"
            <html>
            <body style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;'>
                <div style='background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; text-align: center;'>
                    <h1 style='color: white; margin: 0;'>CREAX</h1>
                </div>
                
                <div style='padding: 30px; background-color: #f8f9fa;'>
                    <h2 style='color: #333;'>Order Cancellation Notice</h2>
                    
                    <p style='color: #555; font-size: 16px;'>
                        Dear {order.CustomerName},
                    </p>
                    
                    <p style='color: #555; font-size: 16px;'>
                        We regret to inform you that your order has been cancelled.
                    </p>
                    
                    <div style='background: white; padding: 20px; border-radius: 8px; margin: 20px 0;'>
                        <h3 style='color: #333; margin-top: 0;'>Order Details</h3>
                        <p><strong>Order ID:</strong> #{order.Id}</p>
                        <p><strong>Order Date:</strong> {order.OrderDate:MMM dd, yyyy}</p>
                        <p><strong>Total Amount:</strong> ${order.TotalAmount:F2}</p>
                        <p><strong>Cancellation Reason:</strong> {reason}</p>
                    </div>
                    
                    <p style='color: #555; font-size: 16px;'>
                        If payment was already processed, a refund will be issued to your original payment method within 5-7 business days.
                    </p>
                    
                    <div style='background: #e3f2fd; padding: 15px; border-radius: 8px; margin: 20px 0;'>
                        <p style='color: #1976d2; margin: 0; font-weight: bold;'>
                            💡 Want to try ordering again?
                        </p>
                        <p style='color: #1976d2; margin: 5px 0 0 0;'>
                            Visit our store to browse our products and place a new order anytime!
                        </p>
                    </div>
                    
                    <p style='color: #555; font-size: 16px;'>
                        If you have any questions or concerns, please don't hesitate to contact our support team.
                    </p>
                    
                    <div style='text-align: center; margin-top: 30px;'>
                        <a href='http://localhost:5173' style='background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; font-weight: bold;'>
                            Shop Again
                        </a>
                    </div>
                </div>
                
                <div style='background: #333; color: white; padding: 20px; text-align: center; font-size: 14px;'>
                    <p style='margin: 0;'>Thank you for choosing CREAX</p>
                    <p style='margin: 5px 0 0 0; color: #ccc;'>This is an automated email. Please do not reply.</p>
                </div>
            </body>
            </html>";
    }
} 