// PlansManagement.jsx
import { useState, useEffect } from "react";
import { adminAPI } from "../../../services/api";

export default function PlansManagement() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddPlan, setShowAddPlan] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [newPlan, setNewPlan] = useState({
    operator: "Jio",
    planName: "",
    price: "",
    data: "",
    validity: "28 days",
    description: "",
    ott: ""
  });

  // Load plans from backend
  const loadPlans = async () => {
    try {
      setLoading(true);
      
      // Try direct API call first
      const response = await fetch('http://localhost:5000/api/plans');
      const data = await response.json();
      
      console.log("Direct API Response:", data);
      
      // Handle different response formats
      let plansData = [];
      if (Array.isArray(data)) {
        plansData = data;
      } else if (data && data.plans) {
        plansData = data.plans;
      } else if (data && data.data) {
        plansData = data.data;
      }
      
      console.log("Processed plans data:", plansData);
      
      // Ensure each plan has required fields
      const processedPlans = plansData.map(plan => ({
        ...plan,
        _id: plan._id || plan.id,
        planName: plan.planName || plan.name,
        operator: plan.operator || plan.provider,
        provider: plan.provider || plan.operator || "Unknown"
      }));
      
      setPlans(processedPlans);
    } catch (error) {
      console.error("Error loading plans:", error);
      
      // Fallback: try adminAPI method
      try {
        const fallbackResponse = await adminAPI.getAllPlans();
        console.log("Fallback API Response:", fallbackResponse);
        
        let fallbackPlans = [];
        if (Array.isArray(fallbackResponse)) {
          fallbackPlans = fallbackResponse;
        } else if (fallbackResponse && fallbackResponse.plans) {
          fallbackPlans = fallbackResponse.plans;
        }
        
        setPlans(fallbackPlans);
      } catch (fallbackError) {
        console.error("Fallback also failed:", fallbackError);
        alert("Failed to load plans. Please check your connection and try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlans();
  }, []);

  // Add new plan
  const handleAddPlan = async () => {
    if (!newPlan.planName || !newPlan.price) {
      alert("Please fill required fields (Plan Name and Price)");
      return;
    }

    try {
      const planData = {
        operator: newPlan.operator,
        planName: newPlan.planName,
        name: newPlan.planName,
        price: parseInt(newPlan.price),
        data: newPlan.data || "Unlimited",
        validity: newPlan.validity || "28 Days",
        description: newPlan.description || newPlan.ott || "",
        provider: newPlan.operator, // Add provider field
        isActive: true
      };

      console.log("Creating plan with data:", planData);
      
      const response = await adminAPI.createPlan(planData);
      console.log("Create plan response:", response);
      
      alert("Plan added successfully!");
      
      // Reset form
      setNewPlan({
        operator: "Jio",
        planName: "",
        price: "",
        data: "",
        validity: "28 days",
        description: "",
        ott: ""
      });
      setShowAddPlan(false);
      
      // Refresh plans list
      loadPlans();
      
      // Notify other components
      localStorage.setItem('plansUpdated', 'true');
      window.dispatchEvent(new Event('storage'));
      
    } catch (error) {
      console.error("Error adding plan:", error);
      alert(`Error: ${error.message}`);
    }
  };

  // Update existing plan
  const handleUpdatePlan = async () => {
    if (!editingPlan || !editingPlan._id) {
      alert("No plan selected for update");
      return;
    }

    if (!editingPlan.planName || !editingPlan.price) {
      alert("Please fill required fields");
      return;
    }

    try {
      const planData = {
        operator: editingPlan.operator,
        planName: editingPlan.planName,
        name: editingPlan.planName,
        price: parseInt(editingPlan.price),
        data: editingPlan.data || "Unlimited",
        validity: editingPlan.validity || "28 Days",
        description: editingPlan.description || "",
        provider: editingPlan.operator,
        isActive: true
      };

      console.log("Updating plan:", editingPlan._id, planData);
      
      const response = await adminAPI.updatePlan(editingPlan._id, planData);
      console.log("Update plan response:", response);
      
      alert("Plan updated successfully!");
      setEditingPlan(null);
      loadPlans(); // Refresh list
      
      // Notify other components
      localStorage.setItem('plansUpdated', 'true');
      window.dispatchEvent(new Event('storage'));
      
    } catch (error) {
      console.error("Error updating plan:", error);
      alert(`Error: ${error.message}`);
    }
  };

  // Delete plan
  const handleDeletePlan = async (planId) => {
    if (!planId) {
      alert("Invalid plan ID");
      return;
    }

    if (window.confirm("Are you sure you want to delete this plan?")) {
      try {
        console.log("Deleting plan:", planId);
        const response = await adminAPI.deletePlan(planId);
        console.log("Delete plan response:", response);
        
        alert("Plan deleted successfully!");
        loadPlans(); // Refresh list
        
        // Notify other components
        localStorage.setItem('plansUpdated', 'true');
        window.dispatchEvent(new Event('storage'));
        
      } catch (error) {
        console.error("Error deleting plan:", error);
        alert(`Error: ${error.message}`);
      }
    }
  };

  // Start editing a plan
  const startEditing = (plan) => {
    setEditingPlan({
      ...plan,
      price: plan.price ? plan.price.toString() : ""
    });
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-200">
      {/* HEADER WITH ADD BUTTON */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Plans Management</h2>
          <p className="text-gray-600 mt-1">Add, edit, or delete recharge plans</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={loadPlans}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
          <button
            onClick={() => setShowAddPlan(true)}
            className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 
                     text-white font-semibold rounded-xl hover:from-green-600 
                     hover:to-emerald-600 transition-all duration-300 flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add New Plan
          </button>
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg">
          <p className="text-sm text-blue-600">Total Plans</p>
          <p className="text-2xl font-bold text-gray-900">{plans.length}</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <p className="text-sm text-green-600">Active Plans</p>
          <p className="text-2xl font-bold text-gray-900">
            {plans.filter(p => p.isActive !== false).length}
          </p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg">
          <p className="text-sm text-purple-600">Operators</p>
          <p className="text-2xl font-bold text-gray-900">
            {[...new Set(plans.map(p => p.operator))].length}
          </p>
        </div>
      </div>

      {/* PLANS TABLE */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading plans...</p>
        </div>
      ) : plans.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-xl">
          <h3 className="text-xl font-bold text-gray-700 mb-2">No Plans Found</h3>
          <p className="text-gray-500 mb-6">Start by adding your first recharge plan</p>
          <button
            onClick={() => setShowAddPlan(true)}
            className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 
                     text-white font-semibold rounded-xl hover:from-green-600 
                     hover:to-emerald-600 transition-all duration-300"
          >
            Add Your First Plan
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left p-4 font-semibold text-gray-700">Plan Name</th>
                <th className="text-left p-4 font-semibold text-gray-700">Operator</th>
                <th className="text-left p-4 font-semibold text-gray-700">Price</th>
                <th className="text-left p-4 font-semibold text-gray-700">Data</th>
                <th className="text-left p-4 font-semibold text-gray-700">Validity</th>
                <th className="text-left p-4 font-semibold text-gray-700">Status</th>
                <th className="text-left p-4 font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {plans.map((plan) => (
                <tr key={plan._id || plan.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="p-4 font-medium">
                    <div className="font-semibold text-gray-900">{plan.planName || plan.name}</div>
                    {plan.description && (
                      <div className="text-sm text-gray-500 mt-1 truncate max-w-xs">
                        {plan.description}
                      </div>
                    )}
                  </td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      (plan.provider || plan.operator) === "Jio" ? 'bg-red-100 text-red-700' :
                      (plan.provider || plan.operator) === "Airtel" ? 'bg-red-100 text-red-700' :
                      (plan.provider || plan.operator) === "Vi" ? 'bg-purple-100 text-purple-700' :
                      (plan.provider || plan.operator) === "BSNL" ? 'bg-orange-100 text-orange-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {plan.provider || plan.operator || "Unknown"}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="font-bold text-gray-900">₹{plan.price}</span>
                  </td>
                  <td className="p-4">{plan.data || "-"}</td>
                  <td className="p-4">{plan.validity || "-"}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      plan.isActive === false ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                    }`}>
                      {plan.isActive === false ? "Inactive" : "Active"}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => startEditing(plan)}
                        className="px-3 py-1 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 flex items-center gap-1"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeletePlan(plan._id || plan.id)}
                        className="px-3 py-1 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 flex items-center gap-1"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ADD PLAN MODAL */}
      {showAddPlan && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Add New Recharge Plan</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 mb-2">Operator *</label>
                <select
                  value={newPlan.operator}
                  onChange={(e) => setNewPlan({...newPlan, operator: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-xl"
                >
                  <option value="Jio">Reliance Jio</option>
                  <option value="Airtel">Airtel</option>
                  <option value="Vi">VI</option>
                  <option value="BSNL">BSNL</option>
                </select>
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Plan Name *</label>
                <input
                  type="text"
                  value={newPlan.planName}
                  onChange={(e) => setNewPlan({...newPlan, planName: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-xl"
                  placeholder="e.g., Popular Plan"
                />
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Price (₹) *</label>
                <input
                  type="number"
                  value={newPlan.price}
                  onChange={(e) => setNewPlan({...newPlan, price: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-xl"
                  placeholder="199"
                />
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Data Allowance</label>
                <input
                  type="text"
                  value={newPlan.data}
                  onChange={(e) => setNewPlan({...newPlan, data: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-xl"
                  placeholder="e.g., 1GB/day"
                />
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Validity</label>
                <input
                  type="text"
                  value={newPlan.validity}
                  onChange={(e) => setNewPlan({...newPlan, validity: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-xl"
                  placeholder="e.g., 28 days"
                />
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Description</label>
                <input
                  type="text"
                  value={newPlan.ott}
                  onChange={(e) => setNewPlan({...newPlan, ott: e.target.value, description: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-xl"
                  placeholder="e.g., Disney+ Hotstar"
                />
              </div>
            </div>
            
            <div className="mt-8 flex gap-4">
              <button
                onClick={handleAddPlan}
                className="flex-1 py-3 bg-gradient-to-r from-green-500 to-emerald-500 
                         text-white font-semibold rounded-xl hover:from-green-600 
                         hover:to-emerald-600 transition-all duration-300"
              >
                Add Plan
              </button>
              <button
                onClick={() => setShowAddPlan(false)}
                className="flex-1 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT PLAN MODAL */}
      {editingPlan && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Edit Plan</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 mb-2">Operator *</label>
                <select
                  value={editingPlan.operator || "Jio"}
                  onChange={(e) => setEditingPlan({...editingPlan, operator: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-xl"
                >
                  <option value="Jio">Reliance Jio</option>
                  <option value="Airtel">Airtel</option>
                  <option value="Vi">VI</option>
                  <option value="BSNL">BSNL</option>
                </select>
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Plan Name *</label>
                <input
                  type="text"
                  value={editingPlan.planName || editingPlan.name || ""}
                  onChange={(e) => setEditingPlan({...editingPlan, planName: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-xl"
                  placeholder="e.g., Popular Plan"
                />
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Price (₹) *</label>
                <input
                  type="number"
                  value={editingPlan.price || ""}
                  onChange={(e) => setEditingPlan({...editingPlan, price: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-xl"
                  placeholder="199"
                />
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Data Allowance</label>
                <input
                  type="text"
                  value={editingPlan.data || ""}
                  onChange={(e) => setEditingPlan({...editingPlan, data: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-xl"
                  placeholder="e.g., 1GB/day"
                />
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Validity</label>
                <input
                  type="text"
                  value={editingPlan.validity || ""}
                  onChange={(e) => setEditingPlan({...editingPlan, validity: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-xl"
                  placeholder="e.g., 28 days"
                />
              </div>
            </div>
            
            <div className="mt-8 flex gap-4">
              <button
                onClick={handleUpdatePlan}
                className="flex-1 py-3 bg-gradient-to-r from-green-500 to-emerald-500 
                         text-white font-semibold rounded-xl hover:from-green-600 
                         hover:to-emerald-600 transition-all duration-300"
              >
                Update Plan
              </button>
              <button
                onClick={() => setEditingPlan(null)}
                className="flex-1 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}