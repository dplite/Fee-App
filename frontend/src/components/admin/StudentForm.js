import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useAdmin } from '../../context/AdminContext';

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-height: 70vh;
  overflow-y: auto;
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
`;

const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Label = styled.label`
  color: #4a5568;
  font-weight: 600;
  font-size: 0.85rem;
`;

const Input = styled.input`
  padding: 10px 12px;
  border: 2px solid ${props => props.error ? '#e53e3e' : '#e2e8f0'};
  border-radius: 6px;
  font-size: 0.9rem;
  outline: none;
  transition: all 0.2s;
  
  &:focus {
    border-color: ${props => props.error ? '#e53e3e' : '#667eea'};
    box-shadow: 0 0 0 3px ${props => props.error ? 'rgba(229, 62, 62, 0.1)' : 'rgba(102, 126, 234, 0.1)'};
  }
`;

const Select = styled.select`
  padding: 10px 12px;
  border: 2px solid ${props => props.error ? '#e53e3e' : '#e2e8f0'};
  border-radius: 6px;
  font-size: 0.9rem;
  outline: none;
  background: white;
  transition: all 0.2s;
  
  &:focus {
    border-color: ${props => props.error ? '#e53e3e' : '#667eea'};
    box-shadow: 0 0 0 3px ${props => props.error ? 'rgba(229, 62, 62, 0.1)' : 'rgba(102, 126, 234, 0.1)'};
  }
`;

const ErrorText = styled.span`
  color: #e53e3e;
  font-size: 0.8rem;
  font-weight: 500;
`;

const SectionTitle = styled.h3`
  color: #2d3748;
  margin: 20px 0 10px 0;
  font-size: 1.1rem;
  font-weight: 600;
  padding-bottom: 8px;
  border-bottom: 2px solid #e2e8f0;
`;

const SubmitButton = styled.button`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const CancelButton = styled.button`
  background: white;
  color: #4a5568;
  border: 2px solid #e2e8f0;
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: #f7fafc;
    border-color: #cbd5e0;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding-top: 20px;
  border-top: 1px solid #e2e8f0;
`;

const CheckboxItem = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 0.9rem;
  color: #4a5568;
  
  input {
    margin: 0;
  }
