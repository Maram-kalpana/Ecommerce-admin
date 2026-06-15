import api from "./api";

export const getOrders = async (params = {}) => {
  const response = await api.get("/orders", { params });
  return response.data;
};

export const getOrder = async (id) => {
  const response = await api.get(`/orders/${id}`);
  return response.data.data;
};

export const createOrder = async (data) => {
  const response = await api.post("/orders", data);
  return response.data.data;
};

export const updateOrderStatus = async (id, status) => {
  const response = await api.put(`/orders/${id}/status`, { status });
  return response.data.data;
};

export const updatePaymentStatus = async (id, paymentStatus) => {
  const response = await api.put(`/orders/${id}/payment`, { payment_status: paymentStatus });
  return response.data.data;
};

export const addOrderNote = async (id, note) => {
  const response = await api.post(`/orders/${id}/notes`, { note });
  return response.data.data;
};

export const deleteOrder = async (id) => {
  const response = await api.delete(`/orders/${id}`);
  return response.data;
};