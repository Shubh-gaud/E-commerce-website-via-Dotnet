import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5027/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

export const paymentApi = {
  // Get Stripe publishable key
  getPublicKey: async () => {
    try {
      const response = await api.get('/payment/public-key');
      return response.data;
    } catch (error) {
      console.error('Error fetching Stripe public key:', error);
      throw error;
    }
  },

  // Create payment intent
  createPaymentIntent: async (paymentData) => {
    try {
      const response = await api.post('/payment/create-intent', paymentData);
      return response.data;
    } catch (error) {
      console.error('Error creating payment intent:', error);
      throw error;
    }
  },

  // Confirm payment
  confirmPayment: async (confirmData) => {
    try {
      const response = await api.post('/payment/confirm', confirmData);
      return response.data;
    } catch (error) {
      console.error('Error confirming payment:', error);
      throw error;
    }
  },

  // Get payment status
  getPaymentStatus: async (orderId) => {
    try {
      const response = await api.get(`/payment/status/${orderId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching payment status:', error);
      throw error;
    }
  },
}; 