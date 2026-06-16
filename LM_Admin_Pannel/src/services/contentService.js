import api from "./api";

export const getAboutContent = async () => {
  const response = await api.get("/content/about");
  return response.data.data;
};

export const updateAboutContent = async (data) => {
  const response = await api.put("/content/about", data);
  return response.data.data;
};

export const uploadAboutImage = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", "about");
  const response = await api.post("/media/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data.data?.url || response.data.data?.path || "";
};
