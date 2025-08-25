import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useAdmin } from '../../context/AdminContext';
import StudentForm from './StudentForm';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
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

const AddButton = styled.button`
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

const SearchAndFilters = styled.div`
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr auto;
  gap: 16px;
  align-items: end;
`;

const SearchInput = styled.input`
  padding: 12px 16px;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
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

const FilterSelect = styled.select`
  padding: 12px 16px;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;
  outline: none;
  background: white;
  transition: all 0.2s;
  
  &:focus {
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const SearchButton = styled.button`
  padding: 12px 20px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.2s;
  
  &:hover {
    background: #5a67d8;
  }
`;

const StudentsTable = styled.div`
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  overflow: hidden;
`;

const TableHeader = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr 1fr 100px 80px;
  gap: 16px;
  padding: 16px 20px;
  background: #f7fafc;
  border-bottom: 1px solid #e2e8f0;
  font-weight: 600;
  color: #4a5568;
  font-size: 0.85rem;
`;

const TableRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr 1fr 100px 80px;
  gap: 16px;
  padding: 16px 20px;
  border-bottom: 1px solid #e2e8f0;
  align-items: center;
  transition: background 0.2s;
  
  &:hover {
    background: #f7fafc;
  }
  
  &:last-child {
    border-bottom: none;
  }
`;

const StudentName = styled.div`
  font-weight: 600;
  color: #2d3748;
`;

const StudentInfo = styled.div`
  color: #4a5568;
  font-size: 0.9rem;
`;

const StatusBadge = styled.span`
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  background: ${props => props.active ? '#c6f6d5' : '#fed7d7'};
  color: ${props => props.active ? '#22543d' : '#742a2a'};
`;

const ActionButton = styled.button`
  padding: 6px 12px;
  border: 1px solid ${props => props.variant === 'danger' ? '#e53e3e' : '#667eea'};
  background: white;
  color: ${props => props.variant === 'danger' ? '#e53e3e' : '#667eea'};
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.75rem;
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
  max-width: 800px;
  max-height: 90vh;
  overflow-y: auto;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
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

const EmptyState = styled.div`
  text-align: center;
  padding: 40px 20px;
  color: #718096;
`;

const LoadingState = styled.div`
  text-align: center;
  padding: 40px 20px;
  color: #4a5568;
`;

const StudentManager = () => {
  const { state, actions } = useAdmin();
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    class: '',
    section: '',
    status: 'all'
  });
  const [filteredStudents, setFilteredStudents] = useState([]);

  const classOptions = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
  const sectionOptions = ['A', 'B', 'C', 'D', 'E', 'F'];

  // Filter students based on search and filters
  useEffect(() => {
    let filtered = state.students;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(student => {
        const fullName = `${student.name?.firstName} ${student.name?.lastName}`.toLowerCase();
        const email = student.email?.toLowerCase() || '';
        const studentId = student.studentId?.toLowerCase() || '';
        const rollNumber = student.rollNumber?.toLowerCase() || '';
        const search = searchTerm.toLowerCase();
        
        return fullName.includes(search) || 
               email.includes(search) || 
               studentId.includes(search) || 
               rollNumber.includes(search);
      });
    }

    // Class filter
    if (filters.class) {
      filtered = filtered.filter(student => student.class === filters.class);
    }

    // Section filter
    if (filters.section) {
      filtered = filtered.filter(student => student.section === filters.section);
    }

    // Status filter
    if (filters.status !== 'all') {
      const isActive = filters.status === 'active';
      filtered = filtered.filter(student => student.isActive === isActive);
    }

    setFilteredStudents(filtered);
  }, [state.students, searchTerm, filters]);

  const handleSearch = () => {
    // Search is handled in useEffect, this is just for the button click
    // Could add analytics or other side effects here
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleAddStudent = () => {
    setEditingStudent(null);
    setShowStudentModal(true);
  };

  const handleEditStudent = (student) => {
    setEditingStudent(student);
    setShowStudentModal(true);
  };

  const handleDeleteStudent = async (studentId) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        await actions.deleteStudent(studentId);
      } catch (error) {
        console.error('Failed to delete student:', error);
      }
    }
  };

  const handleStudentSaved = () => {
    setShowStudentModal(false);
    setEditingStudent(null);
    actions.fetchStudents();
  };

  const handleModalCancel = () => {
    setShowStudentModal(false);
    setEditingStudent(null);
  };

  return (
    <Container>
      <Header>
        <HeaderLeft>
          <Title>Student Management</Title>
          <Subtitle>Manage student records and information</Subtitle>
        </HeaderLeft>
        <AddButton onClick={handleAddStudent}>
          + Add Student
        </AddButton>
      </Header>

      <SearchAndFilters>
        <SearchInput
          placeholder="Search by name, email, student ID, or roll number..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        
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
        
        <FilterSelect
          name="section"
          value={filters.section}
          onChange={handleFilterChange}
        >
          <option value="">All Sections</option>
          {sectionOptions.map(sec => (
            <option key={sec} value={sec}>Section {sec}</option>
          ))}
        </FilterSelect>
        
        <FilterSelect
          name="status"
          value={filters.status}
          onChange={handleFilterChange}
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </FilterSelect>
        
        <SearchButton onClick={handleSearch}>
          Search
        </SearchButton>
      </SearchAndFilters>

      <StudentsTable>
        <TableHeader>
          <div>Student Name</div>
          <div>Student ID</div>
          <div>Class & Section</div>
          <div>Email</div>
          <div>Parent Phone</div>
          <div>Status</div>
          <div>Actions</div>
        </TableHeader>
        
        {state.isLoading ? (
          <LoadingState>Loading students...</LoadingState>
        ) : filteredStudents.length === 0 ? (
          <EmptyState>
            {state.students.length === 0 
              ? 'No students found. Add your first student!' 
              : 'No students match your search criteria.'}
          </EmptyState>
        ) : (
          filteredStudents.map(student => (
            <TableRow key={student._id}>
              <StudentName>
                {student.name?.firstName} {student.name?.lastName}
              </StudentName>
              <StudentInfo>{student.studentId}</StudentInfo>
              <StudentInfo>Class {student.class}-{student.section}</StudentInfo>
              <StudentInfo>{student.email}</StudentInfo>
              <StudentInfo>{student.parentContact?.phone}</StudentInfo>
              <StatusBadge active={student.isActive}>
                {student.isActive ? 'Active' : 'Inactive'}
              </StatusBadge>
              <div style={{ display: 'flex', gap: '4px' }}>
                <ActionButton onClick={() => handleEditStudent(student)}>
                  Edit
                </ActionButton>
                <ActionButton 
                  variant="danger" 
                  onClick={() => handleDeleteStudent(student._id)}
                >
                  Delete
                </ActionButton>
              </div>
            </TableRow>
          ))
        )}
      </StudentsTable>

      {showStudentModal && (
        <Modal onClick={() => setShowStudentModal(false)}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>
                {editingStudent ? 'Edit Student' : 'Add New Student'}
              </ModalTitle>
              <CloseButton onClick={handleModalCancel}>
                ×
              </CloseButton>
            </ModalHeader>
            <StudentForm
              student={editingStudent}
              onSave={handleStudentSaved}
              onCancel={handleModalCancel}
            />
          </ModalContent>
        </Modal>
      )}
    </Container>
  );
};

export default StudentManager;

