import React, { useEffect } from 'react';
import styled from 'styled-components';
import { useAdmin } from '../../context/AdminContext';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
`;

const MetricCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  border-left: 4px solid ${props => props.color || '#667eea'};
`;

const MetricIcon = styled.div`
  font-size: 2rem;
  margin-bottom: 12px;
`;

const MetricValue = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: #2d3748;
  margin-bottom: 4px;
`;

const MetricLabel = styled.div`
  color: #718096;
  font-size: 0.9rem;
  font-weight: 500;
`;

const MetricChange = styled.div`
  color: ${props => props.positive ? '#48bb78' : '#e53e3e'};
  font-size: 0.8rem;
  font-weight: 500;
  margin-top: 8px;
`;

const SectionTitle = styled.h2`
  color: #2d3748;
  margin: 0 0 16px 0;
  font-size: 1.3rem;
  font-weight: 600;
`;

const QuickActions = styled.div`
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
`;

const ActionGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-top: 16px;
`;

const ActionButton = styled.button`
  padding: 16px 20px;
  border: 2px solid #e2e8f0;
  background: white;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  text-align: left;
  
  &:hover {
    border-color: #667eea;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
  }
`;

const ActionIcon = styled.div`
  font-size: 1.5rem;
  margin-bottom: 8px;
`;

const ActionTitle = styled.div`
  font-weight: 600;
  color: #2d3748;
  margin-bottom: 4px;
`;

const ActionDescription = styled.div`
  color: #718096;
  font-size: 0.85rem;
`;

const RecentActivity = styled.div`
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
`;

const ActivityList = styled.div`
  margin-top: 16px;
`;

const ActivityItem = styled.div`
  padding: 12px 0;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  &:last-child {
    border-bottom: none;
  }
`;

const ActivityDescription = styled.div`
  color: #4a5568;
  font-size: 0.9rem;
`;

const ActivityTime = styled.div`
  color: #718096;
  font-size: 0.8rem;
`;

const DashboardOverview = () => {
  const { state, actions } = useAdmin();

  useEffect(() => {
    // Fetch latest reports data
    actions.fetchReports();
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount || 0);
  };

  const metrics = [
    {
      icon: '👥',
      value: state.students.length || 0,
      label: 'Total Students',
      color: '#667eea',
      change: '+12 this month',
      positive: true
    },
    {
      icon: '💰',
      value: formatCurrency(state.reports?.summary?.totalFeesAssigned || 0),
      label: 'Total Fees Assigned',
      color: '#48bb78',
      change: `${state.reports?.summary?.collectionRate || 0}% collected`,
      positive: true
    },
    {
      icon: '📊',
      value: state.feeStructures.length || 0,
      label: 'Fee Structures',
      color: '#ed8936',
      change: 'Across all classes',
      positive: true
    },
    {
      icon: '⏰',
      value: formatCurrency(state.reports?.summary?.pendingAmount || 0),
      label: 'Pending Collections',
      color: '#e53e3e',
      change: 'Due this month',
      positive: false
    }
  ];

  const quickActions = [
    {
      icon: '💰',
      title: 'Create Fee Structure',
      description: 'Add new fee types for classes',
      onClick: () => actions.setCurrentView('fee-structures')
    },
    {
      icon: '👥',
      title: 'Manage Students',
      description: 'View and manage student records',
      onClick: () => actions.setCurrentView('students')
    },
    {
      icon: '📧',
      title: 'Send Reminders',
      description: 'Send payment reminders to parents',
      onClick: () => console.log('Send reminders')
    },
    {
      icon: '📈',
      title: 'View Reports',
      description: 'Generate collection reports',
      onClick: () => actions.setCurrentView('reports')
    }
  ];

  const recentActivities = [
    { description: 'New fee structure created for Class 10', time: '2 hours ago' },
    { description: 'Payment received from John Doe (Class 11)', time: '4 hours ago' },
    { description: 'Late fee applied to 5 students', time: '1 day ago' },
    { description: 'Monthly report generated', time: '2 days ago' },
    { description: 'New student Alice Smith registered', time: '3 days ago' }
  ];

  return (
    <Container>
      <MetricsGrid>
        {metrics.map((metric, index) => (
          <MetricCard key={index} color={metric.color}>
            <MetricIcon>{metric.icon}</MetricIcon>
            <MetricValue>{metric.value}</MetricValue>
            <MetricLabel>{metric.label}</MetricLabel>
            <MetricChange positive={metric.positive}>
              {metric.change}
            </MetricChange>
          </MetricCard>
        ))}
      </MetricsGrid>

      <QuickActions>
        <SectionTitle>Quick Actions</SectionTitle>
        <ActionGrid>
          {quickActions.map((action, index) => (
            <ActionButton key={index} onClick={action.onClick}>
              <ActionIcon>{action.icon}</ActionIcon>
              <ActionTitle>{action.title}</ActionTitle>
              <ActionDescription>{action.description}</ActionDescription>
            </ActionButton>
          ))}
        </ActionGrid>
      </QuickActions>

      <RecentActivity>
        <SectionTitle>Recent Activity</SectionTitle>
        <ActivityList>
          {recentActivities.map((activity, index) => (
            <ActivityItem key={index}>
              <ActivityDescription>{activity.description}</ActivityDescription>
              <ActivityTime>{activity.time}</ActivityTime>
            </ActivityItem>
          ))}
        </ActivityList>
      </RecentActivity>
    </Container>
  );
};

export default DashboardOverview;