import express from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
import { getAboutContent, updateAboutContent } from "../controllers/contentController.js";

const router = express.Router();

router.get("/about", getAboutContent);
router.put("/about", authenticate, authorize("super_admin", "admin"), updateAboutContent);

export default router;
