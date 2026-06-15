import express from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
import {
  getReviews, getReview, approveReview, rejectReview,
  replyToReview, deleteReview, getReviewAnalytics,
} from "../controllers/reviewController.js";

const router = express.Router();

router.get("/analytics", authenticate, authorize("super_admin", "admin"), getReviewAnalytics);
router.get("/", authenticate, authorize("super_admin", "admin", "manager", "staff"), getReviews);
router.get("/:id", authenticate, authorize("super_admin", "admin", "manager", "staff"), getReview);
router.put("/:id/approve", authenticate, authorize("super_admin", "admin", "manager"), approveReview);
router.put("/:id/reject", authenticate, authorize("super_admin", "admin", "manager"), rejectReview);
router.put("/:id/reply", authenticate, authorize("super_admin", "admin", "manager"), replyToReview);
router.delete("/:id", authenticate, authorize("super_admin", "admin"), deleteReview);

export default router;