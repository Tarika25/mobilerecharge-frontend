import express from "express";
import { authenticate } from "../middleware/auth.js";
import {
  createRecharge,
  getRechargeHistory
} from "../controllers/rechargeController.js";

const router = express.Router();

// Protected routes
router.post("/", authenticate, createRecharge);
router.get("/history", authenticate, getRechargeHistory);

export default router;