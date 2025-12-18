// components/pages/Dashboard/UsersManagement.jsx
import { useState, useEffect } from "react";
import { adminAPI } from "../../../services/api";
import { useAppContext } from "../../../context/AppContext";

export default function UsersManagement() {
  const { token } = useAppContext();
  const [allUsers, setAllUsers] = useState([]);
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    type: "user",
    adminCode: ""
  });
  const [loading, setLoading] = useState(false);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const usersResponse = await adminAPI.getAllUsers();
      
      const formattedUsers = Array.isArray(usersResponse) 
        ? usersResponse.map((user, index) => ({
            id: user._id || index + 1,
            name: user.name || "Unknown",
            email: user.email || "No email",
            phone: user.phone || "N/A",
            type: user.role?.toLowerCase() || "user",
            joined: new Date(user.createdAt || Date.now()).toISOString().split('T')[0],
            status: "active",
          }))
        : [];
      
      setAllUsers(formattedUsers);
    } catch (error) {
      console.error("Error loading users:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleAddUser = async () => {
    if (!newUser.name || !newUser.email || !newUser.phone || !newUser.password) {
      alert("Please fill all fields");
      return;
    }

    if (newUser.type === 'admin' && !newUser.adminCode) {
      alert("Admin code is required for admin registration");
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/users/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: newUser.email,
          name: newUser.name,
          email: newUser.email,
          phone: newUser.phone,
          password: newUser.password,
          role: newUser.type === 'admin' ? 'Admin' : 'User',
          adminCode: newUser.adminCode
        })
      });

      if (response.ok) {
        const data = await response.json();
        const newUserObj = {
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          phone: data.user.phone || newUser.phone,
          type: data.user.role.toLowerCase(),
          joined: new Date().toISOString().split('T')[0],
          status: "active",
        };

        setAllUsers([...allUsers, newUserObj]);
        setNewUser({ name: "", email: "", phone: "", password: "", type: "user", adminCode: "" });
        setShowAddUser(false);
        alert("User added successfully!");
      } else {
        const error = await response.json();
        alert(`Error: ${error.error || 'Failed to add user'}`);
      }
    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        const response = await fetch(`http://localhost:5000/api/users/${userId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          setAllUsers(allUsers.filter(user => user.id !== userId));
          alert("User deleted successfully!");
        } else {
          const error = await response.json();
          alert(`Error: ${error.error || 'Failed to delete user'}`);
        }
      } catch (error) {
        alert(`Error: ${error.message}`);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  return (
    <>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">👥 User Management</h2>
          <p className="text-gray-600">Manage all user accounts</p>
        </div>
        <button
          onClick={() => setShowAddUser(true)}
          className="px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 
                   text-white font-semibold rounded-xl hover:from-amber-600 
                   hover:to-orange-600 transition-all duration-300"
        >
          Add New User
        </button>
      </div>
      
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-gray-900">All Users ({allUsers.length})</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left p-3 font-semibold text-gray-700">ID</th>
                <th className="text-left p-3 font-semibold text-gray-700">Name</th>
                <th className="text-left p-3 font-semibold text-gray-700">Email</th>
                <th className="text-left p-3 font-semibold text-gray-700">Phone</th>
                <th className="text-left p-3 font-semibold text-gray-700">Type</th>
                <th className="text-left p-3 font-semibold text-gray-700">Joined</th>
                <th className="text-left p-3 font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {allUsers.map(user => (
                <tr key={user.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="p-3 font-mono text-gray-600">{user.id}</td>
                  <td className="p-3 font-medium">{user.name}</td>
                  <td className="p-3">{user.email}</td>
                  <td className="p-3">{user.phone}</td>
                  <td className="p-3">
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold
                      ${user.type === "admin" 
                        ? 'bg-amber-100 text-amber-700' 
                        : 'bg-blue-100 text-blue-700'}`}
                    >
                      {user.type}
                    </span>
                  </td>
                  <td className="p-3 text-gray-600">{user.joined}</td>
                  <td className="p-3">
                    <button 
                      onClick={() => handleDeleteUser(user.id)}
                      className="text-red-600 hover:text-red-800 px-3 py-1 bg-red-50 hover:bg-red-100 rounded-lg"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      {showAddUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Add New User</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 mb-2">Full Name *</label>
                <input
                  type="text"
                  value={newUser.name}
                  onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-xl"
                  placeholder="Enter full name"
                />
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Email *</label>
                <input
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-xl"
                  placeholder="user@example.com"
                />
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Phone *</label>
                <input
                  type="text"
                  value={newUser.phone}
                  onChange={(e) => setNewUser({...newUser, phone: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-xl"
                  placeholder="1234567890"
                  maxLength="10"
                />
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Password *</label>
                <input
                  type="password"
                  value={newUser.password}
                  onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-xl"
                  placeholder="Minimum 6 characters"
                />
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">User Type</label>
                <select
                  value={newUser.type}
                  onChange={(e) => setNewUser({...newUser, type: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-xl"
                >
                  <option value="user">Regular User</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>

              {newUser.type === 'admin' && (
                <div>
                  <label className="block text-gray-700 mb-2">Admin Code *</label>
                  <input
                    type="text"
                    value={newUser.adminCode}
                    onChange={(e) => setNewUser({...newUser, adminCode: e.target.value})}
                    className="w-full p-3 border border-gray-300 rounded-xl"
                    placeholder="Enter admin verification code"
                  />
                </div>
              )}
            </div>
            
            <div className="mt-8 flex gap-4">
              <button
                onClick={handleAddUser}
                className="flex-1 py-3 bg-gradient-to-r from-amber-500 to-orange-500 
                         text-white font-semibold rounded-xl"
              >
                Add User
              </button>
              <button
                onClick={() => setShowAddUser(false)}
                className="flex-1 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}