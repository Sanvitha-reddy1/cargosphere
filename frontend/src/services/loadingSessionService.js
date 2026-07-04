import api from './api.js';

export const getAssignedShipments = async () => {
  try {
    const response = await api.get('/loading-sessions/assigned');
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Error fetching assigned shipments';
  }
};

export const getSessionState = async (shipmentId) => {
  try {
    const response = await api.get(`/loading-sessions/${shipmentId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Error fetching loading session status';
  }
};

export const startSession = async (shipmentId) => {
  try {
    const response = await api.post(`/loading-sessions/${shipmentId}/start`);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Error starting loading session';
  }
};

export const verifyScan = async (shipmentId, scannedCode) => {
  try {
    const response = await api.post(`/loading-sessions/${shipmentId}/scan`, { scannedCode });
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Verification failed';
  }
};

export const confirmPlacement = async (shipmentId, boxLabel) => {
  try {
    const response = await api.post(`/loading-sessions/${shipmentId}/place`, { boxLabel });
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Placement confirmation failed';
  }
};

export const findBoxLocation = async (sku) => {
  try {
    const response = await api.get('/loading-sessions/find-box', { params: { sku } });
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Error finding box warehouse location';
  }
};

export const getHistoryLogs = async () => {
  try {
    const response = await api.get('/loading-sessions/history');
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Error fetching loading logs';
  }
};
