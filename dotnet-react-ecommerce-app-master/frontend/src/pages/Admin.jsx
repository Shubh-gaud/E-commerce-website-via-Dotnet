import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Package, Plus, Edit, Trash2, AlertTriangle, TrendingUp, TrendingDown, ShoppingCart, Eye, Users, DollarSign, X, LogOut } from 'lucide-react';
import { productApi } from '../api/productApi';
import { orderApi } from '../api/orderApi';
import { authApi } from '../api/authApi';
import AdminLogin from '../components/AdminLogin';

const Admin = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('products'); // 'products' or 'orders'
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [viewingOrder, setViewingOrder] = useState(null);
  const [cancellingOrder, setCancellingOrder] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [stockAdjustment, setStockAdjustment] = useState({ productId: null, quantity: 0, reason: '' });
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    sku: '',
    price: 0,
    stockQuantity: 0,
    reorderLevel: 10,
    maxOrderQuantity: 999,
    isActive: true,
    imageUrl: '',
    category: '',
    weight: 0,
    weightUnit: 'g'
  });
  const [error, setError] = useState(null);

  useEffect(() => {
    checkAuthentication();
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated]);

  const checkAuthentication = async () => {
    try {
      await authApi.verifyToken();
      setIsAuthenticated(true);
    } catch (error) {
      if (error.response?.status === 401) {
        setIsAuthenticated(false);
      } else {
        setError('Authentication check failed. Please try again.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    setAuthLoading(false);
  };

  const handleLogout = () => {
    authApi.logout();
  };

  const loadData = async () => {
    if (!isAuthenticated) return;
    
    try {
      setLoading(true);
      const [productsData, ordersData] = await Promise.all([
        productApi.getAllProducts(),
        orderApi.getAllOrders()
      ]);
      
      setProducts(productsData);
      setOrders(ordersData);
    } catch (error) {
      if (error.response?.status === 401) {
        setIsAuthenticated(false);
      } else {
        setError(`Failed to load data: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      await productApi.createProduct(newProduct);
      setShowCreateForm(false);
      setNewProduct({
        name: '',
        description: '',
        sku: '',
        price: 0,
        stockQuantity: 0,
        reorderLevel: 10,
        maxOrderQuantity: 999,
        isActive: true,
        imageUrl: '',
        category: '',
        weight: 0,
        weightUnit: 'g'
      });
      loadData();
    } catch (error) {
      alert('Error creating product: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleUpdateProduct = async (id, formData) => {
    try {
      await productApi.updateProduct(id, formData);
      setEditingProduct(null);
      loadData();
    } catch (error) {
      alert('Error updating product: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await productApi.deleteProduct(id);
        loadData();
      } catch (error) {
        alert('Error deleting product: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  const handleStockAdjustment = async () => {
    try {
      await productApi.adjustStock(stockAdjustment.productId, {
        adjustmentQuantity: stockAdjustment.quantity,
        reason: stockAdjustment.reason
      });
      setStockAdjustment({ productId: null, quantity: 0, reason: '' });
      loadData();
    } catch (error) {
      alert('Error adjusting stock: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleViewOrder = async (orderId) => {
    try {
      const order = await orderApi.getOrderById(orderId);
      setViewingOrder(order);
    } catch (error) {
      alert('Error fetching order details: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleCancelOrder = async () => {
    if (!cancellingOrder || !cancelReason.trim()) return;

    try {
      await orderApi.cancelOrder(cancellingOrder.id, cancelReason.trim());
      setCancellingOrder(null);
      setCancelReason('');
      loadData(); // Refresh data
      alert('Order cancelled successfully and customer has been notified!');
    } catch (error) {
      // Error is handled below
      
      let errorMessage = 'Error cancelling order: ';
      
      if (error.response?.status === 404) {
        errorMessage += `Order #${cancellingOrder.id} not found. It may have been deleted or the ID is incorrect.`;
      } else if (error.response?.status === 400) {
        errorMessage += error.response?.data?.message || 'Invalid request. Please check the order status.';
      } else if (error.response?.data?.message) {
        errorMessage += error.response.data.message;
      } else {
        errorMessage += error.message || 'Unknown error occurred';
      }
      
      alert(errorMessage);
    }
  };

  const isCancelable = (order) => {
    // Show cancel button for orders that haven't been fulfilled yet
    return (order.status === 'Pending') || 
           (order.paymentStatus === 'Failed') ||
           (order.paymentStatus === 'Pending' && order.status !== 'Confirmed');
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
      case 'completed':
      case 'succeeded':
        return 'bg-green-500/20 text-green-400';
      case 'pending':
      case 'processing':
        return 'bg-yellow-500/20 text-yellow-400';
      case 'failed':
      case 'canceled':
        return 'bg-red-500/20 text-red-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  // Calculate order statistics
  const orderStats = {
    totalOrders: orders.length,
    totalRevenue: orders.reduce((sum, order) => sum + order.totalAmount, 0),
    pendingOrders: orders.filter(order => order.paymentStatus === 'Pending' || order.status === 'Pending').length,
    completedOrders: orders.filter(order => order.paymentStatus === 'Succeeded').length
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white text-lg">Checking authentication...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AdminLogin onLoginSuccess={handleLoginSuccess} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-indigo-900 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-4xl font-bold text-white">Admin Dashboard</h1>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 hover:text-red-300 rounded-lg border border-red-500/30 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
          
          {/* Navigation Tabs */}
          <div className="flex gap-4 mb-8">
            <button
              onClick={() => setActiveTab('products')}
              className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
                activeTab === 'products'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'
              }`}
            >
              <Package size={20} />
              Products & Inventory
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
                activeTab === 'orders'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'
              }`}
            >
              <ShoppingCart size={20} />
              Customer Orders
            </button>
          </div>

          {activeTab === 'products' && (
            <>
              {/* Product Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Total Products</p>
                      <p className="text-3xl font-bold text-white">{products.length}</p>
                    </div>
                    <Package className="text-blue-400" size={40} />
                  </div>
                </div>
                
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Active Products</p>
                      <p className="text-3xl font-bold text-white">{products.filter(p => p.isActive).length}</p>
                    </div>
                    <TrendingUp className="text-green-400" size={40} />
                  </div>
                </div>
                
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Low Stock Alerts</p>
                      <p className="text-3xl font-bold text-white">{lowStockProducts.length}</p>
                    </div>
                    <AlertTriangle className="text-yellow-400" size={40} />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 mb-8">
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium rounded-lg transition-all duration-200 flex items-center gap-2"
                >
                  <Plus size={20} />
                  Add New Product
                </button>
              </div>

              {/* Low Stock Alerts */}
              {lowStockProducts.length > 0 && (
                <div className="bg-yellow-500/10 border border-yellow-400/30 rounded-2xl p-6 mb-8">
                  <h2 className="text-xl font-semibold text-yellow-300 mb-4 flex items-center gap-2">
                    <AlertTriangle size={24} />
                    Low Stock Alerts
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {lowStockProducts.map(product => (
                      <div key={product.id} className="bg-white/5 rounded-lg p-4">
                        <p className="text-white font-medium">{product.name}</p>
                        <p className="text-yellow-300 text-sm">Stock: {product.stockQuantity}</p>
                        <p className="text-gray-400 text-xs">Reorder at: {product.reorderLevel}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Products Table */}
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 overflow-hidden">
                <div className="px-6 py-4 border-b border-white/10">
                  <h2 className="text-xl font-semibold text-white">All Products</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-white/5">
                      <tr>
                        <th className="text-left px-6 py-3 text-gray-300 font-medium">Product</th>
                        <th className="text-left px-6 py-3 text-gray-300 font-medium">SKU</th>
                        <th className="text-left px-6 py-3 text-gray-300 font-medium">Category</th>
                        <th className="text-left px-6 py-3 text-gray-300 font-medium">Price</th>
                        <th className="text-left px-6 py-3 text-gray-300 font-medium">Stock</th>
                        <th className="text-left px-6 py-3 text-gray-300 font-medium">Status</th>
                        <th className="text-left px-6 py-3 text-gray-300 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map(product => (
                        <tr key={product.id} className="border-b border-white/5 hover:bg-white/5">
                          <td className="px-6 py-4">
                            <div>
                              <p className="text-white font-medium">{product.name}</p>
                              <p className="text-gray-400 text-sm truncate">{product.description}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-gray-300">{product.sku}</td>
                          <td className="px-6 py-4 text-gray-300">{product.category}</td>
                          <td className="px-6 py-4 text-white font-medium">${product.price.toFixed(2)}</td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <span className={`text-sm ${product.isLowStock ? 'text-yellow-400' : 'text-gray-300'}`}>
                                {product.stockQuantity}
                              </span>
                              <button
                                onClick={() => setStockAdjustment({ productId: product.id, quantity: 0, reason: '' })}
                                className="text-blue-400 hover:text-blue-300 text-xs"
                              >
                                Adjust
                              </button>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              product.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                            }`}>
                              {product.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex gap-2">
                              <button
                                onClick={() => setEditingProduct(product)}
                                className="text-blue-400 hover:text-blue-300"
                              >
                                <Edit size={16} />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(product.id)}
                                className="text-red-400 hover:text-red-300"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === 'orders' && (
            <>
              {/* Order Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Total Orders</p>
                      <p className="text-3xl font-bold text-white">{orderStats.totalOrders}</p>
                    </div>
                    <ShoppingCart className="text-blue-400" size={40} />
                  </div>
                </div>
                
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Total Revenue</p>
                      <p className="text-3xl font-bold text-white">${orderStats.totalRevenue.toFixed(2)}</p>
                    </div>
                    <DollarSign className="text-green-400" size={40} />
                  </div>
                </div>
                
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Pending Orders</p>
                      <p className="text-3xl font-bold text-white">{orderStats.pendingOrders}</p>
                    </div>
                    <AlertTriangle className="text-yellow-400" size={40} />
                  </div>
                </div>
                
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Completed Orders</p>
                      <p className="text-3xl font-bold text-white">{orderStats.completedOrders}</p>
                    </div>
                    <TrendingUp className="text-green-400" size={40} />
                  </div>
                </div>
              </div>

              {/* Orders Table */}
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 overflow-hidden">
                <div className="px-6 py-4 border-b border-white/10">
                  <h2 className="text-xl font-semibold text-white">Customer Orders</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-white/5">
                      <tr>
                        <th className="text-left px-6 py-3 text-gray-300 font-medium">Order ID</th>
                        <th className="text-left px-6 py-3 text-gray-300 font-medium">Customer</th>
                        <th className="text-left px-6 py-3 text-gray-300 font-medium">Date</th>
                        <th className="text-left px-6 py-3 text-gray-300 font-medium">Items</th>
                        <th className="text-left px-6 py-3 text-gray-300 font-medium">Total</th>
                        <th className="text-left px-6 py-3 text-gray-300 font-medium">Order Status</th>
                        <th className="text-left px-6 py-3 text-gray-300 font-medium">Payment</th>
                        <th className="text-left px-6 py-3 text-gray-300 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map(order => (
                        <tr key={order.id} className="border-b border-white/5 hover:bg-white/5">
                          <td className="px-6 py-4">
                            <p className="text-white font-medium">#{order.id}</p>
                          </td>
                          <td className="px-6 py-4">
                            <div>
                              <p className="text-white font-medium">{order.customerName}</p>
                              <p className="text-gray-400 text-sm">{order.customerEmail}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-gray-300">
                            {new Date(order.orderDate).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-gray-300">
                            {order.totalItems} item{order.totalItems !== 1 ? 's' : ''}
                          </td>
                          <td className="px-6 py-4 text-white font-medium">
                            ${order.totalAmount.toFixed(2)}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(order.status)}`}>
                              {order.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(order.paymentStatus)}`}>
                              {order.paymentStatus || 'Pending'}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <button
                              onClick={() => handleViewOrder(order.id)}
                              className="text-blue-400 hover:text-blue-300"
                              title="View Details"
                            >
                              <Eye size={16} />
                            </button>
                            {isCancelable(order) && (
                              <button
                                onClick={() => setCancellingOrder(order)}
                                className="text-red-400 hover:text-red-300 ml-2"
                                title="Cancel Order"
                              >
                                <X size={16} />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {orders.length === 0 && (
                  <div className="text-center py-12">
                    <ShoppingCart className="mx-auto text-gray-500 mb-4" size={48} />
                    <p className="text-gray-400">No orders found</p>
                  </div>
                )}
              </div>
            </>
          )}
        </motion.div>
      </div>

      {/* Order Details Modal */}
      {viewingOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-semibold text-white">Order Details #{viewingOrder.id}</h3>
              <button
                onClick={() => setViewingOrder(null)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Customer Information */}
              <div className="space-y-6">
                <div>
                  <h4 className="text-lg font-medium text-white mb-4">Customer Information</h4>
                  <div className="bg-white/5 rounded-lg p-4 space-y-3">
                    <div>
                      <p className="text-gray-400 text-sm">Name</p>
                      <p className="text-white">{viewingOrder.customerName}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">Email</p>
                      <p className="text-white">{viewingOrder.customerEmail}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">Phone</p>
                      <p className="text-white">{viewingOrder.phone}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-lg font-medium text-white mb-4">Shipping Address</h4>
                  <div className="bg-white/5 rounded-lg p-4">
                    <p className="text-white">{viewingOrder.shippingAddress}</p>
                    <p className="text-white">{viewingOrder.city}, {viewingOrder.state} {viewingOrder.zipCode}</p>
                    <p className="text-white">{viewingOrder.country}</p>
                  </div>
                </div>

                <div>
                  <h4 className="text-lg font-medium text-white mb-4">Order Information</h4>
                  <div className="bg-white/5 rounded-lg p-4 space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Order Date:</span>
                      <span className="text-white">{new Date(viewingOrder.orderDate).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Order Status:</span>
                      <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(viewingOrder.status)}`}>
                        {viewingOrder.status}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Payment Status:</span>
                      <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(viewingOrder.paymentStatus)}`}>
                        {viewingOrder.paymentStatus}
                      </span>
                    </div>
                    {viewingOrder.paymentDate && (
                      <div className="flex justify-between">
                        <span className="text-gray-400">Payment Date:</span>
                        <span className="text-white">{new Date(viewingOrder.paymentDate).toLocaleString()}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div>
                <h4 className="text-lg font-medium text-white mb-4">Order Items</h4>
                <div className="space-y-3">
                  {viewingOrder.items?.map(item => (
                    <div key={item.id} className="bg-white/5 rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <p className="text-white font-medium">{item.productName}</p>
                          <p className="text-gray-400 text-sm">SKU: {item.productSKU}</p>
                          <p className="text-gray-400 text-sm">Unit Price: ${item.unitPrice.toFixed(2)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-white">Qty: {item.quantity}</p>
                          <p className="text-white font-medium">${item.totalPrice.toFixed(2)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  <div className="bg-blue-500/10 border border-blue-400/30 rounded-lg p-4 mt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-blue-300 font-medium">Total Amount:</span>
                      <span className="text-blue-300 font-bold text-lg">${viewingOrder.totalAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-gray-400">Total Items:</span>
                      <span className="text-white">{viewingOrder.totalItems}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Product Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-semibold text-white mb-4">Add New Product</h3>
            <form onSubmit={handleCreateProduct} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-300 text-sm mb-2">Product Name *</label>
                  <input
                    type="text"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                    className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                    placeholder="Enter product name"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-300 text-sm mb-2">SKU *</label>
                  <input
                    type="text"
                    value={newProduct.sku}
                    onChange={(e) => setNewProduct({...newProduct, sku: e.target.value})}
                    className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                    placeholder="Enter SKU"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-300 text-sm mb-2">Price *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({...newProduct, price: parseFloat(e.target.value) || 0})}
                    className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                    placeholder="0.00"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-300 text-sm mb-2">Stock Quantity *</label>
                  <input
                    type="number"
                    value={newProduct.stockQuantity}
                    onChange={(e) => setNewProduct({...newProduct, stockQuantity: parseInt(e.target.value) || 0})}
                    className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                    placeholder="0"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-300 text-sm mb-2">Category</label>
                  <input
                    type="text"
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                    className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                    placeholder="Enter category"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 text-sm mb-2">Reorder Level</label>
                  <input
                    type="number"
                    value={newProduct.reorderLevel}
                    onChange={(e) => setNewProduct({...newProduct, reorderLevel: parseInt(e.target.value) || 0})}
                    className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                    placeholder="10"
                  />
                </div>
              </div>
              <div>
                <label className="block text-gray-300 text-sm mb-2">Description</label>
                <textarea
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                  rows="3"
                  placeholder="Enter product description"
                />
              </div>
              <div>
                <label className="block text-gray-300 text-sm mb-2">Image URL</label>
                <input
                  type="text"
                  value={newProduct.imageUrl}
                  onChange={(e) => setNewProduct({...newProduct, imageUrl: e.target.value})}
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                  placeholder="/image.jpg or https://example.com/image.jpg"
                />
                {/* Image Preview */}
                {newProduct.imageUrl && (
                  <div className="mt-2">
                    <p className="text-gray-400 text-xs mb-1">Preview:</p>
                    <div className="relative w-24 h-24 bg-gray-700 rounded-lg overflow-hidden">
                      <img
                        src={newProduct.imageUrl}
                        alt="Preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                        onLoad={(e) => {
                          e.target.style.display = 'block';
                          e.target.nextSibling.style.display = 'none';
                        }}
                      />
                      <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-xs bg-gray-700" style={{display: 'none'}}>
                        Failed to load
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center text-gray-300">
                  <input
                    type="checkbox"
                    checked={newProduct.isActive}
                    onChange={(e) => setNewProduct({...newProduct, isActive: e.target.checked})}
                    className="mr-2"
                  />
                  Active Product
                </label>
              </div>
              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
                >
                  Create Product
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="px-6 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-semibold text-white mb-4">Edit Product</h3>
            <form onSubmit={(e) => {
              e.preventDefault();
              handleUpdateProduct(editingProduct.id, editingProduct);
            }} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-300 text-sm mb-2">Product Name *</label>
                  <input
                    type="text"
                    value={editingProduct.name}
                    onChange={(e) => setEditingProduct({...editingProduct, name: e.target.value})}
                    className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                    placeholder="Enter product name"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-300 text-sm mb-2">SKU *</label>
                  <input
                    type="text"
                    value={editingProduct.sku}
                    onChange={(e) => setEditingProduct({...editingProduct, sku: e.target.value})}
                    className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                    placeholder="Enter SKU"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-300 text-sm mb-2">Price *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({...editingProduct, price: parseFloat(e.target.value) || 0})}
                    className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                    placeholder="0.00"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-300 text-sm mb-2">Stock Quantity *</label>
                  <input
                    type="number"
                    value={editingProduct.stockQuantity}
                    onChange={(e) => setEditingProduct({...editingProduct, stockQuantity: parseInt(e.target.value) || 0})}
                    className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                    placeholder="0"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-300 text-sm mb-2">Category</label>
                  <input
                    type="text"
                    value={editingProduct.category || ''}
                    onChange={(e) => setEditingProduct({...editingProduct, category: e.target.value})}
                    className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                    placeholder="Enter category"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 text-sm mb-2">Reorder Level</label>
                  <input
                    type="number"
                    value={editingProduct.reorderLevel || 10}
                    onChange={(e) => setEditingProduct({...editingProduct, reorderLevel: parseInt(e.target.value) || 0})}
                    className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                    placeholder="10"
                  />
                </div>
              </div>
              <div>
                <label className="block text-gray-300 text-sm mb-2">Description</label>
                <textarea
                  value={editingProduct.description || ''}
                  onChange={(e) => setEditingProduct({...editingProduct, description: e.target.value})}
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                  rows="3"
                  placeholder="Enter product description"
                />
              </div>
              <div>
                <label className="block text-gray-300 text-sm mb-2">Image URL</label>
                <input
                  type="text"
                  value={editingProduct.imageUrl || ''}
                  onChange={(e) => setEditingProduct({...editingProduct, imageUrl: e.target.value})}
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                  placeholder="/image.jpg or https://example.com/image.jpg"
                />
                {/* Image Preview */}
                {editingProduct.imageUrl && (
                  <div className="mt-2">
                    <p className="text-gray-400 text-xs mb-1">Preview:</p>
                    <div className="relative w-24 h-24 bg-gray-700 rounded-lg overflow-hidden">
                      <img
                        src={editingProduct.imageUrl}
                        alt="Preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                        onLoad={(e) => {
                          e.target.style.display = 'block';
                          e.target.nextSibling.style.display = 'none';
                        }}
                      />
                      <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-xs bg-gray-700" style={{display: 'none'}}>
                        Failed to load
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center text-gray-300">
                  <input
                    type="checkbox"
                    checked={editingProduct.isActive}
                    onChange={(e) => setEditingProduct({...editingProduct, isActive: e.target.checked})}
                    className="mr-2"
                  />
                  Active Product
                </label>
              </div>
              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
                >
                  Update Product
                </button>
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-6 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stock Adjustment Modal */}
      {stockAdjustment.productId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold text-white mb-4">Adjust Stock</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-gray-300 text-sm mb-2">Adjustment Quantity</label>
                <input
                  type="number"
                  value={stockAdjustment.quantity}
                  onChange={(e) => setStockAdjustment({...stockAdjustment, quantity: parseInt(e.target.value) || 0})}
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                  placeholder="Enter positive or negative number"
                />
              </div>
              <div>
                <label className="block text-gray-300 text-sm mb-2">Reason</label>
                <input
                  type="text"
                  value={stockAdjustment.reason}
                  onChange={(e) => setStockAdjustment({...stockAdjustment, reason: e.target.value})}
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                  placeholder="Enter reason for adjustment"
                />
              </div>
              <div className="flex gap-4">
                <button
                  onClick={handleStockAdjustment}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
                >
                  Adjust Stock
                </button>
                <button
                  onClick={() => setStockAdjustment({ productId: null, quantity: 0, reason: '' })}
                  className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Order Modal */}
      {cancellingOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold text-white mb-4">Cancel Order #{cancellingOrder.id}</h3>
            <div className="space-y-4">
              <div>
                <p className="text-gray-300 text-sm mb-2">
                  Customer: <span className="text-white">{cancellingOrder.customerName}</span>
                </p>
                <p className="text-gray-300 text-sm mb-4">
                  Total: <span className="text-white">${cancellingOrder.totalAmount.toFixed(2)}</span>
                </p>
              </div>
              <div>
                <label className="block text-gray-300 text-sm mb-2">Cancellation Reason *</label>
                <textarea
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                  rows="3"
                  placeholder="Enter reason for cancellation (e.g., Payment failed, Out of stock, Customer request)"
                  required
                />
              </div>
              <div className="bg-yellow-500/10 border border-yellow-400/30 rounded-lg p-3">
                <p className="text-yellow-300 text-sm">
                  ⚠️ This will cancel the order, restore inventory, and notify the customer via email.
                </p>
              </div>
              <div className="flex gap-4">
                <button
                  onClick={handleCancelOrder}
                  disabled={!cancelReason.trim()}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg"
                >
                  Cancel Order
                </button>
                <button
                  onClick={() => {
                    setCancellingOrder(null);
                    setCancelReason('');
                  }}
                  className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin; 