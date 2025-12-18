// AdminNavbar.jsx - If you want a top navbar
import React from 'react';
import { useAppContext } from '../../context/AppContext';

export default function AdminNavbar() {
  const { user, logout } = useAppContext();
  
  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
            <span className="text-white">A</span>
          </div>
          <div>
            <h2 className="font-bold text-gray-900">Admin Panel</h2>
            <p className="text-xs text-gray-600">Full System Control</p>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-4">
            <div className="bg-red-50 text-red-700 px-3 py-1 rounded-lg text-sm font-bold">
               ADMIN MODE
            </div>
            <div className="text-sm">
              Logged in as <span className="font-bold">{user?.name}</span>
            </div>
          </div>
          
          <button
            onClick={logout}
            className="px-4 py-2 bg-gray-900 text-white hover:bg-black rounded-lg transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}