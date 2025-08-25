import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import styled, { createGlobalStyle } from 'styled-components';
import { AppProvider, useApp } from './context/AppContext';
import { AdminProvider, useAdmin } from './context/AdminContext';
import LoginTypeSelection from './components/auth/LoginTypeSelection';
import SchoolSelection from './components/auth/SchoolSelection';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import Dashboard from './components/dashboard/Dashboard';
import Payment from './components/payment/Payment';
import AdminLogin from './components/admin/AdminLogin';
import AdminDashboard from './components/admin/AdminDashboard';

// Global styles
const GlobalStyle = createGlobalStyle`
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }
  
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
      'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
      sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    background-color: #f7fafc;
    line-height: 1.6;
  }
  
  * {
    box-sizing: border-box;
  }
`;

const AppContainer = styled.div`
  min-height: 100vh;
`;

const Navbar = styled.nav`
  background: white;
  padding: 16px 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Logo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const LogoIcon = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 1.2rem;
`;

const LogoText = styled.div`
  font-size: 1.2rem;
  font-weight: 700;
  color: #2d3748;
`;

const UserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const AdminLink = styled.button`
  background: none;
  border: none;
  color: #667eea;
  font-size: 0.85rem;
  cursor: pointer;
  text-decoration: underline;
  
  &:hover {
    color: #5a67d8;
  }
`;

const WelcomeText = styled.span`
  color: #4a5568;
  font-size: 0.9rem;
`;

const LogoutButton = styled.button`
  background: none;
  border: 1px solid #e2e8f0;
  color: #4a5568;
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.85rem;
  transition: all 0.2s;
  
  &:hover {
    border-color: #cbd5e0;
    background: #f7fafc;
  }
`;

const NotificationContainer = styled.div`
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Notification = styled.div`
  background: white;
  border-radius: 12px;
  padding: 16px 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border-left: 4px solid ${props => {
    switch (props.type) {
      case 'success': return '#48bb78';
      case 'error': return '#e53e3e';
      case 'warning': return '#ed8936';
      default: return '#4299e1';
    }
  }};
  max-width: 400px;
  animation: slideIn 0.3s ease-out;
  
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
`;

const NotificationTitle = styled.div`
  font-weight: 600;
  color: #2d3748;
  margin-bottom: 4px;
`;

const NotificationMessage = styled.div`
  color: #4a5568;
  font-size: 0.9rem;
