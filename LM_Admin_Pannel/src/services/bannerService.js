import api from "./api";

export const getBanners = () => api.get("/banners");

export const getBanner = (id) => api.get(`/banners/${id}`);

export const createBanner = (data) => {
  const isFormData = data instanceof FormData;
  return api.post("/banners", data, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
  });
};

export const updateBanner = (id, data) => {
  const isFormData = data instanceof FormData;
  return api.put(`/banners/${id}`, data, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
  });
};

export const deleteBanner = (id) => api.delete(`/banners/${id}`);
