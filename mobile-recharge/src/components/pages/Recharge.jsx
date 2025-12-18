import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppContext } from "../../context/AppContext";
import { rechargeAPI } from "../../services/api";

export default function Recharge() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isLoggedIn } = useAppContext();

  // Get plan data from location state
  const selectedPlan = location.state?.selectedPlan || null;
  const prefillAmount = location.state?.amount || location.state?.prefillAmount || selectedPlan?.price || "";
  const planTitle = location.state?.planName || location.state?.planTitle || selectedPlan?.planName || selectedPlan?.name || "";
  const preOperator = location.state?.operator || selectedPlan?.operator || "";
  const planData = location.state?.data || selectedPlan?.data || "";
  const planValidity = location.state?.validity || selectedPlan?.validity || "";
  const planDescription = location.state?.description || selectedPlan?.description || "";

  const [phone, setPhone] = useState("");
  const [operator, setOperator] = useState(preOperator);
  const [amount, setAmount] = useState(prefillAmount);
  const [success, setSuccess] = useState(false);
  const [lastEntry, setLastEntry] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [planDetails, setPlanDetails] = useState({
    data: planData,
    validity: planValidity,
    description: planDescription
  });

  // Update form when location state changes or when selectedPlan is available
  useEffect(() => {
    if (selectedPlan) {
      console.log("Selected Plan:", selectedPlan);
      setOperator(selectedPlan.operator || "");
      setAmount(selectedPlan.price || "");
      setPlanDetails({
        data: selectedPlan.data || "",
        validity: selectedPlan.validity || "",
        description: selectedPlan.description || ""
      });
    } else {
      if (location.state?.operator) {
        setOperator(location.state.operator);
      }
      if (location.state?.amount || location.state?.prefillAmount) {
        setAmount(location.state.amount || location.state.prefillAmount);
      }
      if (location.state?.phone) {
        setPhone(location.state.phone);
      }
    }
  }, [selectedPlan, location.state]);

  useEffect(() => {
    if (!isLoggedIn) {
      navigate("/login");
    }
  }, [isLoggedIn, navigate]);

  const handleRecharge = async () => {
    if (!/^\d{10}$/.test(phone)) {
      setError("Enter a valid 10-digit phone number");
      return;
    }
    if (!operator) {
      setError("Select operator");
      return;
    }
    if (!amount || parseFloat(amount) < 10) {
      setError("Enter amount (minimum ₹10)");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Create recharge entry
      const newEntry = {
        id: Date.now(),
        phone: "+91" + phone,
        operator,
        amount: parseFloat(amount),
        plan: planTitle || "Custom Recharge",
        planDetails: planDetails,
        date: new Date().toISOString(),
        transactionId: `TXN${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()}`
      };

      // Try to save to backend first
      try {
        await rechargeAPI.createRecharge({
          phoneNumber: phone,
          operator,
          amount: parseFloat(amount),
          planName: planTitle || "Custom Recharge"
        });
        console.log("Saved to backend successfully");
      } catch (apiError) {
        console.log("Backend save failed, continuing with localStorage:", apiError);
      }

      // Save to localStorage for history
      const history = JSON.parse(localStorage.getItem("history") || "[]");
      history.unshift(newEntry);
      localStorage.setItem("history", JSON.stringify(history));
      
      // Update admin stats
      const currentStats = JSON.parse(localStorage.getItem("adminStats") || '{}');
      const today = new Date().toDateString();
      const isToday = new Date(newEntry.date).toDateString() === today;
      
      const updatedStats = {
        ...currentStats,
        totalRevenue: (currentStats.totalRevenue || 0) + parseFloat(amount),
        totalTransactions: (currentStats.totalTransactions || 0) + 1,
        todayRevenue: isToday 
          ? (currentStats.todayRevenue || 0) + parseFloat(amount)
          : (currentStats.todayRevenue || 0)
      };
      localStorage.setItem("adminStats", JSON.stringify(updatedStats));

      setLastEntry(newEntry);
      setSuccess(true);
      
    } catch (error) {
      console.error('Recharge failed:', error);
      setError('Recharge failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Success screen
  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-50 to-white p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-10 text-center max-w-md w-full border border-gray-100">
          <div className="mb-6">
            <div className="w-20 h-20 mx-auto bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full flex items-center justify-center mb-4">
              <span className="text-3xl text-white">✓</span>
            </div>
            <h2 className="text-3xl font-bold text-gray-900">Recharge Successful!</h2>
            <p className="mt-2 text-gray-600">Your recharge has been processed successfully</p>
          </div>
          
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-6 mb-6 border border-amber-200">
            <div className="text-center mb-4">
              <p className="text-sm text-gray-600 mb-1">Phone Number</p>
              <p className="text-xl font-bold text-gray-900">{lastEntry.phone}</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-1">Operator</p>
                <p className="text-lg font-semibold text-gray-900">{lastEntry.operator}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-1">Amount</p>
                <p className="text-2xl font-bold bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent">
                  ₹{lastEntry.amount}
                </p>
              </div>
            </div>
            
            <div className="text-center mb-4">
              <p className="text-sm text-gray-600 mb-1">Plan</p>
              <p className="text-lg font-semibold text-gray-900">{lastEntry.plan}</p>
            </div>
            
            {/* Show plan details if available */}
            {lastEntry.planDetails && (
              <div className="space-y-2 text-sm text-gray-700">
                {lastEntry.planDetails.data && (
                  <div className="flex justify-between">
                    <span>Data:</span>
                    <span className="font-semibold">{lastEntry.planDetails.data}</span>
                  </div>
                )}
                {lastEntry.planDetails.validity && (
                  <div className="flex justify-between">
                    <span>Validity:</span>
                    <span className="font-semibold">{lastEntry.planDetails.validity}</span>
                  </div>
                )}
                {lastEntry.planDetails.description && (
                  <div className="flex justify-between">
                    <span>Benefits:</span>
                    <span className="font-semibold">{lastEntry.planDetails.description}</span>
                  </div>
                )}
              </div>
            )}
            
            <div className="text-center mt-4 pt-4 border-t border-amber-200">
              <p className="text-sm text-gray-600 mb-1">Transaction ID</p>
              <p className="text-xs font-mono text-gray-700 bg-white p-2 rounded">{lastEntry.transactionId}</p>
            </div>
          </div>
          
          <div className="text-center text-gray-500 text-sm mb-6">
            <p>Transaction Time: {new Date(lastEntry.date).toLocaleString()}</p>
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={() => {
                setSuccess(false);
                setPhone("");
                setOperator("");
                setAmount("");
                setPlanDetails({ data: "", validity: "", description: "" });
                setError(null);
              }}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 
                       text-white font-semibold hover:from-amber-600 hover:to-orange-600 
                       transition-all duration-300"
            >
              New Recharge
            </button>
            <button
              onClick={() => navigate("/history")}
              className="flex-1 py-3 rounded-xl bg-white text-gray-700 font-semibold
                       border border-gray-300 hover:bg-gray-50 transition-all duration-300"
            >
              View History
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-50 to-white p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-10 max-w-lg w-full border border-gray-100">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            Recharge Mobile
          </h1>
          <p className="text-gray-600 mt-2">Quick & secure mobile recharge</p>
        </div>

        {/* Phone Number */}
        <div className="mb-6">
          <label className="text-gray-700 font-semibold flex items-center mb-2">
            Phone Number
          </label>
          <div className="flex mt-2">
            <span className="px-4 py-4 bg-gradient-to-r from-amber-50 to-orange-50 
                           rounded-l-xl border border-r-0 border-gray-300 text-gray-700 font-medium">
              +91
            </span>
            <input
              type="text"
              value={phone}
              onChange={(e) =>
                setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
              }
              className="flex-1 p-4 border border-gray-300 rounded-r-xl focus:ring-3 
                       focus:ring-amber-500/30 focus:border-amber-500 outline-none 
                       transition-all duration-300"
              placeholder="Enter 10-digit number"
              maxLength={10}
            />
          </div>
          {phone.length === 10 && (
            <p className="text-green-500 text-sm mt-2">✓ Valid number</p>
          )}
        </div>

        {/* Operator */}
        <div className="mb-6">
          <label className="text-gray-700 font-semibold flex items-center mb-2">
            Select Operator
          </label>
          <select
            className="w-full p-4 border border-gray-300 rounded-xl focus:ring-3 
                     focus:ring-amber-500/30 focus:border-amber-500 outline-none 
                     transition-all duration-300 bg-gray-50/50"
            value={operator}
            onChange={(e) => setOperator(e.target.value)}
          >
            <option value="" className="text-gray-500">Select your operator</option>
            <option value="Jio" className="text-gray-700">Reliance Jio</option>
            <option value="Airtel" className="text-gray-700">Airtel</option>
            <option value="VI" className="text-gray-700">VI (Vodafone Idea)</option>
            <option value="BSNL" className="text-gray-700">BSNL</option>
          </select>
        </div>

        {/* Amount */}
        <div className="mb-6">
          <label className="text-gray-700 font-semibold flex items-center mb-2">
            Recharge Amount
          </label>
          <div className="relative">
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full p-4 border border-gray-300 rounded-xl focus:ring-3
                       focus:ring-amber-500/30 focus:border-amber-500 outline-none
                       transition-all duration-300 bg-gray-50/50 pl-12"
              placeholder="Enter amount or choose a plan"
            />
            <span className="absolute left-4 top-1/2 transform -translate-y-1/2
                           text-gray-500 font-medium">
              ₹
            </span>
          </div>
          
          {/* Show plan details if coming from Plans page */}
          {planTitle && (
            <div className="mt-3 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-sm font-semibold text-green-800">{planTitle}</p>
                  <p className="text-xs text-green-600 mt-1">
                    Operator: {operator} | Amount: ₹{amount}
                  </p>
                </div>
                <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                  Selected Plan
                </span>
              </div>
              
              {/* Plan Details */}
              {(planDetails.data || planDetails.validity || planDetails.description) && (
                <div className="mt-2 pt-2 border-t border-green-200">
                  <div className="space-y-1 text-xs text-green-700">
                    {planDetails.data && (
                      <div className="flex items-center">
                        <span className="mr-2">📶</span>
                        <span>{planDetails.data}</span>
                      </div>
                    )}
                    {planDetails.validity && (
                      <div className="flex items-center">
                        <span className="mr-2">⏳</span>
                        <span>{planDetails.validity}</span>
                      </div>
                    )}
                    {planDetails.description && (
                      <div className="flex items-center">
                        <span className="mr-2">🎁</span>
                        <span>{planDetails.description}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {/* Recharge Button */}
        <button
          className="w-full py-4 rounded-xl text-white font-bold text-lg
                   bg-gradient-to-r from-amber-500 to-orange-500
                   hover:from-amber-600 hover:to-orange-600
                   hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300
                   flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={handleRecharge}
          disabled={!phone || !operator || !amount || loading}
        >
          {loading ? (
            <>
              <div className="inline-block animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              Processing...
            </>
          ) : (
            <>
              Recharge Now
              <span className="text-xl transition-transform group-hover:translate-x-1">→</span>
            </>
          )}
        </button>

        {/* Back to Plans */}
        <div className="text-center mt-8">
          <button
            onClick={() => navigate("/plans")}
            className="text-amber-600 hover:text-orange-600 font-medium 
                     hover:underline transition-colors inline-flex items-center gap-2"
          >
            ← Browse more plans
          </button>
        </div>
      </div>
    </div>
  );
}