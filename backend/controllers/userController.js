import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

// Generate token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "30d"
  });
};

// Register
export const registerUser = async (req, res) => {
  try {
    const { username, name, email, phone, password, role } = req.body;

    // Validate required fields
    if (!username || !name || !email || !phone || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }, { phone }]
    });

    if (existingUser) {
      return res.status(400).json({ error: "User already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Only allow Admin role if admin code is provided
    let userRole = "User"; // Default role
    
    if (role === "Admin") {
      const adminCode = req.body.adminCode;
      const correctAdminCode = process.env.ADMIN_CODE || "POWERUP2024";
      
      if (adminCode !== correctAdminCode) {
        return res.status(403).json({ 
          error: "Invalid admin code. Contact administrator." 
        });
      }
      userRole = "Admin";
    }

    // Create user
    const user = await User.create({
      username,
      name,
      email,
      phone,
      password: hashedPassword,
      role: userRole
    });

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        username: user.username,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(400).json({ error: error.message });
  }
};

// Login
export const loginUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    // Validate input
    if ((!username && !email) || !password) {
      return res.status(400).json({ error: "Email/username and password are required" });
    }

    const loginField = username || email;

    // Find user
    const user = await User.findOne({
      $or: [{ username: loginField }, { email: loginField }]
    });
    
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Generate token
    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        username: user.username,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Admin: get users
export const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json({ success: true, users });
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get user by id
export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ success: true, user });
  } catch (error) {
    console.error("Get user by ID error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Update user
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Don't allow updating password via this route
    if (req.body.password) {
      delete req.body.password;
    }
    
    // Don't allow changing role unless admin
    if (req.body.role && req.user.role !== "Admin") {
      delete req.body.role;
    }

    const user = await User.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true
    }).select("-password");

    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ success: true, user });
  } catch (error) {
    console.error("Update user error:", error);
    res.status(400).json({ error: error.message });
  }
};

// Delete user
export const deleteUser = async (req, res) => {
  try {
    // Don't allow deleting yourself
    if (req.user.id === req.params.id) {
      return res.status(400).json({ error: "Cannot delete your own account" });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    
    res.json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get current user profile
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ success: true, user });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Update current user profile
export const updateUserProfile = async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    
    // Check if email already exists for another user
    if (email) {
      const existingUser = await User.findOne({ 
        email, 
        _id: { $ne: req.user.id } 
      });
      if (existingUser) {
        return res.status(400).json({ error: "Email already in use" });
      }
    }

    // Check if phone already exists for another user
    if (phone) {
      const existingUser = await User.findOne({ 
        phone, 
        _id: { $ne: req.user.id } 
      });
      if (existingUser) {
        return res.status(400).json({ error: "Phone already in use" });
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, email, phone },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ success: true, user });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(400).json({ error: error.message });
  }
};

// Get user stats
export const getUserStats = async (req, res) => {
  try {
    const stats = {
      totalRecharges: 0,
      totalSpent: 0,
      favoriteOperator: "None"
    };
    
    res.json({ success: true, stats });
  } catch (error) {
    console.error("Get stats error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Test endpoint to check current user
export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    res.json({ 
      success: true, 
      user,
      debug: {
        isAdmin: user.role === "Admin",
        role: user.role
      }
    });
  } catch (error) {
    console.error("Get current user error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Admin: Get dashboard stats
export const getAdminStats = async (req, res) => {
  try {
    // Only admin can access
    if (req.user.role !== "Admin") {
      return res.status(403).json({ error: "Access denied" });
    }

    const [
      totalUsers,
      totalAdmins,
      usersToday
    ] = await Promise.all([
      User.countDocuments({ role: "User" }),
      User.countDocuments({ role: "Admin" }),
      User.countDocuments({ 
        createdAt: { 
          $gte: new Date(new Date().setHours(0, 0, 0, 0)) 
        } 
      })
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalAdmins,
        usersToday,
        activeUsers: Math.floor(totalUsers * 0.7) // Simulated
      }
    });
  } catch (error) {
    console.error("Get admin stats error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Change user password
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: "Both current and new password are required" });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({ error: "New password must be at least 6 characters" });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Current password is incorrect" });
    }

    // Haash new password
    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    res.json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({ error: error.message });
  }
};