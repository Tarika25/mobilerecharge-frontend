import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import { useAppContext } from "../../context/AppContext";
import Card from "../../ui/Card";
import { authAPI } from "../../services/api";
import Toast from "../../ui/Toast";

const schema = yup.object({
  name: yup.string().min(2, "Name must be at least 2 characters").required(),
  email: yup.string().email("Invalid email").required(),
  phone: yup.string().nullable(),
});

export default function Profile() {
  const navigate = useNavigate();
  const { user, isLoggedIn, logout, setUser } = useAppContext();

  const [editMode, setEditMode] = useState(false);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);

  const [stats] = useState({
    totalRecharges: 0,
    totalSpent: 0,
    favoriteOperator: "None",
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({ resolver: yupResolver(schema) });

  // 🔹 Load profile
  useEffect(() => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }

    const loadProfile = async () => {
      try {
        setLoading(true);

        const response = await authAPI.getProfile();
        const profile = response.user || response;

        setUser(profile);

        reset({
          name: profile?.name || "",
          email: profile?.email || "",
          phone: profile?.phone || "",
        });
      } catch (err) {
        console.error(err);
        setToast({ type: "error", message: "Failed to load profile" });
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [isLoggedIn, navigate, reset, setUser]);

  // 🔹 Update profile
  const onSubmit = async (data) => {
    try {
      setLoading(true);

      await authAPI.updateProfile(data);
      setUser((prev) => ({ ...prev, ...data }));

      setEditMode(false);
      setToast({ type: "success", message: "Profile updated successfully" });
    } catch {
      setToast({ type: "error", message: "Update failed" });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  // 🔹 Loading UI
  if (loading) {
    return (
      <div className="text-center py-20">
        <div className="animate-spin h-8 w-8 mx-auto border-b-2 border-amber-500 rounded-full" />
        <p className="mt-4 text-gray-600">Loading profile...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="max-w-6xl mx-auto p-4 lg:p-8">
      <h1 className="text-3xl font-bold mb-6">My Profile</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <Card.Header className="flex justify-between">
              <h2 className="font-bold">Personal Info</h2>
              <button
                onClick={() => {
                  if (editMode) {
                    reset({
                      name: user.name,
                      email: user.email,
                      phone: user.phone,
                    });
                  }
                  setEditMode(!editMode);
                }}
                className="px-4 py-2 bg-amber-500 text-white rounded"
              >
                {editMode ? "Cancel" : "Edit"}
              </button>
            </Card.Header>

            <Card.Body>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* NAME */}
                <div>
                  <label>Name</label>
                  {editMode ? (
                    <>
                      <input {...register("name")} className="input" />
                      <p className="text-red-500">{errors.name?.message}</p>
                    </>
                  ) : (
                    <p className="box">{user.name}</p>
                  )}
                </div>

                {/* EMAIL */}
                <div>
                  <label>Email</label>
                  {editMode ? (
                    <>
                      <input {...register("email")} className="input" />
                      <p className="text-red-500">{errors.email?.message}</p>
                    </>
                  ) : (
                    <p className="box">{user.email}</p>
                  )}
                </div>

                {/* PHONE */}
                <div>
                  <label>Phone</label>
                  {editMode ? (
                    <input {...register("phone")} className="input" />
                  ) : (
                    <p className="box">{user.phone || "Not provided"}</p>
                  )}
                </div>

                {/* ROLE */}
                <div>
                  <label>Account Type</label>
                  <p className="box capitalize">
                    {user.role}
                    {user.role === "Admin" && (
                      <span className="ml-2 text-xs bg-amber-100 px-2 rounded">
                        Admin
                      </span>
                    )}
                  </p>
                </div>

                {editMode && (
                  <button
                    disabled={loading}
                    className="px-6 py-2 bg-green-500 text-white rounded"
                  >
                    Save
                  </button>
                )}
              </form>
            </Card.Body>
          </Card>

          <Card>
            <Card.Body>
              <button
                onClick={handleLogout}
                className="w-full bg-orange-100 p-3 rounded"
              >
                Logout
              </button>
            </Card.Body>
          </Card>
        </div>

        {/* RIGHT */}
        <div className="space-y-6">
          <Card className="text-center">
            <Card.Body>
              <div className="h-24 w-24 mx-auto rounded-full bg-amber-500 flex items-center justify-center text-white text-3xl">
                {user.name?.charAt(0)?.toUpperCase()}
              </div>
              <h3 className="mt-2 font-bold">{user.name}</h3>
              <p className="capitalize">{user.role} account</p>
            </Card.Body>
          </Card>

          <Card>
            <Card.Header>
              <h3 className="font-bold">Statistics</h3>
            </Card.Header>
            <Card.Body className="space-y-2">
              <div className="flex justify-between">
                <span>Total Recharges</span>
                <span>{stats.totalRecharges}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Spent</span>
                <span>₹{stats.totalSpent}</span>
              </div>
              <div className="flex justify-between">
                <span>Favorite Operator</span>
                <span>{stats.favoriteOperator}</span>
              </div>
            </Card.Body>
          </Card>
        </div>
      </div>

      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onDismiss={() => setToast(null)}
        />
      )}
    </div>
  );
}
