import { query } from "../config/db.js";
import { successResponse, errorResponse, paginatedResponse } from "../helpers/responseHelper.js";
import logger from "../config/logger.js";

// @desc    Get all coupons
// @route   GET /api/coupons
export const getCoupons = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const search = req.query.search || "";
    const status = req.query.status || "";

    let whereClause = "WHERE c.deleted_at IS NULL";
    const params = [];
    if (search) { whereClause += " AND (c.code LIKE ? OR c.description LIKE ?)"; params.push(`%${search}%`, `%${search}%`); }
    if (status) { whereClause += " AND c.status = ?"; params.push(status); }

    const countResult = await query(`SELECT COUNT(*) as total FROM coupons c ${whereClause}`, params);
    const total = countResult[0].total;

    const coupons = await query(`SELECT c.* FROM coupons c ${whereClause} ORDER BY c.created_at DESC LIMIT ? OFFSET ?`, [...params, String(limit), String(offset)]);
    return paginatedResponse(res, coupons, total, page, limit);
  } catch (error) {
    logger.error("Get coupons error:", error);
    return errorResponse(res, process.env.NODE_ENV === 'development' ? error.message : "Failed to fetch coupons", 500);
  }
};

// @desc    Get single coupon
// @route   GET /api/coupons/:id
export const getCoupon = async (req, res) => {
  try {
    const coupons = await query("SELECT * FROM coupons WHERE id = ? AND deleted_at IS NULL", [req.params.id]);
    if (!coupons.length) return errorResponse(res, "Coupon not found", 404);
    return successResponse(res, coupons[0]);
  } catch (error) {
    logger.error("Get coupon error:", error);
    return errorResponse(res, process.env.NODE_ENV === 'development' ? error.message : "Failed to fetch coupon", 500);
  }
};

// @desc    Create coupon
// @route   POST /api/coupons
export const createCoupon = async (req, res) => {
  try {
    const { code, type, value, minimum_order_amount, maximum_discount, usage_limit, per_user_limit, start_date, expiry_date, status, description, is_for_new_customers } = req.body;
    const existing = await query("SELECT id FROM coupons WHERE code = ?", [code]);
    if (existing.length) return errorResponse(res, "Coupon code already exists", 409);

    const result = await query(
      "INSERT INTO coupons (code, type, value, minimum_order_amount, maximum_discount, usage_limit, per_user_limit, start_date, expiry_date, status, description, is_for_new_customers) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [code.toUpperCase(), type, value, minimum_order_amount || 0, maximum_discount || 0, usage_limit || 0, per_user_limit || 1, start_date || null, expiry_date ?? null, status || "active", description || null, is_for_new_customers || 0]
    );
    const coupon = await query("SELECT * FROM coupons WHERE id = ?", [result.insertId]);
    return successResponse(res, coupon[0], "Coupon created successfully", 201);
  } catch (error) {
    logger.error("Create coupon error:", error);
    return errorResponse(res, process.env.NODE_ENV === 'development' ? error.message : "Failed to create coupon", 500);
  }
};

// @desc    Update coupon
// @route   PUT /api/coupons/:id
export const updateCoupon = async (req, res) => {
  try {
    const { code, type, value, minimum_order_amount, maximum_discount, usage_limit, per_user_limit, start_date, expiry_date, status, description, is_for_new_customers } = req.body;
    const existing = await query("SELECT * FROM coupons WHERE id = ? AND deleted_at IS NULL", [req.params.id]);
    if (!existing.length) return errorResponse(res, "Coupon not found", 404);

    await query(
      "UPDATE coupons SET code = ?, type = ?, value = ?, minimum_order_amount = ?, maximum_discount = ?, usage_limit = ?, per_user_limit = ?, start_date = ?, expiry_date = ?, status = ?, description = ?, is_for_new_customers = ? WHERE id = ?",
      [
        code ?? existing[0].code,
        type ?? existing[0].type,
        value !== undefined && value !== null ? value : existing[0].value,
        minimum_order_amount !== undefined ? minimum_order_amount : existing[0].minimum_order_amount,
        maximum_discount !== undefined ? maximum_discount : existing[0].maximum_discount,
        usage_limit !== undefined ? usage_limit : existing[0].usage_limit,
        per_user_limit !== undefined ? per_user_limit : existing[0].per_user_limit,
        start_date !== undefined ? (start_date || null) : existing[0].start_date,
        expiry_date !== undefined ? (expiry_date || null) : existing[0].expiry_date,
        status ?? existing[0].status,
        description !== undefined ? description : existing[0].description,
        is_for_new_customers !== undefined ? is_for_new_customers : existing[0].is_for_new_customers,
        req.params.id,
      ]
    );
    return successResponse(res, null, "Coupon updated successfully");
  } catch (error) {
    logger.error("Update coupon error:", error);
    return errorResponse(res, process.env.NODE_ENV === 'development' ? error.message : "Failed to update coupon", 500);
  }
};

// @desc    Delete coupon
// @route   DELETE /api/coupons/:id
export const deleteCoupon = async (req, res) => {
  try {
    await query("UPDATE coupons SET deleted_at = NOW() WHERE id = ?", [req.params.id]);
    return successResponse(res, null, "Coupon deleted");
  } catch (error) {
    logger.error("Delete coupon error:", error);
    return errorResponse(res, process.env.NODE_ENV === 'development' ? error.message : "Failed to delete coupon", 500);
  }
};

// @desc    Validate coupon
// @route   POST /api/coupons/validate
export const validateCoupon = async (req, res) => {
  try {
    const { code, customer_id, order_amount } = req.body;
    const coupons = await query("SELECT * FROM coupons WHERE code = ? AND deleted_at IS NULL AND status = 'active' AND expiry_date >= CURDATE() AND (start_date IS NULL OR start_date <= CURDATE())", [code]);
    if (!coupons.length) return errorResponse(res, "Invalid or expired coupon", 400);

    const coupon = coupons[0];

    // Check usage limit
    if (coupon.usage_limit > 0 && coupon.used_count >= coupon.usage_limit) {
      return errorResponse(res, "Coupon usage limit exceeded", 400);
    }

    // Check minimum order
    if (order_amount < coupon.minimum_order_amount) {
      return errorResponse(res, `Minimum order amount of ${coupon.minimum_order_amount} required`, 400);
    }

    // Calculate discount
    let discountAmount = coupon.type === "percentage" ? (order_amount * coupon.value) / 100 : coupon.value;
    if (coupon.maximum_discount > 0 && discountAmount > coupon.maximum_discount) {
      discountAmount = coupon.maximum_discount;
    }

    return successResponse(res, { valid: true, coupon: { ...coupon, calculated_discount: discountAmount } }, "Coupon is valid");
  } catch (error) {
    logger.error("Validate coupon error:", error);
    return errorResponse(res, process.env.NODE_ENV === 'development' ? error.message : "Failed to validate coupon", 500);
  }
};