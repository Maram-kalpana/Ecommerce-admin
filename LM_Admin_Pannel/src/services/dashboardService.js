import api from "./api";

export const getDashboardStats = async () => {
  const response = await api.get("/dashboard/stats");
  // response.data.data = { statistics, recentOrders, topProducts, revenueAnalytics, orderStatusDistribution }
  return response.data.data;
};

export const getDashboardRevenue = async (period = "monthly") => {
  const response = await api.get("/dashboard/revenue", { params: { period } });
  return response.data.data;
};

export const getDashboardSales = async (period = "monthly") => {
  const response = await api.get("/dashboard/sales", { params: { period } });
  return response.data.data;
};

export const getDashboardOrders = async (params = {}) => {
  const response = await api.get("/dashboard/orders", { params });
  return response.data;
};