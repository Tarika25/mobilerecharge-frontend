import express from "express";
import { authenticate, authorize } from "../middleware/auth.js";
import {
  registerUser,
  loginUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  getUserProfile,
  updateUserProfile,
  getUserStats,
  getCurrentUser,
  getAdminStats,
  changePassword
} from "../controllers/userController.js";

const router = express.Router();

// Public routes
router.post('/register', registerUser);
router.post('/login', loginUser);

// Protected routes (All authenticated users)
router.get('/profile', authenticate, getUserProfile);
router.put('/profile', authenticate, updateUserProfile);
router.get('/stats', authenticate, getUserStats);
router.get('/me', authenticate, getCurrentUser);
router.post('/change-password', authenticate, changePassword);

// Admin only routes
router.get('/', authenticate, authorize('Admin'), getUsers);
router.get('/admin-stats', authenticate, authorize('Admin'), getAdminStats);
router.get('/:id', authenticate, getUserById);
router.put('/:id', authenticate, authorize('Admin'), updateUser);
router.delete('/:id', authenticate, authorize('Admin'), deleteUser);

export default router;