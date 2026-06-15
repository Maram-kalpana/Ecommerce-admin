import { apiRequest } from "./apiClient";

export const getProductsApi = () => apiRequest("/products");

export const addProductApi = (data) =>
  apiRequest("/products", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateProductApi = (id, data) =>
  apiRequest(`/products/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteProductApi = (id) =>
  apiRequest(`/products/${id}`, {
    method: "DELETE",
  });