import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useFees } from '../../context/FeeContext';
import { useApp } from '../../context/AppContext';

// Styled components
const DashboardContainer = styled.div`
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
`;

const Header = styled.div`
  margin-bottom: 32px;
`;

const WelcomeText = styled.h1`
  color: #2d3748;
  font-size: 2rem;
  font-weight: 700;
  margin: 0 0 8px 0;
`;

const SubText = styled.p`
  color: #718096;
  font-size: 1rem;
  margin: 0;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
`;

const StatCard = styled.div`
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid #e2e8f0;
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: ${props => props.color || '#667eea'};
  }
`;

const StatValue = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: #2d3748;
  margin-bottom: 8px;
`;

const StatLabel = styled.div`
  color: #718096;
  font-size: 0.9rem;
  font-weight: 500;
`;

const StatSubValue = styled.div`
  color: ${props => props.color || '#718096'};
  font-size: 0.85rem;
  margin-top: 4px;
`;

const SectionGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
  margin-bottom: 32px;
  
  @media (max-width: 968px) {
    grid-template-columns: 1fr;
  }
`;

const Section = styled.div`
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid #e2e8f0;
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e2e8f0;
`;

const SectionTitle = styled.h2`
  color: #2d3748;
  font-size: 1.3rem;
  font-weight: 600;
  margin: 0;
`;

const ViewAllButton = styled.button`
  background: none;
  border: none;
  color: #667eea;
  font-size: 0.9rem;
  cursor: pointer;
  padding: 4px 0;
  
  &:hover {
    color: #5a67d8;
    text-decoration: underline;
  }
`;

const FeeList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const FeeItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  transition: all 0.2s;
  
  &:hover {
    border-color: #cbd5e0;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  }
`;

const FeeInfo = styled.div`
  flex: 1;
`;

const FeeTitle = styled.div`
  font-weight: 600;
  color: #2d3748;
  margin-bottom: 4px;
`;

const FeeDetails = styled.div`
  font-size: 0.85rem;
  color: #718096;
`;

const FeeAmount = styled.div`
  text-align: right;
`;

const AmountValue = styled.div`
  font-weight: 700;
  color: #2d3748;
  font-size: 1.1rem;
`;

const AmountLabel = styled.div`
  font-size: 0.8rem;
  color: #718096;
`;

const StatusBadge = styled.span`
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  
  ${props => {
    switch (props.status) {
      case 'paid':
        return 'background: #c6f6d5; color: #22543d;';
      case 'pending':
        return 'background: #fef5e7; color: #c05621;';
      case 'overdue':
        return 'background: #fed7d7; color: #c53030;';
      default:
        return 'background: #e2e8f0; color: #4a5568;';
    }
  }}
`;

const PayButton = styled.button`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  margin-left: 12px;
  transition: all 0.2s;
  
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
  }
`;

const LoadingSpinner = styled.div`
  border: 2px solid #f3f3f3;
  border-top: 2px solid #667eea;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin: 40px auto;
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const ErrorMessage = styled.div`
  background: #fed7d7;
  color: #c53030;
  padding: 16px;
  border-radius: 12px;
  text-align: center;
  margin: 20px 0;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 40px 20px;
  color: #718096;
`;

const QuickActions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const ActionButton = styled.button`
  background: white;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  padding: 16px;
  text-align: left;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    border-color: #667eea;
    box-shadow: 0 2px 8px rgba(102, 126, 234, 0.15);
  }
`;

const ActionTitle = styled.div`
  font-weight: 600;
  color: #2d3748;
  margin-bottom: 4px;
`;

const ActionDescription = styled.div`
  font-size: 0.85rem;
  color: #718096;
`;

