import { UserDashboard, AdminDashboard } from ".";
import { useAppContext } from "../../../context/AppContext";

export default function Dashboard() {
  const { user } = useAppContext();
  
  // Check if user exists and has Admin role
  const isAdmin = user && user.role === "Admin";

  return isAdmin ? <AdminDashboard /> : <UserDashboard />;
}