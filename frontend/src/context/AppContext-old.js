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
};\n\n// Reducer function\nconst appReducer = (state, action) => {\n  switch (action.type) {\n    // Authentication cases\n    case ACTIONS.LOGIN_START:\n      return {\n        ...state,\n        isLoading: true,\n        authError: null\n      };\n    \n    case ACTIONS.LOGIN_SUCCESS:\n      return {\n        ...state,\n        user: action.payload.user,\n        isAuthenticated: true,\n        isLoading: false,\n        authError: null\n      };\n    \n    case ACTIONS.LOGIN_FAILURE:\n      return {\n        ...state,\n        user: null,\n        isAuthenticated: false,\n        isLoading: false,\n        authError: action.payload.error\n      };\n    \n    case ACTIONS.LOGOUT:\n      return {\n        ...initialState,\n        selectedSchool: state.selectedSchool, // Keep selected school\n        schools: state.schools // Keep schools list\n      };\n    \n    case ACTIONS.SET_USER:\n      return {\n        ...state,\n        user: action.payload.user,\n        isAuthenticated: !!action.payload.user\n      };\n    \n    // School cases\n    case ACTIONS.SET_SELECTED_SCHOOL:\n      return {\n        ...state,\n        selectedSchool: action.payload.school\n      };\n    \n    case ACTIONS.SET_SCHOOLS:\n      return {\n        ...state,\n        schools: action.payload.schools\n      };\n    \n    // Fee cases\n    case ACTIONS.FEES_LOADING:\n      return {\n        ...state,\n        fees: {\n          ...state.fees,\n          isLoading: action.payload.isLoading,\n          error: null\n        }\n      };\n    \n    case ACTIONS.SET_DASHBOARD:\n      return {\n        ...state,\n        fees: {\n          ...state.fees,\n          dashboard: action.payload.dashboard,\n          isLoading: false,\n          error: null\n        }\n      };\n    \n    case ACTIONS.SET_PENDING_FEES:\n      return {\n        ...state,\n        fees: {\n          ...state.fees,\n          pendingFees: action.payload.fees,\n          isLoading: false,\n          error: null\n        }\n      };\n    \n    case ACTIONS.SET_PAYMENT_HISTORY:\n      return {\n        ...state,\n        fees: {\n          ...state.fees,\n          paymentHistory: action.payload.payments,\n          isLoading: false,\n          error: null\n        }\n      };\n    \n    case ACTIONS.SET_CURRENT_FEE:\n      return {\n        ...state,\n        fees: {\n          ...state.fees,\n          currentFee: action.payload.fee,\n          isLoading: false,\n          error: null\n        }\n      };\n    \n    case ACTIONS.FEES_ERROR:\n      return {\n        ...state,\n        fees: {\n          ...state.fees,\n          isLoading: false,\n          error: action.payload.error\n        }\n      };\n    \n    // Payment cases\n    case ACTIONS.PAYMENT_START:\n      return {\n        ...state,\n        payment: {\n          ...state.payment,\n          isProcessing: true,\n          error: null\n        }\n      };\n    \n    case ACTIONS.PAYMENT_SUCCESS:\n      return {\n        ...state,\n        payment: {\n          ...state.payment,\n          isProcessing: false,\n          error: null,\n          currentOrder: null\n        }\n      };\n    \n    case ACTIONS.PAYMENT_FAILURE:\n      return {\n        ...state,\n        payment: {\n          ...state.payment,\n          isProcessing: false,\n          error: action.payload.error\n        }\n      };\n    \n    case ACTIONS.SET_CURRENT_ORDER:\n      return {\n        ...state,\n        payment: {\n          ...state.payment,\n          currentOrder: action.payload.order\n        }\n      };\n    \n    case ACTIONS.CLEAR_PAYMENT_ERROR:\n      return {\n        ...state,\n        payment: {\n          ...state.payment,\n          error: null\n        }\n      };\n    \n    // UI cases\n    case ACTIONS.TOGGLE_SIDEBAR:\n      return {\n        ...state,\n        ui: {\n          ...state.ui,\n          sidebarOpen: !state.ui.sidebarOpen\n        }\n      };\n    \n    case ACTIONS.ADD_NOTIFICATION:\n      return {\n        ...state,\n        ui: {\n          ...state.ui,\n          notifications: [...state.ui.notifications, action.payload.notification]\n        }\n      };\n    \n    case ACTIONS.REMOVE_NOTIFICATION:\n      return {\n        ...state,\n        ui: {\n          ...state.ui,\n          notifications: state.ui.notifications.filter(\n            notif => notif.id !== action.payload.id\n          )\n        }\n      };\n    \n    case ACTIONS.SET_THEME:\n      return {\n        ...state,\n        ui: {\n          ...state.ui,\n          theme: action.payload.theme\n        }\n      };\n    \n    default:\n      return state;\n  }\n};\n\n// Create context\nconst AppContext = createContext();\n\n// Context provider component\nexport const AppProvider = ({ children }) => {\n  const [state, dispatch] = useReducer(appReducer, initialState);\n\n  // Load initial data from localStorage\n  useEffect(() => {\n    const token = localStorage.getItem('token');\n    const userData = localStorage.getItem('user');\n    const schoolData = localStorage.getItem('selectedSchool');\n    const theme = localStorage.getItem('theme');\n\n    if (schoolData) {\n      try {\n        const school = JSON.parse(schoolData);\n        dispatch({ type: ACTIONS.SET_SELECTED_SCHOOL, payload: { school } });\n      } catch (error) {\n        console.error('Error parsing school data:', error);\n      }\n    }\n\n    if (theme) {\n      dispatch({ type: ACTIONS.SET_THEME, payload: { theme } });\n    }\n\n    if (token && userData) {\n      try {\n        const user = JSON.parse(userData);\n        dispatch({ type: ACTIONS.SET_USER, payload: { user } });\n        \n        // Verify token is still valid\n        authAPI.verifyToken()\n          .catch(() => {\n            // Token invalid, logout\n            localStorage.removeItem('token');\n            localStorage.removeItem('user');\n            dispatch({ type: ACTIONS.LOGOUT });\n          });\n      } catch (error) {\n        console.error('Error parsing user data:', error);\n        localStorage.removeItem('token');\n        localStorage.removeUser('user');\n      }\n    }\n  }, []);\n\n  // Action creators\n  const actions = {\n    // Authentication actions\n    login: async (schoolCode, email, password) => {\n      dispatch({ type: ACTIONS.LOGIN_START });\n      try {\n        const response = await authAPI.login(schoolCode, email, password);\n        const { user } = response.data.data;\n        const { token } = response.data;\n        \n        localStorage.setItem('token', token);\n        localStorage.setItem('user', JSON.stringify(user));\n        \n        dispatch({ type: ACTIONS.LOGIN_SUCCESS, payload: { user } });\n        return { success: true };\n      } catch (error) {\n        const errorData = handleAPIError(error);\n        dispatch({ type: ACTIONS.LOGIN_FAILURE, payload: { error: errorData.message } });\n        return { success: false, error: errorData };\n      }\n    },\n\n    logout: async () => {\n      try {\n        await authAPI.logout();\n      } catch (error) {\n        console.error('Logout error:', error);\n      } finally {\n        localStorage.removeItem('token');\n        localStorage.removeItem('user');\n        dispatch({ type: ACTIONS.LOGOUT });\n      }\n    },\n\n    // School actions\n    setSelectedSchool: (school) => {\n      localStorage.setItem('selectedSchool', JSON.stringify(school));\n      dispatch({ type: ACTIONS.SET_SELECTED_SCHOOL, payload: { school } });\n    },\n\n    setSchools: (schools) => {\n      dispatch({ type: ACTIONS.SET_SCHOOLS, payload: { schools } });\n    },\n\n    // UI actions\n    toggleSidebar: () => {\n      dispatch({ type: ACTIONS.TOGGLE_SIDEBAR });\n    },\n\n    addNotification: (notification) => {\n      const id = Date.now();\n      dispatch({ \n        type: ACTIONS.ADD_NOTIFICATION, \n        payload: { \n          notification: { ...notification, id } \n        } \n      });\n      \n      // Auto remove after 5 seconds\n      setTimeout(() => {\n        dispatch({ type: ACTIONS.REMOVE_NOTIFICATION, payload: { id } });\n      }, 5000);\n    },\n\n    removeNotification: (id) => {\n      dispatch({ type: ACTIONS.REMOVE_NOTIFICATION, payload: { id } });\n    },\n\n    setTheme: (theme) => {\n      localStorage.setItem('theme', theme);\n      dispatch({ type: ACTIONS.SET_THEME, payload: { theme } });\n    }\n  };\n\n  return (\n    <AppContext.Provider value={{ state, dispatch, actions }}>\n      {children}\n    </AppContext.Provider>\n  );\n};\n\n// Custom hook to use the app context\nexport const useApp = () => {\n  const context = useContext(AppContext);\n  if (!context) {\n    throw new Error('useApp must be used within an AppProvider');\n  }\n  return context;\n};\n\nexport default AppContext;