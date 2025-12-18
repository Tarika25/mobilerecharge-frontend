import express from "express";
import { authenticate, authorize } from "../middleware/auth.js";
import {
  getPlans,
  createPlan,
  getPlanById,
  updatePlan,
  deletePlan
} from "../controllers/rechargePlanController.js";

const router = express.Router();

// Public routes
router.get("/", getPlans);
router.get("/:id", getPlanById);

// Protected routes (Admin only)
router.post("/", authenticate, authorize("Admin"), createPlan);
router.put("/:id", authenticate, authorize("Admin"), updatePlan);
router.delete("/:id", authenticate, authorize("Admin"), deletePlan);

export default router;
