import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { rechargeAPI } from "../../services/api";

export default function History() {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Check if user is logged in
        const token = localStorage.getItem('token');
        if (!token) {
          setError('Please log in to view your recharge history.');
          setLoading(false);
          return;
        }
        
        // Try to fetch from backend API first
        try {
          const response = await rechargeAPI.getRechargeHistory();
          console.log("Backend history response:", response);
          
          if (Array.isArray(response) && response.length > 0) {
            setHistory(response);
            return;
          } else if (Array.isArray(response) && response.length === 0) {
            // Empty array from API means no history
            setHistory([]);
            return;
          }
        } catch (apiError) {
          console.log("API fetch failed:", apiError);
          // If it's an auth error, don't fall back to localStorage
          if (apiError.response?.status === 401) {
            setError('Session expired. Please log in again.');
            setLoading(false);
            return;
          }
        }
        
        // Fallback to localStorage only if API fails for other reasons
        const localHistory = JSON.parse(localStorage.getItem("history") || "[]");
        console.log("Local storage history:", localHistory);
        
        // Format local history
        const formattedHistory = localHistory.map((item, index) => ({
          id: item.id || index + 1,
          phone: item.phone || "+911234567890",
          operator: item.operator || "Unknown",
          amount: item.amount || 0,
          plan: item.plan || `₹${item.amount || 0} Recharge`,
          date: item.date || new Date().toISOString(),
          status: "success",
          transactionId: item.transactionId || `TXN${Date.now()}${index}`
        }));
        
        setHistory(formattedHistory);
      } catch (error) {
        console.error('Failed to fetch history:', error);
        setError('Failed to load recharge history. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const clearHistory = async () => {
    if (window.confirm("Are you sure you want to clear all history? This will remove all your recharge records.")) {
      try {
        // Clear localStorage
        localStorage.removeItem("history");
        
        // Also try to clear from backend if there's an endpoint
        // await rechargeAPI.clearRechargeHistory();
        
        setHistory([]);
        alert("History cleared successfully!");
      } catch (error) {
        console.error('Failed to clear history:', error);
        setError('Failed to clear history. Please try again.');
      }
    }
  };

  return (
    <div className="px-4 md:px-8 py-12 max-w-7xl mx-auto">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
          Recharge History
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Track all your mobile recharge transactions
        </p>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500"></div>
          <p className="mt-4 text-gray-600">Loading recharge history...</p>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="text-center py-12">
          <div className="text-red-500 mb-4">
            <i className="fas fa-exclamation-triangle text-4xl"></i>
          </div>
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-amber-500 text-white rounded-full hover:bg-amber-600 transition-colors"
          >
            Try Again
          </button>
        </div>
      )}

      {/* History List */}
      {!loading && !error && history.length === 0 ? (
        <div className="bg-white rounded-3xl shadow-lg p-8 md:p-12 text-center 
                      border border-gray-100 max-w-2xl mx-auto">
          
          <h3 className="text-2xl font-bold text-gray-900 mb-3">
            No Recharges Yet
          </h3>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            You haven't made any recharges yet. Start by browsing our plans.
          </p>
          <button
            onClick={() => navigate("/plans")}
            className="inline-block px-8 py-3 bg-gradient-to-r from-amber-500 to-orange-500
                     text-white font-semibold rounded-xl hover:from-amber-600
                     hover:to-orange-600 transition-all duration-300"
          >
            Browse Plans
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Table Header */}
          <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 
                        bg-gradient-to-r from-gray-900 to-gray-800 
                        rounded-2xl text-white font-semibold">
            <div className="col-span-3">Phone Number</div>
            <div className="col-span-2">Operator</div>
            <div className="col-span-3">Plan</div>
            <div className="col-span-2">Amount</div>
            <div className="col-span-2">Date & Time</div>
          </div>

          {/* History Items */}
          {history.map((h, index) => (
            <div 
              key={h.id || index} 
              className={`
                bg-white rounded-2xl shadow-lg hover:shadow-xl 
                transition-all duration-300 border border-gray-100 
                hover:border-amber-200 p-6 md:p-4
                ${index === 0 ? 'ring-2 ring-amber-500/20' : ''}
              `}
            >
              {/* Mobile View */}
              <div className="md:hidden">
                {index === 0 && (
                  <div className="inline-block bg-gradient-to-r from-amber-500 to-orange-500 
                                text-white px-3 py-1 rounded-full text-sm font-bold mb-4">
                    LATEST
                  </div>
                )}
                
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="font-bold text-gray-900 text-lg">{h.phone}</div>
                    <div className="text-gray-600 mt-1">{h.operator}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-900">₹{h.amount}</div>
                  </div>
                </div>
                
                <div className="border-t border-gray-100 pt-4">
                  <div className="text-gray-700 mb-2">{h.plan}</div>
                  <div className="text-sm text-gray-500">
                    {new Date(h.date).toLocaleString()}
                  </div>
                </div>
                
                <button
                  onClick={() => {
                    navigate("/recharge", {
                      state: {
                        prefillAmount: h.amount,
                        operator: h.operator,
                        phone: h.phone.replace('+91', ''),
                        planName: h.plan
                      }
                    });
                  }}
                  className="mt-4 w-full py-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500
                           text-white font-semibold hover:from-amber-600 hover:to-orange-600
                           transition-all duration-300"
                >
                  Recharge Again
                </button>
              </div>

              {/* Desktop View */}
              <div className="hidden md:grid grid-cols-12 gap-4 items-center">
                <div className="col-span-3">
                  <div className="font-bold text-gray-900">{h.phone}</div>
                </div>
                
                <div className="col-span-2">
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold
                    ${h.operator === "Jio" ? 'bg-red-100 text-red-700' :
                      h.operator === "Airtel" ? 'bg-red-100 text-red-700' :
                      h.operator === "VI" ? 'bg-purple-100 text-purple-700' :
                      'bg-orange-100 text-orange-700'}`}
                  >
                    {h.operator}
                  </span>
                </div>
                
                <div className="col-span-3">
                  <div className="text-gray-700">{h.plan}</div>
                </div>
                
                <div className="col-span-2">
                  <div className="text-xl font-bold text-gray-900">₹{h.amount}</div>
                </div>
                
                <div className="col-span-2">
                  <div className="text-gray-600">
                    {new Date(h.date).toLocaleDateString()}
                  </div>
                  <div className="text-sm text-gray-500">
                    {new Date(h.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Actions Section */}
      {history.length > 0 && (
        <div className="mt-12 flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={clearHistory}
            className="px-8 py-3 bg-white text-gray-700 font-semibold
                     rounded-xl border border-gray-300 hover:bg-gray-50
                     transition-all duration-300"
          >
            Clear History
          </button>
          <button
            onClick={() => navigate("/plans")}
            className="px-8 py-3 bg-gradient-to-r from-amber-500 to-orange-500 
                     text-white font-semibold rounded-xl hover:from-amber-600 
                     hover:to-orange-600 transition-all duration-300 text-center"
          >
            Make New Recharge
          </button>
        </div>
      )}
    </div>
  );
}