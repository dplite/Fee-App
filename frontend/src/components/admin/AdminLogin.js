import React, { useState } from 'react';
import styled from 'styled-components';
import { useAdmin } from '../../context/AdminContext';

const Container = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
`;

const Card = styled.div`
  background: white;
  border-radius: 16px;
  padding: 40px;
  width: 100%;
  max-width: 400px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
`;

const Header = styled.div`
  text-align: center;
  margin-bottom: 32px;
`;

const AdminIcon = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 2rem;
  margin: 0 auto 16px;
`;

const Title = styled.h1`
  color: #2d3748;
  margin: 0 0 8px 0;
  font-size: 1.8rem;
  font-weight: 700;
`;

const Subtitle = styled.p`
  color: #718096;
  margin: 0;
  font-size: 0.95rem;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Label = styled.label`
  color: #4a5568;
  font-weight: 600;
  font-size: 0.9rem;
`;

const Input = styled.input`
  padding: 14px 16px;
  border: 2px solid ${props => props.error ? '#e53e3e' : '#e2e8f0'};
  border-radius: 10px;
  font-size: 1rem;
  outline: none;
  transition: all 0.2s;
  
  &:focus {
    border-color: ${props => props.error ? '#e53e3e' : '#667eea'};
    box-shadow: 0 0 0 3px ${props => props.error ? 'rgba(229, 62, 62, 0.1)' : 'rgba(102, 126, 234, 0.1)'};
  }
  
  &::placeholder {
    color: #a0aec0;
  }
`;

const Select = styled.select`
  padding: 14px 16px;
  border: 2px solid ${props => props.error ? '#e53e3e' : '#e2e8f0'};
  border-radius: 10px;
  font-size: 1rem;
  outline: none;
  transition: all 0.2s;
  background: white;
  
  &:focus {
    border-color: ${props => props.error ? '#e53e3e' : '#667eea'};
    box-shadow: 0 0 0 3px ${props => props.error ? 'rgba(229, 62, 62, 0.1)' : 'rgba(102, 126, 234, 0.1)'};
  }
`;

const ErrorText = styled.span`
  color: #e53e3e;
  font-size: 0.85rem;
  margin-top: 4px;
`;

const LoginButton = styled.button`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 16px;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  margin-top: 8px;
  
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

const ErrorMessage = styled.div`
  background: #fed7d7;
  color: #c53030;
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  font-size: 0.9rem;
  text-align: center;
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

const BackToStudentLink = styled.div`
  text-align: center;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #e2e8f0;
  color: #718096;
  font-size: 0.9rem;
  
  button {
    background: none;
    border: none;
    color: #667eea;
    text-decoration: underline;
    cursor: pointer;
    font-size: inherit;
    
    &:hover {
      color: #5a67d8;
    }
  }
`;

const AdminLogin = ({ onBackToStudent }) => {
  const [formData, setFormData] = useState({
    schoolCode: '',
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const { state, actions } = useAdmin();

  const schoolOptions = [
    { code: 'GVIS', name: 'Green Valley International School' },
    { code: 'SMCS', name: "St. Mary's Convent School" },
    { code: 'BFA', name: 'Bright Future Academy' }
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear field error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.schoolCode) {
      newErrors.schoolCode = 'School selection is required';
    }
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      await actions.login(formData.schoolCode, formData.email, formData.password);
    } catch (error) {
      // Error is handled in the context
    }
  };

  return (
    <Container>
      <Card>
        <Header>
          <AdminIcon>
            🏫
          </AdminIcon>
          <Title>Admin Portal</Title>
          <Subtitle>School Administration Dashboard</Subtitle>
        </Header>
        
        {state.error && (
          <ErrorMessage>
            {state.error}
          </ErrorMessage>
        )}
        
        <Form onSubmit={handleSubmit}>
          <InputGroup>
            <Label htmlFor="schoolCode">Select School *</Label>
            <Select
              id="schoolCode"
              name="schoolCode"
              value={formData.schoolCode}
              onChange={handleInputChange}
              error={errors.schoolCode}
            >
              <option value="">Choose your school</option>
              {schoolOptions.map(school => (
                <option key={school.code} value={school.code}>
                  {school.name} ({school.code})
                </option>
              ))}
            </Select>
            {errors.schoolCode && <ErrorText>{errors.schoolCode}</ErrorText>}
          </InputGroup>
          
          <InputGroup>
            <Label htmlFor="email">Admin Email *</Label>
            <Input
              id="email"
              type="email"
              name="email"
              placeholder="Enter your admin email"
              value={formData.email}
              onChange={handleInputChange}
              error={errors.email}
            />
            {errors.email && <ErrorText>{errors.email}</ErrorText>}
          </InputGroup>
          
          <InputGroup>
            <Label htmlFor="password">Password *</Label>
            <Input
              id="password"
              type="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleInputChange}
              error={errors.password}
            />
            {errors.password && <ErrorText>{errors.password}</ErrorText>}
          </InputGroup>
          
          <LoginButton type="submit" disabled={state.isLoading}>
            {state.isLoading ? (
              <>
                <LoadingSpinner />
                Signing in...
              </>
            ) : (
              'Sign In to Admin Portal'
            )}
          </LoginButton>
        </Form>
        
        <BackToStudentLink>
          Not an admin?{' '}
          <button onClick={onBackToStudent}>
            Go to Student Portal
          </button>
        </BackToStudentLink>
      </Card>
    </Container>
  );
};

export default AdminLogin;