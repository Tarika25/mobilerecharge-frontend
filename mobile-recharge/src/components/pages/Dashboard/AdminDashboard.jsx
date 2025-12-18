// components/pages/Dashboard/AdminDashboard.jsx
import { useState, useEffect } from "react";
import { adminAPI } from "../../../services/api";
import { useAppContext } from "../../../context/AppContext";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const { user } = useAppContext();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalRevenue: 0,
    totalTransactions: 0,
    activeUsers: 0,
    pendingRecharges: 0,
    todayRevenue: 0
  });

  const [loading, setLoading] = useState(false);

  const loadAdminData = async () => {
    try {
      setLoading(true);
      
      const usersResponse = await adminAPI.getAllUsers();
      const history = JSON.parse(localStorage.getItem("history") || "[]");
      
      const today = new Date().toDateString();
      const todayRevenue = history
        .filter(item => new Date(item.date).toDateString() === today)
        .reduce((sum, item) => sum + parseFloat(item.amount || 0), 0);
      
      const totalRevenue = history.reduce((sum, item) => sum + parseFloat(item.amount || 0), 0);

      const formattedUsers = Array.isArray(usersResponse) 
        ? usersResponse.map((user, index) => ({
            id: user._id || index + 1,
            name: user.name || "Unknown",
            email: user.email || "No email",
            type: user.role?.toLowerCase() || "user",
            joined: new Date(user.createdAt || Date.now()).toISOString().split('T')[0],
            status: "active",
          }))
        : [];

      setStats({
        totalUsers: formattedUsers.length,
        totalRevenue,
        totalTransactions: history.length,
        activeUsers: formattedUsers.filter(u => u.status === "active").length,
        pendingRecharges: 0,
        todayRevenue
      });
    } catch (error) {
      console.error("Error loading admin data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  if (!user || user.role !== "Admin") {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600">Access Denied</h2>
          <p>You don't have admin privileges</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Admin Welcome */}
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
               Admin Control Panel
            </h2>
            <p className="text-gray-600">
              Welcome back, <span className="font-bold text-amber-600">{user?.name || 'Admin'}</span>. 
              You have full system access.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-r from-red-600 to-red-800 text-white px-6 py-2 rounded-xl font-bold shadow-lg">
               ADMIN MODE
            </div>
          </div>
        </div>
      </div>

      {/* Admin Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300">
          <p className="text-sm opacity-90">Total Users</p>
          <p className="text-3xl font-bold mt-2">{stats.totalUsers}</p>
          <p className="text-sm opacity-90 mt-2">{stats.activeUsers} active</p>
        </div>
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300">
          <p className="text-sm opacity-90">Total Revenue</p>
          <p className="text-3xl font-bold mt-2">₹{stats.totalRevenue.toLocaleString()}</p>
          <p className="text-sm opacity-90 mt-2">All time</p>
        </div>
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300">
          <p className="text-sm opacity-90">Transactions</p>
          <p className="text-3xl font-bold mt-2">{stats.totalTransactions}</p>
          <p className="text-sm opacity-90 mt-2">Processed</p>
        </div>
        <div className="bg-gradient-to-r from-amber-600 to-orange-600 text-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300">
          <p className="text-sm opacity-90">Today's Revenue</p>
          <p className="text-3xl font-bold mt-2">₹{stats.todayRevenue.toLocaleString()}</p>
          <p className="text-sm opacity-90 mt-2">Today</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <button
            onClick={() => navigate("/admin/plans")}
            className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left group"
          >
            
            <h4 className="text-lg font-bold text-gray-900 mb-2">Manage Plans</h4>
            <p className="text-gray-600">Add, edit, or delete recharge plans</p>
            <div className="mt-4 text-amber-600 font-semibold group-hover:underline">
              View Plans →
            </div>
          </button>
          
          <button
            onClick={() => navigate("/admin/users")}
            className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left group"
          >
           
            <h4 className="text-lg font-bold text-gray-900 mb-2">User Management</h4>
            <p className="text-gray-600">Manage all user accounts</p>
            <div className="mt-4 text-amber-600 font-semibold group-hover:underline">
              View Users →
            </div>
          </button>
          
          <button
            onClick={() => navigate("/admin/offers")}
            className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left group"
          >
          
            <h4 className="text-lg font-bold text-gray-900 mb-2">Manage Offers</h4>
            <p className="text-gray-600">Create and manage promo offers</p>
            <div className="mt-4 text-amber-600 font-semibold group-hover:underline">
              View Offers →
            </div>
          </button>
        </div>
      </div>

      {/* System Overview */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <h3 className="text-xl font-bold text-gray-900 mb-6"> System Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-100">
            <div className="text-lg font-bold text-gray-900 mb-4">Recent Activity</div>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded-lg">
                <span className="text-gray-600">New Signups Today</span>
                <span className="font-bold text-blue-600">+5</span>
              </div>
              <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded-lg">
                <span className="text-gray-600">Recharges Today</span>
                <span className="font-bold text-green-600">{stats.todayRevenue > 0 ? stats.todayRevenue : '0'}</span>
              </div>
              <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded-lg">
                <span className="text-gray-600">Pending Issues</span>
                <span className="font-bold text-amber-600">2</span>
              </div>
            </div>
          </div>
          
          <div className="p-4 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-100">
            <div className="text-lg font-bold text-gray-900 mb-4">System Status</div>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-gray-600">Server Load</span>
                  <span className="font-bold">42%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-amber-500 h-2 rounded-full" style={{ width: '42%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-gray-600">Database</span>
                  <span className="font-bold">28%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full" style={{ width: '28%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-gray-600">Uptime</span>
                  <span className="font-bold text-green-600">99.9%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-green-600 h-2 rounded-full" style={{ width: '99.9%' }}></div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="p-4 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-100">
            <div className="text-lg font-bold text-gray-900 mb-4">Quick Links</div>
            <div className="space-y-3">
              <button 
                onClick={() => navigate("/admin/transactions")}
                className="w-full p-3 text-left bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition-colors"
              >
               View All Transactions
              </button>
              <button 
                onClick={() => navigate("/admin/settings")}
                className="w-full p-3 text-left bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg transition-colors"
              >
                System Settings
              </button>
              <button 
                onClick={() => window.open('/plans', '_blank')}
                className="w-full p-3 text-left bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-lg transition-colors"
              >
                 View Public Website
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}