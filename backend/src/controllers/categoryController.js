import { query } from "../config/db.js";
import { generateSlug, generateUniqueSlug } from "../helpers/slugHelper.js";
import { successResponse, errorResponse, paginatedResponse } from "../helpers/responseHelper.js";
import logger from "../config/logger.js";

// Helper to check slug uniqueness
const checkCategorySlug = async (slug, excludeId = null) => {
  let sql = "SELECT id FROM categories WHERE slug = ? AND deleted_at IS NULL";
  const params = [slug];
  if (excludeId) {
    sql += " AND id != ?";
    params.push(excludeId);
  }
  const result = await query(sql, params);
  return result.length > 0 ? result[0] : null;
};

const checkSubCategorySlug = async (slug, excludeId = null) => {
  let sql = "SELECT id FROM sub_categories WHERE slug = ? AND deleted_at IS NULL";
  const params = [slug];
  if (excludeId) {
    sql += " AND id != ?";
    params.push(excludeId);
  }
  const result = await query(sql, params);
  return result.length > 0 ? result[0] : null;
};

const checkChildCategorySlug = async (slug, excludeId = null) => {
  let sql = "SELECT id FROM child_categories WHERE slug = ? AND deleted_at IS NULL";
  const params = [slug];
  if (excludeId) {
    sql += " AND id != ?";
    params.push(excludeId);
  }
  const result = await query(sql, params);
  return result.length > 0 ? result[0] : null;
};

// ==================== MAIN CATEGORIES ====================

// @desc    Get all main categories
// @route   GET /api/categories
export const getCategories = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const offset = (page - 1) * limit;
    const search = req.query.search || "";
    const status = req.query.status || "";

    let whereClause = "WHERE c.deleted_at IS NULL";
    const params = [];

    if (search) {
      whereClause += " AND (c.name LIKE ? OR c.slug LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }
    if (status) {
      whereClause += " AND c.status = ?";
      params.push(status);
    }

    const countResult = await query(`SELECT COUNT(*) as total FROM categories c ${whereClause}`, params);
    const total = countResult[0].total;

    const categories = await query(
      `SELECT c.*, 
        (SELECT COUNT(*) FROM sub_categories WHERE main_category_id = c.id AND deleted_at IS NULL) as sub_category_count,
        (SELECT COUNT(*) FROM products WHERE category_id = c.id AND deleted_at IS NULL) as product_count
       FROM categories c ${whereClause} 
       ORDER BY c.sort_order ASC, c.name ASC 
       LIMIT ? OFFSET ?`,
      [...params, String(limit), String(offset)]
    );

    return paginatedResponse(res, categories, total, page, limit);
  } catch (error) {
    logger.error("Get categories error:", error);
    return errorResponse(res, process.env.NODE_ENV === 'development' ? error.message : "Failed to fetch categories", 500);
  }
};

// @desc    Get all main categories (flat list for dropdowns)
// @route   GET /api/categories/all
export const getAllCategories = async (req, res) => {
  try {
    const categories = await query(
      "SELECT id, name, slug, image, status, sort_order FROM categories WHERE deleted_at IS NULL AND status = 'active' ORDER BY sort_order ASC, name ASC"
    );
    return successResponse(res, categories);
  } catch (error) {
    logger.error("Get all categories error:", error);
    return errorResponse(res, process.env.NODE_ENV === 'development' ? error.message : "Failed to fetch categories", 500);
  }
};

// @desc    Get single category
// @route   GET /api/categories/:id
export const getCategory = async (req, res) => {
  try {
    const categories = await query(
      "SELECT * FROM categories WHERE id = ? AND deleted_at IS NULL",
      [req.params.id]
    );
    if (!categories.length) {
      return errorResponse(res, "Category not found", 404);
    }

    const subCategories = await query(
      "SELECT * FROM sub_categories WHERE main_category_id = ? AND deleted_at IS NULL ORDER BY sort_order ASC",
      [req.params.id]
    );

    return successResponse(res, { ...categories[0], sub_categories: subCategories });
  } catch (error) {
    logger.error("Get category error:", error);
    return errorResponse(res, process.env.NODE_ENV === 'development' ? error.message : "Failed to fetch category", 500);
  }
};

