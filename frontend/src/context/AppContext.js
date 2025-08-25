import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { authAPI, handleAPIError } from '../utils/api';

// Initial state
const initialState = {
  // Authentication state
  user: null,
  isAuthenticated: false,
  isLoading: false,
  authError: null,
  
  // School state
  selectedSchool: null,
  schools: [],
  
  // Fee state
  fees: {
    dashboard: null,
    pendingFees: [],
    paymentHistory: [],
    currentFee: null,
    isLoading: false,
    error: null
  },
  
  // Payment state
  payment: {
    currentOrder: null,
    isProcessing: false,
    error: null
  },
  
  // UI state
  ui: {
    sidebarOpen: false,
    notifications: [],
    theme: 'light'
  }
};

// Action types
export const ACTIONS = {
  // Authentication actions
  LOGIN_START: 'LOGIN_START',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGIN_FAILURE: 'LOGIN_FAILURE',
  LOGOUT: 'LOGOUT',
  SET_USER: 'SET_USER',
  
  // School actions
  SET_SELECTED_SCHOOL: 'SET_SELECTED_SCHOOL',
  SET_SCHOOLS: 'SET_SCHOOLS',
  
  // Fee actions
  FEES_LOADING: 'FEES_LOADING',
  SET_DASHBOARD: 'SET_DASHBOARD',
  SET_PENDING_FEES: 'SET_PENDING_FEES',
  SET_PAYMENT_HISTORY: 'SET_PAYMENT_HISTORY',
  SET_CURRENT_FEE: 'SET_CURRENT_FEE',
  FEES_ERROR: 'FEES_ERROR',
  
  // Payment actions
  PAYMENT_START: 'PAYMENT_START',
  PAYMENT_SUCCESS: 'PAYMENT_SUCCESS',
  PAYMENT_FAILURE: 'PAYMENT_FAILURE',
  SET_CURRENT_ORDER: 'SET_CURRENT_ORDER',
  CLEAR_PAYMENT_ERROR: 'CLEAR_PAYMENT_ERROR',
  
  // UI actions
  TOGGLE_SIDEBAR: 'TOGGLE_SIDEBAR',
  ADD_NOTIFICATION: 'ADD_NOTIFICATION',
  REMOVE_NOTIFICATION: 'REMOVE_NOTIFICATION',
  SET_THEME: 'SET_THEME'
};

// Reducer function
const appReducer = (state, action) => {
  switch (action.type) {
    // Authentication cases
    case ACTIONS.LOGIN_START:
      return {
        ...state,
        isLoading: true,
        authError: null
      };
    
    case ACTIONS.LOGIN_SUCCESS:
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: true,
        isLoading: false,
        authError: null
      };
    
    case ACTIONS.LOGIN_FAILURE:
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        authError: action.payload.error
      };
    
    case ACTIONS.LOGOUT:
      return {
        ...initialState // Complete reset to initial state
      };
    
    case ACTIONS.SET_USER:
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: !!action.payload.user
      };
    
    // School cases
    case ACTIONS.SET_SELECTED_SCHOOL:
      return {
        ...state,
        selectedSchool: action.payload.school
      };
    
    case ACTIONS.SET_SCHOOLS:
      return {
        ...state,
        schools: action.payload.schools
      };
    
    // Fee cases
    case ACTIONS.FEES_LOADING:
      return {
        ...state,
        fees: {
          ...state.fees,
          isLoading: action.payload.isLoading,
          error: null
        }
      };
    
    case ACTIONS.SET_DASHBOARD:
      return {
        ...state,
        fees: {
          ...state.fees,
          dashboard: action.payload.dashboard,
          isLoading: false,
          error: null
        }
      };
    
    case ACTIONS.SET_PENDING_FEES:
      return {
        ...state,
        fees: {
          ...state.fees,
          pendingFees: action.payload.fees,
          isLoading: false,
          error: null
        }
      };
    
    case ACTIONS.SET_PAYMENT_HISTORY:
      return {
        ...state,
        fees: {
          ...state.fees,
          paymentHistory: action.payload.payments,
          isLoading: false,
          error: null
        }
      };
    
    case ACTIONS.SET_CURRENT_FEE:
      return {
        ...state,
        fees: {
          ...state.fees,
          currentFee: action.payload.fee,
          isLoading: false,
          error: null
        }
      };
    
    case ACTIONS.FEES_ERROR:
      return {
        ...state,
        fees: {
          ...state.fees,
          isLoading: false,
          error: action.payload.error
        }
      };
    
    // Payment cases
    case ACTIONS.PAYMENT_START:
      return {
        ...state,
        payment: {
          ...state.payment,
          isProcessing: true,
          error: null
        }
      };
    
    case ACTIONS.PAYMENT_SUCCESS:
      return {
        ...state,
        payment: {
          ...state.payment,
          isProcessing: false,
          error: null,
          currentOrder: null
        }
      };
    
    case ACTIONS.PAYMENT_FAILURE:
      return {
        ...state,
        payment: {
          ...state.payment,
          isProcessing: false,
          error: action.payload.error
        }
      };
    
    case ACTIONS.SET_CURRENT_ORDER:
      return {
        ...state,
        payment: {
          ...state.payment,
          currentOrder: action.payload.order
        }
      };
    
    case ACTIONS.CLEAR_PAYMENT_ERROR:
      return {
        ...state,
        payment: {
          ...state.payment,
          error: null
        }
      };
    
    // UI cases
    case ACTIONS.TOGGLE_SIDEBAR:
      return {
        ...state,
        ui: {
          ...state.ui,
          sidebarOpen: !state.ui.sidebarOpen
        }
      };
    
    case ACTIONS.ADD_NOTIFICATION:
      return {
        ...state,
        ui: {
          ...state.ui,
          notifications: [...state.ui.notifications, action.payload.notification]
        }
      };
    
    case ACTIONS.REMOVE_NOTIFICATION:
      return {
        ...state,
        ui: {
          ...state.ui,
          notifications: state.ui.notifications.filter(
            notif => notif.id !== action.payload.id
          )
        }
      };
    
    case ACTIONS.SET_THEME:
      return {
        ...state,
        ui: {
          ...state.ui,
          theme: action.payload.theme
        }
      };
    
    default:
      return state;
  }
};

