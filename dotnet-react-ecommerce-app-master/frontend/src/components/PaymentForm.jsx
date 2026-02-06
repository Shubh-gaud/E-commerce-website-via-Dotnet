import { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  CardElement,
  useStripe,
  useElements
} from '@stripe/react-stripe-js';
import { paymentApi } from '../api/paymentApi';

// Stripe Elements styling
const cardStyle = {
  style: {
    base: {
      fontSize: '16px',
      color: '#ffffff',
      backgroundColor: 'transparent',
      '::placeholder': {
        color: '#9ca3af',
      },
    },
    invalid: {
      color: '#ef4444',
    },
  },
};

// Mock payment form for development mode
const MockCheckoutForm = ({ orderId, amount, onPaymentSuccess, onPaymentError }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [paymentIntent, setPaymentIntent] = useState(null);

  // Create payment intent when component mounts
  useEffect(() => {
    const createPaymentIntent = async () => {
      try {
        const response = await paymentApi.createPaymentIntent({
          orderId: orderId,
          amount: amount,
          currency: 'usd',
          description: `Payment for Order #${orderId}`
        });
        setPaymentIntent(response);
      } catch (error) {
        setError('Failed to initialize payment. Please try again.');
      }
    };

    if (orderId && amount) {
      createPaymentIntent();
    }
  }, [orderId, amount]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!paymentIntent) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Mock successful payment
      const mockConfirmedPaymentIntent = {
        id: paymentIntent.paymentIntentId,
        status: 'succeeded'
      };

      // Confirm payment with backend
      await paymentApi.confirmPayment({
        paymentIntentId: paymentIntent.paymentIntentId,
        orderId: orderId
      });
      
      onPaymentSuccess(mockConfirmedPaymentIntent);
    } catch (error) {
      setError(error.message || 'Payment failed. Please try again.');
      onPaymentError(error.message || 'Payment failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!paymentIntent) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-300">Initializing payment...</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
        <h3 className="text-lg font-semibold text-white mb-4">Payment Information</h3>
        
        <div className="mb-4">
          <label className="block text-gray-300 text-sm mb-2">
            Development Mode - Mock Payment
          </label>
          <div className="bg-yellow-500/20 border border-yellow-400/30 rounded-lg p-4">
            <p className="text-yellow-300 text-sm">
              🚧 Development Mode: This is a mock payment form. Click "Pay" to simulate a successful payment.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-400/30 rounded-lg">
            <p className="text-red-300 text-sm">{error}</p>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="text-gray-300">
            <p className="text-sm">Total Amount</p>
            <p className="text-2xl font-bold text-white">${amount.toFixed(2)}</p>
          </div>
          
          <button
            type="submit"
            disabled={isLoading}
            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all duration-200 flex items-center gap-2"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Processing...
              </>
            ) : (
              `Pay $${amount.toFixed(2)} (Mock)`
            )}
          </button>
        </div>
      </div>

      <div className="text-center">
        <p className="text-gray-400 text-sm">
          🚧 Development Mode - Mock Payment System
        </p>
      </div>
    </form>
  );
};

