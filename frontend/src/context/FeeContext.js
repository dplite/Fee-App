import { useApp } from './AppContext';
import { feeAPI, handleAPIError } from '../utils/api';
import { ACTIONS } from './AppContext';

// Custom hook for fee-related operations
export const useFees = () => {
  const { state, dispatch, actions } = useApp();

  const feeActions = {
    // Load fee dashboard
    loadDashboard: async () => {
      dispatch({ type: ACTIONS.FEES_LOADING, payload: { isLoading: true } });
      try {
        const response = await feeAPI.getDashboard();
        dispatch({ 
          type: ACTIONS.SET_DASHBOARD, 
          payload: { dashboard: response.data.data.dashboard } 
        });
        return { success: true, data: response.data.data.dashboard };
      } catch (error) {
        const errorData = handleAPIError(error);
        dispatch({ type: ACTIONS.FEES_ERROR, payload: { error: errorData.message } });
        return { success: false, error: errorData };
      }
    },

    // Load pending fees
    loadPendingFees: async () => {
      dispatch({ type: ACTIONS.FEES_LOADING, payload: { isLoading: true } });
      try {
        const response = await feeAPI.getPendingFees();
        dispatch({ 
          type: ACTIONS.SET_PENDING_FEES, 
          payload: { fees: response.data.data.pendingFees } 
        });
        return { success: true, data: response.data.data.pendingFees };
      } catch (error) {
        const errorData = handleAPIError(error);
        dispatch({ type: ACTIONS.FEES_ERROR, payload: { error: errorData.message } });
        return { success: false, error: errorData };
      }
    },

    // Load payment history
    loadPaymentHistory: async (page = 1, limit = 10, academicYear = null) => {
      dispatch({ type: ACTIONS.FEES_LOADING, payload: { isLoading: true } });
      try {
        const response = await feeAPI.getPaymentHistory(page, limit, academicYear);
        dispatch({ 
          type: ACTIONS.SET_PAYMENT_HISTORY, 
          payload: { payments: response.data.data.payments } 
        });
        return { success: true, data: response.data.data.payments };
      } catch (error) {
        const errorData = handleAPIError(error);
        dispatch({ type: ACTIONS.FEES_ERROR, payload: { error: errorData.message } });
        return { success: false, error: errorData };
      }
    },

    // Load specific fee details
    loadFeeDetails: async (feeId) => {
      dispatch({ type: ACTIONS.FEES_LOADING, payload: { isLoading: true } });
      try {
        const response = await feeAPI.getFeeDetails(feeId);
        dispatch({ 
          type: ACTIONS.SET_CURRENT_FEE, 
          payload: { fee: response.data.data.fee } 
        });
        return { success: true, data: response.data.data.fee };
      } catch (error) {
        const errorData = handleAPIError(error);
        dispatch({ type: ACTIONS.FEES_ERROR, payload: { error: errorData.message } });
        return { success: false, error: errorData };
      }
    },

    // Refresh dashboard after payment
    refreshAfterPayment: async () => {
      try {
        await Promise.all([
          feeActions.loadDashboard(),
          feeActions.loadPendingFees()
        ]);
      } catch (error) {
        console.error('Error refreshing fee data:', error);
      }
    },

    // Clear fee error
    clearError: () => {
      dispatch({ type: ACTIONS.FEES_ERROR, payload: { error: null } });
    }
  };

  return {
    fees: state.fees,
    feeActions,
    ...feeActions // Spread for backwards compatibility
  };
};