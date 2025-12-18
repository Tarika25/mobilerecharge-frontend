import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/database.js";
import userRoutes from "./routes/userRoutes.js";

dotenv.config();

const app = express();

// middleware
app.use(express.json());

// DB
connectDB();

// ✅ ADD THIS TEST ROUTE (VERY IMPORTANT)
app.get("/test", (req, res) => {
  res.json({ message: "Test route working" });
});

// Routes
app.use("/api/users", userRoutes);

// Root route (optional)
app.get("/", (req, res) => {
  res.send("API running");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
