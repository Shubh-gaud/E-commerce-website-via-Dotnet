import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Truck, CheckCircle, ArrowLeft, ShoppingCart, AlertCircle, CreditCard } from 'lucide-react';
import '@fontsource/orbitron/700.css';
import { orderApi } from '../api/orderApi';
import { productApi } from '../api/productApi';
import { validateForm, sanitizeFormData, Validators, InputSanitizer } from '../utils/validation';
import PaymentForm from '../components/PaymentForm';

const Checkout = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [error, setError] = useState('');
  const [orderId, setOrderId] = useState(null);
  const [orderTotal, setOrderTotal] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [products, setProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'US'
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Get product ID from URL parameters
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('product');
    loadProducts(productId);
  }, []);

  const loadProducts = async (selectedProductId = null) => {
    try {
      const data = await productApi.getAllProducts();
      setProducts(data);
      
      if (selectedProductId) {
        const product = data.find(p => p.id === parseInt(selectedProductId));
        if (product && product.isAvailable) {
          setSelectedProduct(product);
          setQuantity(1); // Ensure quantity is set to 1 when product is pre-selected
        }
      } else if (data.length > 0) {
        // Default to first available product
        const firstAvailable = data.find(p => p.isAvailable);
        if (firstAvailable) {
          setSelectedProduct(firstAvailable);
        }
      }
    } catch (err) {
      setError('Failed to load products. Please try again.');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Sanitize input based on field type
    let sanitizedValue = value;
    switch (name) {
      case 'firstName':
      case 'lastName':
      case 'city':
      case 'state':
        sanitizedValue = value.replace(/[^a-zA-Z\s\-\.']/g, '');
        break;
      case 'email':
        sanitizedValue = value.replace(/[^\w@.-]/g, '');
        break;
      case 'phone':
        sanitizedValue = value.replace(/[^\d\s\-\(\)\+]/g, '');
        break;
      case 'address':
        sanitizedValue = value.replace(/[^a-zA-Z0-9\s\-\.,#]/g, '');
        break;
      case 'zipCode':
        sanitizedValue = value.replace(/[^a-zA-Z0-9\s\-]/g, '');
        break;
      default:
        sanitizedValue = value;
    }
    
    setFormData({
      ...formData,
      [name]: sanitizedValue
    });
    
    // Clear general error when user starts typing
    if (error) setError('');
    
    // Real-time validation for touched fields
    if (touched[name]) {
      validateField(name, sanitizedValue);
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched({ ...touched, [name]: true });
    validateField(name, value);
  };

  const validateField = (fieldName, value) => {
    let validation;
    
    switch (fieldName) {
      case 'firstName':
      case 'lastName':
        validation = Validators.name(value);
        break;
      case 'email':
        validation = Validators.email(value);
        break;
      case 'phone':
        validation = Validators.phone(value);
        break;
      case 'address':
        validation = Validators.address(value);
        break;
      case 'city':
        validation = Validators.city(value);
        break;
      case 'state':
        validation = Validators.state(value);
        break;
      case 'zipCode':
        validation = Validators.zipCode(value);
        break;
      case 'country':
        validation = Validators.country(value);
        break;
      default:
        validation = { isValid: true, errors: [] };
    }
    
    setFieldErrors(prev => ({
      ...prev,
      [fieldName]: validation.errors.length > 0 ? validation.errors[0] : null
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (isProcessing) return;

    if (!selectedProduct) {
      setError('Please select a product to continue.');
      return;
    }
    
    setIsProcessing(true);
    setError('');
    setFieldErrors({});
    
    try {
      // Sanitize form data
      const sanitizedData = sanitizeFormData(formData);
      
      // Sanitize and validate quantity
      const sanitizedQuantity = InputSanitizer.sanitizeQuantity(quantity, 100);
      const quantityValidation = Validators.quantity(sanitizedQuantity, 100);
      
      if (!quantityValidation.isValid) {
        setError(`Invalid quantity: ${quantityValidation.errors.join(', ')}`);
        return;
      }
      
      // Check product-specific constraints
      const productMaxAllowed = Math.min(selectedProduct.maxOrderQuantity, selectedProduct.stockQuantity);
      if (sanitizedQuantity > productMaxAllowed) {
        setError(`Sorry, only ${productMaxAllowed} items are available for this product. Please adjust your quantity.`);
        return;
      }
      
      // Validate entire form
      const validation = validateForm(sanitizedData);
      
      if (!validation.isValid) {
        // Convert validation results to field errors
        const errors = {};
        Object.keys(validation.results).forEach(field => {
          const result = validation.results[field];
          if (!result.isValid && result.errors.length > 0) {
            errors[field] = result.errors[0];
          }
        });
        
        setFieldErrors(errors);
        setError('Please correct the errors below and try again.');
        return;
      }
      
      // Prepare order data for backend with items
      const orderData = {
        customerEmail: sanitizedData.email,
        customerName: `${sanitizedData.firstName} ${sanitizedData.lastName}`.trim(),
        shippingAddress: sanitizedData.address,
        city: sanitizedData.city,
        state: sanitizedData.state,
        zipCode: sanitizedData.zipCode,
        country: sanitizedData.country,
        phone: sanitizedData.phone,
        items: [
          {
            productId: selectedProduct.id,
            quantity: sanitizedQuantity
          }
        ]
      };

      // Create the order via API
      const response = await orderApi.createOrder(orderData);
      
      // Success - store order ID and show payment form
      setOrderId(response.orderId);
      setOrderTotal(productPrice * sanitizedQuantity);
      setShowPayment(true);
      
    } catch (err) {
      // Handle backend validation errors
      if (err.response && err.response.data && err.response.data.errors) {
        const backendErrors = err.response.data.errors;
        const mappedErrors = {};
        
        // Map backend field names to frontend field names
        Object.keys(backendErrors).forEach(key => {
          let frontendKey = key;
          if (key === 'CustomerEmail') frontendKey = 'email';
          else if (key === 'CustomerName') {
            mappedErrors['firstName'] = backendErrors[key][0];
            mappedErrors['lastName'] = backendErrors[key][0];
            return;
          }
          else if (key === 'ShippingAddress') frontendKey = 'address';
          else if (key === 'City') frontendKey = 'city';
          else if (key === 'State') frontendKey = 'state';
          else if (key === 'ZipCode') frontendKey = 'zipCode';
          else if (key === 'Country') frontendKey = 'country';
          else if (key === 'Phone') frontendKey = 'phone';
          
          if (backendErrors[key] && backendErrors[key].length > 0) {
            mappedErrors[frontendKey] = backendErrors[key][0];
          }
        });
        
        setFieldErrors(mappedErrors);
        setError(err.response.data.message || 'Validation failed. Please correct the errors below.');
      } else {
        setError(
          err.response?.data?.message || 
          err.message || 
          'Failed to process your order. Please try again.'
        );
      }
    } finally {
      setIsProcessing(false);
    }
  };

  // Payment success handler
  const handlePaymentSuccess = (paymentIntent) => {
    setShowPayment(false);
    setIsCompleted(true);
  };

  // Payment error handler
  const handlePaymentError = (error) => {
    setError(`Payment failed: ${error}`);
  };

  // Helper function to render input field with validation
  const renderInputField = (name, label, type = 'text', placeholder = '', additionalProps = {}) => {
    const hasError = fieldErrors[name];
    const isTouched = touched[name];
    
    return (
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          {label}
        </label>
        <input
          type={type}
          name={name}
          value={formData[name]}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder={placeholder}
          className={`w-full px-4 py-3 bg-white/10 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-400 backdrop-blur-sm transition-all duration-200 ${
            hasError && isTouched 
              ? 'border-red-400 focus:ring-red-500' 
              : 'border-white/20'
          }`}
          {...additionalProps}
        />
        {hasError && isTouched && (
          <div className="flex items-center gap-1 mt-1">
            <AlertCircle size={16} className="text-red-400" />
            <p className="text-sm text-red-400">{hasError}</p>
          </div>
        )}
      </div>
    );
  };

  // Dynamic product pricing
  const productPrice = selectedProduct?.price || 0;
  const shipping = 0; // Free shipping
  const numQuantity = parseInt(quantity) || 1; // Default to 1 if invalid
  const total = productPrice * numQuantity;

  // Loading state
  if (!products.length && !error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading products...</p>
        </div>
      </div>
    );
  }

  // Show payment form after order creation
  if (showPayment && orderId) {
    return (
      <div className="relative w-full min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 pt-24 pb-16">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-40" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}></div>
        
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8"
          >
            <Link to="/" className="inline-flex items-center text-blue-300 hover:text-blue-200 mb-4 transition-colors duration-200">
              <ArrowLeft size={20} className="mr-2" />
              Back to Home
            </Link>
            <h1 className="text-4xl lg:text-5xl font-bold text-white mb-2" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              Complete Payment
            </h1>
            <p className="text-gray-300">
              Order #{orderId} created successfully. Complete your payment to finish your purchase.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-8 shadow-2xl"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center border border-green-400/20">
                <CreditCard size={20} className="text-green-300" />
              </div>
              <h2 className="text-xl font-semibold text-white">
                Secure Payment
              </h2>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-500/20 border border-red-400/30 rounded-lg">
                <p className="text-red-300">{error}</p>
              </div>
            )}

            <PaymentForm
              orderId={orderId}
              amount={orderTotal}
              onPaymentSuccess={handlePaymentSuccess}
              onPaymentError={handlePaymentError}
            />
          </motion.div>
        </div>
      </div>
    );
  }

  if (isCompleted) {
    return (
      <div className="relative w-full min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 pt-24">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-40" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}></div>
        
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="text-center py-16"
          >
            <div className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-400/20">
              <CheckCircle size={48} className="text-green-400" />
            </div>
            <h1 className="text-4xl font-bold text-white mb-4" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              Payment Successful!
            </h1>
            <p className="text-lg text-gray-300 mb-4 max-w-md mx-auto">
              Thank you for your purchase! Your order has been confirmed and will be processed shortly.
            </p>
            {orderId && (
              <p className="text-sm text-blue-300 mb-8">
                Order ID: #{orderId}
              </p>
            )}
            <p className="text-lg text-gray-300 mb-8 max-w-md mx-auto">
              You will receive a confirmation email with tracking information once your order ships.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/" className="px-8 py-4 rounded-xl font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
                Back to Home
              </Link>
              <Link to="/products" className="px-8 py-4 rounded-xl font-bold text-white bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
                Continue Shopping
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 pt-24 pb-16">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-40" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
      }}></div>
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <Link to="/" className="inline-flex items-center text-blue-300 hover:text-blue-200 mb-4 transition-colors duration-200">
            <ArrowLeft size={20} className="mr-2" />
            Back to Home
          </Link>
          <h1 className="text-4xl lg:text-5xl font-bold text-white mb-2" style={{ fontFamily: 'Orbitron, sans-serif' }}>
            Order CREAX
          </h1>
          <p className="text-gray-300">
            Submit your order request - we'll contact you with payment details
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Order Form */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Shipping Information */}
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-6 shadow-2xl">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-blue-500/20 rounded-full flex items-center justify-center border border-blue-400/20">
                      <Truck size={20} className="text-blue-300" />
                    </div>
                    <h2 className="text-xl font-semibold text-white">
                      Shipping Information
                    </h2>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    {renderInputField('firstName', 'First Name', 'text', 'Enter your first name', { required: true, maxLength: 100 })}
                    {renderInputField('lastName', 'Last Name', 'text', 'Enter your last name', { required: true, maxLength: 100 })}
                    {renderInputField('email', 'Email', 'email', 'your@email.com', { required: true, maxLength: 100 })}
                    {renderInputField('phone', 'Phone', 'tel', '+1 (555) 123-4567', { required: true, maxLength: 20 })}
                    <div className="md:col-span-2">
                      {renderInputField('address', 'Address', 'text', '123 Main Street', { required: true, maxLength: 500 })}
                    </div>
                    {renderInputField('city', 'City', 'text', 'New York', { required: true, maxLength: 100 })}
                    {renderInputField('state', 'State', 'text', 'NY', { required: true, maxLength: 50 })}
                    {renderInputField('zipCode', 'ZIP Code', 'text', '10001', { required: true, maxLength: 20 })}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Country
                      </label>
                      <select
                        name="country"
                        value={formData.country}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={`w-full px-4 py-3 bg-white/10 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white backdrop-blur-sm transition-all duration-200 ${
                          fieldErrors.country && touched.country 
                            ? 'border-red-400 focus:ring-red-500' 
                            : 'border-white/20'
                        }`}
                      >
                        <option value="US" className="bg-slate-800 text-white">United States</option>
                        <option value="CA" className="bg-slate-800 text-white">Canada</option>
                        <option value="UK" className="bg-slate-800 text-white">United Kingdom</option>
                        <option value="AU" className="bg-slate-800 text-white">Australia</option>
                      </select>
                      {fieldErrors.country && touched.country && (
                        <div className="flex items-center gap-1 mt-1">
                          <AlertCircle size={16} className="text-red-400" />
                          <p className="text-sm text-red-400">{fieldErrors.country}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>

          {/* Order Summary */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-1"
          >
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-6 shadow-2xl sticky top-24">
              {/* Glow Effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 rounded-2xl blur-xl -z-10"></div>
              
              <h2 className="text-xl font-semibold text-white mb-6">
                Order Summary
              </h2>

              {/* Product Selection */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  Select Product
                </label>
                <select
                  value={selectedProduct?.id || ''}
                  onChange={(e) => {
                    const product = products.find(p => p.id === parseInt(e.target.value));
                    setSelectedProduct(product);
                    setQuantity(1);
                  }}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white appearance-none mb-4"
                >
                  <option value="">Select a product...</option>
                  {products.filter(p => p.isAvailable).map(product => (
                    <option key={product.id} value={product.id}>
                      {product.name} - ${product.price.toFixed(2)} ({product.stockQuantity} in stock)
                    </option>
                  ))}
                </select>

                {/* Product Selection Status */}
                {!selectedProduct && (
                  <div className="text-center text-gray-400 text-sm mb-4">
                    💡 Tip: CREAX product should be automatically selected if you came from the "Order CREAX Today" button
                  </div>
                )}
                
                {selectedProduct && (
                  <div className="text-center text-green-400 text-sm mb-4">
                    ✅ {selectedProduct.name} selected (Quantity: {numQuantity})
                  </div>
                )}

                {selectedProduct && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 p-3 bg-white/5 rounded-lg border border-white/10">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500/20 to-indigo-500/20 rounded-lg flex items-center justify-center flex-shrink-0 border border-blue-400/20">
                        <span className="text-sm font-bold text-blue-300">
                          {selectedProduct.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-white text-sm">
                          {selectedProduct.name}
                        </h3>
                        <p className="text-sm text-gray-400">
                          {selectedProduct.category} • SKU: {selectedProduct.sku}
                        </p>
                        <p className="text-xs text-gray-500">
                          {selectedProduct.stockQuantity} available
                        </p>
                      </div>
                      <div className="text-sm font-medium text-white">
                        ${selectedProduct.price.toFixed(2)}
                      </div>
                    </div>

                    {/* Quantity Input */}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Quantity (Min: 1, Max: 100)
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="100"
                        value={quantity}
                        onChange={(e) => {
                          const value = e.target.value;
                          
                          // Allow empty input
                          if (value === '') {
                            setQuantity('');
                            return;
                          }
                          
                          // Only allow numeric input
                          if (!/^\d+$/.test(value)) {
                            return; // Block non-numeric characters
                          }
                          
                          const numValue = parseInt(value);
                          
                          // Enforce hard limits: don't allow typing beyond 1-100 range
                          if (numValue < 1) {
                            setQuantity('1');
                          } else if (numValue > 100) {
                            setQuantity('100');
                          } else {
                            setQuantity(value);
                          }
                        }}
                        onBlur={(e) => {
                          // Ensure valid number when user leaves the field
                          const value = e.target.value;
                          if (value === '' || isNaN(parseInt(value))) {
                            setQuantity(1);
                          } else {
                            const numValue = parseInt(value);
                            // Enforce hard 1-100 limit
                            const sanitizedValue = Math.max(1, Math.min(numValue, 100));
                            setQuantity(sanitizedValue);
                          }
                        }}
                        className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white"
                        placeholder="Enter quantity (1-100)"
                      />
                      <p className="text-xs text-gray-400 mt-1">
                        Stock: {selectedProduct.stockQuantity} available • Max per order: {selectedProduct.maxOrderQuantity} • Input limit: 100 max
                      </p>
                      {(() => {
                        const numQuantity = parseInt(quantity) || 0;
                        const productMaxAllowed = Math.min(selectedProduct.maxOrderQuantity, selectedProduct.stockQuantity);
                        
                        if (numQuantity > 100) {
                          return (
                            <p className="text-xs text-red-400 mt-1">
                              ⚠ Maximum quantity limit is 100
                            </p>
                          );
                        }
                        
                        if (numQuantity > productMaxAllowed && numQuantity <= 100) {
                          return (
                            <p className="text-xs text-yellow-400 mt-1">
                              ⚠ Only {productMaxAllowed} available in stock (will be adjusted at checkout)
                            </p>
                          );
                        }
                        
                        if (quantity !== '' && (numQuantity < 1 || isNaN(numQuantity))) {
                          return (
                            <p className="text-xs text-red-400 mt-1">
                              ⚠ Quantity must be at least 1
                            </p>
                          );
                        }
                        
                        return null;
                      })()}
                    </div>
                  </div>
                )}
              </div>

              {/* Summary */}
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-300">
                  <span>Subtotal ({numQuantity}x)</span>
                  <span>${(productPrice * numQuantity).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>Shipping</span>
                  <span className="text-green-400 font-medium">Free</span>
                </div>
                <div className="border-t border-white/20 pt-3">
                  <div className="flex justify-between text-lg font-semibold text-white">
                    <span>Total</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-4 p-4 bg-red-500/20 border border-red-400/30 rounded-lg">
                  <p className="text-red-300 text-sm">{error}</p>
                </div>
              )}

              {              /* Submit Order Button */}
              <button
                onClick={handleSubmit}
                disabled={isProcessing || !selectedProduct}
                className="w-full px-8 py-4 rounded-xl font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Creating Order...
                  </>
                ) : !selectedProduct ? (
                  <>
                    <ShoppingCart size={20} />
                    Select a Product
                  </>
                ) : (
                  <>
                    <CreditCard size={20} />
                    Proceed to Payment
                  </>
                )}
              </button>
              
              <p className="text-xs text-gray-400 text-center mt-3">
                Secure payment powered by Stripe
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Checkout; 