import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { authAPI, handleAPIError } from '../utils/api';

// Admin API base URL
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Admin Context
const AdminContext = createContext();

// Initial state
const initialState = {
  isAuthenticated: false,
  admin: null,
  school: null,
  isLoading: false,
  error: null,
  
  // Admin-specific data
  feeStructures: [],
  students: [],
  reports: null,
  
  // UI state
  currentView: 'dashboard', // dashboard, fee-structures, students, reports
  selectedStudent: null,
  selectedFeeStructure: null
};

// Action types
const ADMIN_ACTIONS = {
  // Authentication
  LOGIN_START: 'LOGIN_START',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGIN_FAILURE: 'LOGIN_FAILURE',
  LOGOUT: 'LOGOUT',
  
  // Data management
  SET_FEE_STRUCTURES: 'SET_FEE_STRUCTURES',
  ADD_FEE_STRUCTURE: 'ADD_FEE_STRUCTURE',
  UPDATE_FEE_STRUCTURE: 'UPDATE_FEE_STRUCTURE',
  DELETE_FEE_STRUCTURE: 'DELETE_FEE_STRUCTURE',
  
  SET_STUDENTS: 'SET_STUDENTS',
  SET_SELECTED_STUDENT: 'SET_SELECTED_STUDENT',
  
  SET_REPORTS: 'SET_REPORTS',
  
  // UI state
  SET_CURRENT_VIEW: 'SET_CURRENT_VIEW',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
  SET_LOADING: 'SET_LOADING'
};

// Reducer
const adminReducer = (state, action) => {
  switch (action.type) {
    case ADMIN_ACTIONS.LOGIN_START:
      return {
        ...state,
        isLoading: true,
        error: null
      };
      
    case ADMIN_ACTIONS.LOGIN_SUCCESS:
      return {
        ...state,
        isAuthenticated: true,
        admin: action.payload.admin,
        school: action.payload.school,
        isLoading: false,
        error: null
      };
      
    case ADMIN_ACTIONS.LOGIN_FAILURE:
      return {
        ...state,
        isAuthenticated: false,
        admin: null,
        school: null,
        isLoading: false,
        error: action.payload
      };
      
    case ADMIN_ACTIONS.LOGOUT:
      return {
        ...initialState
      };
      
    case ADMIN_ACTIONS.SET_FEE_STRUCTURES:
      return {
        ...state,
        feeStructures: action.payload
      };
      
    case ADMIN_ACTIONS.ADD_FEE_STRUCTURE:
      return {
        ...state,
        feeStructures: [...state.feeStructures, action.payload]
      };
      
    case ADMIN_ACTIONS.UPDATE_FEE_STRUCTURE:
      return {
        ...state,
        feeStructures: state.feeStructures.map(fee => 
          fee._id === action.payload._id ? action.payload : fee
        )
      };
      
    case ADMIN_ACTIONS.DELETE_FEE_STRUCTURE:
      return {
        ...state,
        feeStructures: state.feeStructures.filter(fee => fee._id !== action.payload)
      };
      
    case ADMIN_ACTIONS.SET_STUDENTS:
      return {
        ...state,
        students: action.payload
      };
      
    case ADMIN_ACTIONS.SET_SELECTED_STUDENT:
      return {
        ...state,
        selectedStudent: action.payload
      };
      
    case ADMIN_ACTIONS.SET_REPORTS:
      return {
        ...state,
        reports: action.payload
      };
      
    case ADMIN_ACTIONS.SET_CURRENT_VIEW:
      return {
        ...state,
        currentView: action.payload
      };
      
    case ADMIN_ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        isLoading: false
      };
      
    case ADMIN_ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null
      };
      
    case ADMIN_ACTIONS.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload
      };
      
    default:
      return state;
  }
};

