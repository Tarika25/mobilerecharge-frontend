// layouts/MainLayout.jsx - UPDATED VERSION
import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar"; // IMPORT THE SIDEBAR
import { useAppContext } from "../context/AppContext";

export default function MainLayout() {
  const { user } = useAppContext();

  // Don't show user navbar for admins on admin routes
  if (window.location.pathname.startsWith('/admin')) {
    return <Outlet />;
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* LEFT SIDEBAR - Add this line */}
      <Sidebar />
      
      {/* MAIN CONTENT AREA */}
      <div className="flex-1">
        <Navbar />
        <main className="pt-16 p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}