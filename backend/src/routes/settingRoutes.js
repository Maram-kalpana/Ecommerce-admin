import express from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
import {
  getSettings, getSettingsByGroup, updateSettings,
  updateSettingsByGroup, getPublicSettings,
} from "../controllers/settingController.js";

const router = express.Router();

// Public - store info
router.get("/public", getPublicSettings);

// Protected
router.get("/", authenticate, authorize("super_admin", "admin"), getSettings);
router.get("/:group", authenticate, authorize("super_admin", "admin"), getSettingsByGroup);
router.put("/", authenticate, authorize("super_admin", "admin"), updateSettings);
router.put("/:group", authenticate, authorize("super_admin", "admin"), updateSettingsByGroup);

export default router;