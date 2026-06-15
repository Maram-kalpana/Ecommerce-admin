import api from "./api";

export const getProducts = async (params = {}) => {
  const response = await api.get("/products", { params });
  return response.data;
};

export const getProduct = async (id) => {
  const response = await api.get(`/products/${id}`);
  return response.data.data;
};

export const createProduct = async (data) => {
  // If data is FormData (for file upload), don't set Content-Type
  const isFormData = data instanceof FormData;
  const response = await api.post("/products", data, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
  });
  return response.data.data;
};

export const updateProduct = async (id, data) => {
  const isFormData = data instanceof FormData;
  const response = await api.put(`/products/${id}`, data, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
  });
  return response.data.data;
};

export const deleteProduct = async (id) => {
  const response = await api.delete(`/products/${id}`);
  return response.data;
};

export const bulkDeleteProducts = async (ids) => {
  const response = await api.post("/products/bulk-delete", { ids });
  return response.data;
};

export const toggleFeatured = async (id) => {
  const response = await api.put(`/products/${id}/featured`);
  return response.data.data;
};

export const toggleTrending = async (id) => {
  const response = await api.put(`/products/${id}/trending`);
  return response.data.data;
};

export const toggleBestSeller = async (id) => {
  const response = await api.put(`/products/${id}/best-seller`);
  return response.data.data;
};

export const updateProductStatus = async (id, status) => {
  const response = await api.put(`/products/${id}/status`, { status });
  return response.data.data;
};

export const updateStock = async (id, stock) => {
  const response = await api.put(`/products/${id}/stock`, { stock });
  return response.data.data;
};

// === Variant Options API ===

export const getVariantOptions = async (productId) => {
  const response = await api.get(`/products/${productId}/variant-options`);
  return response.data.data;
};

export const createVariantOption = async (productId, data) => {
  const response = await api.post(`/products/${productId}/variant-options`, data);
  return response.data.data;
};

export const updateVariantOption = async (productId, optionId, data) => {
  const response = await api.put(`/products/${productId}/variant-options/${optionId}`, data);
  return response.data.data;
};

export const deleteVariantOption = async (productId, optionId) => {
  const response = await api.delete(`/products/${productId}/variant-options/${optionId}`);
  return response.data.data;
};

// === Variant Combinations API ===

export const generateVariantCombinations = async (productId) => {
  const response = await api.post(`/products/${productId}/variant-combinations/generate`);
  return response.data.data;
};

export const updateVariant = async (productId, variantId, data) => {
  const response = await api.put(`/products/${productId}/variants/${variantId}`, data);
  return response.data.data;
};

// === Product SEO API ===

export const getProductSeo = async (productId) => {
  const response = await api.get(`/products/${productId}/seo`);
  return response.data.data;
};

export const updateProductSeo = async (productId, data) => {
  const response = await api.put(`/products/${productId}/seo`, data);
  return response.data.data;
};