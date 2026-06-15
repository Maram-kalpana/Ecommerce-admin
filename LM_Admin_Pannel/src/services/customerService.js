import api from "./api";

export const getCustomers = async (params = {}) => {
  const response = await api.get("/customers", { params });
  return response.data;
};

export const getCustomer = async (id) => {
  const response = await api.get(`/customers/${id}`);
  return response.data.data;
};

export const blockCustomer = async (id) => {
  const response = await api.put(`/customers/${id}/block`);
  return response.data.data;
};

export const deleteCustomer = async (id) => {
  const response = await api.delete(`/customers/${id}`);
  return response.data;
};