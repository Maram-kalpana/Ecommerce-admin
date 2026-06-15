import { query } from "../config/db.js";
import { successResponse, errorResponse } from "../helpers/responseHelper.js";
import logger from "../config/logger.js";

// @desc    Get all settings grouped
// @route   GET /api/settings
export const getSettings = async (req, res) => {
  try {
    const group = req.query.group || "";
    let settings;
    if (group) {
      settings = await query(
        "SELECT * FROM settings WHERE group_name = ? ORDER BY key_name ASC",
        [group]
      );
    } else {
      settings = await query("SELECT * FROM settings ORDER BY group_name, key_name ASC");
    }

    // Group settings
    const grouped = {};
    for (const s of settings) {
      if (!grouped[s.group_name]) grouped[s.group_name] = {};
      let value = s.value;
      if (s.type === "boolean") value = value === "true" || value === "1";
      else if (s.type === "number") value = Number(value);
      else if (s.type === "json") try { value = JSON.parse(value); } catch (e) { /* keep as string */ }
      grouped[s.group_name][s.key_name] = { id: s.id, value, type: s.type };
    }

    return successResponse(res, { settings: grouped, raw: settings });
  } catch (error) {
    logger.error("Get settings error:", error);
    return errorResponse(res, "Failed to fetch settings", 500);
  }
};

// @desc    Get settings by group
// @route   GET /api/settings/:group
export const getSettingsByGroup = async (req, res) => {
  try {
    const settings = await query(
      "SELECT * FROM settings WHERE group_name = ? ORDER BY key_name ASC",
      [req.params.group]
    );
    const result = {};
    for (const s of settings) {
      let value = s.value;
      if (s.type === "boolean") value = value === "true" || value === "1";
      else if (s.type === "number") value = Number(value);
      else if (s.type === "json") try { value = JSON.parse(value); } catch (e) { /* keep */ }
      result[s.key_name] = { id: s.id, value, type: s.type };
    }
    return successResponse(res, result);
  } catch (error) {
    logger.error("Get settings by group error:", error);
    return errorResponse(res, "Failed to fetch settings", 500);
  }
};

// @desc    Update settings
// @route   PUT /api/settings
export const updateSettings = async (req, res) => {
  try {
    const { settings } = req.body;
    if (!settings || !Object.keys(settings).length) {
      return errorResponse(res, "No settings to update", 400);
    }

    for (const [key, value] of Object.entries(settings)) {
      // Support nested: group.key or flat key
      let group_name, key_name, settingValue;

      if (key.includes(".")) {
        [group_name, key_name] = key.split(".");
        settingValue = typeof value === "object" ? JSON.stringify(value) : String(value);
      } else {
        // Find existing setting by key
        const existing = await query("SELECT * FROM settings WHERE key_name = ?", [key]);
        if (existing.length) {
          group_name = existing[0].group_name;
          key_name = key;
          settingValue = typeof value === "object" ? JSON.stringify(value) : String(value);
        } else {
          continue;
        }
      }

      if (group_name && key_name) {
        await query(
          "UPDATE settings SET value = ? WHERE group_name = ? AND key_name = ?",
          [settingValue, group_name, key_name]
        );
      }
    }

    return successResponse(res, null, "Settings updated successfully");
  } catch (error) {
    logger.error("Update settings error:", error);
    return errorResponse(res, "Failed to update settings", 500);
  }
};

// @desc    Bulk update settings (by group)
// @route   PUT /api/settings/:group
export const updateSettingsByGroup = async (req, res) => {
  try {
    const { group } = req.params;
    const updates = req.body;

    if (!updates || !Object.keys(updates).length) {
      return errorResponse(res, "No settings to update", 400);
    }

    for (const [key, value] of Object.entries(updates)) {
      const settingValue = typeof value === "object" ? JSON.stringify(value) : String(value);
      // Upsert - update if exists, insert if not
      await query(
        `INSERT INTO settings (group_name, key_name, value) VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE value = VALUES(value)`,
        [group, key, settingValue]
      );
    }

    return successResponse(res, null, "Settings updated successfully");
  } catch (error) {
    logger.error("Update settings by group error:", error);
    return errorResponse(res, "Failed to update settings", 500);
  }
};

// @desc    Get store information (public)
// @route   GET /api/settings/public
export const getPublicSettings = async (req, res) => {
  try {
    const general = await query("SELECT key_name, value FROM settings WHERE group_name IN ('general', 'seo', 'social')");
    const result = {};
    for (const s of general) {
      result[s.key_name] = s.value;
    }
    return successResponse(res, result);
  } catch (error) {
    logger.error("Get public settings error:", error);
    return errorResponse(res, "Failed to fetch store information", 500);
  }
};