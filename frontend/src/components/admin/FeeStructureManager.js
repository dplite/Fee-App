import React, { useState } from 'react';
import styled from 'styled-components';
import { useAdmin } from '../../context/AdminContext';
import FeeStructureForm from './FeeStructureForm';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const Header = styled.div`
  display: flex;
  justify-content: between;
  align-items: center;
  gap: 16px;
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

const CreateButton = styled.button`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 12px 20px;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
  }
`;

const FilterSection = styled.div`
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  align-items: end;
`;

const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const FilterLabel = styled.label`
  color: #4a5568;
  font-weight: 500;
  font-size: 0.85rem;
`;

const FilterSelect = styled.select`
  padding: 10px 12px;
  border: 2px solid #e2e8f0;
  border-radius: 6px;
  font-size: 0.9rem;
  outline: none;
  transition: all 0.2s;
  
  &:focus {
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const FilterButton = styled.button`
  padding: 10px 16px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
  transition: background 0.2s;
  
  &:hover {
    background: #5a67d8;
  }
`;

const FeeStructureGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
`;

const FeeCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  border-left: 4px solid ${props => getFeeTypeColor(props.feeType)};
  transition: all 0.2s;
  
  &:hover {
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
    transform: translateY(-2px);
  }
`;

const FeeCardHeader = styled.div`
  display: flex;
  justify-content: between;
  align-items: start;
  margin-bottom: 12px;
`;

const FeeTitle = styled.h3`
  color: #2d3748;
  margin: 0;
  font-size: 1.1rem;
  font-weight: 600;
`;

const FeeType = styled.span`
  background: ${props => getFeeTypeColor(props.feeType)}20;
  color: ${props => getFeeTypeColor(props.feeType)};
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
`;

const FeeAmount = styled.div`
  font-size: 1.4rem;
  font-weight: 700;
  color: #2d3748;
  margin-bottom: 12px;
`;

const FeeDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
`;

const FeeDetail = styled.div`
  display: flex;
  justify-content: between;
  align-items: center;
  font-size: 0.85rem;
`;

const DetailLabel = styled.span`
  color: #718096;
`;

const DetailValue = styled.span`
  color: #4a5568;
  font-weight: 500;
`;

const FeeCardActions = styled.div`
  display: flex;
  gap: 8px;
  padding-top: 16px;
  border-top: 1px solid #e2e8f0;
`;

const ActionButton = styled.button`
  flex: 1;
  padding: 8px 12px;
  border: 1px solid ${props => props.variant === 'danger' ? '#e53e3e' : '#667eea'};
  background: ${props => props.variant === 'danger' ? 'white' : 'white'};
  color: ${props => props.variant === 'danger' ? '#e53e3e' : '#667eea'};
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.8rem;
  font-weight: 500;
  transition: all 0.2s;
  
  &:hover {
    background: ${props => props.variant === 'danger' ? '#e53e3e' : '#667eea'};
    color: white;
  }
`;

const Modal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: between;
  align-items: center;
  margin-bottom: 20px;
`;

const ModalTitle = styled.h3`
  color: #2d3748;
  margin: 0;
  font-size: 1.2rem;
  font-weight: 600;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: #718096;
  cursor: pointer;
  font-size: 1.5rem;
  padding: 4px;
  
  &:hover {
    color: #4a5568;
  }
`;

// Helper function for fee type colors
const getFeeTypeColor = (feeType) => {
  const colors = {
    tuition: '#667eea',
    library: '#48bb78',
    laboratory: '#ed8936',
    sports: '#9f7aea',
    transport: '#38b2ac',
    exam: '#e53e3e',
    development: '#3182ce',
    computer: '#805ad5',
    activity: '#d69e2e',
    other: '#718096'
  };
  return colors[feeType] || colors.other;
};

const FeeStructureManager = () => {
  const { state, actions } = useAdmin();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingFee, setEditingFee] = useState(null);
  const [filters, setFilters] = useState({
    academicYear: '2024-25',
    feeType: '',
    class: '',
    isActive: 'true'
  });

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

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const applyFilters = () => {
    const cleanFilters = Object.fromEntries(
      Object.entries(filters).filter(([key, value]) => value !== '')
    );
    actions.fetchFeeStructures(cleanFilters);
  };

  const handleEdit = (feeStructure) => {
    setEditingFee(feeStructure);
    setShowCreateModal(true);
  };

  const handleDelete = async (feeId) => {
    if (window.confirm('Are you sure you want to delete this fee structure?')) {
      // Implement delete functionality
      console.log('Delete fee:', feeId);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  return (
    <Container>
      <Header>
        <HeaderLeft>
          <Title>Fee Structure Management</Title>
          <Subtitle>Create and manage fee structures for different classes and academic years</Subtitle>
        </HeaderLeft>
        <CreateButton onClick={() => setShowCreateModal(true)}>
          + Create Fee Structure
        </CreateButton>
      </Header>

      <FilterSection>
        <FilterGroup>
          <FilterLabel>Academic Year</FilterLabel>
          <FilterSelect
            name="academicYear"
            value={filters.academicYear}
            onChange={handleFilterChange}
          >
            <option value="2024-25">2024-25</option>
            <option value="2023-24">2023-24</option>
            <option value="2025-26">2025-26</option>
          </FilterSelect>
        </FilterGroup>

        <FilterGroup>
          <FilterLabel>Fee Type</FilterLabel>
          <FilterSelect
            name="feeType"
            value={filters.feeType}
            onChange={handleFilterChange}
          >
            <option value="">All Types</option>
            {feeTypes.map(type => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </FilterSelect>
        </FilterGroup>

        <FilterGroup>
          <FilterLabel>Class</FilterLabel>
          <FilterSelect
            name="class"
            value={filters.class}
            onChange={handleFilterChange}
          >
            <option value="">All Classes</option>
            {classOptions.map(cls => (
              <option key={cls} value={cls}>Class {cls}</option>
            ))}
          </FilterSelect>
        </FilterGroup>

        <FilterGroup>
          <FilterLabel>Status</FilterLabel>
          <FilterSelect
            name="isActive"
            value={filters.isActive}
            onChange={handleFilterChange}
          >
            <option value="">All</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </FilterSelect>
        </FilterGroup>

        <FilterButton onClick={applyFilters}>
          Apply Filters
        </FilterButton>
      </FilterSection>

      <FeeStructureGrid>
        {state.feeStructures.map(fee => (
          <FeeCard key={fee._id} feeType={fee.feeType}>
            <FeeCardHeader>
              <FeeTitle>{fee.feeTitle}</FeeTitle>
              <FeeType feeType={fee.feeType}>{fee.feeType}</FeeType>
            </FeeCardHeader>

            <FeeAmount>{formatAmount(fee.amount)}</FeeAmount>

            <FeeDetails>
              <FeeDetail>
                <DetailLabel>Classes:</DetailLabel>
                <DetailValue>{fee.class.join(', ')}</DetailValue>
              </FeeDetail>
              <FeeDetail>
                <DetailLabel>Due Date:</DetailLabel>
                <DetailValue>{formatDate(fee.dueDate)}</DetailValue>
              </FeeDetail>
              <FeeDetail>
                <DetailLabel>Frequency:</DetailLabel>
                <DetailValue>{fee.frequency}</DetailValue>
              </FeeDetail>
              <FeeDetail>
                <DetailLabel>Late Fee:</DetailLabel>
                <DetailValue>
                  {fee.lateFeePenalty > 0 
                    ? `${fee.lateFeeType === 'percentage' ? fee.lateFeePenalty + '%' : formatAmount(fee.lateFeePenalty)}`
                    : 'None'
                  }
                </DetailValue>
              </FeeDetail>
            </FeeDetails>

            <FeeCardActions>
              <ActionButton onClick={() => handleEdit(fee)}>
                Edit
              </ActionButton>
              <ActionButton variant="danger" onClick={() => handleDelete(fee._id)}>
                Delete
              </ActionButton>
            </FeeCardActions>
          </FeeCard>
        ))}
      </FeeStructureGrid>

      {showCreateModal && (
        <Modal onClick={() => setShowCreateModal(false)}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>
                {editingFee ? 'Edit Fee Structure' : 'Create Fee Structure'}
              </ModalTitle>
              <CloseButton onClick={() => {
                setShowCreateModal(false);
                setEditingFee(null);
              }}>
                ×
              </CloseButton>
            </ModalHeader>
            {/* Fee form component */}
            <FeeStructureForm
              feeStructure={editingFee}
              onSave={() => {
                setShowCreateModal(false);
                setEditingFee(null);
                actions.fetchFeeStructures();
              }}
              onCancel={() => {
                setShowCreateModal(false);
                setEditingFee(null);
              }}
            />
          </ModalContent>
        </Modal>
      )}
    </Container>
  );
};

export default FeeStructureManager;