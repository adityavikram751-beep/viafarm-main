"use client";

import { useState, useEffect } from "react";
import { Eye, EyeOff } from "lucide-react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { setToken ,getToken ,clearToken } from "../utils/authstorage ";
const BASE_URL = "https://api.viafarm.in";

export default function LoginPage() {
  const router = useRouter();
  useEffect(() => {
    const token = getToken();
  
    if (token) {
      router.replace("/dashboard");
    }
  }, [router]);

  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState<
    "email" | "otp" | "setPassword"
  >("email");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [forgotEmail, setForgotEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Separate loading states for login and forgot-password actions
  const [loginLoading, setLoginLoading] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);

  /* ================= BACK HANDLER ================= */
  const handleBack = () => {
    if (forgotStep === "setPassword") {
      setForgotStep("otp");
    } else if (forgotStep === "otp") {
      setForgotStep("email");
    } else {
      setIsForgotOpen(false);
      setForgotStep("email");
    }
  };
  
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoginLoading(true);

    try {
      const res = await axios.post(
        `${BASE_URL}/api/auth/admin-login`,
        { email, password },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (res.data?.success && res.data?.token) {
        setToken(res.data.token);

        const savedToken = getToken();

        if (!savedToken) {
          alert("Token could not be saved. Please try again.");
          return;
        }

        router.replace("/dashboard");
      } else {
        alert(res.data?.message || "Invalid login credentials");
      }
    } catch (err: any) {
      alert(
        err?.response?.data?.message ||
        "Login failed. Please check your credentials."
      );
    } finally {
      setLoginLoading(false);
    }
  };

  /* ================= STEP 1: REQUEST OTP ================= */
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotLoading(true);

    try {
      const res = await axios.post(
        `${BASE_URL}/api/auth/request-password-otp`,
        { email: forgotEmail },
        { headers: { "Content-Type": "application/json" } }
      );

      if (res.data?.success) {
        alert("✅ " + res.data.message);
        setForgotStep("otp");
      } else {
        alert(res.data?.message || "OTP send failed");
      }
    } catch (err: any) {
      alert(err?.response?.data?.message || "Error sending OTP");
    } finally {
      setForgotLoading(false);
    }
  };

  /* ================= STEP 2: VERIFY OTP ================= */
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotLoading(true);

    try {
      const res = await axios.post(
        `${BASE_URL}/api/auth/verify-otp-admin`,
        { otp },
        { headers: { "Content-Type": "application/json" } }
      );

      if (res.data?.success) {
        alert("✅ OTP verified");
        setForgotStep("setPassword");
      } else {
        alert(res.data?.message || "Invalid OTP");
      }
    } catch (err: any) {
      alert(err?.response?.data?.message || "OTP verification failed");
    } finally {
      setForgotLoading(false);
    }
  };

  /* ================= STEP 3: SET PASSWORD ================= */
  const handleSetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    setForgotLoading(true);

    try {
      const res = await axios.post(
        `${BASE_URL}/api/auth/set-password-admin`,
        { newPassword, confirmPassword },
        { headers: { "Content-Type": "application/json" } }
      );

      if (res.data?.success) {
        alert("✅ Password reset successfully");
        resetForgotFlow();
      } else {
        alert(res.data?.message || "Password reset failed");
      }
    } catch (err: any) {
      alert(err?.response?.data?.message || "Error setting password");
    } finally {
      setForgotLoading(false);
    }
  };

  const resetForgotFlow = () => {
    setForgotEmail("");
    setOtp("");
    setNewPassword("");
    setConfirmPassword("");
    setForgotStep("email");
    setIsForgotOpen(false);
  };

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-2rem)] md:min-h-[calc(100vh-3rem)] w-full overflow-hidden">
      {/* LEFT IMAGE */}
      <div className="md:w-1/2 w-full h-1/3 md:h-[calc(100vh-3rem)]">
        <img
          src="/images/farmers.png"
          alt="Farmers"
          className="w-full h-full object-cover"
        />
      </div>

      {/* RIGHT SIDE */}
      <div className="md:w-1/2 w-full flex items-center justify-center bg-white px-6 h-[calc(100vh-3rem)] overflow-hidden">
        <div className="w-full max-w-md flex flex-col justify-center h-full">
          <div className="flex justify-center mb-6">
            <img src="/images/logo.png" alt="Logo" className="h-60" />
          </div>

          {!isForgotOpen ? (
            <>
              <h2 className="text-2xl font-semibold text-center mb-6">
                Welcome Back!
              </h2>

              <form onSubmit={handleLogin} className="space-y-5">
                <input
                  type="email"
                  placeholder="Enter Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full border rounded-full px-4 py-3"
                />

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full border rounded-full px-4 py-3 pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => setIsForgotOpen(true)}
                    className="text-green-600 text-sm"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loginLoading}
                  className={`w-full bg-green-600 text-white py-3 rounded-full ${
                    loginLoading ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                >
                  {loginLoading ? "Logging in..." : "Login"}
                </button>
              </form>
            </>
          ) : (
            <>
              {forgotStep === "email" && (
                <form onSubmit={handleRequestOtp} className="space-y-5">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="text-sm text-gray-500"
                  >
                    ← Back to Login
                  </button>

                  <h2 className="text-xl text-center font-semibold">
                    Forgot Password
                  </h2>

                  <input
                    type="email"
                    placeholder="Enter Email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    required
                    className="w-full border rounded-full px-4 py-3"
                  />

                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className={`w-full bg-green-600 text-white py-3 rounded-full ${
                      forgotLoading ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  >
                    {forgotLoading ? "Sending..." : "Send OTP"}
                  </button>
                </form>
              )}

              {forgotStep === "otp" && (
                <form onSubmit={handleVerifyOtp} className="space-y-5">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="text-sm text-gray-500"
                  >
                    ← Back
                  </button>

                  <h2 className="text-xl text-center font-semibold">
                    Verify OTP
                  </h2>

                  <input
                    type="text"
                    placeholder="Enter OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                    className="w-full border rounded-full px-4 py-3"
                  />

                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className={`w-full bg-green-600 text-white py-3 rounded-full ${
                      forgotLoading ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  >
                    {forgotLoading ? "Verifying..." : "Verify OTP"}
                  </button>
                </form>
              )}

              {forgotStep === "setPassword" && (
                <form onSubmit={handleSetPassword} className="space-y-5">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="text-sm text-gray-500"
                  >
                    ← Back
                  </button>

                  <h2 className="text-xl text-center font-semibold">
                    Set New Password
                  </h2>

                  <input
                    type="password"
                    placeholder="New Password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    className="w-full border rounded-full px-4 py-3"
                  />

                  <input
                    type="password"
                    placeholder="Confirm Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="w-full border rounded-full px-4 py-3"
                  />

                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className={`w-full bg-green-600 text-white py-3 rounded-full ${
                      forgotLoading ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  >
                    {forgotLoading ? "Saving..." : "Reset Password"}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}