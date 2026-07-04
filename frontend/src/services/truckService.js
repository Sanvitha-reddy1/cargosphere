import api from './api.js';

export const getTrucks = async (params = {}) => {
  try {
    const response = await api.get('/trucks', { params });
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Error fetching fleet data';
  }
};

export const getTruckById = async (id) => {
  try {
    const response = await api.get(`/trucks/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Error fetching truck details';
  }
};

export const createTruck = async (truckData) => {
  try {
    const response = await api.post('/trucks', truckData);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Error creating new truck record';
  }
};

export const updateTruck = async (id, truckData) => {
  try {
    const response = await api.put(`/trucks/${id}`, truckData);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Error updating truck record';
  }
};

export const deleteTruck = async (id) => {
  try {
    const response = await api.delete(`/trucks/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Error deleting truck record';
  }
};