const Dashboard = ({ onPayFees, onViewHistory }) => {
  const { state } = useApp();
  const { fees, loadDashboard, loadPendingFees } = useFees();
  const [selectedFees, setSelectedFees] = useState([]);

  useEffect(() => {
    // Load dashboard data when component mounts
    loadDashboard();
    loadPendingFees();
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

  const handlePayFee = (feeId) => {
    setSelectedFees([feeId]);
    onPayFees([feeId]);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid': return '#48bb78';
      case 'pending': return '#ed8936';
      case 'overdue': return '#e53e3e';
      default: return '#718096';
    }
  };

  if (fees.isLoading) {
    return (
      <DashboardContainer>
        <LoadingSpinner />
      </DashboardContainer>
    );
  }

  if (fees.error) {
    return (
      <DashboardContainer>
        <ErrorMessage>
          {fees.error}
        </ErrorMessage>
      </DashboardContainer>
    );
  }

  const dashboard = fees.dashboard;
  const pendingFees = fees.pendingFees?.slice(0, 5) || []; // Show only first 5

  return (
    <DashboardContainer>
      <Header>
        <WelcomeText>Welcome back, {state.user?.name?.firstName}</WelcomeText>
        <SubText>Here's your fee overview for {state.user?.academicYear}</SubText>
      </Header>

      {dashboard && (
        <StatsGrid>
          <StatCard color="#48bb78">
            <StatValue>{formatCurrency(dashboard.summary?.totalAmount || 0)}</StatValue>
            <StatLabel>Total Fees</StatLabel>
            <StatSubValue>{dashboard.summary?.totalFees || 0} fee items</StatSubValue>
          </StatCard>

          <StatCard color="#ed8936">
            <StatValue>{formatCurrency(dashboard.summary?.pendingAmount || 0)}</StatValue>
            <StatLabel>Pending Amount</StatLabel>
            <StatSubValue color="#ed8936">{dashboard.summary?.pendingFees || 0} pending</StatSubValue>
          </StatCard>

          <StatCard color="#38b2ac">
            <StatValue>{formatCurrency(dashboard.summary?.paidAmount || 0)}</StatValue>
            <StatLabel>Paid Amount</StatLabel>
            <StatSubValue color="#38b2ac">{dashboard.summary?.paidFees || 0} completed</StatSubValue>
          </StatCard>

          <StatCard color="#e53e3e">
            <StatValue>{dashboard.summary?.overdueFees || 0}</StatValue>
            <StatLabel>Overdue Fees</StatLabel>
            <StatSubValue color="#e53e3e">
              {formatCurrency(dashboard.summary?.lateFeeAmount || 0)} late fees
            </StatSubValue>
          </StatCard>
        </StatsGrid>
      )}

      <SectionGrid>
        <Section>
          <SectionHeader>
            <SectionTitle>Pending Fees</SectionTitle>
            {pendingFees.length > 0 && (
              <ViewAllButton onClick={() => onViewHistory('pending')}>
                View All
              </ViewAllButton>
            )}
          </SectionHeader>

          {pendingFees.length === 0 ? (
            <EmptyState>
              🎉 Great! No pending fees at the moment.
            </EmptyState>
          ) : (
            <FeeList>
              {pendingFees.map((fee) => (
                <FeeItem key={fee.id}>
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
                    <AmountLabel>
                      {fee.lateFeeAmount > 0 && (
                        <span style={{ color: '#e53e3e' }}>
                          +{formatCurrency(fee.lateFeeAmount)} late fee
                        </span>
                      )}
                    </AmountLabel>
                    <PayButton onClick={() => handlePayFee(fee.id)}>
                      Pay Now
                    </PayButton>
                  </FeeAmount>
                </FeeItem>
              ))}
            </FeeList>
          )}
        </Section>

        <Section>
          <SectionHeader>
            <SectionTitle>Quick Actions</SectionTitle>
          </SectionHeader>
          
          <QuickActions>
            <ActionButton onClick={() => onPayFees('all')}>
              <ActionTitle>💳 Pay All Pending</ActionTitle>
              <ActionDescription>
                Pay all your pending fees at once
              </ActionDescription>
            </ActionButton>
            
            <ActionButton onClick={() => onViewHistory('payments')}>
              <ActionTitle>📊 Payment History</ActionTitle>
              <ActionDescription>
                View your past payments and receipts
              </ActionDescription>
            </ActionButton>
            
            <ActionButton onClick={() => onViewHistory('structure')}>
              <ActionTitle>📋 Fee Structure</ActionTitle>
              <ActionDescription>
                View fee details for your class
              </ActionDescription>
            </ActionButton>
            
            <ActionButton onClick={() => window.print()}>
              <ActionTitle>🖨️ Print Summary</ActionTitle>
              <ActionDescription>
                Print your fee summary
              </ActionDescription>
            </ActionButton>
          </QuickActions>
        </Section>
      </SectionGrid>
    </DashboardContainer>
  );
};

export default Dashboard;