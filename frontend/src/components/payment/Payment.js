import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { usePayment } from '../../context/PaymentContext';
import { useFees } from '../../context/FeeContext';
import { useApp } from '../../context/AppContext';

// Styled components
const PaymentContainer = styled.div`
  padding: 24px;
  max-width: 800px;
  margin: 0 auto;
`;

const Header = styled.div`
  margin-bottom: 32px;
  text-align: center;
`;

const Title = styled.h1`
  color: #2d3748;
  font-size: 2rem;
  font-weight: 700;
  margin: 0 0 8px 0;
`;

const Subtitle = styled.p`
  color: #718096;
  font-size: 1rem;
  margin: 0;
`;

const PaymentCard = styled.div`
  background: white;
  border-radius: 16px;
  padding: 32px;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2e8f0;
  margin-bottom: 24px;
`;

const SectionTitle = styled.h2`
  color: #2d3748;
  font-size: 1.3rem;
  font-weight: 600;
  margin: 0 0 20px 0;
  padding-bottom: 12px;
  border-bottom: 2px solid #f7fafc;
`;

const FeeList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
`;

const FeeItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  background: #f8f9fa;
  
  ${props => props.selected && `
    border-color: #667eea;
    background: #f0f4ff;
  `}
`;

const FeeCheckbox = styled.input`
  margin-right: 16px;
  transform: scale(1.2);
  cursor: pointer;
`;

const FeeInfo = styled.div`
  flex: 1;
`;

const FeeTitle = styled.div`
  font-weight: 600;
  color: #2d3748;
  margin-bottom: 4px;
  font-size: 1.1rem;
`;

const FeeDetails = styled.div`
  font-size: 0.9rem;
  color: #718096;
`;

const FeeAmount = styled.div`
  text-align: right;
`;

const AmountValue = styled.div`
  font-weight: 700;
  color: #2d3748;
  font-size: 1.2rem;
`;

const AmountBreakdown = styled.div`
  font-size: 0.85rem;
  color: #718096;
  margin-top: 4px;
`;

const StatusBadge = styled.span`
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  
  ${props => {
    switch (props.status) {
      case 'overdue':
        return 'background: #fed7d7; color: #c53030;';
      case 'pending':
        return 'background: #fef5e7; color: #c05621;';
      default:
        return 'background: #e2e8f0; color: #4a5568;';
    }
  }}
`;

const SummaryCard = styled.div`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
`;

const SummaryRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  
  &:last-child {
    margin-bottom: 0;
    padding-top: 12px;
    border-top: 1px solid rgba(255, 255, 255, 0.2);
    font-weight: 700;
    font-size: 1.1rem;
  }
`;

const PaymentActions = styled.div`
  display: flex;
  gap: 16px;
  justify-content: center;
  
  @media (max-width: 640px) {
    flex-direction: column;
  }
`;

const Button = styled.button`
  padding: 16px 32px;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
  
  ${props => props.variant === 'primary' ? `
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
    }
    
    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none;
      box-shadow: none;
    }
  ` : `
    background: white;
    color: #667eea;
    border: 2px solid #667eea;
    
    &:hover {
      background: #667eea;
      color: white;
    }
  `}
`;

const LoadingSpinner = styled.div`
  display: inline-block;
  width: 20px;
  height: 20px;
  border: 2px solid #ffffff;
  border-radius: 50%;
  border-top-color: transparent;
  animation: spin 1s ease-in-out infinite;
  margin-right: 8px;
  
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

const ErrorMessage = styled.div`
  background: #fed7d7;
  color: #c53030;
  padding: 16px;
  border-radius: 12px;
  text-align: center;
  margin-bottom: 24px;
`;

const SuccessMessage = styled.div`
  background: #c6f6d5;
  color: #22543d;
  padding: 16px;
  border-radius: 12px;
  text-align: center;
  margin-bottom: 24px;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: #718096;
`;