// Admin Provider Component
export const AdminProvider = ({ children }) => {
  const [state, dispatch] = useReducer(adminReducer, initialState);
  
  // Check for existing admin session on load
  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    const admin = localStorage.getItem('admin_user');
    const school = localStorage.getItem('admin_school');
    
    if (token && admin && school) {
      dispatch({
        type: ADMIN_ACTIONS.LOGIN_SUCCESS,
        payload: {
          admin: JSON.parse(admin),
          school: JSON.parse(school)
        }
      });
    }
  }, []);
  
  // Actions
  const actions = {
    // Authentication
    login: async (schoolCode, email, password) => {
      dispatch({ type: ADMIN_ACTIONS.LOGIN_START });
      
      try {
        const response = await fetch(`${API_BASE_URL}/admin/auth/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ schoolCode, email, password })
        });
        
        const data = await response.json();
        
        if (data.status === 'success') {
          // Store admin data
          localStorage.setItem('admin_token', data.token);
          localStorage.setItem('admin_user', JSON.stringify(data.data.admin));
          
          // Get school info
          const schoolResponse = await fetch(`${API_BASE_URL}/schools/${schoolCode}`);
          const schoolData = await schoolResponse.json();
          
          if (schoolData.status === 'success') {
            localStorage.setItem('admin_school', JSON.stringify(schoolData.data.school));
            
            dispatch({
              type: ADMIN_ACTIONS.LOGIN_SUCCESS,
              payload: {
                admin: data.data.admin,
                school: schoolData.data.school
              }
            });
          }
        } else {
          throw new Error(data.message || 'Login failed');
        }
      } catch (error) {
        const errorMessage = error.message || 'Login failed';
        dispatch({
          type: ADMIN_ACTIONS.LOGIN_FAILURE,
          payload: errorMessage
        });
        throw error;
      }
    },
    
    logout: () => {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      localStorage.removeItem('admin_school');
      dispatch({ type: ADMIN_ACTIONS.LOGOUT });
    },
    
    // Fee Structure Management
    fetchFeeStructures: async (filters = {}) => {
      if (!state.school) return;
      
      try {
        const queryParams = new URLSearchParams(filters).toString();
        const url = `${API_BASE_URL}/admin/fee-structures${queryParams ? `?${queryParams}` : ''}`;
        
        const response = await fetch(url, {
          headers: {
            'X-School-Id': state.school.id,
            'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
          }
        });
        
        const data = await response.json();
        
        if (data.status === 'success') {
          dispatch({
            type: ADMIN_ACTIONS.SET_FEE_STRUCTURES,
            payload: data.data.feeStructures
          });
        }
      } catch (error) {
        dispatch({
          type: ADMIN_ACTIONS.SET_ERROR,
          payload: 'Failed to fetch fee structures'
        });
      }
    },
    
    createFeeStructure: async (feeData) => {
      try {
        const response = await fetch(`${API_BASE_URL}/admin/fee-structures`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-School-Id': state.school.id,
            'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
          },
          body: JSON.stringify(feeData)
        });
        
        const data = await response.json();
        
        if (data.status === 'success') {
          dispatch({
            type: ADMIN_ACTIONS.ADD_FEE_STRUCTURE,
            payload: data.data.feeStructure
          });
          
          // Show success message with assignment info
          if (data.data.assignment) {
            console.log(`Fee structure created and assigned to ${data.data.assignment.assignedToStudents} students`);
          }
          
          return data.data.feeStructure;
        } else {
          throw new Error(data.message || 'Failed to create fee structure');
        }
      } catch (error) {
        dispatch({
          type: ADMIN_ACTIONS.SET_ERROR,
          payload: error.message
        });
        throw error;
      }
    },

    updateFeeStructure: async (feeId, feeData) => {
      try {
        const response = await fetch(`${API_BASE_URL}/admin/fee-structures/${feeId}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'X-School-Id': state.school.id,
            'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
          },
          body: JSON.stringify(feeData)
        });
        
        const data = await response.json();
        
        if (data.status === 'success') {
          dispatch({
            type: ADMIN_ACTIONS.UPDATE_FEE_STRUCTURE,
            payload: data.data.feeStructure
          });
          
          // Show success message with assignment info
          if (data.data.assignment) {
            console.log(`Fee structure updated and assigned to ${data.data.assignment.assignedToStudents} students`);
          }
          
          return data.data.feeStructure;
        } else {
          throw new Error(data.message || 'Failed to update fee structure');
        }
      } catch (error) {
        dispatch({
          type: ADMIN_ACTIONS.SET_ERROR,
          payload: error.message
        });
        throw error;
      }
    },
    
    // Student Management
    fetchStudents: async (filters = {}) => {
      if (!state.school) return;
      
      try {
        const queryParams = new URLSearchParams(filters).toString();
        const url = `${API_BASE_URL}/admin/students${queryParams ? `?${queryParams}` : ''}`;
        
        const response = await fetch(url, {
          headers: {
            'X-School-Id': state.school.id,
            'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
          }
        });
        
        const data = await response.json();
        
        if (data.status === 'success') {
          dispatch({
            type: ADMIN_ACTIONS.SET_STUDENTS,
            payload: data.data.students
          });
        }
      } catch (error) {
        dispatch({
          type: ADMIN_ACTIONS.SET_ERROR,
          payload: 'Failed to fetch students'
        });
      }
    },

    createStudent: async (studentData) => {
      try {
        const response = await fetch(`${API_BASE_URL}/admin/students`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-School-Id': state.school.id,
            'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
          },
          body: JSON.stringify(studentData)
        });
        
        const data = await response.json();
        
        if (data.status === 'success') {
          // Refresh students list
          await actions.fetchStudents();
          return data.data.student;
        } else {
          throw new Error(data.message || 'Failed to create student');
        }
      } catch (error) {
        dispatch({
          type: ADMIN_ACTIONS.SET_ERROR,
          payload: error.message
        });
        throw error;
      }
    },

    updateStudent: async (studentId, studentData) => {
      try {
        const response = await fetch(`${API_BASE_URL}/admin/students/${studentId}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'X-School-Id': state.school.id,
            'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
          },
          body: JSON.stringify(studentData)
        });
        
        const data = await response.json();
        
        if (data.status === 'success') {
          // Refresh students list
          await actions.fetchStudents();
          return data.data.student;
        } else {
          throw new Error(data.message || 'Failed to update student');
        }
      } catch (error) {
        dispatch({
          type: ADMIN_ACTIONS.SET_ERROR,
          payload: error.message
        });
        throw error;
      }
    },

    deleteStudent: async (studentId) => {
      try {
        const response = await fetch(`${API_BASE_URL}/admin/students/${studentId}`, {
          method: 'DELETE',
          headers: {
            'X-School-Id': state.school.id,
            'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
          }
        });
        
        const data = await response.json();
        
        if (data.status === 'success') {
          // Refresh students list
          await actions.fetchStudents();
          return true;
        } else {
          throw new Error(data.message || 'Failed to delete student');
        }
      } catch (error) {
        dispatch({
          type: ADMIN_ACTIONS.SET_ERROR,
          payload: error.message
        });
        throw error;
      }
    },
    
    // Reports
    fetchReports: async (filters = {}) => {
      if (!state.school) return;
      
      try {
        const queryParams = new URLSearchParams(filters).toString();
        const url = `${API_BASE_URL}/admin/reports/fee-summary${queryParams ? `?${queryParams}` : ''}`;
        
        const response = await fetch(url, {
          headers: {
            'X-School-Id': state.school.id,
            'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
          }
        });
        
        const data = await response.json();
        
        if (data.status === 'success') {
          dispatch({
            type: ADMIN_ACTIONS.SET_REPORTS,
            payload: data.data
          });
        }
      } catch (error) {
        dispatch({
          type: ADMIN_ACTIONS.SET_ERROR,
          payload: 'Failed to fetch reports'
        });
      }
    },
    
    // UI Actions
    setCurrentView: (view) => {
      dispatch({
        type: ADMIN_ACTIONS.SET_CURRENT_VIEW,
        payload: view
      });
    },
    
    clearError: () => {
      dispatch({ type: ADMIN_ACTIONS.CLEAR_ERROR });
    }
  };
  
  return (
    <AdminContext.Provider value={{ state, actions }}>
      {children}
    </AdminContext.Provider>
  );
};

// Hook to use admin context
export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};