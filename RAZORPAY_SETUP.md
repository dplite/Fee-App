# Razorpay Integration Setup Guide

## Overview
This guide will help you set up Razorpay payment gateway for the School Fee Collection Platform.

## Prerequisites
1. Admin access to the platform
2. Razorpay account (test or live)
3. Basic understanding of payment processing

## Step 1: Create Razorpay Account

### For Testing (Development)
1. Go to [https://razorpay.com](https://razorpay.com)
2. Click "Sign Up" and create an account
3. Verify your email address
4. Complete the basic KYC (for test mode)

### For Production (Live)
1. Complete full KYC verification
2. Add business details
3. Upload required documents
4. Wait for approval (usually 1-2 business days)

## Step 2: Get API Credentials

### Test Credentials
1. Login to your Razorpay dashboard
2. Go to **Settings** → **API Keys**
3. In the **Test Mode** section:
   - Click "Generate Test Key"
   - Note down the **Key ID** (starts with `rzp_test_`)
   - Click "Download Key Secret" to get the **Key Secret**

### Live Credentials (Production Only)
1. Switch to **Live Mode** in the dashboard
2. Go to **Settings** → **API Keys**
3. Click "Generate Live Key"
4. Complete additional verification if required
5. Note down the **Key ID** (starts with `rzp_live_`)
6. Download the **Key Secret**

## Step 3: Configure in Admin Portal

1. **Access Admin Portal**
   - Go to your school's admin portal
   - Login with admin credentials
   - Navigate to **Payment Settings** in the sidebar

2. **Enter Credentials**
   - **Key ID**: Enter your Razorpay Key ID
   - **Key Secret**: Enter your Razorpay Key Secret  
   - **Webhook Secret**: (Optional) For additional security

3. **Save Configuration**
   - Click "Save Configuration"
   - Verify the status shows "✅ Active"

## Step 4: Configure Webhooks (Optional but Recommended)

### In Razorpay Dashboard
1. Go to **Settings** → **Webhooks**
2. Click "Create Webhook"
3. Enter webhook URL: `https://yourdomain.com/api/payments/webhook`
4. Select events:
   - `payment.captured`
   - `payment.failed`
   - `order.paid`
5. Generate and copy the **Webhook Secret**
6. Add this secret to your admin portal configuration

## Step 5: Test Payment Flow

### Test Mode Testing
1. Use test card numbers provided by Razorpay:
   - **Success**: 4111 1111 1111 1111
   - **Failure**: 4000 0000 0000 0002
   - **CVV**: Any 3 digits
   - **Expiry**: Any future date

2. Test the complete flow:
   - Student login
   - View pending fees
   - Select fees for payment
   - Complete payment process
   - Verify payment success

## Step 6: Go Live (Production)

### Before Going Live
1. ✅ Complete full KYC with Razorpay
2. ✅ Test thoroughly in test mode
3. ✅ Configure webhooks
4. ✅ Set up proper SSL certificate
5. ✅ Review all payment flows

### Switch to Live Mode
1. Generate live API keys from Razorpay dashboard
2. Update admin portal with live credentials
3. Test with small amounts initially
4. Monitor transactions closely

## Security Best Practices

### API Key Security
- ✅ Never expose keys in frontend code
- ✅ Keys are encrypted in database
- ✅ Use environment variables
- ✅ Rotate keys periodically

### Webhook Security
- ✅ Always verify webhook signatures
- ✅ Use HTTPS for webhook URLs
- ✅ Implement proper error handling

### Payment Security
- ✅ Validate amounts server-side
- ✅ Implement session timeouts
- ✅ Log all payment activities
- ✅ Monitor for suspicious activities

## Common Issues & Solutions

### "Payment gateway not configured"
- **Cause**: Razorpay credentials not set or inactive
- **Solution**: Configure credentials in admin portal

### "Invalid API key"
- **Cause**: Wrong key ID or key secret
- **Solution**: Double-check credentials from Razorpay dashboard

### "Order creation failed"
- **Cause**: Network issues or invalid parameters
- **Solution**: Check internet connection and validate request data

### "Payment verification failed"
- **Cause**: Invalid signature or expired order
- **Solution**: Ensure proper signature verification and order timeout handling

## Support

### Razorpay Support
- Documentation: [https://razorpay.com/docs](https://razorpay.com/docs)
- Support: [https://razorpay.com/support](https://razorpay.com/support)
- Community: [https://razorpay.com/community](https://razorpay.com/community)

### Platform Support
- Check admin logs for detailed error messages
- Verify school configuration
- Test in different browsers
- Clear browser cache if needed

## Compliance & Legal

### India Specific
- ✅ Ensure GST compliance
- ✅ Maintain payment records
- ✅ Follow RBI guidelines
- ✅ Implement data protection measures

### General
- ✅ PCI DSS compliance (handled by Razorpay)
- ✅ Data privacy regulations
- ✅ Financial record keeping
- ✅ Audit trail maintenance

---

**Note**: Always start with test mode and thoroughly test all scenarios before going live with real payments.