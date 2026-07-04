import api from './api.js';

export const getShipments = async (params = {}) => {
  try {
    const response = await api.get('/shipments', { params });
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Error fetching shipments data';
  }
};

export const getShipmentById = async (id) => {
  try {
    const response = await api.get(`/shipments/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Error fetching shipment details';
  }
};

export const createShipment = async (shipmentData) => {
  try {
    const response = await api.post('/shipments', shipmentData);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Error creating new shipment';
  }
};

export const updateShipment = async (id, shipmentData) => {
  try {
    const response = await api.put(`/shipments/${id}`, shipmentData);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Error updating shipment';
  }
};

export const deleteShipment = async (id) => {
  try {
    const response = await api.delete(`/shipments/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Error deleting shipment';
  }
};

export const generateLoadingPlan = async (id) => {
  try {
    const response = await api.post(`/shipments/${id}/generate-plan`);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Error generating 3D loading plan';
  }
};