`;

const StudentForm = ({ student, onSave, onCancel }) => {
  const { state, actions } = useAdmin();
  const [formData, setFormData] = useState({
    // Personal Information
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    studentId: '',
    rollNumber: '',
    class: '',
    section: '',
    academicYear: '2024-25',
    
    // Parent Contact
    fatherName: '',
    motherName: '',
    parentPhone: '',
    parentEmail: '',
    
    // Address
    street: '',
    city: '',
    state: '',
    zipCode: '',
    
    // Status
    isActive: true
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const classOptions = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
  const sectionOptions = ['A', 'B', 'C', 'D', 'E', 'F'];

  // Populate form if editing
  useEffect(() => {
    if (student) {
      setFormData({
        firstName: student.name?.firstName || '',
        lastName: student.name?.lastName || '',
        email: student.email || '',
        password: '', // Don't populate password for security
        studentId: student.studentId || '',
        rollNumber: student.rollNumber || '',
        class: student.class || '',
        section: student.section || '',
        academicYear: student.academicYear || '2024-25',
        fatherName: student.parentContact?.fatherName || '',
        motherName: student.parentContact?.motherName || '',
        parentPhone: student.parentContact?.phone || '',
        parentEmail: student.parentContact?.email || '',
        street: student.address?.street || '',
        city: student.address?.city || '',
        state: student.address?.state || '',
        zipCode: student.address?.zipCode || '',
        isActive: student.isActive ?? true
      });
    }
  }, [student]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear field error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Required fields
    if (!formData.firstName?.trim()) {
      newErrors.firstName = 'First name is required';
    }
    if (!formData.lastName?.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    if (!formData.email?.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!student && !formData.password) {
      newErrors.password = 'Password is required for new students';
    }
    if (formData.password && formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    if (!formData.studentId?.trim()) {
      newErrors.studentId = 'Student ID is required';
    }
    if (!formData.rollNumber?.trim()) {
      newErrors.rollNumber = 'Roll number is required';
    }
    if (!formData.class) {
      newErrors.class = 'Class is required';
    }
    if (!formData.section) {
      newErrors.section = 'Section is required';
    }
    if (!formData.parentPhone?.trim()) {
      newErrors.parentPhone = 'Parent phone is required';
    } else if (!/^[6-9]\d{9}$/.test(formData.parentPhone)) {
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

    setIsSubmitting(true);
    
    try {
      const studentData = {
        name: {
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim()
        },
        email: formData.email.trim(),
        studentId: formData.studentId.trim(),
        rollNumber: formData.rollNumber.trim(),
        class: formData.class,
        section: formData.section,
        academicYear: formData.academicYear,
        parentContact: {
          fatherName: formData.fatherName.trim(),
          motherName: formData.motherName.trim(),
          phone: formData.parentPhone.trim(),
          email: formData.parentEmail.trim()
        },
        address: {
          street: formData.street.trim(),
          city: formData.city.trim(),
          state: formData.state.trim(),
          zipCode: formData.zipCode.trim()
        },
        isActive: formData.isActive
      };

      // Only include password if it's provided
      if (formData.password) {
        studentData.password = formData.password;
      }

      if (student) {
        // Update existing student
        await actions.updateStudent(student._id, studentData);
      } else {
        // Create new student
        await actions.createStudent(studentData);
      }
      
      onSave();
    } catch (error) {
      setErrors({ general: error.message || 'Failed to save student' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form onSubmit={handleSubmit}>
      {errors.general && <ErrorText>{errors.general}</ErrorText>}
      
      <SectionTitle>Personal Information</SectionTitle>
      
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
      
      <FormRow>
        <InputGroup>
          <Label htmlFor="email">Email Address *</Label>
          <Input
            id="email"
            type="email"
            name="email"
            placeholder="student@example.com"
            value={formData.email}
            onChange={handleInputChange}
            error={errors.email}
          />
          {errors.email && <ErrorText>{errors.email}</ErrorText>}
        </InputGroup>
        
        <InputGroup>
          <Label htmlFor="password">{student ? 'New Password (optional)' : 'Password *'}</Label>
          <Input
            id="password"
            type="password"
            name="password"
            placeholder={student ? 'Leave empty to keep current password' : 'Enter password'}
            value={formData.password}
            onChange={handleInputChange}
            error={errors.password}
          />
          {errors.password && <ErrorText>{errors.password}</ErrorText>}
        </InputGroup>
      </FormRow>
      
      <SectionTitle>Academic Information</SectionTitle>
      
      <FormRow>
        <InputGroup>
          <Label htmlFor="studentId">Student ID *</Label>
          <Input
            id="studentId"
            type="text"
            name="studentId"
            placeholder="e.g., GVISSTD001"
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
            placeholder="e.g., R001"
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
        <Label htmlFor="academicYear">Academic Year</Label>
        <Select
          id="academicYear"
          name="academicYear"
          value={formData.academicYear}
          onChange={handleInputChange}
        >
          <option value="2024-25">2024-25</option>
          <option value="2023-24">2023-24</option>
          <option value="2025-26">2025-26</option>
        </Select>
      </InputGroup>
      
      <SectionTitle>Parent Contact</SectionTitle>
      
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
      
      <FormRow>
        <InputGroup>
          <Label htmlFor="parentPhone">Parent Phone *</Label>
          <Input
            id="parentPhone"
            type="tel"
            name="parentPhone"
            placeholder="10-digit phone number"
            value={formData.parentPhone}
            onChange={handleInputChange}
            error={errors.parentPhone}
          />
          {errors.parentPhone && <ErrorText>{errors.parentPhone}</ErrorText>}
        </InputGroup>
        
        <InputGroup>
          <Label htmlFor="parentEmail">Parent Email</Label>
          <Input
            id="parentEmail"
            type="email"
            name="parentEmail"
            placeholder="parent@example.com"
            value={formData.parentEmail}
            onChange={handleInputChange}
          />
        </InputGroup>
      </FormRow>
      
      <SectionTitle>Address</SectionTitle>
      
      <InputGroup>
        <Label htmlFor="street">Street Address</Label>
        <Input
          id="street"
          type="text"
          name="street"
          placeholder="Enter street address"
          value={formData.street}
          onChange={handleInputChange}
        />
      </InputGroup>
      
      <FormRow>
        <InputGroup>
          <Label htmlFor="city">City</Label>
          <Input
            id="city"
            type="text"
            name="city"
            placeholder="Enter city"
            value={formData.city}
            onChange={handleInputChange}
          />
        </InputGroup>
        
        <InputGroup>
          <Label htmlFor="state">State</Label>
          <Input
            id="state"
            type="text"
            name="state"
            placeholder="Enter state"
            value={formData.state}
            onChange={handleInputChange}
          />
        </InputGroup>
      </FormRow>
      
      <InputGroup>
        <Label htmlFor="zipCode">Zip Code</Label>
        <Input
          id="zipCode"
          type="text"
          name="zipCode"
          placeholder="Enter zip code"
          value={formData.zipCode}
          onChange={handleInputChange}
        />
      </InputGroup>
      
      <CheckboxItem>
        <input
          type="checkbox"
          name="isActive"
          checked={formData.isActive}
          onChange={handleInputChange}
        />
        Active Student
      </CheckboxItem>
      
      <ButtonGroup>
        <CancelButton type="button" onClick={onCancel}>
          Cancel
        </CancelButton>
        <SubmitButton type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : (student ? 'Update Student' : 'Add Student')}
        </SubmitButton>
      </ButtonGroup>
    </Form>
  );
};

export default StudentForm;