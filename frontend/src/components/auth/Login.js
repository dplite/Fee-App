import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useApp } from '../../context/AppContext';

// Styled components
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
  max-width: 450px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
`;

const SchoolHeader = styled.div`
  text-align: center;
  margin-bottom: 32px;
  padding-bottom: 24px;
  border-bottom: 1px solid #e2e8f0;
`;

const SchoolLogo = styled.div`
  width: 60px;
  height: 60px;
  border-radius: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 1.5rem;
  margin: 0 auto 16px;
`;

const SchoolName = styled.h2`
  color: #2d3748;
  margin: 0 0 4px 0;
  font-size: 1.3rem;
  font-weight: 600;
`;

const SchoolCode = styled.p`
  color: #718096;
  margin: 0;
  font-size: 0.9rem;
`;

const ChangeSchoolBtn = styled.button`
  background: none;
  border: none;
  color: #667eea;
  text-decoration: underline;
  cursor: pointer;
  font-size: 0.85rem;
  margin-top: 8px;
  
  &:hover {
    color: #5a67d8;
  }
`;

const Title = styled.h1`
  text-align: center;
  color: #2d3748;
  margin-bottom: 8px;
  font-size: 1.8rem;
  font-weight: 700;
`;

const Subtitle = styled.p`
  text-align: center;
  color: #718096;
  margin-bottom: 32px;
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

const RegisterLink = styled.div`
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

const Login = ({ school, onChangeSchool, onRegister }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const { state, actions } = useApp();

  // Clear errors when school changes
  useEffect(() => {
    setErrors({});
  }, [school]);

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
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const result = await actions.login(
      school.schoolCode,
      formData.email.trim(),
      formData.password
    );
    
    if (!result.success) {
      // Handle login error
      console.error('Login failed:', result.error);
    }
  };

  const getSchoolInitials = (name) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  return (
    <Container>
      <Card>
        <SchoolHeader>
          <SchoolLogo>
            {school.logo ? (
              <img 
                src={school.logo} 
                alt={school.schoolName}
                style={{ width: '100%', height: '100%', borderRadius: '12px' }}
              />
            ) : (
              getSchoolInitials(school.schoolName)
            )}
          </SchoolLogo>
          <SchoolName>{school.schoolName}</SchoolName>
          <SchoolCode>{school.schoolCode}</SchoolCode>
          <ChangeSchoolBtn onClick={onChangeSchool}>
            Change School
          </ChangeSchoolBtn>
        </SchoolHeader>
        
        <Title>Student Login</Title>
        <Subtitle>Enter your credentials to access the fee portal</Subtitle>
        
        {state.authError && (
          <ErrorMessage>
            {state.authError}
          </ErrorMessage>
        )}
        
        <Form onSubmit={handleSubmit}>
          <InputGroup>
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              name="email"
              placeholder="Enter your email address"
              value={formData.email}
              onChange={handleInputChange}
              error={errors.email}
              autoComplete="email"
            />
            {errors.email && <ErrorText>{errors.email}</ErrorText>}
          </InputGroup>
          
          <InputGroup>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleInputChange}
              error={errors.password}
              autoComplete="current-password"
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
              'Sign In'
            )}
          </LoginButton>
        </Form>
        
        <RegisterLink>
          Don't have an account?{' '}
          <button onClick={onRegister}>
            Register here
          </button>
        </RegisterLink>
      </Card>
    </Container>
  );
};

export default Login;