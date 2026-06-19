import { query } from "../config/db.js";
import { successResponse, errorResponse } from "../helpers/responseHelper.js";
import logger from "../config/logger.js";

const upsertSetting = async (groupName, key, value, type = "text") => {
  const settingValue =
    type === "json" || typeof value === "object"
      ? JSON.stringify(value)
      : String(value ?? "");
  await query(
    `INSERT INTO settings (group_name, key_name, value, type)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE value = VALUES(value), type = VALUES(type)`,
    [groupName, key, settingValue, type]
  );
};

const getGroupFlat = async (groupName, defaults = {}) => {
  const rows = await query(
    "SELECT key_name, value, type FROM settings WHERE group_name = ?",
    [groupName]
  );
  const result = { ...defaults };
  for (const row of rows) {
    let value = row.value;
    if (row.type === "json") {
      try {
        value = JSON.parse(row.value);
      } catch {
        value = row.value;
      }
    }
    result[row.key_name] = value ?? defaults[row.key_name] ?? "";
  }
  return result;
};

const saveGroupFlat = async (groupName, data, jsonKeys = []) => {
  for (const [key, value] of Object.entries(data)) {
    const type = jsonKeys.includes(key) ? "json" : "text";
    await upsertSetting(groupName, key, value, type);
  }
};

const STORE_DEFAULTS = {
  companyName: "",
  contactEmail: "",
  websiteUrl: "",
  gstin: "",
  pan: "",
  cin: "",
  gstStateCode: "",
  gstRegistrationType: "Regular",
  facebookUrl: "",
  instagramUrl: "",
  linkedinUrl: "",
  youtubeUrl: "",
  whatsappNumber: "",
  whatsappMessage: "",
  storeAddress: "",
  city: "",
  state: "",
  country: "",
  postalCode: "",
  storeLogo: "",
  storeBanner: "",
};

const PRIVACY_DEFAULTS = { title: "", content: "" };
const TERMS_DEFAULTS = { title: "", content: "" };
const CONTACT_DEFAULTS = {
  pageTitle: "",
  contactHeading: "",
  contactDescription: "",
  phoneNumber: "",
  emailAddress: "",
  address: "",
  googleMapsEmbedUrl: "",
  supportHours: "",
};

const defaultAboutSections = () => [
  {
    layout: "1-column",
    backgroundImage: "",
    columns: [
      {
        type: "text-btn",
        heading: "",
        content: "",
        buttonLabel: "",
        buttonLink: "",
      },
    ],
  },
];

const parseSections = (raw) => {
  if (!raw) return defaultAboutSections();
  try {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    return Array.isArray(parsed) && parsed.length ? parsed : defaultAboutSections();
  } catch {
    return defaultAboutSections();
  }
};

const migrateLegacyStore = async (result) => {
  const legacy = await getGroupFlat("store", {});
  if (!result.companyName && legacy.storeName) result.companyName = legacy.storeName;
  if (!result.contactEmail && legacy.email) result.contactEmail = legacy.email;
  if (!result.storeAddress && legacy.address) result.storeAddress = legacy.address;
  if (!result.storeLogo && legacy.logoUrl) result.storeLogo = legacy.logoUrl;
  if (!result.whatsappNumber && legacy.whatsapp) result.whatsappNumber = legacy.whatsapp;
  return result;
};

export const getStoreInformation = async (req, res) => {
  try {
    let data = await getGroupFlat("store_information", STORE_DEFAULTS);
    data = await migrateLegacyStore(data);
    return successResponse(res, data);
  } catch (error) {
    logger.error("Get store information error:", error);
    return errorResponse(res, "Failed to fetch store information", 500);
  }
};

export const updateStoreInformation = async (req, res) => {
  try {
    const data = { ...STORE_DEFAULTS, ...req.body };
    await saveGroupFlat("store_information", data);
    if (data.storeLogo) await upsertSetting("store", "logoUrl", data.storeLogo);
    if (data.companyName) await upsertSetting("store", "storeName", data.companyName);
    return successResponse(res, data, "Store information saved successfully");
  } catch (error) {
    logger.error("Update store information error:", error);
    return errorResponse(res, "Failed to update store information", 500);
  }
};