// @desc    Create category
// @route   POST /api/categories
export const createCategory = async (req, res) => {
  try {
    const { name, description, status, sort_order, meta_title, meta_description, image } = req.body;
    const slug = await generateUniqueSlug(checkCategorySlug, name);

    const result = await query(
      "INSERT INTO categories (name, slug, description, image, status, sort_order, meta_title, meta_description) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [name, slug, description || null, image || null, status || "active", sort_order || 0, meta_title || null, meta_description || null]
    );

    const category = await query("SELECT * FROM categories WHERE id = ?", [result.insertId]);
    return successResponse(res, category[0], "Category created successfully", 201);
  } catch (error) {
    logger.error("Create category error:", error);
    return errorResponse(res, process.env.NODE_ENV === 'development' ? error.message : "Failed to create category", 500);
  }
};

// @desc    Update category
// @route   PUT /api/categories/:id
export const updateCategory = async (req, res) => {
  try {
    const { name, description, image, icon, status, sort_order, meta_title, meta_description } = req.body;
    const categoryId = req.params.id;

    const existing = await query("SELECT * FROM categories WHERE id = ? AND deleted_at IS NULL", [categoryId]);
    if (!existing.length) {
      return errorResponse(res, "Category not found", 404);
    }

    let slug = existing[0].slug;
    if (name && name !== existing[0].name) {
      slug = await generateUniqueSlug(checkCategorySlug, name, categoryId);
    }

    await query(
      "UPDATE categories SET name = ?, slug = ?, description = ?, image = COALESCE(?, image), icon = ?, status = ?, sort_order = ?, meta_title = ?, meta_description = ? WHERE id = ?",
      [
        name || existing[0].name,
        slug,
        description !== undefined ? description : existing[0].description,
        image ?? null,
        icon ?? existing[0].icon ?? null,
        status || existing[0].status,
        sort_order !== undefined ? sort_order : existing[0].sort_order,
        meta_title ?? existing[0].meta_title ?? null,
        meta_description ?? existing[0].meta_description ?? null,
        categoryId,
      ]
    );

    const category = await query("SELECT * FROM categories WHERE id = ?", [categoryId]);
    return successResponse(res, category[0], "Category updated successfully");
  } catch (error) {
    logger.error("Update category error:", error);
    return errorResponse(res, process.env.NODE_ENV === 'development' ? error.message : "Failed to update category", 500);
  }
};

// @desc    Delete category (soft delete)
// @route   DELETE /api/categories/:id
export const deleteCategory = async (req, res) => {
  try {
    const existing = await query("SELECT id FROM categories WHERE id = ? AND deleted_at IS NULL", [req.params.id]);
    if (!existing.length) {
      return errorResponse(res, "Category not found", 404);
    }
    await query("UPDATE categories SET deleted_at = NOW() WHERE id = ?", [req.params.id]);
    await query("UPDATE sub_categories SET deleted_at = NOW() WHERE main_category_id = ?", [req.params.id]);
    await query("UPDATE child_categories SET deleted_at = NOW() WHERE sub_category_id IN (SELECT id FROM sub_categories WHERE main_category_id = ?)", [req.params.id]);
    return successResponse(res, null, "Category deleted successfully");
  } catch (error) {
    logger.error("Delete category error:", error);
    return errorResponse(res, process.env.NODE_ENV === 'development' ? error.message : "Failed to delete category", 500);
  }
};

