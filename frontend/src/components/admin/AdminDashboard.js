import React, { useEffect } from 'react';
import styled from 'styled-components';
import { useAdmin } from '../../context/AdminContext';
import FeeStructureManager from './FeeStructureManager';
import StudentManager from './StudentManager';
import ReportsView from './ReportsView';
import DashboardOverview from './DashboardOverview';
import RazorpayConfig from './RazorpayConfig';

const DashboardContainer = styled.div`
  min-height: 100vh;
  background: #f7fafc;
  display: flex;
`;

const Sidebar = styled.div`
  width: 280px;
  background: white;
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
`;

const SidebarHeader = styled.div`
  padding: 24px 20px;
  border-bottom: 1px solid #e2e8f0;
`;

const SchoolInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
`;

const SchoolLogo = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 1.2rem;
`;

const SchoolDetails = styled.div`
  flex: 1;
`;

const SchoolName = styled.div`
  font-weight: 600;
  color: #2d3748;
  font-size: 0.9rem;
  line-height: 1.2;
`;

const SchoolCode = styled.div`
  color: #718096;
  font-size: 0.8rem;
  margin-top: 2px;
`;

const AdminInfo = styled.div`
  padding: 12px 16px;
  background: #f7fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
`;

const AdminName = styled.div`
  font-weight: 600;
  color: #2d3748;
  font-size: 0.85rem;
`;

const AdminRole = styled.div`
  color: #667eea;
  font-size: 0.75rem;
  text-transform: uppercase;
  font-weight: 500;
  margin-top: 2px;
`;

const Navigation = styled.nav`
  flex: 1;
  padding: 20px 0;
`;

const NavItem = styled.button`
  width: 100%;
  padding: 12px 20px;
  border: none;
  background: ${props => props.active ? '#667eea' : 'transparent'};
  color: ${props => props.active ? 'white' : '#4a5568'};
  text-align: left;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 0.9rem;
  
  &:hover {
    background: ${props => props.active ? '#667eea' : '#f7fafc'};
    color: ${props => props.active ? 'white' : '#2d3748'};
  }
`;

const NavIcon = styled.span`
  font-size: 1.1rem;
  width: 20px;
  text-align: center;
`;

const SidebarFooter = styled.div`
  padding: 20px;
  border-top: 1px solid #e2e8f0;
`;

const LogoutButton = styled.button`
  width: 100%;
  padding: 10px 16px;
  border: 1px solid #e2e8f0;
  background: white;
  color: #4a5568;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.85rem;
  transition: all 0.2s;
  
  &:hover {
    background: #fed7d7;
    border-color: #fc8181;
    color: #c53030;
  }
`;

const MainContent = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
`;

const TopBar = styled.div`
  background: white;
  padding: 16px 24px;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: between;
`;

const PageTitle = styled.h1`
  color: #2d3748;
  font-size: 1.5rem;
  font-weight: 600;
  margin: 0;
  text-transform: capitalize;
`;

const ContentArea = styled.div`
  flex: 1;
  padding: 24px;
  overflow-y: auto;
`;

const AdminDashboard = () => {
  const { state, actions } = useAdmin();

  useEffect(() => {
    // Load initial data when dashboard mounts
    if (state.isAuthenticated) {
      actions.fetchFeeStructures();
      actions.fetchStudents();
      actions.fetchReports();
    }
  }, [state.isAuthenticated]);

  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'fee-structures', label: 'Fee Structures', icon: '💰' },
    { id: 'students', label: 'Students', icon: '👥' },
    { id: 'reports', label: 'Reports', icon: '📈' },
    { id: 'razorpay-config', label: 'Payment Settings', icon: '⚙️' }
  ];

  const getSchoolInitials = (name) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  const renderContent = () => {
    switch (state.currentView) {
      case 'dashboard':
        return <DashboardOverview />;
      case 'fee-structures':
        return <FeeStructureManager />;
      case 'students':
        return <StudentManager />;
      case 'reports':
        return <ReportsView />;
      case 'razorpay-config':
        return <RazorpayConfig />;
      default:
        return <DashboardOverview />;
    }
  };

  if (!state.isAuthenticated) {
    return null; // This should not happen as route protection should handle this
  }

  return (
    <DashboardContainer>
      <Sidebar>
        <SidebarHeader>
          <SchoolInfo>
            <SchoolLogo>
              {state.school?.logo ? (
                <img 
                  src={state.school.logo} 
                  alt={state.school.schoolName}
                  style={{ width: '100%', height: '100%', borderRadius: '12px' }}
                />
              ) : (
                getSchoolInitials(state.school?.schoolName || 'S')
              )}
            </SchoolLogo>
            <SchoolDetails>
              <SchoolName>{state.school?.schoolName}</SchoolName>
              <SchoolCode>{state.school?.schoolCode}</SchoolCode>
            </SchoolDetails>
          </SchoolInfo>
          
          <AdminInfo>
            <AdminName>{state.admin?.name?.firstName} {state.admin?.name?.lastName}</AdminName>
            <AdminRole>{state.admin?.role?.replace('_', ' ')}</AdminRole>
          </AdminInfo>
        </SidebarHeader>
        
        <Navigation>
          {navigationItems.map(item => (
            <NavItem
              key={item.id}
              active={state.currentView === item.id}
              onClick={() => actions.setCurrentView(item.id)}
            >
              <NavIcon>{item.icon}</NavIcon>
              {item.label}
            </NavItem>
          ))}
        </Navigation>
        
        <SidebarFooter>
          <LogoutButton onClick={actions.logout}>
            🚪 Sign Out
          </LogoutButton>
        </SidebarFooter>
      </Sidebar>
      
      <MainContent>
        <TopBar>
          <PageTitle>
            {navigationItems.find(item => item.id === state.currentView)?.label || 'Dashboard'}
          </PageTitle>
        </TopBar>
        
        <ContentArea>
          {renderContent()}
        </ContentArea>
      </MainContent>
    </DashboardContainer>
  );
};

export default AdminDashboard;