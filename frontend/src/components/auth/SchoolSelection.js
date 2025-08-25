import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { schoolAPI, handleAPIError } from '../../utils/api';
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
  max-width: 500px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
`;

const Title = styled.h1`
  text-align: center;
  color: #2d3748;
  margin-bottom: 8px;
  font-size: 2rem;
  font-weight: 700;
`;

const Subtitle = styled.p`
  text-align: center;
  color: #718096;
  margin-bottom: 32px;
  font-size: 1rem;
`;

const SearchContainer = styled.div`
  position: relative;
  margin-bottom: 24px;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 16px;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  font-size: 1rem;
  outline: none;
  transition: all 0.2s;
  
  &:focus {
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
  
  &::placeholder {
    color: #a0aec0;
  }
`;

const SchoolGrid = styled.div`
  display: grid;
  gap: 12px;
  max-height: 400px;
  overflow-y: auto;
  
  &::-webkit-scrollbar {
    width: 6px;
  }
  
  &::-webkit-scrollbar-track {
    background: #f1f5f9;
  }
  
  &::-webkit-scrollbar-thumb {
    background: #cbd5e0;
    border-radius: 3px;
  }
`;

const SchoolCard = styled.div`
  padding: 20px;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 16px;
  
  &:hover {
    border-color: #667eea;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
  }
`;

const SchoolLogo = styled.div`
  width: 50px;
  height: 50px;
  border-radius: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 1.2rem;
  flex-shrink: 0;
`;

const SchoolInfo = styled.div`
  flex: 1;
`;

const SchoolName = styled.h3`
  margin: 0 0 4px 0;
  color: #2d3748;
  font-size: 1.1rem;
  font-weight: 600;
`;

const SchoolDetails = styled.p`
  margin: 0;
  color: #718096;
  font-size: 0.9rem;
`;

const LoadingSpinner = styled.div`
  border: 2px solid #f3f3f3;
  border-top: 2px solid #667eea;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  animation: spin 1s linear infinite;
  margin: 20px auto;
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const ErrorMessage = styled.div`
  background: #fed7d7;
  color: #c53030;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 20px;
  text-align: center;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 40px 20px;
  color: #718096;
`;

const SchoolSelection = ({ onSchoolSelect }) => {
  const [schools, setSchools] = useState([]);
  const [filteredSchools, setFilteredSchools] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { actions } = useApp();

  // Load schools on component mount
  useEffect(() => {
    loadSchools();
  }, []);

  // Filter schools based on search term
  useEffect(() => {
    if (searchTerm.trim()) {
      const filtered = schools.filter(school => 
        school.schoolName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        school.schoolCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        school.address?.city?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredSchools(filtered);
    } else {
      setFilteredSchools(schools);
    }
  }, [searchTerm, schools]);

  const loadSchools = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await schoolAPI.getAllSchools();
      const schoolData = response.data.data.schools;
      setSchools(schoolData);
      setFilteredSchools(schoolData);
      actions.setSchools(schoolData);
    } catch (err) {
      const errorData = handleAPIError(err);
      setError(errorData.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSchoolSelect = (school) => {
    actions.setSelectedSchool(school);
    onSchoolSelect(school);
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
        <Title>Select Your School</Title>
        <Subtitle>Choose your school to continue to the fee portal</Subtitle>
        
        {error && (
          <ErrorMessage>
            {error}
            <button 
              onClick={loadSchools}
              style={{
                marginLeft: '10px',
                background: 'none',
                border: 'none',
                color: '#c53030',
                textDecoration: 'underline',
                cursor: 'pointer'
              }}
            >
              Retry
            </button>
          </ErrorMessage>
        )}
        
        <SearchContainer>
          <SearchInput
            type="text"
            placeholder="Search schools by name, code, or city..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </SearchContainer>
        
        {loading ? (
          <LoadingSpinner />
        ) : filteredSchools.length === 0 ? (
          <EmptyState>
            {searchTerm ? 'No schools found matching your search.' : 'No schools available.'}
          </EmptyState>
        ) : (
          <SchoolGrid>
            {filteredSchools.map((school) => (
              <SchoolCard
                key={school._id || school.id}
                onClick={() => handleSchoolSelect(school)}
              >
                <SchoolLogo>
                  {school.logo ? (
                    <img 
                      src={school.logo} 
                      alt={school.schoolName}
                      style={{ width: '100%', height: '100%', borderRadius: '8px' }}
                    />
                  ) : (
                    getSchoolInitials(school.schoolName)
                  )}
                </SchoolLogo>
                <SchoolInfo>
                  <SchoolName>{school.schoolName}</SchoolName>
                  <SchoolDetails>
                    {school.schoolCode}
                    {school.address?.city && ` • ${school.address.city}`}
                    {school.address?.state && `, ${school.address.state}`}
                  </SchoolDetails>
                </SchoolInfo>
              </SchoolCard>
            ))}
          </SchoolGrid>
        )}
      </Card>
    </Container>
  );
};

export default SchoolSelection;