// Create context
const AppContext = createContext();

// Context provider component
export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load initial data from localStorage
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    const schoolData = localStorage.getItem('selectedSchool');
    const theme = localStorage.getItem('theme');

    if (schoolData) {
      try {
        const school = JSON.parse(schoolData);
        dispatch({ type: ACTIONS.SET_SELECTED_SCHOOL, payload: { school } });
      } catch (error) {
        console.error('Error parsing school data:', error);
      }
    }

    if (theme) {
      dispatch({ type: ACTIONS.SET_THEME, payload: { theme } });
    }

    if (token && userData) {
      try {
        const user = JSON.parse(userData);
        dispatch({ type: ACTIONS.SET_USER, payload: { user } });
        
        // Verify token is still valid
        authAPI.verifyToken()
          .catch(() => {
            // Token invalid, logout
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            dispatch({ type: ACTIONS.LOGOUT });
          });
      } catch (error) {
        console.error('Error parsing user data:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
  }, []);

  // Action creators
  const actions = {
    // Authentication actions
    login: async (schoolCode, email, password) => {
      dispatch({ type: ACTIONS.LOGIN_START });
      try {
        const response = await authAPI.login(schoolCode, email, password);
        const { user } = response.data.data;
        const { token } = response.data;
        
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        dispatch({ type: ACTIONS.LOGIN_SUCCESS, payload: { user } });
        return { success: true };
      } catch (error) {
        const errorData = handleAPIError(error);
        dispatch({ type: ACTIONS.LOGIN_FAILURE, payload: { error: errorData.message } });
        return { success: false, error: errorData };
      }
    },

    logout: async () => {
      try {
        await authAPI.logout();
      } catch (error) {
        console.error('Logout error:', error);
      } finally {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('selectedSchool');
        dispatch({ type: ACTIONS.LOGOUT });
      }
    },

    // School actions
    setSelectedSchool: (school) => {
      localStorage.setItem('selectedSchool', JSON.stringify(school));
      dispatch({ type: ACTIONS.SET_SELECTED_SCHOOL, payload: { school } });
    },

    setSchools: (schools) => {
      dispatch({ type: ACTIONS.SET_SCHOOLS, payload: { schools } });
    },

    // UI actions
    toggleSidebar: () => {
      dispatch({ type: ACTIONS.TOGGLE_SIDEBAR });
    },

    addNotification: (notification) => {
      const id = Date.now();
      dispatch({ 
        type: ACTIONS.ADD_NOTIFICATION, 
        payload: { 
          notification: { ...notification, id } 
        } 
      });
      
      // Auto remove after 5 seconds
      setTimeout(() => {
        dispatch({ type: ACTIONS.REMOVE_NOTIFICATION, payload: { id } });
      }, 5000);
    },

    removeNotification: (id) => {
      dispatch({ type: ACTIONS.REMOVE_NOTIFICATION, payload: { id } });
    },

    setTheme: (theme) => {
      localStorage.setItem('theme', theme);
      dispatch({ type: ACTIONS.SET_THEME, payload: { theme } });
    }
  };

  return (
    <AppContext.Provider value={{ state, dispatch, actions }}>
      {children}
    </AppContext.Provider>
  );
};

// Custom hook to use the app context
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export default AppContext;