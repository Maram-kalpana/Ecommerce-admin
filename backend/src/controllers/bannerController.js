import { query } from "../config/db.js";
import { successResponse, errorResponse, paginatedResponse } from "../helpers/responseHelper.js";
import { normalizeBannerImage } from "../helpers/imagePathHelper.js";
import logger from "../config/logger.js";

export const getBanners = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const offset = (page - 1) * limit;
    const type = req.query.type || "";
    const status = req.query.status || "";

    let whereClause = "WHERE b.deleted_at IS NULL";
    const params = [];
    if (type) { whereClause += " AND b.type = ?"; params.push(type); }
    if (status) { whereClause += " AND b.status = ?"; params.push(status); }

    const countResult = await query(`SELECT COUNT(*) as total FROM banners b ${whereClause}`, params);
    const total = countResult[0].total;
    const banners = await query(`SELECT b.* FROM banners b ${whereClause} ORDER BY b.priority DESC, b.sort_order ASC LIMIT ? OFFSET ?`, [...params, String(limit), String(offset)]);
    return paginatedResponse(res, banners.map(normalizeBannerImage), total, page, limit);
  } catch (error) {
    logger.error("Get banners error:", error);
    return errorResponse(res, "Failed to fetch banners", 500);
  }
};

export const getBanner = async (req, res) => {
  try {
    const banners = await query("SELECT * FROM banners WHERE id = ? AND deleted_at IS NULL", [req.params.id]);
    if (!banners.length) return errorResponse(res, "Banner not found", 404);
    return successResponse(res, normalizeBannerImage(banners[0]));
  } catch (error) {
    logger.error("Get banner error:", error);
    return errorResponse(res, "Failed to fetch banner", 500);
  }
};

export const createBanner = async (req, res) => {
  try {
    const { title, subtitle, description, type, position, link, button_text, button_link, sort_order, priority, start_date, end_date, status } = req.body;
    const image = req.file ? `uploads/banners/${req.file.filename}` : req.body.image;

    if (!image) return errorResponse(res, "Banner image is required", 400);

    const result = await query(
      "INSERT INTO banners (title, subtitle, description, image, type, position, link, button_text, button_link, sort_order, priority, start_date, end_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [title || null, subtitle || null, description || null, image, type || "homepage", position || null, link || null, button_text || null, button_link || null, sort_order || 0, priority || 0, start_date || null, end_date || null, status || "active"]
    );
    const banner = await query("SELECT * FROM banners WHERE id = ?", [result.insertId]);
    return successResponse(res, banner[0], "Banner created successfully", 201);
  } catch (error) {
    logger.error("Create banner error:", error);
    return errorResponse(res, "Failed to create banner", 500);
  }
};

export const updateBanner = async (req, res) => {
  try {
    const { title, subtitle, description, type, position, link, button_text, button_link, sort_order, priority, start_date, end_date, status } = req.body;
    const existing = await query("SELECT * FROM banners WHERE id = ? AND deleted_at IS NULL", [req.params.id]);
    if (!existing.length) return errorResponse(res, "Banner not found", 404);

    const image = req.file ? `uploads/banners/${req.file.filename}` : existing[0].image;

    await query(
      "UPDATE banners SET title = ?, subtitle = ?, description = ?, image = ?, type = ?, position = ?, link = ?, button_text = ?, button_link = ?, sort_order = ?, priority = ?, start_date = ?, end_date = ?, status = ? WHERE id = ?",
      [title !== undefined ? title : existing[0].title, subtitle !== undefined ? subtitle : existing[0].subtitle, description !== undefined ? description : existing[0].description, image, type || existing[0].type, position !== undefined ? position : existing[0].position, link !== undefined ? link : existing[0].link, button_text !== undefined ? button_text : existing[0].button_text, button_link !== undefined ? button_link : existing[0].button_link, sort_order !== undefined ? sort_order : existing[0].sort_order, priority !== undefined ? priority : existing[0].priority, start_date || existing[0].start_date, end_date || existing[0].end_date, status || existing[0].status, req.params.id]
    );
    return successResponse(res, null, "Banner updated successfully");
  } catch (error) {
    logger.error("Update banner error:", error);
    return errorResponse(res, "Failed to update banner", 500);
  }
};

export const deleteBanner = async (req, res) => {
  try {
    await query("UPDATE banners SET deleted_at = NOW() WHERE id = ?", [req.params.id]);
    return successResponse(res, null, "Banner deleted");
  } catch (error) {
    logger.error("Delete banner error:", error);
    return errorResponse(res, "Failed to delete banner", 500);
  }
};