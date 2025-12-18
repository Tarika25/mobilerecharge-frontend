
import { NavLink } from "react-router-dom";
import { useAppContext } from "./../context/AppContext";

export default function AdminSidebar() {
  const { user, logout } = useAppContext();
  
  const menuItems = [
    { id: "dashboard", label: "Dashboard", path: "/admin/dashboard" },
    { id: "plans", label: "Manage Plans", path: "/admin/plans" },
    { id: "users", label: "User Management",  path: "/admin/users" },
    { id: "transactions", label: "Transactions",  path: "/admin/transactions" },
    { id: "offers", label: "Manage Offers",  path: "/admin/offers" },
    { id: "settings", label: "Settings",  path: "/admin/settings" },
  ];

  return (
    <div className="w-64 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 text-white min-h-screen flex flex-col border-r border-gray-800">
      {/* Admin Header */}
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl flex items-center justify-center">
            <span className="text-2xl">🛠️</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Admin Portal</h1>
            <p className="text-xs text-gray-400">Full System Control</p>
          </div>
        </div>
        
        {/* Admin Info */}
        <div className="mt-4 bg-gray-800/50 rounded-lg p-3 border border-gray-700">
          <p className="text-sm font-medium text-white">{user?.name || 'Administrator'}</p>
          <p className="text-xs text-gray-400">{user?.email || 'admin@system.com'}</p>
          <div className="mt-2 bg-gradient-to-r from-red-600 to-red-800 rounded px-2 py-1 inline-block">
            <span className="text-xs font-bold text-white">SUPER ADMIN</span>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <p className="text-xs uppercase text-gray-500 font-bold mb-4 px-2">Navigation</p>
        <ul className="space-y-1">
          {menuItems.map((item) => (
            <li key={item.id}>
              <NavLink
                to={item.path}
                className={({ isActive }) => 
                  `flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                  ${isActive 
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg' 
                    : 'hover:bg-gray-800 text-gray-300 hover:text-white border border-transparent hover:border-gray-700'}`
                }
              >
                <span className="text-lg">{item.icon}</span>
                <span className="font-medium">{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Logout Button */}
      <div className="p-4 border-t border-gray-800">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-red-600 to-red-800 hover:from-red-700 hover:to-red-900 text-white transition-all duration-300"
        >
         
          <span className="font-medium">Logout</span>
        </button>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-800">
        <div className="text-center">
          <p className="text-xs text-gray-500">Admin Dashboard v2.1</p>
          <p className="text-xs text-gray-600 mt-1">© 2024 Power Up</p>
        </div>
      </div>
    </div>
  );
}