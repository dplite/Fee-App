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

const TextArea = styled.textarea`
  padding: 10px 12px;
  border: 2px solid ${props => props.error ? '#e53e3e' : '#e2e8f0'};
  border-radius: 6px;
  font-size: 0.9rem;
  outline: none;
  transition: all 0.2s;
  resize: vertical;
  min-height: 80px;
  font-family: inherit;
  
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

const CheckboxGroup = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: 12px;
  padding: 16px;
  background: #f7fafc;
  border-radius: 8px;
  border: 2px solid #e2e8f0;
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

const ErrorText = styled.span`
  color: #e53e3e;
  font-size: 0.8rem;
  font-weight: 500;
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

const FeeStructureForm = ({ feeStructure, onSave, onCancel }) => {
  const { state, actions } = useAdmin();
  const [formData, setFormData] = useState({
    feeTitle: '',
    feeType: '',
    description: '',
    amount: '',
    class: [],
    academicYear: '2024-25',
    frequency: 'one-time',
    dueDate: '',
    lateFeePenalty: '',
    lateFeeType: 'fixed',
    gracePeriodDays: '0',
    isMandatory: true,
    isActive: true
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const feeTypes = [
    { value: 'tuition', label: 'Tuition Fee' },
    { value: 'library', label: 'Library Fee' },
    { value: 'laboratory', label: 'Laboratory Fee' },
    { value: 'sports', label: 'Sports Fee' },
    { value: 'transport', label: 'Transport Fee' },
    { value: 'exam', label: 'Examination Fee' },
    { value: 'development', label: 'Development Fee' },
    { value: 'computer', label: 'Computer Fee' },
    { value: 'activity', label: 'Activity Fee' },
    { value: 'other', label: 'Other Fee' }
  ];

  const classOptions = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
  const frequencyOptions = [
    { value: 'one-time', label: 'One Time' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'quarterly', label: 'Quarterly' },
    { value: 'half-yearly', label: 'Half Yearly' },
    { value: 'yearly', label: 'Yearly' }
  ];

  // Populate form if editing
  useEffect(() => {
    if (feeStructure) {
      setFormData({
        feeTitle: feeStructure.feeTitle || '',
        feeType: feeStructure.feeType || '',
        description: feeStructure.description || '',
        amount: feeStructure.amount?.toString() || '',
        class: feeStructure.class || [],
        academicYear: feeStructure.academicYear || '2024-25',
        frequency: feeStructure.frequency || 'one-time',
        dueDate: feeStructure.dueDate ? new Date(feeStructure.dueDate).toISOString().split('T')[0] : '',
        lateFeePenalty: feeStructure.lateFeePenalty?.toString() || '',
        lateFeeType: feeStructure.lateFeeType || 'fixed',
        gracePeriodDays: feeStructure.gracePeriodDays?.toString() || '0',
        isMandatory: feeStructure.isMandatory ?? true,
        isActive: feeStructure.isActive ?? true
      });
    }
  }, [feeStructure]);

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

  const handleClassChange = (classValue) => {
    setFormData(prev => ({
      ...prev,
      class: prev.class.includes(classValue)
        ? prev.class.filter(c => c !== classValue)
        : [...prev.class, classValue]
    }));
    
    if (errors.class) {
      setErrors(prev => ({ ...prev, class: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Required fields
    if (!formData.feeTitle?.trim()) {
      newErrors.feeTitle = 'Fee title is required';
    }
    if (!formData.feeType) {
      newErrors.feeType = 'Fee type is required';
    }
    if (!formData.amount || isNaN(formData.amount) || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Valid amount is required';
    }
    if (formData.class.length === 0) {
      newErrors.class = 'At least one class must be selected';
    }
    if (!formData.dueDate) {
      newErrors.dueDate = 'Due date is required';
    }
    if (!formData.academicYear) {
      newErrors.academicYear = 'Academic year is required';
    }
    
    // Validate late fee
    if (formData.lateFeePenalty && (isNaN(formData.lateFeePenalty) || parseFloat(formData.lateFeePenalty) < 0)) {
      newErrors.lateFeePenalty = 'Late fee must be a valid number';
    }
    
    // Validate grace period
    if (formData.gracePeriodDays && (isNaN(formData.gracePeriodDays) || parseInt(formData.gracePeriodDays) < 0)) {
      newErrors.gracePeriodDays = 'Grace period must be a valid number';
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
      const feeData = {
        feeTitle: formData.feeTitle.trim(),
        feeType: formData.feeType,
        description: formData.description.trim(),
        amount: parseFloat(formData.amount),
        class: formData.class,
        academicYear: formData.academicYear,
        frequency: formData.frequency,
        dueDate: new Date(formData.dueDate),
        lateFeePenalty: formData.lateFeePenalty ? parseFloat(formData.lateFeePenalty) : 0,
        lateFeeType: formData.lateFeeType,
        gracePeriodDays: parseInt(formData.gracePeriodDays) || 0,
        isMandatory: formData.isMandatory,
        isActive: formData.isActive
      };

      if (feeStructure) {
        // Update existing fee structure
        await actions.updateFeeStructure(feeStructure._id, feeData);
      } else {
        // Create new fee structure
        await actions.createFeeStructure(feeData);
      }
      
      onSave();
    } catch (error) {
      setErrors({ general: error.message || 'Failed to save fee structure' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form onSubmit={handleSubmit}>
      {errors.general && <ErrorText>{errors.general}</ErrorText>}
      
      <FormRow>
        <InputGroup>
          <Label htmlFor="feeTitle">Fee Title *</Label>
          <Input
            id="feeTitle"
            type="text"
            name="feeTitle"
            placeholder="e.g., Tuition Fee - Term 1"
            value={formData.feeTitle}
            onChange={handleInputChange}
            error={errors.feeTitle}
          />
          {errors.feeTitle && <ErrorText>{errors.feeTitle}</ErrorText>}
        </InputGroup>
        
        <InputGroup>
          <Label htmlFor="feeType">Fee Type *</Label>
          <Select
            id="feeType"
            name="feeType"
            value={formData.feeType}
            onChange={handleInputChange}
            error={errors.feeType}
          >
            <option value="">Select fee type</option>
            {feeTypes.map(type => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </Select>
          {errors.feeType && <ErrorText>{errors.feeType}</ErrorText>}
        </InputGroup>
      </FormRow>
      
      <InputGroup>
        <Label htmlFor="description">Description</Label>
        <TextArea
          id="description"
          name="description"
          placeholder="Optional description of the fee..."
          value={formData.description}
          onChange={handleInputChange}
          error={errors.description}
        />
      </InputGroup>
      
      <FormRow>
        <InputGroup>
          <Label htmlFor="amount">Amount (₹) *</Label>
          <Input
            id="amount"
            type="number"
            name="amount"
            placeholder="0.00"
            min="0"
            step="0.01"
            value={formData.amount}
            onChange={handleInputChange}
            error={errors.amount}
          />
          {errors.amount && <ErrorText>{errors.amount}</ErrorText>}
        </InputGroup>
        
        <InputGroup>
          <Label htmlFor="academicYear">Academic Year *</Label>
          <Select
            id="academicYear"
            name="academicYear"
            value={formData.academicYear}
            onChange={handleInputChange}
            error={errors.academicYear}
          >
            <option value="2024-25">2024-25</option>
            <option value="2023-24">2023-24</option>
            <option value="2025-26">2025-26</option>
          </Select>
          {errors.academicYear && <ErrorText>{errors.academicYear}</ErrorText>}
        </InputGroup>
      </FormRow>
      
      <InputGroup>
        <Label>Applicable Classes *</Label>
        <CheckboxGroup>
          {classOptions.map(cls => (
            <CheckboxItem key={cls}>
              <input
                type="checkbox"
                checked={formData.class.includes(cls)}
                onChange={() => handleClassChange(cls)}
              />
              Class {cls}
            </CheckboxItem>
          ))}
        </CheckboxGroup>
        {errors.class && <ErrorText>{errors.class}</ErrorText>}
      </InputGroup>
      
      <FormRow>
        <InputGroup>
          <Label htmlFor="frequency">Frequency</Label>
          <Select
            id="frequency"
            name="frequency"
            value={formData.frequency}
            onChange={handleInputChange}
          >
            {frequencyOptions.map(freq => (
              <option key={freq.value} value={freq.value}>{freq.label}</option>
            ))}
          </Select>
        </InputGroup>
        
        <InputGroup>
          <Label htmlFor="dueDate">Due Date *</Label>
          <Input
            id="dueDate"
            type="date"
            name="dueDate"
            value={formData.dueDate}
            onChange={handleInputChange}
            error={errors.dueDate}
          />
          {errors.dueDate && <ErrorText>{errors.dueDate}</ErrorText>}
        </InputGroup>
      </FormRow>
      
      <FormRow>
        <InputGroup>
          <Label htmlFor="lateFeePenalty">Late Fee Penalty</Label>
          <Input
            id="lateFeePenalty"
            type="number"
            name="lateFeePenalty"
            placeholder="0.00"
            min="0"
            step="0.01"
            value={formData.lateFeePenalty}
            onChange={handleInputChange}
            error={errors.lateFeePenalty}
          />
          {errors.lateFeePenalty && <ErrorText>{errors.lateFeePenalty}</ErrorText>}
        </InputGroup>
        
        <InputGroup>
          <Label htmlFor="lateFeeType">Late Fee Type</Label>
          <Select
            id="lateFeeType"
            name="lateFeeType"
            value={formData.lateFeeType}
            onChange={handleInputChange}
          >
            <option value="fixed">Fixed Amount</option>
            <option value="percentage">Percentage</option>
          </Select>
        </InputGroup>
      </FormRow>
      
      <InputGroup>
        <Label htmlFor="gracePeriodDays">Grace Period (Days)</Label>
        <Input
          id="gracePeriodDays"
          type="number"
          name="gracePeriodDays"
          placeholder="0"
          min="0"
          value={formData.gracePeriodDays}
          onChange={handleInputChange}
          error={errors.gracePeriodDays}
        />
        {errors.gracePeriodDays && <ErrorText>{errors.gracePeriodDays}</ErrorText>}
      </InputGroup>
      
      <FormRow>
        <CheckboxItem>
          <input
            type="checkbox"
            name="isMandatory"
            checked={formData.isMandatory}
            onChange={handleInputChange}
          />
          Mandatory Fee
        </CheckboxItem>
        
        <CheckboxItem>
          <input
            type="checkbox"
            name="isActive"
            checked={formData.isActive}
            onChange={handleInputChange}
          />
          Active
        </CheckboxItem>
      </FormRow>
      
      <ButtonGroup>
        <CancelButton type="button" onClick={onCancel}>
          Cancel
        </CancelButton>
        <SubmitButton type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : (feeStructure ? 'Update Fee Structure' : 'Create Fee Structure')}
        </SubmitButton>
      </ButtonGroup>
    </Form>
  );
};

export default FeeStructureForm;