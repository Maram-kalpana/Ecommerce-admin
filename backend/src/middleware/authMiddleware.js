import { verifyToken } from "../helpers/jwtHelper.js";
import { query } from "../config/db.js";
import { errorResponse } from "../helpers/responseHelper.js";

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return errorResponse(res, "Access denied. No token provided", 401);
    }

    const token = authHeader.split(" ")[1];
    const decoded = verifyToken(token);

    const admin = await query("SELECT id, name, email, role, status FROM admins WHERE id = ? AND status = 'active'", [decoded.id]);
    if (!admin.length) {
      return errorResponse(res, "Invalid token. Admin not found", 401);
    }

    req.admin = admin[0];
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return errorResponse(res, "Token expired", 401);
    }
    return errorResponse(res, "Invalid token", 401);
  }
};

export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      const decoded = verifyToken(token);
      const admin = await query("SELECT id, name, email, role FROM admins WHERE id = ? AND status = 'active'", [decoded.id]);
      if (admin.length) {
        req.admin = admin[0];
      }
    }
  } catch (error) {
    // Ignore auth errors for optional auth
  }
  next();
};