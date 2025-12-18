import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useAppContext } from "../context/AppContext";
import { authAPI } from "../services/api";
import Button from "../ui/Button";

const schema = yup.object({
  name: yup.string().min(2, "Name must be at least 2 characters").required("Name is required"),
  email: yup.string().email("Invalid email").required("Email is required"),
  phone: yup.string()
    .matches(/^[0-9]{10}$/, 'Phone must be 10 digits')
    .required('Phone is required'),
  password: yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
  confirmPassword: yup.string()
    .oneOf([yup.ref('password')], 'Passwords must match')
    .required("Please confirm password"),
  userType: yup.string().oneOf(['User', 'Admin']).default('User'),
  adminCode: yup.string().when('userType', {
    is: 'Admin',
    then: (schema) => schema.required('Admin code is required for admin registration'),
    otherwise: (schema) => schema.notRequired()
  }),
  agreedToTerms: yup.boolean().oneOf([true], "You must agree to the terms")
});

export default function Signup() {
  const navigate = useNavigate();
  const { login, showLoader, hideLoader } = useAppContext();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [apiError, setApiError] = useState("");

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      userType: 'User',
      agreedToTerms: false
    }
  });

  const userType = watch('userType');

  const onSubmit = async (data) => {
    showLoader();
    setApiError("");
    
    try {
      // Prepare registration data
      const registrationData = {
        username: data.email,
        name: data.name,
        email: data.email,
        phone: data.phone,
        password: data.password,
        role: data.userType
      };

      // Add adminCode to request if registering as Admin
      if (data.userType === "Admin") {
        registrationData.adminCode = data.adminCode;
      }

      const response = await authAPI.register(registrationData);

      login(response.user, response.token);
      
      // Redirect based on role
      if (response.user.role === "Admin") {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }

    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || "Registration failed. Please try again.";
      setApiError(errorMessage);
    } finally {
      hideLoader();
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center 
      bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 p-4 relative overflow-hidden">

      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 25px 25px, white 2%, transparent 0%), 
                          radial-gradient(circle at 75px 75px, white 2%, transparent 0%)`,
          backgroundSize: '100px 100px'
        }}></div>
      </div>

      {/* Animated orbs */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-amber-500/20 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute top-1/3 right-1/4 w-64 h-64 bg-orange-500/20 rounded-full mix-blend-multiply filter blur-xl animate-pulse delay-1000"></div>
      </div>

      <div className="bg-gradient-to-br from-gray-800 to-gray-900 backdrop-blur-lg 
        shadow-2xl rounded-3xl p-10 w-full max-w-lg border border-white/10 relative z-10">
        
        <div className="flex items-center justify-center mb-8">
          <h1 className="text-4xl font-extrabold">
            <span className="text-white">Power Up</span>
            <span className="block text-transparent bg-clip-text 
                           bg-gradient-to-r from-amber-400 to-orange-400">
              Redefined
            </span>
          </h1>
        </div>

        <h2 className="text-3xl font-bold text-white text-center mb-2">Create Your Account</h2>
        <p className="text-gray-300 text-center mb-8">Join our premium recharge service</p>

        {/* API Error Display */}
        {apiError && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
            <p className="text-red-300 text-sm">{apiError}</p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Name */}
          <div>
            <label className="text-gray-300 font-semibold flex items-center mb-2">
              <i className="fas fa-user text-amber-400 mr-2"></i>
              Full Name
            </label>
            <input
              {...register("name")}
              type="text"
              placeholder="Enter your full name"
              className="w-full px-5 py-4 rounded-xl border border-white/10 
              focus:ring-3 focus:ring-amber-500/30 focus:border-amber-500 outline-none 
              transition-all duration-300 bg-gray-800/50 text-white placeholder-gray-400"
            />
            {errors.name && (
              <p className="text-red-400 text-sm mt-2">{errors.name.message}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="text-gray-300 font-semibold flex items-center mb-2">
              <i className="fas fa-envelope text-amber-400 mr-2"></i>
              Email Address
            </label>
            <input
              {...register("email")}
              type="email"
              placeholder="Enter your email"
              className="w-full px-5 py-4 rounded-xl border border-white/10 
              focus:ring-3 focus:ring-amber-500/30 focus:border-amber-500 outline-none 
              transition-all duration-300 bg-gray-800/50 text-white placeholder-gray-400"
            />
            {errors.email && (
              <p className="text-red-400 text-sm mt-2">{errors.email.message}</p>
            )}
          </div>

          {/* Phone */}
          <div>
            <label className="text-gray-300 font-semibold flex items-center mb-2">
              <i className="fas fa-phone text-amber-400 mr-2"></i>
              Phone Number
            </label>
            <input
              {...register("phone")}
              type="text"
              maxLength={10}
              placeholder="Enter 10-digit phone number"
              onInput={(e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0,10); }}
              className="w-full px-5 py-4 rounded-xl border border-white/10 
              focus:ring-3 focus:ring-amber-500/30 focus:border-amber-500 outline-none 
              transition-all duration-300 bg-gray-800/50 text-white placeholder-gray-400"
            />
            {errors.phone && (
              <p className="text-red-400 text-sm mt-2">{errors.phone.message}</p>
            )}
          </div>

          {/* User Type Selection */}
          <div>
            <label className="text-gray-300 font-semibold flex items-center mb-2">
              <i className="fas fa-user-tag text-amber-400 mr-2"></i>
              Register as
            </label>
            <div className="flex gap-3">
              <label className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300 border-2 cursor-pointer ${
                userType === "User"
                  ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg transform scale-105 border-transparent"
                  : "bg-gray-800/50 text-gray-300 hover:bg-white/5 border-white/10"
              }`}>
                <input {...register("userType")} type="radio" value="User" className="sr-only" />
                <i className="fas fa-user mr-2"></i> Regular User
              </label>
              <label className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300 border-2 cursor-pointer ${
                userType === "Admin"
                  ? "bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-lg transform scale-105 border-transparent"
                  : "bg-gray-800/50 text-gray-300 hover:bg-white/5 border-white/10"
              }`}>
                <input {...register("userType")} type="radio" value="Admin" className="sr-only" />
                <i className="fas fa-shield-alt mr-2"></i> Administrator
              </label>
            </div>
          </div>

          {/* Admin Code Input (Only shown when Admin is selected) */}
          {userType === "Admin" && (
            <div className="animate-fadeIn">
              <label className="text-gray-300 font-semibold flex items-center mb-2">
                <i className="fas fa-key text-amber-400 mr-2"></i>
                Admin Verification Code
              </label>
              <input
                {...register("adminCode")}
                type="text"
                placeholder="Enter admin verification code"
                className="w-full px-5 py-4 rounded-xl border border-white/10 
                focus:ring-3 focus:ring-amber-500/30 focus:border-amber-500 outline-none 
                transition-all duration-300 bg-gray-800/50 text-white placeholder-gray-400"
              />
              {errors.adminCode && (
                <p className="text-red-400 text-sm mt-2">{errors.adminCode.message}</p>
              )}
              <p className="text-amber-300 text-xs mt-2">
                <i className="fas fa-info-circle mr-1"></i>
                Contact system administrator for the verification code
              </p>
            </div>
          )}

          {/* Password */}
          <div>
            <label className="text-gray-300 font-semibold flex items-center mb-2">
              <i className="fas fa-lock text-amber-400 mr-2"></i>
              Password
            </label>
            <div className="relative">
              <input
                {...register("password")}
                type={showPassword ? "text" : "password"}
                placeholder="Create a strong password"
                className="w-full px-5 py-4 rounded-xl border border-white/10 
                focus:ring-3 focus:ring-amber-500/30 focus:border-amber-500 outline-none 
                transition-all duration-300 bg-gray-800/50 text-white placeholder-gray-400 pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-amber-400"
              >
                <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
            {errors.password && (
              <p className="text-red-400 text-sm mt-2">{errors.password.message}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="text-gray-300 font-semibold flex items-center mb-2">
              <i className="fas fa-lock text-amber-400 mr-2"></i>
              Confirm Password
            </label>
            <div className="relative">
              <input
                {...register("confirmPassword")}
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Re-enter your password"
                className="w-full px-5 py-4 rounded-xl border border-white/10 
                focus:ring-3 focus:ring-amber-500/30 focus:border-amber-500 outline-none 
                transition-all duration-300 bg-gray-800/50 text-white placeholder-gray-400 pr-12"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-amber-400"
              >
                <i className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-red-400 text-sm mt-2">{errors.confirmPassword.message}</p>
            )}
          </div>

          {/* Terms and Conditions */}
          <div>
            <label className="flex items-start cursor-pointer">
              <input
                {...register("agreedToTerms")}
                type="checkbox"
                className="w-5 h-5 text-amber-500 rounded focus:ring-amber-500/50 bg-gray-800 border-white/20 mt-1"
              />
              <span className="ml-2 text-gray-300 text-sm">
                I agree to the{" "}
                <a href="#" className="text-amber-400 font-medium hover:text-amber-300 transition-colors">
                  Terms & Conditions
                </a>{" "}
                and{" "}
                <a href="#" className="text-amber-400 font-medium hover:text-amber-300 transition-colors">
                  Privacy Policy
                </a>
              </span>
            </label>
            {errors.agreedToTerms && (
              <p className="text-red-400 text-sm mt-2">{errors.agreedToTerms.message}</p>
            )}
          </div>

          {/* Signup Button */}
          <Button
            type="submit"
            loading={isSubmitting}
            className="w-full py-4 text-lg"
          >
            <i className="fas fa-user-plus mr-2"></i>
            Create Account as {userType === "Admin" ? "Admin" : "User"}
          </Button>
        </form>

        {/* Login Link */}
        <p className="text-center mt-8 text-gray-400">
          Already have an account?{" "}
          <Link 
            to="/login" 
            className="text-amber-400 font-semibold hover:text-amber-300 transition-colors hover:underline"
          >
            Login here
          </Link>
        </p>
      </div>

      {/* Back to Home Link */}
      <Link
        to="/"
        className="absolute top-6 left-6 text-gray-300 hover:text-white transition-colors
        flex items-center gap-2 bg-white/5 px-4 py-2 rounded-xl backdrop-blur-sm border border-white/10
        hover:bg-white/10 hover:border-white/20"
      >
        <i className="fas fa-arrow-left"></i>
        Back to Home
      </Link>
    </div>
  );
}