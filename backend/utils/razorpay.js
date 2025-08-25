const Razorpay = require('razorpay');
const crypto = require('crypto');

// Encryption utility for storing Razorpay credentials securely
const encrypt = (text, key) => {
  const algorithm = 'aes-256-cbc';
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipher(algorithm, key);
  
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  return iv.toString('hex') + ':' + encrypted;
};

const decrypt = (text, key) => {
  const algorithm = 'aes-256-cbc';
  const textParts = text.split(':');
  const iv = Buffer.from(textParts.shift(), 'hex');
  const encryptedText = textParts.join(':');
  
  const decipher = crypto.createDecipher(algorithm, key);
  let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
};

// Initialize Razorpay instance for a school
const getRazorpayInstance = (school) => {
  if (!school || !school.razorpayConfig) {
    throw new Error('School or Razorpay configuration not found');
  }
  
  if (!school.razorpayConfig.isActive) {
    throw new Error('Razorpay not enabled for this school');
  }
  
  if (!school.razorpayConfig.keyId || !school.razorpayConfig.keySecret) {
    throw new Error('Razorpay credentials not configured');
  }

  const encryptionKey = process.env.ENCRYPTION_KEY;
  if (!encryptionKey) {
    throw new Error('Encryption key not configured in environment');
  }
  
  let keyId, keySecret;
  try {
    keyId = decrypt(school.razorpayConfig.keyId, encryptionKey);
    keySecret = decrypt(school.razorpayConfig.keySecret, encryptionKey);
  } catch (error) {
    throw new Error('Failed to decrypt Razorpay credentials');
  }
  
  if (!keyId || !keySecret) {
    throw new Error('Invalid Razorpay credentials after decryption');
  }
  
  // Validate key format
  if (!keyId.startsWith('rzp_test_') && !keyId.startsWith('rzp_live_')) {
    throw new Error('Invalid Razorpay Key ID format');
  }

  console.log(`🔑 Initializing Razorpay with Key ID: ${keyId.substring(0, 12)}...`);
  
  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret
  });
};

// Create Razorpay order
const createRazorpayOrder = async (school, orderData) => {
  // Development mode - return mock order for testing without real Razorpay credentials
  if (process.env.NODE_ENV === 'development' && (!school.razorpayConfig.keyId || school.razorpayConfig.keyId.includes('test_1234'))) {
    console.log('⚠️  Development Mode: Creating mock Razorpay order');
    return {
      id: `order_mock_${Date.now()}`,
      entity: 'order',
      amount: orderData.amount * 100,
      amount_paid: 0,
      amount_due: orderData.amount * 100,
      currency: orderData.currency || 'INR',
      receipt: orderData.receipt,
      status: 'created',
      attempts: 0,
      notes: orderData.notes || {},
      created_at: Math.floor(Date.now() / 1000)
    };
  }
  
  let razorpay;
  try {
    razorpay = getRazorpayInstance(school);
  } catch (error) {
    throw new Error(`Razorpay configuration error: ${error.message}`);
  }
  
  const options = {
    amount: orderData.amount * 100, // Amount in paise
    currency: orderData.currency || 'INR',
    receipt: orderData.receipt,
    notes: orderData.notes || {},
    payment_capture: 1 // Auto capture payments
  };

  try {
    console.log('Creating Razorpay order with options:', {
      ...options,
      amount: `₹${orderData.amount} (${options.amount} paise)`
    });
    
    const order = await razorpay.orders.create(options);
    console.log('✅ Razorpay order created successfully:', order.id);
    return order;
  } catch (error) {
    console.error('❌ Razorpay order creation failed:', {
      error: error.message,
      statusCode: error.statusCode,
      description: error.description,
      source: error.source,
      step: error.step,
      reason: error.reason,
      metadata: error.metadata
    });
    
    // Provide more specific error messages
    if (error.statusCode === 400) {
      throw new Error(`Invalid request to Razorpay: ${error.description || error.message}`);
    } else if (error.statusCode === 401) {
      throw new Error('Invalid Razorpay credentials. Please check your Key ID and Key Secret.');
    } else if (error.statusCode === 500) {
      throw new Error('Razorpay server error. Please try again later.');
    } else {
      throw new Error(`Failed to create Razorpay order: ${error.description || error.message || 'Unknown error'}`);
    }
  }
};

