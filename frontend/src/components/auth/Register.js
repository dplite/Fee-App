import React, { useState } from 'react';
import styled from 'styled-components';
import { useApp } from '../../context/AppContext';
import { authAPI, handleAPIError } from '../../utils/api';

// Styled components (similar to Login but with form differences)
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
  max-width: 600px;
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

const FormRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  
  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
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

const RegisterButton = styled.button`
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

const LoginLink = styled.div`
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

const Register = ({ school, onChangeSchool, onLogin }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    studentId: '',
    rollNumber: '',
    class: '',
    section: '',
    parentPhone: '',
    fatherName: '',
    motherName: ''
  });
  const [errors, setErrors] = useState({});
  const { state, actions } = useApp();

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
    
    // Required fields validation
    const requiredFields = {
      firstName: 'First name is required',
      lastName: 'Last name is required',
      email: 'Email is required',
      password: 'Password is required',
      confirmPassword: 'Confirm password is required',
      studentId: 'Student ID is required',
      rollNumber: 'Roll number is required',
      class: 'Class is required',
      section: 'Section is required',
      parentPhone: 'Parent phone number is required'
    };
    
    Object.keys(requiredFields).forEach(field => {
      if (!formData[field]?.trim()) {
        newErrors[field] = requiredFields[field];
      }
    });
    
    // Email validation
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    // Password validation
    if (formData.password && formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    // Confirm password validation
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    // Phone number validation
    if (formData.parentPhone && !/^[6-9]\d{9}$/.test(formData.parentPhone)) {
      newErrors.parentPhone = 'Please enter a valid 10-digit phone number';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    // Prepare registration data
    const registrationData = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim(),
      password: formData.password,
      studentId: formData.studentId.trim(),
      rollNumber: formData.rollNumber.trim(),
      class: formData.class.trim(),
      section: formData.section.trim(),
      parentPhone: formData.parentPhone.trim(),
      fatherName: formData.fatherName.trim(),
      motherName: formData.motherName.trim()
    };

    try {
      const response = await authAPI.register(school.schoolCode, registrationData);
      
      if (response.data.status === 'success') {
        // Registration successful, log the user in
        const { user } = response.data.data;
        const { token } = response.data;
        
        // Registration successful - user is automatically logged in
        // The backend returns a token, so we just need to trigger a login
        await actions.login(school.schoolCode, formData.email, formData.password);
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      setErrors({ general: errorData.message });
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

  // Generate class options
  const classOptions = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
  const sectionOptions = ['A', 'B', 'C', 'D', 'E', 'F'];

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
        
        <Title>Student Registration</Title>
        <Subtitle>Create your account to access the fee portal</Subtitle>
        
        {(state.authError || errors.general) && (
          <ErrorMessage>
            {errors.general || state.authError}
          </ErrorMessage>
        )}
        
        <Form onSubmit={handleSubmit}>
          <FormRow>
            <InputGroup>
              <Label htmlFor="firstName">First Name *</Label>
              <Input
                id="firstName"
                type="text"
                name="firstName"
                placeholder="Enter first name"
                value={formData.firstName}
                onChange={handleInputChange}
                error={errors.firstName}
              />
              {errors.firstName && <ErrorText>{errors.firstName}</ErrorText>}
            </InputGroup>
            
            <InputGroup>
              <Label htmlFor="lastName">Last Name *</Label>
              <Input
                id="lastName"
                type="text"
                name="lastName"
                placeholder="Enter last name"
                value={formData.lastName}
                onChange={handleInputChange}
                error={errors.lastName}
              />
              {errors.lastName && <ErrorText>{errors.lastName}</ErrorText>}
            </InputGroup>
          </FormRow>
          
          <InputGroup>
            <Label htmlFor="email">Email Address *</Label>
            <Input
              id="email"
              type="email"
              name="email"
              placeholder="Enter your email address"
              value={formData.email}
              onChange={handleInputChange}
              error={errors.email}
            />
            {errors.email && <ErrorText>{errors.email}</ErrorText>}
          </InputGroup>
          
          <FormRow>
            <InputGroup>
              <Label htmlFor="password">Password *</Label>
              <Input
                id="password"
                type="password"
                name="password"
                placeholder="Enter password (min 6 chars)"
                value={formData.password}
                onChange={handleInputChange}
                error={errors.password}
              />
              {errors.password && <ErrorText>{errors.password}</ErrorText>}
            </InputGroup>
            
            <InputGroup>
              <Label htmlFor="confirmPassword">Confirm Password *</Label>
              <Input
                id="confirmPassword"
                type="password"
                name="confirmPassword"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                error={errors.confirmPassword}
              />
              {errors.confirmPassword && <ErrorText>{errors.confirmPassword}</ErrorText>}
            </InputGroup>
          </FormRow>
          
          <FormRow>
            <InputGroup>
              <Label htmlFor="studentId">Student ID *</Label>
              <Input
                id="studentId"
                type="text"
                name="studentId"
                placeholder="Enter student ID"
                value={formData.studentId}
                onChange={handleInputChange}
                error={errors.studentId}
              />
              {errors.studentId && <ErrorText>{errors.studentId}</ErrorText>}
            </InputGroup>
            
            <InputGroup>
              <Label htmlFor="rollNumber">Roll Number *</Label>
              <Input
                id="rollNumber"
                type="text"
                name="rollNumber"
                placeholder="Enter roll number"
                value={formData.rollNumber}
                onChange={handleInputChange}
                error={errors.rollNumber}
              />
              {errors.rollNumber && <ErrorText>{errors.rollNumber}</ErrorText>}
            </InputGroup>
          </FormRow>
          
          <FormRow>
            <InputGroup>
              <Label htmlFor="class">Class *</Label>
              <Select
                id="class"
                name="class"
                value={formData.class}
                onChange={handleInputChange}
                error={errors.class}
              >
                <option value="">Select class</option>
                {classOptions.map(cls => (
                  <option key={cls} value={cls}>Class {cls}</option>
                ))}
              </Select>
              {errors.class && <ErrorText>{errors.class}</ErrorText>}
            </InputGroup>
            
            <InputGroup>
              <Label htmlFor="section">Section *</Label>
              <Select
                id="section"
                name="section"
                value={formData.section}
                onChange={handleInputChange}
                error={errors.section}
              >
                <option value="">Select section</option>
                {sectionOptions.map(sec => (
                  <option key={sec} value={sec}>Section {sec}</option>
                ))}
              </Select>
              {errors.section && <ErrorText>{errors.section}</ErrorText>}
            </InputGroup>
          </FormRow>
          
          <InputGroup>
            <Label htmlFor="parentPhone">Parent Phone Number *</Label>
            <Input
              id="parentPhone"
              type="tel"
              name="parentPhone"
              placeholder="Enter parent's phone number"
              value={formData.parentPhone}
              onChange={handleInputChange}
              error={errors.parentPhone}
            />
            {errors.parentPhone && <ErrorText>{errors.parentPhone}</ErrorText>}
          </InputGroup>
          
          <FormRow>
            <InputGroup>
              <Label htmlFor="fatherName">Father's Name</Label>
              <Input
                id="fatherName"
                type="text"
                name="fatherName"
                placeholder="Enter father's name"
                value={formData.fatherName}
                onChange={handleInputChange}
              />
            </InputGroup>
            
            <InputGroup>
              <Label htmlFor="motherName">Mother's Name</Label>
              <Input
                id="motherName"
                type="text"
                name="motherName"
                placeholder="Enter mother's name"
                value={formData.motherName}
                onChange={handleInputChange}
              />
            </InputGroup>
          </FormRow>
          
          <RegisterButton type="submit" disabled={state.isLoading}>
            {state.isLoading ? (
              <>
                <LoadingSpinner />
                Creating Account...
              </>
            ) : (
              'Create Account'
            )}
          </RegisterButton>
        </Form>
        
        <LoginLink>
          Already have an account?{' '}
          <button onClick={onLogin}>
            Sign in here
          </button>
        </LoginLink>
      </Card>
    </Container>
  );
};

export default Register;