// @desc    Restore category
// @route   PUT /api/categories/:id/restore
export const restoreCategory = async (req, res) => {
  try {
    const existing = await query("SELECT id FROM categories WHERE id = ? AND deleted_at IS NOT NULL", [req.params.id]);
    if (!existing.length) {
      return errorResponse(res, "Category not found or not deleted", 404);
    }
    await query("UPDATE categories SET deleted_at = NULL WHERE id = ?", [req.params.id]);
    return successResponse(res, null, "Category restored successfully");
  } catch (error) {
    logger.error("Restore category error:", error);
    return errorResponse(res, process.env.NODE_ENV === 'development' ? error.message : "Failed to restore category", 500);
  }
};

// @desc    Toggle category status
// @route   PUT /api/categories/:id/status
export const toggleCategoryStatus = async (req, res) => {
  try {
    const existing = await query("SELECT id, status FROM categories WHERE id = ? AND deleted_at IS NULL", [req.params.id]);
    if (!existing.length) {
      return errorResponse(res, "Category not found", 404);
    }
    const newStatus = existing[0].status === "active" ? "inactive" : "active";
    await query("UPDATE categories SET status = ? WHERE id = ?", [newStatus, req.params.id]);
    return successResponse(res, { status: newStatus }, `Category ${newStatus === "active" ? "activated" : "deactivated"} successfully`);
  } catch (error) {
    logger.error("Toggle category status error:", error);
    return errorResponse(res, process.env.NODE_ENV === 'development' ? error.message : "Failed to toggle status", 500);
  }
};

// ==================== SUB CATEGORIES ====================

