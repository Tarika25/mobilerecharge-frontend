import { useAppContext } from "../context/AppContext";
import { useState, useEffect } from "react";
import axios from "axios";

export default function DebugUser() {
  const { user, isLoggedIn, token } = useAppContext();
  const [backendUser, setBackendUser] = useState(null);
  
  useEffect(() => {
    if (isLoggedIn && token) {
      axios.get('http://localhost:5000/api/users/me', {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(res => setBackendUser(res.data.user))
      .catch(err => console.log('Debug fetch error:', err));
    }
  }, [isLoggedIn, token]);
  
  if (!isLoggedIn) return null;
  
  return (
    <div className="fixed bottom-4 right-4 bg-black text-white p-3 rounded text-xs z-50 max-w-xs">
      <div className="font-bold mb-2">DEBUG INFO</div>
      <div>Frontend User: {user?.name}</div>
      <div>Frontend Role: {user?.role}</div>
      <div>Backend Role: {backendUser?.role}</div>
      <div>Is Admin: {user?.role === "Admin" ? "YES" : "NO"}</div>
      <div>Token: {token ? "Present" : "Missing"}</div>
    </div>
  );
}