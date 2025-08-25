# Razorpay 401 Unauthorized Error - Troubleshooting Guide

## Problem Description
Error: `401 unauthorized` when accessing Razorpay Standard Checkout preferences API:
```
https://api.razorpay.com/v2/standard_checkout/preferences?key_id=rzp_test_your_key_here&session_token=...
```

## Root Cause Analysis

### 1. **Frontend Environment Variable Issue**
- The frontend was using `process.env.REACT_APP_RAZORPAY_KEY_ID` which was set to a placeholder value `rzp_test_your_key_here`
- This placeholder key is not a valid Razorpay key, causing authentication failures

### 2. **Architecture Mismatch**
- Our system is multi-school, where each school has its own Razorpay configuration
- Using a single environment variable for all schools doesn't align with this architecture
- The key should come from the backend per school, not from environment variables

### 3. **Incorrect API Usage**
- The error suggests direct calls to Razorpay's v2 Standard Checkout API
- Our implementation uses Razorpay Checkout.js (the correct approach)
- The direct API calls were likely caused by invalid key initialization

## Solution Implemented

### 1. **Frontend Changes**
- **File**: `/frontend/src/context/PaymentContext.js`
- **Change**: Modified `processPayment` function to use `order.razorpayKeyId` instead of `process.env.REACT_APP_RAZORPAY_KEY_ID`
- **Benefit**: Each school's payment uses their own Razorpay credentials

### 2. **Backend Changes**
- **File**: `/backend/routes/payments.js`
- **Change**: Added `razorpayKeyId` to the payment order response
- **Implementation**: Decrypt and include the school's Razorpay key ID in the order data sent to frontend

### 3. **Environment Cleanup**
- **File**: `/frontend/.env`
- **Change**: Removed `REACT_APP_RAZORPAY_KEY_ID=rzp_test_your_key_here`
- **Reason**: No longer needed since keys come from backend

## Code Changes

### PaymentContext.js
```javascript
// Before (WRONG)
const options = {
  key: process.env.REACT_APP_RAZORPAY_KEY_ID, // Undefined or placeholder
  // ...
};

// After (CORRECT)
if (!order.razorpayKeyId) {
  throw new Error('Razorpay configuration not found. Please contact administrator.');
}

const options = {
  key: order.razorpayKeyId, // School-specific key from backend
  // ...
};
```

### Backend Payment Route
```javascript
// Added in order creation response:
const razorpayKeyId = decrypt(school.razorpayConfig.keyId, encryptionKey);

const response = {
  // ... existing fields
  razorpayKeyId, // Include key ID for frontend
  // ...
};
```

## Verification Steps

### 1. **Check Environment Variables**
```bash
# Frontend .env should only have:
REACT_APP_API_URL=http://localhost:5000/api
# No REACT_APP_RAZORPAY_KEY_ID
```

### 2. **Test Payment Flow**
1. Login as student with fees pending
2. Select fees for payment
3. Click "Pay Now"
4. Verify Razorpay checkout opens with correct school credentials
5. No 401 errors should appear in browser console

### 3. **Check Backend Logs**
```bash
# Look for successful key decryption:
🔑 Initializing Razorpay with Key ID: rzp_test_R9V...
✅ Razorpay order created successfully: order_xxxxx
```

## Prevention Measures

### 1. **Environment Variable Management**
- Never put real Razorpay keys in environment variables for multi-school systems
- Use backend configuration with encrypted storage
- Document which environment variables are actually needed

### 2. **Error Handling**
- Always validate that Razorpay keys are properly configured before payment
- Provide clear error messages for configuration issues
- Implement graceful fallbacks for development mode

### 3. **Testing Protocol**
- Test with multiple schools to ensure each uses correct credentials
- Verify both test and live key scenarios
- Monitor browser console for unauthorized API calls

## Common Variations of This Error

### 1. **Invalid Key Format**
- Error: Key doesn't start with `rzp_test_` or `rzp_live_`
- Solution: Validate key format in backend before saving

### 2. **Key-Secret Mismatch**
- Error: Key and secret belong to different Razorpay accounts
- Solution: Validate credentials when saving configuration

### 3. **Expired/Regenerated Keys**
- Error: Keys were regenerated in Razorpay dashboard
- Solution: Update configuration with new keys

## Related Files
- `/frontend/src/context/PaymentContext.js` - Payment processing logic
- `/backend/routes/payments.js` - Payment order creation
- `/backend/utils/razorpay.js` - Razorpay utility functions
- `/frontend/.env` - Environment configuration
- `/backend/routes/admin.js` - Razorpay configuration management

## Testing Commands

```bash
# Check if backend is running
curl -X GET "http://localhost:5000/health" 

# Test payment order creation (requires valid student token)
curl -X POST "http://localhost:5000/api/payments/create-order" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_STUDENT_TOKEN" \
  -H "X-School-Id: SCHOOL_ID" \
  -d '{"feeIds": ["FEE_ID"]}'
```

---

**Note**: This fix ensures that each school in our multi-tenant system uses its own Razorpay credentials, preventing 401 errors and maintaining data isolation.