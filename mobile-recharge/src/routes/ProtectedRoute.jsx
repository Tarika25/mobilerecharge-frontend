// routes/ProtectedRoute.jsx
import { Navigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext";

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user } = useAppContext();

  if (!user) {
    return <Navigate to="/login" />;
  }

  // Check if admin-only route
  if (adminOnly && user.role !== "Admin") {
    return <Navigate to="/dashboard" />; // Redirect non-admins to user dashboard
  }

  return children;
}