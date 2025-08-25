import React from 'react';
import styled from 'styled-components';

const Container = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;
`;

const BackgroundPattern = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  opacity: 0.1;
  background-image: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
`;

const Card = styled.div`
  background: white;
  border-radius: 20px;
  padding: 48px 40px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 480px;
  text-align: center;
  position: relative;
  z-index: 1;
`;

const Logo = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 32px;
`;

const LogoIcon = styled.div`
  width: 60px;
  height: 60px;
  border-radius: 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 1.8rem;
`;

const LogoText = styled.div`
  font-size: 1.8rem;
  font-weight: 700;
  color: #2d3748;
`;

const Title = styled.h1`
  color: #2d3748;
  margin-bottom: 12px;
  font-size: 1.8rem;
  font-weight: 700;
`;

const Subtitle = styled.p`
  color: #718096;
  margin-bottom: 32px;
  font-size: 1rem;
  line-height: 1.5;
`;

const TabContainer = styled.div`
  display: flex;
  background: #f7fafc;
  border-radius: 16px;
  padding: 8px;
  margin-bottom: 32px;
  position: relative;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.06);
`;

const Tab = styled.button`
  flex: 1;
  padding: 16px 24px;
  border: none;
  border-radius: 12px;
  background: ${props => props.active ? 'white' : 'transparent'};
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  z-index: 1;
  
  ${props => props.active && `
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    transform: translateY(-2px);
  `}
  
  &:hover {
    ${props => !props.active && `
      background: rgba(255, 255, 255, 0.5);
    `}
  }
`;

const TabIcon = styled.div`
  font-size: 2rem;
  margin-bottom: 8px;
`;

const TabTitle = styled.div`
  font-size: 1.1rem;
  font-weight: 600;
  color: ${props => props.active ? '#2d3748' : '#718096'};
  margin-bottom: 4px;
  transition: color 0.3s ease;
`;

const TabDescription = styled.div`
  font-size: 0.85rem;
  color: ${props => props.active ? '#4a5568' : '#a0aec0'};
  line-height: 1.3;
  transition: color 0.3s ease;
`;

const ContinueButton = styled.button`
  width: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 16px 24px;
  border-radius: 12px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 24px;
  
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
`;

const LoginOptionsContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-bottom: 32px;
`;

const LoginOption = styled.button`
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px 24px;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  background: white;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: left;
  
  &:hover {
    border-color: #667eea;
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(102, 126, 234, 0.15);
  }
  
  &:active {
    transform: translateY(0);
  }
`;



const Footer = styled.div`
  text-align: center;
  color: #a0aec0;
  font-size: 0.85rem;
`;

const LoginTypeSelection = ({ onSelectStudentLogin, onSelectAdminLogin }) => {
  const [selectedTab, setSelectedTab] = React.useState('student');
  
  const handleContinue = () => {
    if (selectedTab === 'student') {
      onSelectStudentLogin();
    } else {
      onSelectAdminLogin();
    }
  };
  
  return (
    <Container>
      <BackgroundPattern />
      <Card>
        <Logo>
          <LogoIcon>🏫</LogoIcon>
          <LogoText>School Fee Portal</LogoText>
        </Logo>
        
        <Title>Choose Your Portal</Title>
        <Subtitle>
          Select the appropriate portal to access your account
        </Subtitle>
        
        <LoginOptionsContainer>
          <TabContainer>
            <Tab 
              active={selectedTab === 'student'}
              onClick={() => setSelectedTab('student')}
            >
              <TabIcon>👨‍🎓</TabIcon>
              <TabTitle active={selectedTab === 'student'}>Student</TabTitle>
              <TabDescription active={selectedTab === 'student'}>
                Fee payments & history
              </TabDescription>
            </Tab>
            
            <Tab 
              active={selectedTab === 'admin'}
              onClick={() => setSelectedTab('admin')}
            >
              <TabIcon>👨‍💼</TabIcon>
              <TabTitle active={selectedTab === 'admin'}>Admin</TabTitle>
              <TabDescription active={selectedTab === 'admin'}>
                School management
              </TabDescription>
            </Tab>
          </TabContainer>
          
          <ContinueButton onClick={handleContinue}>
            Continue to {selectedTab === 'student' ? 'Student' : 'Admin'} Portal →
          </ContinueButton>
        </LoginOptionsContainer>
        
        <Footer>
          Secure and efficient fee management system
        </Footer>
      </Card>
    </Container>
  );
};

export default LoginTypeSelection;