// Payment form component
const CheckoutForm = ({ orderId, amount, onPaymentSuccess, onPaymentError }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [paymentIntent, setPaymentIntent] = useState(null);

  // Create payment intent when component mounts
  useEffect(() => {
    const createPaymentIntent = async () => {
      try {
        const response = await paymentApi.createPaymentIntent({
          orderId: orderId,
          amount: amount,
          currency: 'usd',
          description: `Payment for Order #${orderId}`
        });
        setPaymentIntent(response);
      } catch (error) {
        setError('Failed to initialize payment. Please try again.');
      }
    };

    if (orderId && amount) {
      createPaymentIntent();
    }
  }, [orderId, amount]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements || !paymentIntent) {
      return;
    }

    setIsLoading(true);
    setError(null);

    const card = elements.getElement(CardElement);

    try {
      // Confirm payment with Stripe
      const { error: stripeError, paymentIntent: confirmedPaymentIntent } = await stripe.confirmCardPayment(
        paymentIntent.clientSecret,
        {
          payment_method: {
            card: card,
          }
        }
      );

      if (stripeError) {
        setError(stripeError.message);
        onPaymentError(stripeError.message);
      } else if (confirmedPaymentIntent.status === 'succeeded') {
        // Confirm payment with backend
        await paymentApi.confirmPayment({
          paymentIntentId: confirmedPaymentIntent.id,
          orderId: orderId
        });
        
        onPaymentSuccess(confirmedPaymentIntent);
      }
    } catch (error) {
      setError(error.message || 'Payment failed. Please try again.');
      onPaymentError(error.message || 'Payment failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!paymentIntent) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-300">Initializing payment...</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
        <h3 className="text-lg font-semibold text-white mb-4">Payment Information</h3>
        
        <div className="mb-4">
          <label className="block text-gray-300 text-sm mb-2">
            Card Details
          </label>
          <div className="bg-white/10 border border-white/20 rounded-lg p-4">
            <CardElement
              options={cardStyle}
              onChange={(event) => {
                if (event.error) {
                  setError(event.error.message);
                } else {
                  setError(null);
                }
              }}
            />
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-400/30 rounded-lg">
            <p className="text-red-300 text-sm">{error}</p>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="text-gray-300">
            <p className="text-sm">Total Amount</p>
            <p className="text-2xl font-bold text-white">${amount.toFixed(2)}</p>
          </div>
          
          <button
            type="submit"
            disabled={!stripe || isLoading}
            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all duration-200 flex items-center gap-2"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Processing...
              </>
            ) : (
              `Pay $${amount.toFixed(2)}`
            )}
          </button>
        </div>
      </div>

      <div className="text-center">
        <p className="text-gray-400 text-sm">
          🔒 Your payment information is secure and encrypted
        </p>
      </div>
    </form>
  );
};

// Main PaymentForm component with Stripe provider
const PaymentForm = ({ orderId, amount, onPaymentSuccess, onPaymentError }) => {
  const [stripePromise, setStripePromise] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDevelopmentMode, setIsDevelopmentMode] = useState(false);

  useEffect(() => {
    const initializeStripe = async () => {
      try {
        const { publicKey } = await paymentApi.getPublicKey();
        
        // Check if we're in development mode
        const isDevMode = publicKey.includes('mock') || publicKey.includes('development');
        setIsDevelopmentMode(isDevMode);

        if (isDevMode) {
          // Skip Stripe initialization for development mode
          setLoading(false);
          return;
        }

        const stripe = await loadStripe(publicKey);
        setStripePromise(stripe);
      } catch (error) {
        setError('Failed to initialize payment system. Please refresh the page.');
      } finally {
        setLoading(false);
      }
    };

    initializeStripe();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-300">Loading payment system...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-500/20 border border-red-400/30 rounded-lg">
        <p className="text-red-300">{error}</p>
      </div>
    );
  }

  // Use mock form for development mode
  if (isDevelopmentMode) {
    return (
      <MockCheckoutForm
        orderId={orderId}
        amount={amount}
        onPaymentSuccess={onPaymentSuccess}
        onPaymentError={onPaymentError}
      />
    );
  }

  if (!stripePromise) {
    return (
      <div className="p-6 bg-yellow-500/20 border border-yellow-400/30 rounded-lg">
        <p className="text-yellow-300">Payment system unavailable. Please try again later.</p>
      </div>
    );
  }

  return (
    <Elements stripe={stripePromise}>
      <CheckoutForm
        orderId={orderId}
        amount={amount}
        onPaymentSuccess={onPaymentSuccess}
        onPaymentError={onPaymentError}
      />
    </Elements>
  );
};

export default PaymentForm; 