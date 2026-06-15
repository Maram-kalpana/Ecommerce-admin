import api from "./api";

export const getReviews = async (params = {}) => {
  const response = await api.get("/reviews", { params });
  return response.data;
};

export const getReview = async (id) => {
  const response = await api.get(`/reviews/${id}`);
  return response.data.data;
};

export const approveReview = async (id) => {
  const response = await api.put(`/reviews/${id}/approve`);
  return response.data.data;
};

export const rejectReview = async (id) => {
  const response = await api.put(`/reviews/${id}/reject`);
  return response.data.data;
};

export const replyToReview = async (id, reply) => {
  const response = await api.put(`/reviews/${id}/reply`, { reply });
  return response.data.data;
};

export const deleteReview = async (id) => {
  const response = await api.delete(`/reviews/${id}`);
  return response.data;
};

export const getReviewAnalytics = async () => {
  const response = await api.get("/reviews/analytics");
  return response.data.data;
};