// @desc    Get sub categories by main category
// @route   GET /api/categories/:mainId/sub
export const getSubCategories = async (req, res) => {
  try {
    const { mainId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const offset = (page - 1) * limit;

    const whereClause = mainId !== "all" ? "WHERE sc.main_category_id = ? AND sc.deleted_at IS NULL" : "WHERE sc.deleted_at IS NULL";
    const params = mainId !== "all" ? [mainId] : [];

    const countResult = await query(`SELECT COUNT(*) as total FROM sub_categories sc ${whereClause}`, params);
    const total = countResult[0].total;

    const subCategories = await query(
      `SELECT sc.*, c.name as main_category_name,
        (SELECT COUNT(*) FROM child_categories WHERE sub_category_id = sc.id AND deleted_at IS NULL) as child_count
       FROM sub_categories sc 
       LEFT JOIN categories c ON sc.main_category_id = c.id 
       ${whereClause} 
       ORDER BY sc.sort_order ASC, sc.name ASC 
       LIMIT ? OFFSET ?`,
      [...params, String(limit), String(offset)]
    );

    return paginatedResponse(res, subCategories, total, page, limit);
  } catch (error) {
    logger.error("Get sub categories error:", error);
    return errorResponse(res, process.env.NODE_ENV === 'development' ? error.message : "Failed to fetch sub categories", 500);
  }
};

// @desc    Create sub category
// @route   POST /api/categories/sub
export const createSubCategory = async (req, res) => {
  try {
    const { name, main_category_id, description, image, status, sort_order, meta_title, meta_description } = req.body;
    const slug = await generateUniqueSlug(checkSubCategorySlug, name);

    const result = await query(
      "INSERT INTO sub_categories (name, slug, main_category_id, description, image, status, sort_order, meta_title, meta_description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [name, slug, main_category_id, description || null, image || null, status || "active", sort_order || 0, meta_title || null, meta_description || null]
    );

    const subCategory = await query("SELECT * FROM sub_categories WHERE id = ?", [result.insertId]);
    return successResponse(res, subCategory[0], "Sub category created successfully", 201);
  } catch (error) {
    logger.error("Create sub category error:", error);
    return errorResponse(res, process.env.NODE_ENV === 'development' ? error.message : "Failed to create sub category", 500);
  }
};

// @desc    Update sub category
// @route   PUT /api/categories/sub/:id
export const updateSubCategory = async (req, res) => {
  try {
    const { name, main_category_id, description, image, status, sort_order, meta_title, meta_description } = req.body;
    const subId = req.params.id;

    const existing = await query("SELECT * FROM sub_categories WHERE id = ? AND deleted_at IS NULL", [subId]);
    if (!existing.length) {
      return errorResponse(res, "Sub category not found", 404);
    }

    let slug = existing[0].slug;
    if (name && name !== existing[0].name) {
      slug = await generateUniqueSlug(checkSubCategorySlug, name, subId);
    }

    await query(
      "UPDATE sub_categories SET name = ?, slug = ?, main_category_id = ?, description = ?, image = COALESCE(?, image), status = ?, sort_order = ?, meta_title = ?, meta_description = ? WHERE id = ?",
      [
        name || existing[0].name,
        slug,
        main_category_id || existing[0].main_category_id,
        description !== undefined ? description : existing[0].description,
        image ?? null,
        status || existing[0].status,
        sort_order !== undefined ? sort_order : existing[0].sort_order,
        meta_title ?? existing[0].meta_title ?? null,
        meta_description ?? existing[0].meta_description ?? null,
        subId,
      ]
    );

    const subCategory = await query("SELECT * FROM sub_categories WHERE id = ?", [subId]);
    return successResponse(res, subCategory[0], "Sub category updated successfully");
  } catch (error) {
    logger.error("Update sub category error:", error);
    return errorResponse(res, process.env.NODE_ENV === 'development' ? error.message : "Failed to update sub category", 500);
  }
};

// @desc    Delete sub category
// @route   DELETE /api/categories/sub/:id
export const deleteSubCategory = async (req, res) => {
  try {
    await query("UPDATE sub_categories SET deleted_at = NOW() WHERE id = ?", [req.params.id]);
    await query("UPDATE child_categories SET deleted_at = NOW() WHERE sub_category_id = ?", [req.params.id]);
    return successResponse(res, null, "Sub category deleted successfully");
  } catch (error) {
    logger.error("Delete sub category error:", error);
    return errorResponse(res, process.env.NODE_ENV === 'development' ? error.message : "Failed to delete sub category", 500);
  }
};

// ==================== CHILD CATEGORIES ====================

// @desc    Get child categories by sub category
// @route   GET /api/categories/sub/:subId/child
export const getChildCategories = async (req, res) => {
  try {
    const { subId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const offset = (page - 1) * limit;

    const whereClause = subId !== "all" ? "WHERE cc.sub_category_id = ? AND cc.deleted_at IS NULL" : "WHERE cc.deleted_at IS NULL";
    const params = subId !== "all" ? [subId] : [];

    const countResult = await query(`SELECT COUNT(*) as total FROM child_categories cc ${whereClause}`, params);
    const total = countResult[0].total;

    const childCategories = await query(
      `SELECT cc.*, sc.name as sub_category_name, c.name as main_category_name
       FROM child_categories cc 
       LEFT JOIN sub_categories sc ON cc.sub_category_id = sc.id 
       LEFT JOIN categories c ON sc.main_category_id = c.id 
       ${whereClause} 
       ORDER BY cc.sort_order ASC, cc.name ASC 
       LIMIT ? OFFSET ?`,
      [...params, String(limit), String(offset)]
    );

    return paginatedResponse(res, childCategories, total, page, limit);
  } catch (error) {
    logger.error("Get child categories error:", error);
    return errorResponse(res, process.env.NODE_ENV === 'development' ? error.message : "Failed to fetch child categories", 500);
  }
};

// @desc    Create child category
// @route   POST /api/categories/child
export const createChildCategory = async (req, res) => {
  try {
    const { name, sub_category_id, description, image, status, sort_order, meta_title, meta_description } = req.body;
    const slug = await generateUniqueSlug(checkChildCategorySlug, name);

    const result = await query(
      "INSERT INTO child_categories (name, slug, sub_category_id, description, image, status, sort_order, meta_title, meta_description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [name, slug, sub_category_id, description || null, image || null, status || "active", sort_order || 0, meta_title || null, meta_description || null]
    );

    const childCategory = await query("SELECT * FROM child_categories WHERE id = ?", [result.insertId]);
    return successResponse(res, childCategory[0], "Child category created successfully", 201);
  } catch (error) {
    logger.error("Create child category error:", error);
    return errorResponse(res, process.env.NODE_ENV === 'development' ? error.message : "Failed to create child category", 500);
  }
};

// @desc    Update child category
// @route   PUT /api/categories/child/:id
export const updateChildCategory = async (req, res) => {
  try {
    const { name, sub_category_id, description, image, status, sort_order, meta_title, meta_description } = req.body;
    const childId = req.params.id;

    const existing = await query("SELECT * FROM child_categories WHERE id = ? AND deleted_at IS NULL", [childId]);
    if (!existing.length) {
      return errorResponse(res, "Child category not found", 404);
    }

    let slug = existing[0].slug;
    if (name && name !== existing[0].name) {
      slug = await generateUniqueSlug(checkChildCategorySlug, name, childId);
    }

    await query(
      "UPDATE child_categories SET name = ?, slug = ?, sub_category_id = ?, description = ?, image = COALESCE(?, image), status = ?, sort_order = ?, meta_title = ?, meta_description = ? WHERE id = ?",
      [
        name || existing[0].name,
        slug,
        sub_category_id || existing[0].sub_category_id,
        description !== undefined ? description : existing[0].description,
        image ?? null,
        status || existing[0].status,
        sort_order !== undefined ? sort_order : existing[0].sort_order,
        meta_title ?? existing[0].meta_title ?? null,
        meta_description ?? existing[0].meta_description ?? null,
        childId,
      ]
    );

    const childCategory = await query("SELECT * FROM child_categories WHERE id = ?", [childId]);
    return successResponse(res, childCategory[0], "Child category updated successfully");
  } catch (error) {
    logger.error("Update child category error:", error);
    return errorResponse(res, process.env.NODE_ENV === 'development' ? error.message : "Failed to update child category", 500);
  }
};

// @desc    Delete child category
// @route   DELETE /api/categories/child/:id
export const deleteChildCategory = async (req, res) => {
  try {
    await query("UPDATE child_categories SET deleted_at = NOW() WHERE id = ?", [req.params.id]);
    return successResponse(res, null, "Child category deleted successfully");
  } catch (error) {
    logger.error("Delete child category error:", error);
    return errorResponse(res, process.env.NODE_ENV === 'development' ? error.message : "Failed to delete child category", 500);
  }
};

// @desc    Get category hierarchy (all levels)
// @route   GET /api/categories/hierarchy
export const getCategoryHierarchy = async (req, res) => {
  try {
    const categories = await query(
      "SELECT id, name, slug, image, description, status, sort_order FROM categories WHERE deleted_at IS NULL AND status = 'active' ORDER BY sort_order ASC, name ASC"
    );

    for (const cat of categories) {
      cat.sub_categories = await query(
        "SELECT id, name, slug, main_category_id, image, description, status FROM sub_categories WHERE main_category_id = ? AND deleted_at IS NULL AND status = 'active' ORDER BY sort_order ASC, name ASC",
        [cat.id]
      );
      for (const sub of cat.sub_categories) {
        sub.child_categories = await query(
          "SELECT id, name, slug, sub_category_id, image, description, status FROM child_categories WHERE sub_category_id = ? AND deleted_at IS NULL AND status = 'active' ORDER BY sort_order ASC, name ASC",
          [sub.id]
        );
      }
    }

    return successResponse(res, categories);
  } catch (error) {
    logger.error("Get category hierarchy error:", error);
    return errorResponse(res, process.env.NODE_ENV === 'development' ? error.message : "Failed to fetch hierarchy", 500);
  }
};