// Verify Razorpay payment signature
const verifyPaymentSignature = (school, paymentData) => {
  // Development mode - always return true for mock payments
  if (process.env.NODE_ENV === 'development' && paymentData.razorpay_order_id?.startsWith('order_mock_')) {
    console.log('⚠️  Development Mode: Mock payment signature verification (always true)');
    return true;
  }
  
  const encryptionKey = process.env.ENCRYPTION_KEY;
  const keySecret = decrypt(school.razorpayConfig.keySecret, encryptionKey);
  
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature
  } = paymentData;

  const body = razorpay_order_id + '|' + razorpay_payment_id;
  
  const expectedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(body.toString())
    .digest('hex');

  return expectedSignature === razorpay_signature;
};

// Verify webhook signature
const verifyWebhookSignature = (school, payload, signature) => {
  const encryptionKey = process.env.ENCRYPTION_KEY;
  const webhookSecret = decrypt(school.razorpayConfig.webhookSecret, encryptionKey);
  
  const expectedSignature = crypto
    .createHmac('sha256', webhookSecret)
    .update(payload)
    .digest('hex');

  return expectedSignature === signature;
};

// Capture payment (if manual capture is enabled)
const capturePayment = async (school, paymentId, amount) => {
  const razorpay = getRazorpayInstance(school);
  
  try {
    const payment = await razorpay.payments.capture(paymentId, amount * 100, 'INR');
    return payment;
  } catch (error) {
    throw new Error(`Failed to capture payment: ${error.message}`);
  }
};

// Fetch payment details
const fetchPaymentDetails = async (school, paymentId) => {
  // Development mode - return mock payment details
  if (process.env.NODE_ENV === 'development' && paymentId?.startsWith('pay_mock_')) {
    console.log('⚠️  Development Mode: Returning mock payment details');
    return {
      id: paymentId,
      entity: 'payment',
      amount: 150000, // Example amount in paise
      currency: 'INR',
      status: 'captured',
      method: 'card',
      captured: true,
      created_at: Math.floor(Date.now() / 1000)
    };
  }
  
  const razorpay = getRazorpayInstance(school);
  
  try {
    const payment = await razorpay.payments.fetch(paymentId);
    return payment;
  } catch (error) {
    throw new Error(`Failed to fetch payment details: ${error.message}`);
  }
};

// Refund payment
const refundPayment = async (school, paymentId, amount, notes) => {
  const razorpay = getRazorpayInstance(school);
  
  const refundOptions = {
    amount: amount * 100, // Amount in paise
    notes: notes || {}
  };

  try {
    const refund = await razorpay.payments.refund(paymentId, refundOptions);
    return refund;
  } catch (error) {
    throw new Error(`Failed to refund payment: ${error.message}`);
  }
};

// Generate receipt number
const generateReceiptNumber = (schoolCode, prefix = 'FEE') => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${schoolCode}_${prefix}_${timestamp}_${random}`;
};

// Calculate amount in paise (Razorpay uses paise)
const convertToPaise = (amount) => {
  return Math.round(amount * 100);
};

// Convert from paise to rupees
const convertFromPaise = (paise) => {
  return paise / 100;
};

// Validate amount (minimum 1 rupee for Razorpay)
const validateAmount = (amount) => {
  const minAmount = 1; // 1 rupee
  const maxAmount = 1000000; // 10 lakh rupees
  
  if (!amount || isNaN(amount)) {
    throw new Error('Invalid amount');
  }
  
  if (amount < minAmount) {
    throw new Error(`Minimum amount is ₹${minAmount}`);
  }
  
  if (amount > maxAmount) {
    throw new Error(`Maximum amount is ₹${maxAmount}`);
  }
  
  return true;
};

module.exports = {
  encrypt,
  decrypt,
  getRazorpayInstance,
  createRazorpayOrder,
  verifyPaymentSignature,
  verifyWebhookSignature,
  capturePayment,
  fetchPaymentDetails,
  refundPayment,
  generateReceiptNumber,
  convertToPaise,
  convertFromPaise,
  validateAmount
};