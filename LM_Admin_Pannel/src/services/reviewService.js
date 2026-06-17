import api from "./api";

export const getReviews = (params = {}) => api.get("/reviews", { params });

export const getReview = (id) => api.get(`/reviews/${id}`);

export const approveReview = (id) => api.put(`/reviews/${id}/approve`);

export const rejectReview = (id) => api.put(`/reviews/${id}/reject`);

export const replyToReview = (id, reply) => api.put(`/reviews/${id}/reply`, { reply });

export const deleteReview = (id) => api.delete(`/reviews/${id}`);

export const getReviewAnalytics = () => api.get("/reviews/analytics");
