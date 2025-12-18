// components/pages/Dashboard/OffersManagement.jsx
import { useState } from "react";
import { useAppContext } from "../../../context/AppContext";

export default function OffersManagement() {
  const { token } = useAppContext();
  const [showAddOffer, setShowAddOffer] = useState(false);
  const [newOffer, setNewOffer] = useState({
    title: "",
    description: "",
    code: "",
    discountType: "percentage",
    discountValue: "",
    minAmount: "",
    validUntil: ""
  });

  const handleAddOffer = async () => {
    if (!newOffer.title || !newOffer.code || !newOffer.discountValue) {
      alert("Please fill required fields");
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/offers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: newOffer.title,
          description: newOffer.description,
          code: newOffer.code.toUpperCase(),
          discountType: newOffer.discountType,
          discountValue: parseInt(newOffer.discountValue),
          minAmount: newOffer.minAmount ? parseInt(newOffer.minAmount) : 0,
          validUntil: newOffer.validUntil || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        })
      });

      if (response.ok) {
        alert(`Offer "${newOffer.title}" added successfully!`);
        setNewOffer({
          title: "",
          description: "",
          code: "",
          discountType: "percentage",
          discountValue: "",
          minAmount: "",
          validUntil: ""
        });
        setShowAddOffer(false);
      } else {
        const error = await response.json();
        alert(`Error: ${error.error || 'Failed to add offer'}`);
      }
    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  };

  return (
    <>
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2"> Offers Management</h2>
            <p className="text-gray-600">Create and manage promo offers</p>
          </div>
          <button
            onClick={() => setShowAddOffer(true)}
            className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 
                     text-white font-semibold rounded-xl hover:from-purple-600 
                     hover:to-pink-600 transition-all duration-300"
          >
            Add New Offer
          </button>
        </div>
      </div>
      
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="text-center py-12 text-gray-500">
          
          <h3 className="text-xl font-bold mb-2">No Offers Created Yet</h3>
          <p>Create your first offer to get started</p>
        </div>
      </div>

      {/* Add Offer Modal */}
      {showAddOffer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Add New Offer</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 mb-2">Offer Title *</label>
                <input
                  type="text"
                  value={newOffer.title}
                  onChange={(e) => setNewOffer({...newOffer, title: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-xl"
                  placeholder="e.g., ₹50 Cashback"
                />
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Description</label>
                <input
                  type="text"
                  value={newOffer.description}
                  onChange={(e) => setNewOffer({...newOffer, description: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-xl"
                  placeholder="e.g., Get ₹50 cashback on recharge above ₹399"
                />
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Offer Code *</label>
                <input
                  type="text"
                  value={newOffer.code}
                  onChange={(e) => setNewOffer({...newOffer, code: e.target.value.toUpperCase()})}
                  className="w-full p-3 border border-gray-300 rounded-xl"
                  placeholder="e.g., CASH50"
                />
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Discount Type *</label>
                <select
                  value={newOffer.discountType}
                  onChange={(e) => setNewOffer({...newOffer, discountType: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-xl"
                >
                  <option value="percentage">Percentage</option>
                  <option value="fixed">Fixed Amount</option>
                </select>
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Discount Value *</label>
                <input
                  type="number"
                  value={newOffer.discountValue}
                  onChange={(e) => setNewOffer({...newOffer, discountValue: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-xl"
                  placeholder="e.g., 50"
                />
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Minimum Amount</label>
                <input
                  type="number"
                  value={newOffer.minAmount}
                  onChange={(e) => setNewOffer({...newOffer, minAmount: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-xl"
                  placeholder="e.g., 399"
                />
              </div>
            </div>
            
            <div className="mt-8 flex gap-4">
              <button
                onClick={handleAddOffer}
                className="flex-1 py-3 bg-gradient-to-r from-purple-500 to-pink-500 
                         text-white font-semibold rounded-xl"
              >
                Add Offer
              </button>
              <button
                onClick={() => setShowAddOffer(false)}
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