import { query } from "../config/db.js";
import { successResponse, errorResponse } from "../helpers/responseHelper.js";
import logger from "../config/logger.js";

const ABOUT_GROUP = "about_us";

const defaultSections = () => [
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
  if (!raw) return defaultSections();
  try {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    return Array.isArray(parsed) && parsed.length ? parsed : defaultSections();
  } catch {
    return defaultSections();
  }
};

// @desc    Get about us page sections
// @route   GET /api/content/about
export const getAboutContent = async (req, res) => {
  try {
    const rows = await query(
      "SELECT key_name, value FROM settings WHERE group_name = ?",
      [ABOUT_GROUP]
    );

    const sectionsRow = rows.find((r) => r.key_name === "sections");
    if (sectionsRow?.value) {
      return successResponse(res, { sections: parseSections(sectionsRow.value) });
    }

    // Legacy flat format migration
    const legacy = {};
    for (const row of rows) {
      legacy[row.key_name] = row.value || "";
    }
    if (legacy.heading || legacy.content) {
      return successResponse(res, {
        sections: [
          {
            layout: "1-column",
            backgroundImage: "",
            columns: [
              {
                type: "text-btn",
                heading: legacy.heading || "",
                content: legacy.content || "",
                buttonLabel: legacy.buttonLabel || "",
                buttonLink: legacy.buttonLink || "",
              },
            ],
          },
        ],
      });
    }

    return successResponse(res, { sections: defaultSections() });
  } catch (error) {
    logger.error("Get about content error:", error);
    return errorResponse(res, "Failed to fetch about content", 500);
  }
};

// @desc    Update about us page sections
// @route   PUT /api/content/about
export const updateAboutContent = async (req, res) => {
  try {
    const { sections } = req.body || {};

    if (!Array.isArray(sections)) {
      return errorResponse(res, "sections must be an array", 400);
    }

    const normalized = sections.map((row) => ({
      layout: row.layout || "1-column",
      backgroundImage: row.backgroundImage || "",
      columns: (row.columns || []).map((col) => {
        if (col.type === "image") {
          return { type: "image", image: col.image || "" };
        }
        return {
          type: "text-btn",
          heading: col.heading || "",
          content: col.content || "",
          buttonLabel: col.buttonLabel || "",
          buttonLink: col.buttonLink || "",
        };
      }),
    }));

    await query(
      `INSERT INTO settings (group_name, key_name, value, type)
       VALUES (?, ?, ?, 'json')
       ON DUPLICATE KEY UPDATE value = VALUES(value), type = 'json'`,
      [ABOUT_GROUP, "sections", JSON.stringify(normalized)]
    );

    return successResponse(res, { sections: normalized }, "About page saved successfully");
  } catch (error) {
    logger.error("Update about content error:", error);
    return errorResponse(res, "Failed to update about content", 500);
  }
};
