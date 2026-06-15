import api from "./api";

// Backend settings are stored as { group_name, key_name, value, type }
// GET /api/settings returns { settings: { group_name: { key_name: { id, value, type } } }, raw: [...] }
// PUT /api/settings accepts { settings: { "group.key": value } }
// PUT /api/settings/:group accepts { key_name: value }

export const getSettings = async () => {
  const response = await api.get("/settings");
  return response.data.data; // { settings: {...}, raw: [...] }
};

export const getSettingsByGroup = async (group) => {
  const response = await api.get(`/settings/${group}`);
  return response.data.data;
};

export const updateSettings = async (settings) => {
  // settings = { "group.key": value, ... }
  const response = await api.put("/settings", { settings });
  return response.data.data;
};

export const updateSettingsGroup = async (group, data) => {
  // data = { key_name: value, ... }
  const response = await api.put(`/settings/${group}`, data);
  return response.data.data;
};

export const getPublicSettings = async () => {
  const response = await api.get("/settings/public");
  return response.data.data;
};