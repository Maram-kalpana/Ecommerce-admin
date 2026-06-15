import api from "./api";

export const getBanners = async () => {
  const response = await api.get("/banners");
  return response.data.data || [];
};

export const getBanner = async (id) => {
  const response = await api.get(`/banners/${id}`);
  return response.data.data;
};

export const createBanner = async (data) => {
  const isFormData = data instanceof FormData;
  const response = await api.post("/banners", data, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
  });
  return response.data.data;
};

export const updateBanner = async (id, data) => {
  const isFormData = data instanceof FormData;
  const response = await api.put(`/banners/${id}`, data, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
  });
  return response.data.data;
};

export const deleteBanner = async (id) => {
  const response = await api.delete(`/banners/${id}`);
  return response.data;
};