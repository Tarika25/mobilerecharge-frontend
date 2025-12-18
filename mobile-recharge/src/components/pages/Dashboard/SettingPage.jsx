// components/pages/Dashboard/SettingsPage.jsx
import { useState } from "react";

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    siteName: "Power Up",
    siteDescription: "Premium Recharge Services",
    maintenanceMode: false,
    allowRegistrations: true,
    currency: "INR",
    timezone: "Asia/Kolkata",
    supportEmail: "support@powerup.com",
    supportPhone: "+91 9876543210"
  });

  const [loading, setLoading] = useState(false);

  const handleSaveSettings = async () => {
    setLoading(true);
    try {
      // Save settings to your API
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      alert("Settings saved successfully!");
    } catch (error) {
      alert(`Error saving settings: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2"> System Settings</h2>
          <p className="text-gray-600">Configure system preferences and options</p>
        </div>
      </div>
      
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm mb-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">General Settings</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-gray-700 mb-2">Site Name</label>
            <input
              type="text"
              value={settings.siteName}
              onChange={(e) => setSettings({...settings, siteName: e.target.value})}
              className="w-full p-3 border border-gray-300 rounded-xl"
            />
          </div>
          
          <div>
            <label className="block text-gray-700 mb-2">Site Description</label>
            <input
              type="text"
              value={settings.siteDescription}
              onChange={(e) => setSettings({...settings, siteDescription: e.target.value})}
              className="w-full p-3 border border-gray-300 rounded-xl"
            />
          </div>
          
          <div>
            <label className="block text-gray-700 mb-2">Currency</label>
            <select
              value={settings.currency}
              onChange={(e) => setSettings({...settings, currency: e.target.value})}
              className="w-full p-3 border border-gray-300 rounded-xl"
            >
              <option value="INR">Indian Rupee (₹)</option>
              <option value="USD">US Dollar ($)</option>
              <option value="EUR">Euro (€)</option>
            </select>
          </div>
          
          <div>
            <label className="block text-gray-700 mb-2">Timezone</label>
            <select
              value={settings.timezone}
              onChange={(e) => setSettings({...settings, timezone: e.target.value})}
              className="w-full p-3 border border-gray-300 rounded-xl"
            >
              <option value="Asia/Kolkata">India (IST)</option>
              <option value="America/New_York">New York (EST)</option>
              <option value="Europe/London">London (GMT)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm mb-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">System Preferences</h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-medium text-gray-900">Maintenance Mode</h4>
              <p className="text-sm text-gray-600">Temporarily disable public access</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.maintenanceMode}
                onChange={(e) => setSettings({...settings, maintenanceMode: e.target.checked})}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
            </label>
          </div>
          
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-medium text-gray-900">Allow New Registrations</h4>
              <p className="text-sm text-gray-600">Allow users to create new accounts</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.allowRegistrations}
                onChange={(e) => setSettings({...settings, allowRegistrations: e.target.checked})}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
            </label>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm mb-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Support Information</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-gray-700 mb-2">Support Email</label>
            <input
              type="email"
              value={settings.supportEmail}
              onChange={(e) => setSettings({...settings, supportEmail: e.target.value})}
              className="w-full p-3 border border-gray-300 rounded-xl"
            />
          </div>
          
          <div>
            <label className="block text-gray-700 mb-2">Support Phone</label>
            <input
              type="text"
              value={settings.supportPhone}
              onChange={(e) => setSettings({...settings, supportPhone: e.target.value})}
              className="w-full p-3 border border-gray-300 rounded-xl"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-4">
        <button
          onClick={() => setSettings({
            siteName: "Power Up",
            siteDescription: "Premium Recharge Services",
            maintenanceMode: false,
            allowRegistrations: true,
            currency: "INR",
            timezone: "Asia/Kolkata",
            supportEmail: "support@powerup.com",
            supportPhone: "+91 9876543210"
          })}
          className="px-6 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-all duration-300"
          disabled={loading}
        >
          Reset to Default
        </button>
        <button
          onClick={handleSaveSettings}
          className="px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold rounded-xl hover:from-amber-600 hover:to-orange-600 transition-all duration-300 disabled:opacity-50"
          disabled={loading}
        >
          {loading ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </>
  );
}