import { query } from "../config/db.js";
import { successResponse, errorResponse, paginatedResponse } from "../helpers/responseHelper.js";
import logger from "../config/logger.js";

// @desc    Get all reviews
// @route   GET /api/reviews
export const getReviews = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const search = req.query.search || "";
    const status = req.query.status || "";
    const rating = req.query.rating || "";
    const product_id = req.query.product_id || "";

    let whereClause = "WHERE 1=1";
    const params = [];

    if (search) {
      whereClause += " AND (r.review LIKE ? OR r.title LIKE ? OR p.name LIKE ? OR c.first_name LIKE ? OR c.last_name LIKE ?)";
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (status) { whereClause += " AND r.status = ?"; params.push(status); }
    if (rating) { whereClause += " AND r.rating = ?"; params.push(rating); }
    if (product_id) { whereClause += " AND r.product_id = ?"; params.push(product_id); }

    const countResult = await query(
      `SELECT COUNT(*) as total FROM reviews r ${whereClause}`,
      params
    );
    const total = countResult[0].total;

    const reviews = await query(
      `SELECT r.*, p.name as product_name, p.thumbnail as product_image,
        CONCAT(c.first_name, ' ', c.last_name) as customer_name, c.email as customer_email
       FROM reviews r
       LEFT JOIN products p ON r.product_id = p.id
       LEFT JOIN customers c ON r.customer_id = c.id
       ${whereClause}
       ORDER BY r.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, String(limit), String(offset)]
    );

    return paginatedResponse(res, reviews, total, page, limit);
  } catch (error) {
    logger.error("Get reviews error:", error);
    return errorResponse(res, "Failed to fetch reviews", 500);
  }
};

// @desc    Get single review
// @route   GET /api/reviews/:id
export const getReview = async (req, res) => {
  try {
    const reviews = await query(
      `SELECT r.*, p.name as product_name, p.thumbnail as product_image,
        CONCAT(c.first_name, ' ', c.last_name) as customer_name, c.email as customer_email
       FROM reviews r
       LEFT JOIN products p ON r.product_id = p.id
       LEFT JOIN customers c ON r.customer_id = c.id
       WHERE r.id = ?`,
      [req.params.id]
    );
    if (!reviews.length) return errorResponse(res, "Review not found", 404);
    return successResponse(res, reviews[0]);
  } catch (error) {
    logger.error("Get review error:", error);
    return errorResponse(res, "Failed to fetch review", 500);
  }
};

// @desc    Approve review
// @route   PUT /api/reviews/:id/approve
export const approveReview = async (req, res) => {
  try {
    const existing = await query("SELECT * FROM reviews WHERE id = ?", [req.params.id]);
    if (!existing.length) return errorResponse(res, "Review not found", 404);

    await query(
      "UPDATE reviews SET status = 'approved', updated_at = NOW() WHERE id = ?",
      [req.params.id]
    );

    // Update product average rating
    const ratingData = await query(
      "SELECT AVG(rating) as avg_rating, COUNT(*) as review_count FROM reviews WHERE product_id = ? AND status = 'approved'",
      [existing[0].product_id]
    );
    if (ratingData.length) {
      await query(
        "UPDATE products SET avg_rating = ?, review_count = ? WHERE id = ?",
        [Math.round(ratingData[0].avg_rating * 100) / 100, ratingData[0].review_count, existing[0].product_id]
      );
    }

    return successResponse(res, null, "Review approved successfully");
  } catch (error) {
    logger.error("Approve review error:", error);
    return errorResponse(res, "Failed to approve review", 500);
  }
};

// @desc    Reject review
// @route   PUT /api/reviews/:id/reject
export const rejectReview = async (req, res) => {
  try {
    const existing = await query("SELECT * FROM reviews WHERE id = ?", [req.params.id]);
    if (!existing.length) return errorResponse(res, "Review not found", 404);

    await query(
      "UPDATE reviews SET status = 'rejected', updated_at = NOW() WHERE id = ?",
      [req.params.id]
    );
    return successResponse(res, null, "Review rejected");
  } catch (error) {
    logger.error("Reject review error:", error);
    return errorResponse(res, "Failed to reject review", 500);
  }
};

// @desc    Reply to review
// @route   PUT /api/reviews/:id/reply
export const replyToReview = async (req, res) => {
  try {
    const { admin_reply } = req.body;
    if (!admin_reply) return errorResponse(res, "Reply is required", 400);

    const existing = await query("SELECT * FROM reviews WHERE id = ?", [req.params.id]);
    if (!existing.length) return errorResponse(res, "Review not found", 404);

    await query(
      "UPDATE reviews SET admin_reply = ?, replied_at = NOW(), replied_by = ? WHERE id = ?",
      [admin_reply, req.admin?.id || null, req.params.id]
    );
    return successResponse(res, null, "Reply added successfully");
  } catch (error) {
    logger.error("Reply to review error:", error);
    return errorResponse(res, "Failed to add reply", 500);
  }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
export const deleteReview = async (req, res) => {
  try {
    const review = await query("SELECT * FROM reviews WHERE id = ?", [req.params.id]);
    if (!review.length) return errorResponse(res, "Review not found", 404);

    const productId = review[0].product_id;
    await query("DELETE FROM reviews WHERE id = ?", [req.params.id]);

    // Update product average rating
    const ratingData = await query(
      "SELECT AVG(rating) as avg_rating, COUNT(*) as review_count FROM reviews WHERE product_id = ? AND status = 'approved'",
      [productId]
    );
    if (ratingData.length) {
      await query(
        "UPDATE products SET avg_rating = ?, review_count = ? WHERE id = ?",
        [ratingData[0].avg_rating ? Math.round(ratingData[0].avg_rating * 100) / 100 : 0, ratingData[0].review_count || 0, productId]
      );
    }

    return successResponse(res, null, "Review deleted successfully");
  } catch (error) {
    logger.error("Delete review error:", error);
    return errorResponse(res, "Failed to delete review", 500);
  }
};

// @desc    Get review analytics
// @route   GET /api/reviews/analytics
export const getReviewAnalytics = async (req, res) => {
  try {
    const [total] = await query("SELECT COUNT(*) as total FROM reviews");
    const [pending] = await query("SELECT COUNT(*) as total FROM reviews WHERE status = 'pending'");
    const [approved] = await query("SELECT COUNT(*) as total FROM reviews WHERE status = 'approved'");
    const [rejected] = await query("SELECT COUNT(*) as total FROM reviews WHERE status = 'rejected'");
    const ratingDistribution = await query(
      "SELECT rating, COUNT(*) as count FROM reviews WHERE status = 'approved' GROUP BY rating ORDER BY rating DESC"
    );

    return successResponse(res, {
      total: total[0].total,
      pending: pending[0].total,
      approved: approved[0].total,
      rejected: rejected[0].total,
      rating_distribution: ratingDistribution,
    });
  } catch (error) {
    logger.error("Review analytics error:", error);
    return errorResponse(res, "Failed to fetch review analytics", 500);
  }
};