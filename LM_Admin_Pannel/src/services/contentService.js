import api from "./api";

export const getAboutContent = async () => {
  const response = await api.get("/content/about");
  return response.data.data;
};

export const updateAboutContent = async (data) => {
  const response = await api.put("/content/about", data);
  return response.data.data;
};