export const getAboutUsSettings = async (req, res) => {
  try {
    const rows = await query(
      "SELECT key_name, value FROM settings WHERE group_name = ?",
      ["about_us"]
    );
    const sectionsRow = rows.find((r) => r.key_name === "sections");
    const sections = sectionsRow?.value
      ? parseSections(sectionsRow.value)
      : defaultAboutSections();
    return successResponse(res, { sections });
  } catch (error) {
    logger.error("Get about us settings error:", error);
    return errorResponse(res, "Failed to fetch about us settings", 500);
  }
};

export const updateAboutUsSettings = async (req, res) => {
  try {
    const { sections } = req.body || {};
    if (!Array.isArray(sections)) {
      return errorResponse(res, "sections must be an array", 400);
    }
    const normalized = sections.map((row) => ({
      layout: row.layout || "1-column",
      backgroundImage: row.backgroundImage || "",
      columns: (row.columns || []).map((col) =>
        col.type === "image"
          ? { type: "image", image: col.image || "" }
          : {
              type: "text-btn",
              heading: col.heading || "",
              content: col.content || "",
              buttonLabel: col.buttonLabel || "",
              buttonLink: col.buttonLink || "",
            }
      ),
    }));
    await upsertSetting("about_us", "sections", normalized, "json");
    return successResponse(res, { sections: normalized }, "About us saved successfully");
  } catch (error) {
    logger.error("Update about us settings error:", error);
    return errorResponse(res, "Failed to update about us settings", 500);
  }
};

export const getPrivacyPolicy = async (req, res) => {
  try {
    let data = await getGroupFlat("privacy_policy", PRIVACY_DEFAULTS);
    if (!data.content) {
      const legacy = await getGroupFlat("privacy", {});
      if (legacy.privacyPolicy) data = { title: "Privacy Policy", content: legacy.privacyPolicy };
    }
    return successResponse(res, data);
  } catch (error) {
    logger.error("Get privacy policy error:", error);
    return errorResponse(res, "Failed to fetch privacy policy", 500);
  }
};

export const updatePrivacyPolicy = async (req, res) => {
  try {
    const data = { ...PRIVACY_DEFAULTS, ...req.body };
    await saveGroupFlat("privacy_policy", data);
    return successResponse(res, data, "Privacy policy saved successfully");
  } catch (error) {
    logger.error("Update privacy policy error:", error);
    return errorResponse(res, "Failed to update privacy policy", 500);
  }
};

export const getTermsConditions = async (req, res) => {
  try {
    let data = await getGroupFlat("terms_conditions", TERMS_DEFAULTS);
    if (!data.content) {
      const legacy = await getGroupFlat("terms", {});
      if (legacy.termsContent) data = { title: "Terms & Conditions", content: legacy.termsContent };
    }
    return successResponse(res, data);
  } catch (error) {
    logger.error("Get terms conditions error:", error);
    return errorResponse(res, "Failed to fetch terms & conditions", 500);
  }
};

export const updateTermsConditions = async (req, res) => {
  try {
    const data = { ...TERMS_DEFAULTS, ...req.body };
    await saveGroupFlat("terms_conditions", data);
    return successResponse(res, data, "Terms & conditions saved successfully");
  } catch (error) {
    logger.error("Update terms conditions error:", error);
    return errorResponse(res, "Failed to update terms & conditions", 500);
  }
};

export const getContactPage = async (req, res) => {
  try {
    let data = await getGroupFlat("contact_page", CONTACT_DEFAULTS);
    if (!data.contactDescription) {
      const legacyStore = await getGroupFlat("store", {});
      const legacyContact = await getGroupFlat("contact", {});
      if (legacyContact.contactPage) data.contactDescription = legacyContact.contactPage;
      if (legacyStore.supportEmail) data.emailAddress = legacyStore.supportEmail;
      if (legacyStore.whatsapp) data.phoneNumber = legacyStore.whatsapp;
      if (legacyStore.location) data.address = legacyStore.location;
      if (legacyStore.mapLocation) data.googleMapsEmbedUrl = legacyStore.mapLocation;
    }
    return successResponse(res, data);
  } catch (error) {
    logger.error("Get contact page error:", error);
    return errorResponse(res, "Failed to fetch contact page", 500);
  }
};

export const updateContactPage = async (req, res) => {
  try {
    const data = { ...CONTACT_DEFAULTS, ...req.body };
    await saveGroupFlat("contact_page", data);
    return successResponse(res, data, "Contact page saved successfully");
  } catch (error) {
    logger.error("Update contact page error:", error);
    return errorResponse(res, "Failed to update contact page", 500);
  }
};
