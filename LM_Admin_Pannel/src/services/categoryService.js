import api from "./api";

// --- Main Categories ---
export const getCategories = async () => {
  const response = await api.get("/categories");
  return response.data.data || [];
};

export const getCategory = async (id) => {
  const response = await api.get(`/categories/${id}`);
  return response.data.data;
};

export const createCategory = async (data) => {
  const response = await api.post("/categories", data);
  return response.data.data;
};

export const updateCategory = async (id, data) => {
  const response = await api.put(`/categories/${id}`, data);
  return response.data.data;
};

export const deleteCategory = async (id) => {
  const response = await api.delete(`/categories/${id}`);
  return response.data;
};

export const toggleCategoryStatus = async (id) => {
  const response = await api.put(`/categories/${id}/status`);
  return response.data.data;
};

// --- Sub Categories ---
export const getSubCategories = async (mainId) => {
  const response = await api.get(`/categories/${mainId}/sub`);
  return response.data.data || [];
};

export const createSubCategory = async (data) => {
  const response = await api.post("/categories/sub", data);
  return response.data.data;
};

export const updateSubCategory = async (id, data) => {
  const response = await api.put(`/categories/sub/${id}`, data);
  return response.data.data;
};

export const deleteSubCategory = async (id) => {
  const response = await api.delete(`/categories/sub/${id}`);
  return response.data;
};

// --- Child Categories ---
export const getChildCategories = async (subId) => {
  const response = await api.get(`/categories/sub/${subId}/child`);
  return response.data.data || [];
};

export const createChildCategory = async (data) => {
  const response = await api.post("/categories/child", data);
  return response.data.data;
};

export const updateChildCategory = async (id, data) => {
  const response = await api.put(`/categories/child/${id}`, data);
  return response.data.data;
};

export const deleteChildCategory = async (id) => {
  const response = await api.delete(`/categories/child/${id}`);
  return response.data;
};

// --- Hierarchy (all-in-one) ---
export const getCategoryHierarchy = async () => {
  const response = await api.get("/categories/hierarchy");
  return response.data.data || [];
};

export const getAllCategories = async () => {
  const response = await api.get("/categories/all");
  return response.data.data || [];
};