const Payment = ({ selectedFees: initialSelectedFees, onBack, onSuccess }) => {
  const { payment, payFees, clearError } = usePayment();
  const { fees, loadPendingFees } = useFees();
  const { actions } = useApp();
  const [selectedFees, setSelectedFees] = useState(initialSelectedFees || []);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  useEffect(() => {
    // Load pending fees if not already loaded
    if (!fees.pendingFees || fees.pendingFees.length === 0) {
      loadPendingFees();
    }
  }, []);

  useEffect(() => {
    // Clear any payment errors when component mounts
    if (payment.error) {
      clearError();
    }
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const handleFeeSelection = (feeId, isChecked) => {
    if (isChecked) {
      setSelectedFees(prev => [...prev, feeId]);
    } else {
      setSelectedFees(prev => prev.filter(id => id !== feeId));
    }
  };

  const handleSelectAll = () => {
    if (selectedFees.length === fees.pendingFees.length) {
      setSelectedFees([]);
    } else {
      setSelectedFees(fees.pendingFees.map(fee => fee.id));
    }
  };

  const getSelectedFeesData = () => {
    return fees.pendingFees.filter(fee => selectedFees.includes(fee.id));
  };

  const calculateTotal = () => {
    const selectedFeesData = getSelectedFeesData();
    return selectedFeesData.reduce((total, fee) => {
      return total + (fee.totalPayable || fee.pendingAmount);
    }, 0);
  };

  const calculateBreakdown = () => {
    const selectedFeesData = getSelectedFeesData();
    const baseAmount = selectedFeesData.reduce((total, fee) => total + fee.totalAmount, 0);
    const lateFees = selectedFeesData.reduce((total, fee) => total + (fee.lateFeeAmount || 0), 0);
    const discount = selectedFeesData.reduce((total, fee) => total + (fee.discountAmount || 0), 0);
    
    return { baseAmount, lateFees, discount };
  };

  const handlePayment = async () => {
    if (selectedFees.length === 0) {
      actions.addNotification({
        type: 'warning',
        title: 'No Fees Selected',
        message: 'Please select at least one fee to pay.'
      });
      return;
    }

    try {
      const result = await payFees(selectedFees);
      
      if (result.success) {
        setPaymentSuccess(true);
        actions.addNotification({
          type: 'success',
          title: 'Payment Successful!',
          message: 'Your fee payment has been processed successfully.'
        });
        
        setTimeout(() => {
          if (onSuccess) {
            onSuccess();
          }
        }, 2000);
      }
    } catch (error) {
      console.error('Payment error:', error);
      actions.addNotification({
        type: 'error',
        title: 'Payment Failed',
        message: error.message || 'Payment could not be processed. Please try again.'
      });
    }
  };

  if (fees.isLoading) {
    return (
      <PaymentContainer>
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <LoadingSpinner style={{ width: '40px', height: '40px' }} />
          <p>Loading fees...</p>
        </div>
      </PaymentContainer>
    );
  }

  if (!fees.pendingFees || fees.pendingFees.length === 0) {
    return (
      <PaymentContainer>
        <EmptyState>
          <h2>🎉 No Pending Fees</h2>
          <p>Great! You don't have any pending fees at the moment.</p>
          <Button variant="secondary" onClick={onBack} style={{ marginTop: '20px' }}>
            Back to Dashboard
          </Button>
        </EmptyState>
      </PaymentContainer>
    );
  }

  if (paymentSuccess) {
    return (
      <PaymentContainer>
        <SuccessMessage>
          <h2 style={{ margin: '0 0 16px 0' }}>🎉 Payment Successful!</h2>
          <p>Your fee payment has been processed successfully. You will be redirected to the dashboard shortly.</p>
        </SuccessMessage>
      </PaymentContainer>
    );
  }

  const breakdown = calculateBreakdown();
  const totalAmount = calculateTotal();

  return (
    <PaymentContainer>
      <Header>
        <Title>Fee Payment</Title>
        <Subtitle>Select the fees you want to pay and proceed with payment</Subtitle>
      </Header>

      {payment.error && (
        <ErrorMessage>
          {payment.error}
          <button 
            onClick={clearError}
            style={{
              marginLeft: '12px',
              background: 'none',
              border: 'none',
              color: '#c53030',
              textDecoration: 'underline',
              cursor: 'pointer'
            }}
          >
            Dismiss
          </button>
        </ErrorMessage>
      )}

      <PaymentCard>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <SectionTitle style={{ margin: 0, border: 'none', padding: 0 }}>
            Pending Fees ({fees.pendingFees.length})
          </SectionTitle>
          <Button 
            variant="secondary" 
            onClick={handleSelectAll}
            style={{ padding: '8px 16px', fontSize: '0.9rem' }}
          >
            {selectedFees.length === fees.pendingFees.length ? 'Deselect All' : 'Select All'}
          </Button>
        </div>

        <FeeList>
          {fees.pendingFees.map((fee) => (
            <FeeItem 
              key={fee.id} 
              selected={selectedFees.includes(fee.id)}
            >
              <FeeCheckbox
                type="checkbox"
                checked={selectedFees.includes(fee.id)}
                onChange={(e) => handleFeeSelection(fee.id, e.target.checked)}
              />
              <FeeInfo>
                <FeeTitle>{fee.feeTitle}</FeeTitle>
                <FeeDetails>
                  Due: {formatDate(fee.dueDate)} • 
                  <StatusBadge status={fee.status} style={{ marginLeft: '8px' }}>
                    {fee.status.toUpperCase()}
                  </StatusBadge>
                  {fee.isOverdue && (
                    <span style={{ color: '#e53e3e', marginLeft: '8px' }}>
                      ({fee.daysOverdue} days overdue)
                    </span>
                  )}
                </FeeDetails>
              </FeeInfo>
              <FeeAmount>
                <AmountValue>{formatCurrency(fee.totalPayable || fee.pendingAmount)}</AmountValue>
                {fee.lateFeeAmount > 0 && (
                  <AmountBreakdown style={{ color: '#e53e3e' }}>
                    Late fee: {formatCurrency(fee.lateFeeAmount)}
                  </AmountBreakdown>
                )}
              </FeeAmount>
            </FeeItem>
          ))}
        </FeeList>
      </PaymentCard>

      {selectedFees.length > 0 && (
        <SummaryCard>
          <SectionTitle style={{ color: 'white', border: 'none', margin: '0 0 20px 0' }}>
            Payment Summary
          </SectionTitle>
          
          <SummaryRow>
            <span>Base Amount:</span>
            <span>{formatCurrency(breakdown.baseAmount)}</span>
          </SummaryRow>
          
          {breakdown.lateFees > 0 && (
            <SummaryRow>
              <span>Late Fees:</span>
              <span>{formatCurrency(breakdown.lateFees)}</span>
            </SummaryRow>
          )}
          
          {breakdown.discount > 0 && (
            <SummaryRow>
              <span>Discount:</span>
              <span>-{formatCurrency(breakdown.discount)}</span>
            </SummaryRow>
          )}
          
          <SummaryRow>
            <span>Total Amount:</span>
            <span>{formatCurrency(totalAmount)}</span>
          </SummaryRow>
        </SummaryCard>
      )}

      <PaymentActions>
        <Button variant="secondary" onClick={onBack}>
          Back to Dashboard
        </Button>
        
        <Button 
          variant="primary" 
          onClick={handlePayment}
          disabled={selectedFees.length === 0 || payment.isProcessing}
        >
          {payment.isProcessing ? (
            <>
              <LoadingSpinner />
              Processing...
            </>
          ) : (
            `Pay ${formatCurrency(totalAmount)}`
          )}
        </Button>
      </PaymentActions>
    </PaymentContainer>
  );
};

export default Payment;