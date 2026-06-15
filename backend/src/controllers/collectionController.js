import { query } from "../config/db.js";
import { generateSlug } from "../helpers/slugHelper.js";
import { successResponse, errorResponse, paginatedResponse } from "../helpers/responseHelper.js";
import logger from "../config/logger.js";

// @desc    Get all collections
// @route   GET /api/collections
export const getCollections = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const search = req.query.search || "";
    const status = req.query.status || "";

    let whereClause = "WHERE c.deleted_at IS NULL";
    const params = [];

    if (search) {
      whereClause += " AND (c.name LIKE ? OR c.description LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }
    if (status) {
      whereClause += " AND c.status = ?";
      params.push(status);
    }

    const countResult = await query(
      `SELECT COUNT(*) as total FROM collections c ${whereClause}`,
      params
    );
    const total = countResult[0].total;

    const collections = await query(
      `SELECT c.*,
        (SELECT COUNT(*) FROM collection_products WHERE collection_id = c.id) as product_count
       FROM collections c
       ${whereClause}
       ORDER BY c.sort_order ASC, c.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, String(limit), String(offset)]
    );

    return paginatedResponse(res, collections, total, page, limit);
  } catch (error) {
    logger.error("Get collections error:", error);
    return errorResponse(res, "Failed to fetch collections", 500);
  }
};

// @desc    Get single collection
// @route   GET /api/collections/:id
export const getCollection = async (req, res) => {
  try {
    const collections = await query(
      "SELECT * FROM collections WHERE id = ? AND deleted_at IS NULL",
      [req.params.id]
    );
    if (!collections.length) return errorResponse(res, "Collection not found", 404);

    const collection = collections[0];
    collection.products = await query(
      `SELECT cp.sort_order, p.id, p.name, p.slug, p.price, p.offer_price, p.thumbnail, p.stock, p.stock_status, p.status
       FROM collection_products cp
       JOIN products p ON cp.product_id = p.id
       WHERE cp.collection_id = ?
       ORDER BY cp.sort_order ASC`,
      [collection.id]
    );

    return successResponse(res, collection);
  } catch (error) {
    logger.error("Get collection error:", error);
    return errorResponse(res, "Failed to fetch collection", 500);
  }
};

// @desc    Create collection
// @route   POST /api/collections
export const createCollection = async (req, res) => {
  try {
    const { name, description, type, sort_order, status, meta_title, meta_description, product_ids } = req.body;
    const slug = generateSlug(name);

    // Check slug uniqueness
    const existing = await query("SELECT id FROM collections WHERE slug = ? AND deleted_at IS NULL", [slug]);
    const finalSlug = existing.length ? `${slug}-${Date.now()}` : slug;

    const image = req.files?.image ? `uploads/collections/${req.files.image[0].filename}` : null;
    const banner = req.files?.banner ? `uploads/collections/${req.files.banner[0].filename}` : null;

    const result = await query(
      `INSERT INTO collections (name, slug, description, image, banner, type, sort_order, status, meta_title, meta_description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, finalSlug, description || null, image, banner, type || null, sort_order || 0, status || "active", meta_title || null, meta_description || null]
    );

    // Assign products if provided
    if (product_ids && Array.isArray(product_ids) && product_ids.length) {
      const values = product_ids.map((pid, idx) => `(${result.insertId}, ${pid}, ${idx})`).join(",");
      await query(`INSERT INTO collection_products (collection_id, product_id, sort_order) VALUES ${values}`);
    }

    const collection = await query("SELECT * FROM collections WHERE id = ?", [result.insertId]);
    return successResponse(res, collection[0], "Collection created successfully", 201);
  } catch (error) {
    logger.error("Create collection error:", error);
    return errorResponse(res, "Failed to create collection", 500);
  }
};

// @desc    Update collection
// @route   PUT /api/collections/:id
export const updateCollection = async (req, res) => {
  try {
    const existing = await query("SELECT * FROM collections WHERE id = ? AND deleted_at IS NULL", [req.params.id]);
    if (!existing.length) return errorResponse(res, "Collection not found", 404);

    const { name, description, type, sort_order, status, meta_title, meta_description, product_ids } = req.body;

    const image = req.files?.image ? `uploads/collections/${req.files.image[0].filename}` : existing[0].image;
    const banner = req.files?.banner ? `uploads/collections/${req.files.banner[0].filename}` : existing[0].banner;

    await query(
      `UPDATE collections SET
        name = COALESCE(?, name), description = COALESCE(?, description),
        image = ?, banner = ?, type = COALESCE(?, type),
        sort_order = COALESCE(?, sort_order), status = COALESCE(?, status),
        meta_title = COALESCE(?, meta_title), meta_description = COALESCE(?, meta_description)
       WHERE id = ?`,
      [name || null, description !== undefined ? description : null, image, banner, type || null,
       sort_order !== undefined ? sort_order : null, status || null, meta_title || null, meta_description || null, req.params.id]
    );

    // Update product assignments if provided
    if (product_ids && Array.isArray(product_ids)) {
      await query("DELETE FROM collection_products WHERE collection_id = ?", [req.params.id]);
      if (product_ids.length) {
        const values = product_ids.map((pid, idx) => `(${req.params.id}, ${pid}, ${idx})`).join(",");
        await query(`INSERT INTO collection_products (collection_id, product_id, sort_order) VALUES ${values}`);
      }
    }

    return successResponse(res, null, "Collection updated successfully");
  } catch (error) {
    logger.error("Update collection error:", error);
    return errorResponse(res, "Failed to update collection", 500);
  }
};

// @desc    Delete collection (soft)
// @route   DELETE /api/collections/:id
export const deleteCollection = async (req, res) => {
  try {
    await query("UPDATE collections SET deleted_at = NOW() WHERE id = ?", [req.params.id]);
    return successResponse(res, null, "Collection deleted successfully");
  } catch (error) {
    logger.error("Delete collection error:", error);
    return errorResponse(res, "Failed to delete collection", 500);
  }
};