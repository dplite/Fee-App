import { useApp } from './AppContext';
import { paymentAPI, handleAPIError } from '../utils/api';
import { ACTIONS } from './AppContext';

// Load Razorpay script dynamically
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

// Custom hook for payment-related operations
export const usePayment = () => {
  const { state, dispatch, actions } = useApp();

  const paymentActions = {
    // Create payment order
    createOrder: async (feeIds) => {
      dispatch({ type: ACTIONS.PAYMENT_START });
      try {
        const response = await paymentAPI.createOrder(feeIds);
        
        // Validate response structure
        if (!response.data || !response.data.data || !response.data.data.order) {
          throw new Error('Invalid response structure from server');
        }
        
        const order = response.data.data.order;
        const dbOrderId = response.data.data.dbOrderId || order.dbOrderId;
        
        // Validate dbOrderId
        if (!dbOrderId) {
          throw new Error('Database order ID not found in response');
        }
        
        const orderWithDbId = { ...order, dbOrderId };
        
        dispatch({ 
          type: ACTIONS.SET_CURRENT_ORDER, 
          payload: { order: orderWithDbId } 
        });
        
        return { success: true, data: orderWithDbId };
      } catch (error) {
        console.error('Order creation failed:', error);
        const errorData = handleAPIError(error);
        dispatch({ type: ACTIONS.PAYMENT_FAILURE, payload: { error: errorData.message } });
        return { success: false, error: errorData };
      }
    },

    // Process payment with Razorpay
    processPayment: async (order) => {
      try {
        // Load Razorpay script if not already loaded
        const scriptLoaded = await loadRazorpayScript();
        if (!scriptLoaded) {
          throw new Error('Failed to load Razorpay. Please check your internet connection.');
        }

        if (!window.Razorpay) {
          throw new Error('Razorpay not available');
        }

        // Get Razorpay key from order data (provided by backend)
        if (!order.razorpayKeyId) {
          throw new Error('Razorpay configuration not found. Please contact administrator.');
        }

        // Ensure dbOrderId is available
        let dbOrderId = order.dbOrderId;
        if (!dbOrderId && order.orderId) {
          console.log('⚠️ dbOrderId not found, fetching from server...');
          try {
            const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/payments/get-db-order-id/${order.orderId}`, {
              headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
              }
            });
            const data = await response.json();
            if (data.status === 'success') {
              dbOrderId = data.data.dbOrderId;
              console.log('✅ Retrieved dbOrderId:', dbOrderId);
            }
          } catch (fetchError) {
            console.error('Failed to fetch dbOrderId:', fetchError);
          }
        }

        if (!dbOrderId) {
          throw new Error('Database order ID not available. Please try creating the order again.');
        }

        return new Promise((resolve, reject) => {
          const options = {
            key: order.razorpayKeyId, // Use key from backend
            amount: order.amount * 100, // Convert to paise
            currency: order.currency,
            name: order.name,
            description: order.description,
            image: order.image,
            order_id: order.orderId,
            prefill: order.prefill,
            notes: order.notes,
            theme: order.theme,
            handler: async (response) => {
              try {
                // Verify payment on server
                const verifyResult = await paymentActions.verifyPayment({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  dbOrderId: dbOrderId
                });
                
                if (verifyResult.success) {
                  resolve({
                    success: true,
                    paymentId: response.razorpay_payment_id,
                    orderId: response.razorpay_order_id
                  });
                } else {
                  reject(new Error(verifyResult.error.message));
                }
              } catch (error) {
                reject(error);
              }
            },
            modal: {
              ondismiss: () => {
                reject(new Error('Payment cancelled by user'));
              }
            }
          };

          const rzp = new window.Razorpay(options);
          
          rzp.on('payment.failed', (response) => {
            paymentActions.reportFailure({
              razorpay_order_id: order.orderId,
              dbOrderId: dbOrderId,
              error: response.error
            });
            reject(new Error(response.error.description || 'Payment failed'));
          });

          rzp.open();
        });
      } catch (error) {
        dispatch({ type: ACTIONS.PAYMENT_FAILURE, payload: { error: error.message } });
        throw error;
      }
    },

    // Verify payment on server
    verifyPayment: async (paymentData) => {
      try {
        const response = await paymentAPI.verifyPayment(paymentData);
        dispatch({ type: ACTIONS.PAYMENT_SUCCESS });
        
        // Show success notification
        actions.addNotification({
          type: 'success',
          title: 'Payment Successful',
          message: 'Your fee payment has been processed successfully.'
        });
        
        return { success: true, data: response.data.data };
      } catch (error) {
        const errorData = handleAPIError(error);
        dispatch({ type: ACTIONS.PAYMENT_FAILURE, payload: { error: errorData.message } });
        return { success: false, error: errorData };
      }
    },

    // Report payment failure
    reportFailure: async (orderData) => {
      try {
        await paymentAPI.reportFailure(orderData);
        dispatch({ type: ACTIONS.PAYMENT_FAILURE, payload: { error: 'Payment failed' } });
        
        // Show error notification
        actions.addNotification({
          type: 'error',
          title: 'Payment Failed',
          message: 'Payment could not be processed. Please try again.'
        });
      } catch (error) {
        console.error('Error reporting payment failure:', error);
      }
    },

    // Get payment status
    getPaymentStatus: async (orderId) => {
      try {
        const response = await paymentAPI.getPaymentStatus(orderId);
        return { success: true, data: response.data.data.order };
      } catch (error) {
        const errorData = handleAPIError(error);
        return { success: false, error: errorData };
      }
    },

    // Complete payment flow
    payFees: async (feeIds) => {
      try {
        dispatch({ type: ACTIONS.PAYMENT_START });
        
        // Step 1: Create order
        const orderResult = await paymentActions.createOrder(feeIds);
        if (!orderResult.success) {
          throw new Error(orderResult.error.message);
        }

        // Validate order data
        if (!orderResult.data || !orderResult.data.dbOrderId) {
          throw new Error('Invalid order data: missing dbOrderId');
        }

        // Step 2: Process payment with Razorpay
        const paymentResult = await paymentActions.processPayment(orderResult.data);
        
        if (paymentResult.success) {
          dispatch({ type: ACTIONS.PAYMENT_SUCCESS });
          return { success: true, data: paymentResult };
        }
        
      } catch (error) {
        console.error('Payment flow failed:', error);
        dispatch({ type: ACTIONS.PAYMENT_FAILURE, payload: { error: error.message } });
        
        // Show error notification
        actions.addNotification({
          type: 'error',
          title: 'Payment Failed',
          message: error.message
        });
        
        return { success: false, error: { message: error.message } };
      }
    },

    // Clear payment error
    clearError: () => {
      dispatch({ type: ACTIONS.CLEAR_PAYMENT_ERROR });
    },

    // Clear current order
    clearCurrentOrder: () => {
      dispatch({ type: ACTIONS.SET_CURRENT_ORDER, payload: { order: null } });
    }
  };

  return {
    payment: state.payment,
    paymentActions,
    ...paymentActions // Spread for backwards compatibility
  };
};