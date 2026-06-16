import { query } from "../config/db.js";
import { successResponse, errorResponse } from "../helpers/responseHelper.js";
import logger from "../config/logger.js";

const ABOUT_GROUP = "about_us";
const ABOUT_KEYS = ["heading", "subheading", "content", "buttonLabel", "buttonLink"];

// @desc    Get about us content
// @route   GET /api/content/about
export const getAboutContent = async (req, res) => {
  try {
    const rows = await query(
      "SELECT key_name, value FROM settings WHERE group_name = ?",
      [ABOUT_GROUP]
    );

    const about = {
      heading: "",
      subheading: "",
      content: "",
      buttonLabel: "",
      buttonLink: "",
    };

    for (const row of rows) {
      if (ABOUT_KEYS.includes(row.key_name)) {
        about[row.key_name] = row.value || "";
      }
    }

    return successResponse(res, about);
  } catch (error) {
    logger.error("Get about content error:", error);
    return errorResponse(res, "Failed to fetch about content", 500);
  }
};

// @desc    Update about us content
// @route   PUT /api/content/about
export const updateAboutContent = async (req, res) => {
  try {
    const {
      heading = "",
      subheading = "",
      content = "",
      buttonLabel = "",
      buttonLink = "",
    } = req.body || {};

    const updates = { heading, subheading, content, buttonLabel, buttonLink };

    for (const [key, value] of Object.entries(updates)) {
      await query(
        `INSERT INTO settings (group_name, key_name, value)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE value = VALUES(value)`,
        [ABOUT_GROUP, key, String(value ?? "")]
      );
    }

    return successResponse(res, updates, "About Us content updated successfully");
  } catch (error) {
    logger.error("Update about content error:", error);
    return errorResponse(res, "Failed to update about content", 500);
  }
};
