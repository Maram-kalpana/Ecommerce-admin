import api from "./api";

export const getSettings = async () => {
  const response = await api.get("/settings");
  return response.data.data;
};

export const getSettingsByGroup = async (group) => {
  const response = await api.get(`/settings/${group}`);
  return response.data.data;
};

export const updateSettings = async (settings) => {
  const response = await api.put("/settings", { settings });
  return response.data.data;
};

export const updateSettingsGroup = async (group, data) => {
  const response = await api.put(`/settings/${group}`, data);
  return response.data.data;
};

export const getPublicSettings = async () => {
  const response = await api.get("/settings/public");
  return response.data.data;
};

// Section-specific APIs
export const getStoreInformation = async () => {
  const response = await api.get("/settings/store-information");
  return response.data.data;
};

export const updateStoreInformation = async (data) => {
  const response = await api.put("/settings/store-information", data);
  return response.data.data;
};

export const getAboutUsSettings = async () => {
  const response = await api.get("/settings/about-us");
  return response.data.data;
};

export const updateAboutUsSettings = async (data) => {
  const response = await api.put("/settings/about-us", data);
  return response.data.data;
};

export const getPrivacyPolicySettings = async () => {
  const response = await api.get("/settings/privacy-policy");
  return response.data.data;
};

export const updatePrivacyPolicySettings = async (data) => {
  const response = await api.put("/settings/privacy-policy", data);
  return response.data.data;
};

export const getTermsConditionsSettings = async () => {
  const response = await api.get("/settings/terms-conditions");
  return response.data.data;
};

export const updateTermsConditionsSettings = async (data) => {
  const response = await api.put("/settings/terms-conditions", data);
  return response.data.data;
};

export const getContactPageSettings = async () => {
  const response = await api.get("/settings/contact-page");
  return response.data.data;
};

export const updateContactPageSettings = async (data) => {
  const response = await api.put("/settings/contact-page", data);
  return response.data.data;
};

export const uploadSettingsImage = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", "settings");
  const response = await api.post("/media/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data.data?.url || "";
};
