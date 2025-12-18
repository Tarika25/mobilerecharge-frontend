import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { plansAPI } from "../services/api";

export default function Plans() {
  const [selectedOperator, setSelectedOperator] = useState("All");
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const navigate = useNavigate();
  const isLoggedIn = localStorage.getItem("loggedIn") === "true";

  // Fetch plans from API
  const fetchPlans = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await plansAPI.getAllPlans();
      console.log("API Response:", response); // Debug log
      
      let apiPlans = [];
      if (Array.isArray(response)) {
        apiPlans = response;
      } else if (response?.plans && Array.isArray(response.plans)) {
        apiPlans = response.plans;
      } else if (response?.success && Array.isArray(response.data)) {
        apiPlans = response.data;
      }
      
      // Format plans to ensure consistent structure
      const formattedPlans = apiPlans.map(plan => ({
        _id: plan._id || plan.id,
        operator: plan.operator || "Unknown",
        planName: plan.planName || plan.name || "Recharge Plan",
        name: plan.planName || plan.name || "Recharge Plan",
        price: plan.price || 0,
        data: plan.data || "Unlimited",
        validity: plan.validity || "30 Days",
        description: plan.description || "Standard Benefits"
      }));
      
      console.log("Formatted plans:", formattedPlans); // Debug log
      setPlans(formattedPlans);
      
    } catch (err) {
      console.error('Error fetching plans:', err);
      setError("Failed to load plans. Using default plans.");
      
      // Fallback to default plans
      const defaultPlans = [
        {
          _id: "jio1",
          operator: "Jio",
          planName: "Jio Popular",
          name: "Jio Popular",
          price: 199,
          data: "1GB/day",
          validity: "28 Days",
          description: "JioCinema Premium + Unlimited Calls"
        },
        {
          _id: "airtel1",
          operator: "Airtel",
          planName: "Airtel Starter",
          name: "Airtel Starter",
          price: 179,
          data: "1GB/day",
          validity: "24 Days",
          description: "Airtel Xstream + Wynk Music"
        }
      ];
      setPlans(defaultPlans);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
    
    // Listen for plan updates from admin
    const handleStorageChange = () => {
      if (localStorage.getItem('plansUpdated') === 'true') {
        fetchPlans();
        localStorage.removeItem('plansUpdated');
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const operators = ["All", ...new Set(plans.map(p => p.operator).filter(Boolean))];

  const filteredPlans = selectedOperator === "All" 
    ? plans 
    : plans.filter(p => p.operator === selectedOperator);

  // CORRECT handleRecharge function (the only one that should exist)
  const handleRecharge = (plan) => {
    if (isLoggedIn) {
      navigate("/recharge", { 
        state: { 
          selectedPlan: plan, // Pass the complete plan object
          amount: plan.price,
          operator: plan.operator,
          planName: plan.planName || plan.name,
          data: plan.data,
          validity: plan.validity,
          description: plan.description
        } 
      });
    } else {
      navigate("/login");
    }
  };

  if (loading) {
    return (
      <div className="text-center py-20">
        <div className="animate-spin h-8 w-8 mx-auto border-b-2 border-amber-500 rounded-full" />
        <p className="mt-4">Loading plans...</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h2 className="text-3xl font-bold text-center mb-8">
        Browse Recharge Plans
      </h2>
      
      {error && (
        <div className="mb-4 p-3 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded-lg text-center">
          {error}
        </div>
      )}

      {/* FILTER */}
      <div className="flex gap-3 justify-center mb-8 flex-wrap">
        {operators.map(op => (
          <button
            key={op}
            onClick={() => setSelectedOperator(op)}
            className={`px-4 py-2 rounded-full transition-all ${
              selectedOperator === op
                ? "bg-amber-500 text-white shadow-lg"
                : "bg-gray-200 hover:bg-gray-300"
            }`}
          >
            {op}
          </button>
        ))}
      </div>

      {/* PLANS COUNT */}
      <div className="text-center mb-6 text-gray-600">
        Showing {filteredPlans.length} plans
      </div>

      {/* PLANS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPlans.map(plan => (
          <div
            key={plan._id}
            className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 border border-gray-100"
          >
            {/* Operator Badge */}
            <div className="mb-4">
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-bold ${
                plan.operator === "Jio" ? "bg-red-100 text-red-700" :
                plan.operator === "Airtel" ? "bg-red-100 text-red-700" :
                plan.operator === "VI" ? "bg-purple-100 text-purple-700" :
                plan.operator === "BSNL" ? "bg-orange-100 text-orange-700" :
                "bg-gray-100 text-gray-700"
              }`}>
                {plan.operator}
              </span>
            </div>

            {/* Plan Name */}
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {plan.planName}
            </h3>

            {/* Price */}
            <div className="text-3xl font-bold text-gray-900 mb-4">
              ₹{plan.price}
            </div>

            {/* Details */}
            <div className="space-y-2 text-gray-600 mb-6">
              {plan.data && (
                <div className="flex items-center">
                 
                  <span>{plan.data}</span>
                </div>
              )}
              {plan.validity && (
                <div className="flex items-center">
                  
                  <span>{plan.validity}</span>
                </div>
              )}
              {plan.description && (
                <div className="flex items-center">
                  
                  <span>{plan.description}</span>
                </div>
              )}
            </div>

            {/* Recharge Button */}
            <button
              onClick={() => handleRecharge(plan)}
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 
                       text-white font-semibold rounded-lg hover:from-amber-600 
                       hover:to-orange-600 transition-all duration-300"
            >
              {isLoggedIn ? "Recharge Now" : "Login to Recharge"}
            </button>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredPlans.length === 0 && !loading && (
        <div className="text-center py-12">
          <div className="text-gray-400 text-5xl mb-4">📱</div>
          <h3 className="text-xl font-bold text-gray-700 mb-2">No Plans Found</h3>
          <p className="text-gray-500">No recharge plans available for {selectedOperator}</p>
        </div>
      )}
    </div>
  );
}