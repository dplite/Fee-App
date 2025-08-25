import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useAdmin } from '../../context/AdminContext';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const Header = styled.div`
  display: flex;
  justify-content: between;
  align-items: center;
`;

const HeaderLeft = styled.div`
  flex: 1;
`;

const Title = styled.h2`
  color: #2d3748;
  margin: 0 0 8px 0;
  font-size: 1.3rem;
  font-weight: 600;
`;

const Subtitle = styled.p`
  color: #718096;
  margin: 0;
  font-size: 0.9rem;
`;

const ConfigCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
`;

const StatusBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 0.85rem;
  font-weight: 500;
  background: ${props => props.active ? '#c6f6d5' : '#fed7d7'};
  color: ${props => props.active ? '#22543d' : '#742a2a'};
  margin-bottom: 20px;
`;

const FormSection = styled.div`
  display: flex;
  flex-direction: column;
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
  padding: 12px 16px;
  border: 2px solid ${props => props.error ? '#e53e3e' : '#e2e8f0'};
  border-radius: 8px;
  font-size: 0.9rem;
  outline: none;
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

const ButtonGroup = styled.div`
  display: flex;
  gap: 12px;
  margin-top: 20px;
`;

const SaveButton = styled.button`
  background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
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
    box-shadow: 0 8px 25px rgba(72, 187, 120, 0.3);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const ToggleButton = styled.button`
  background: ${props => props.active ? '#e53e3e' : '#48bb78'};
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
    box-shadow: 0 8px 25px rgba(72, 187, 120, 0.3);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const InfoSection = styled.div`
  background: #f7fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 16px;
  margin-top: 20px;
`;

const InfoTitle = styled.h4`
  color: #2d3748;
  margin: 0 0 12px 0;
  font-size: 0.9rem;
  font-weight: 600;
`;

const InfoText = styled.p`
  color: #4a5568;
  margin: 0 0 8px 0;
  font-size: 0.8rem;
  line-height: 1.5;
`;

const InfoLink = styled.a`
  color: #667eea;
  text-decoration: none;
  font-weight: 500;
  
  &:hover {
    text-decoration: underline;
  }
`;

const RazorpayConfig = () => {
  const { state, actions } = useAdmin();
  const [config, setConfig] = useState({
    isConfigured: false
  });
  const [formData, setFormData] = useState({
    keyId: '',
    keySecret: '',
    webhookSecret: ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchRazorpayConfig();
  }, []);

  const fetchRazorpayConfig = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/admin/razorpay-config`, {
        headers: {
          'X-School-Id': state.school.id,
          'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
        }
      });
      
      const data = await response.json();
      if (data.status === 'success') {
        setConfig(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch Razorpay config:', error);
    } finally {
      setIsLoading(false);
    }
  };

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
    
    if (!formData.keyId?.trim()) {
      newErrors.keyId = 'Razorpay Key ID is required';
    }
    if (!formData.keySecret?.trim()) {
      newErrors.keySecret = 'Razorpay Key Secret is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/admin/razorpay-config`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-School-Id': state.school.id,
          'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
        },
        body: JSON.stringify(formData)
      });
      
      const data = await response.json();
      
      if (data.status === 'success') {
        setConfig({ isConfigured: true });
        setFormData({ keyId: '', keySecret: '', webhookSecret: '' });
        alert('Razorpay configuration saved successfully!');
      } else {
        throw new Error(data.message || 'Failed to save configuration');
      }
    } catch (error) {
      setErrors({ general: error.message || 'Failed to save configuration' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggle = async () => {
    setIsSubmitting(true);
    
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/admin/razorpay-config/toggle`, {
        method: 'PATCH',
        headers: {
          'X-School-Id': state.school.id,
          'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
        }
      });
      
      const data = await response.json();
      
      if (data.status === 'success') {
        setConfig(data.data);
        alert(`Razorpay ${data.data.isConfigured ? 'enabled' : 'disabled'} successfully!`);
      } else {
        throw new Error(data.message || 'Failed to toggle configuration');
      }
    } catch (error) {
      alert(error.message || 'Failed to toggle configuration');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <Container>
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          Loading Razorpay configuration...
        </div>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <HeaderLeft>
          <Title>Razorpay Configuration</Title>
          <Subtitle>Configure payment gateway settings for your school</Subtitle>
        </HeaderLeft>
      </Header>

      <ConfigCard>
        <StatusBadge active={config.isConfigured}>
          {config.isConfigured ? '✅ Active' : '❌ Not Configured'}
          <span>Payment Gateway {config.isConfigured ? 'Enabled' : 'Disabled'}</span>
        </StatusBadge>

        {errors.general && <ErrorText>{errors.general}</ErrorText>}

        <form onSubmit={handleSave}>
          <FormSection>
            <InputGroup>
              <Label htmlFor="keyId">Razorpay Key ID *</Label>
              <Input
                id="keyId"
                type="text"
                name="keyId"
                placeholder="rzp_test_1234567890"
                value={formData.keyId}
                onChange={handleInputChange}
                error={errors.keyId}
              />
              {errors.keyId && <ErrorText>{errors.keyId}</ErrorText>}
            </InputGroup>

            <InputGroup>
              <Label htmlFor="keySecret">Razorpay Key Secret *</Label>
              <Input
                id="keySecret"
                type="password"
                name="keySecret"
                placeholder="Enter your Razorpay key secret"
                value={formData.keySecret}
                onChange={handleInputChange}
                error={errors.keySecret}
              />
              {errors.keySecret && <ErrorText>{errors.keySecret}</ErrorText>}
            </InputGroup>

            <InputGroup>
              <Label htmlFor="webhookSecret">Webhook Secret (Optional)</Label>
              <Input
                id="webhookSecret"
                type="password"
                name="webhookSecret"
                placeholder="Enter webhook secret for additional security"
                value={formData.webhookSecret}
                onChange={handleInputChange}
              />
            </InputGroup>
          </FormSection>

          <ButtonGroup>
            <SaveButton type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save Configuration'}
            </SaveButton>
            
            {config.isConfigured && (
              <ToggleButton 
                type="button" 
                active={config.isConfigured} 
                onClick={handleToggle}
                disabled={isSubmitting}
              >
                {config.isConfigured ? 'Disable' : 'Enable'} Payments
              </ToggleButton>
            )}
          </ButtonGroup>
        </form>

        <InfoSection>
          <InfoTitle>How to get Razorpay credentials:</InfoTitle>
          <InfoText>
            1. Sign up for a Razorpay account at <InfoLink href="https://razorpay.com" target="_blank">razorpay.com</InfoLink>
          </InfoText>
          <InfoText>
            2. Go to Settings → API Keys in your Razorpay dashboard
          </InfoText>
          <InfoText>
            3. Generate test keys for development or live keys for production
          </InfoText>
          <InfoText>
            4. Copy the Key ID and Key Secret here
          </InfoText>
          <InfoText>
            <strong>Note:</strong> Always use test credentials during development and switch to live credentials only for production.
          </InfoText>
        </InfoSection>
      </ConfigCard>
    </Container>
  );
};

export default RazorpayConfig;