`;

// Notifications component
const Notifications = () => {
  const { state, actions } = useApp();
  
  return (
    <NotificationContainer>
      {state.ui.notifications.map((notification) => (
        <Notification 
          key={notification.id} 
          type={notification.type}
          onClick={() => actions.removeNotification(notification.id)}
        >
          <NotificationTitle>{notification.title}</NotificationTitle>
          <NotificationMessage>{notification.message}</NotificationMessage>
        </Notification>
      ))}
    </NotificationContainer>
  );
};

// Main App Content
const AppContent = () => {
  const { state, actions } = useApp();
  const { state: adminState } = useAdmin();
  const [currentView, setCurrentView] = useState('login-type-selection');
  const [selectedPaymentFees, setSelectedPaymentFees] = useState([]);
  const [isAdminMode, setIsAdminMode] = useState(false);

  useEffect(() => {
    // Determine initial view based on app state
    if (adminState.isAuthenticated) {
      setCurrentView('admin-dashboard');
    } else if (isAdminMode) {
      setCurrentView('admin-login');
    } else if (state.isAuthenticated) {
      setCurrentView('dashboard');
    } else if (state.selectedSchool && !isAdminMode) {
      setCurrentView('login');
    } else if (isAdminMode || state.selectedSchool) {
      // Don't change view if we're in a flow
      return;
    } else {
      setCurrentView('login-type-selection');
    }
  }, [state.isAuthenticated, state.selectedSchool, isAdminMode, adminState.isAuthenticated]);

  const handleSchoolSelect = (school) => {
    actions.setSelectedSchool(school);
    setCurrentView('login');
  };

  const handleLoginSuccess = () => {
    setCurrentView('dashboard');
  };

  const handleRegisterSuccess = () => {
    setCurrentView('dashboard');
  };

  const handlePayFees = (feeIds) => {
    if (feeIds === 'all') {
      // Pay all pending fees
      setSelectedPaymentFees('all');
    } else {
      setSelectedPaymentFees(feeIds);
    }
    setCurrentView('payment');
  };

  const handlePaymentSuccess = () => {
    setCurrentView('dashboard');
    // Refresh dashboard data would be handled by the context
  };

  const handleLogout = async () => {
    await actions.logout();
    setIsAdminMode(false);
    setCurrentView('login-type-selection');
  };

  const handleAdminMode = () => {
    setIsAdminMode(true);
    setCurrentView('admin-login');
  };

  const handleBackToStudent = () => {
    setIsAdminMode(false);
    setCurrentView('login-type-selection');
  };

  const handleSelectStudentLogin = () => {
    setIsAdminMode(false);
    setCurrentView('school-selection');
  };

  const handleSelectAdminLogin = () => {
    setIsAdminMode(true);
    setCurrentView('admin-login');
  };

  const renderNavbar = () => {
    if (!state.isAuthenticated || currentView === 'school-selection' || currentView === 'login-type-selection') {
      return null;
    }

    return (
      <Navbar>
        <Logo>
          <LogoIcon>
            {state.selectedSchool?.logo ? (
              <img 
                src={state.selectedSchool.logo} 
                alt="School Logo"
                style={{ width: '100%', height: '100%', borderRadius: '8px' }}
              />
            ) : (
              'SF'
            )}
          </LogoIcon>
          <div>
            <LogoText>
              {state.selectedSchool?.schoolName || 'School Fee Portal'}
            </LogoText>
            <div style={{ fontSize: '0.8rem', color: '#718096' }}>
              {state.selectedSchool?.schoolCode}
            </div>
          </div>
        </Logo>
        
        <UserInfo>
          <WelcomeText>
            Welcome, {state.user?.name?.firstName || state.user?.name}
          </WelcomeText>
          {!isAdminMode && (
            <AdminLink onClick={handleAdminMode}>
              Admin Portal
            </AdminLink>
          )}
          <LogoutButton onClick={handleLogout}>
            Logout
          </LogoutButton>
        </UserInfo>
      </Navbar>
    );
  };

  const renderContent = () => {
    switch (currentView) {
      case 'login-type-selection':
        return (
          <LoginTypeSelection 
            onSelectStudentLogin={handleSelectStudentLogin}
            onSelectAdminLogin={handleSelectAdminLogin}
          />
        );
        
      case 'school-selection':
        return (
          <SchoolSelection 
            onSchoolSelect={handleSchoolSelect}
          />
        );
      
      case 'login':
        return (
          <Login 
            school={state.selectedSchool}
            onChangeSchool={() => setCurrentView('school-selection')}
            onRegister={() => setCurrentView('register')}
          />
        );
      
      case 'register':
        return (
          <Register 
            school={state.selectedSchool}
            onChangeSchool={() => setCurrentView('school-selection')}
            onLogin={() => setCurrentView('login')}
          />
        );
      
      case 'dashboard':
        return (
          <Dashboard 
            onPayFees={handlePayFees}
            onViewHistory={(type) => {
              // Handle different view types (pending, payments, structure)
              console.log('View history:', type);
            }}
          />
        );
      
      case 'payment':
        return (
          <Payment 
            selectedFees={selectedPaymentFees}
            onBack={() => setCurrentView('dashboard')}
            onSuccess={handlePaymentSuccess}
          />
        );
      
      case 'admin-login':
        return (
          <AdminLogin 
            onBackToStudent={handleBackToStudent}
          />
        );
      
      case 'admin-dashboard':
        return (
          <AdminDashboard />
        );
      
      default:
        return (
          <LoginTypeSelection 
            onSelectStudentLogin={handleSelectStudentLogin}
            onSelectAdminLogin={handleSelectAdminLogin}
          />
        );
    }
  };

  return (
    <AppContainer>
      {renderNavbar()}
      {renderContent()}
      <Notifications />
    </AppContainer>
  );
};

// Root App component
function App() {
  return (
    <AppProvider>
      <AdminProvider>
        <GlobalStyle />
        <AppContent />
      </AdminProvider>
    </AppProvider>
  );
}

export default App;
