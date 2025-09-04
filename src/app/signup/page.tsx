"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/superbase-client";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [loading, setLoading] = useState(false);

  // Password validation
  const validatePassword = (pwd: string) => {
    if (pwd.length < 8) {
      return "Password must be at least 8 characters long.";
    }
    if (!/[0-9]/.test(pwd)) {
      return "Password must include at least one number.";
    }
    if (!/[A-Z]/.test(pwd)) {
      return "Password must include at least one uppercase letter.";
    }
    return "";
  };

  const signUpWithEmail = async () => {
    setErrorMessage("");
    setSuccessMessage("");
    setLoading(true);

    const pwdError = validatePassword(password);
    if (pwdError) {
      setPasswordError(pwdError);
      setLoading(false);
      return;
    }
    setPasswordError("");

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: email.split("@")[0] },
      },
    });
    console.log(data, error);

    if (error) {
      setErrorMessage(error.message);
    } else {
      if (data.session) {
        // User is logged in immediately
        setSuccessMessage("🎉 Signup successful! Redirecting...");
        setTimeout(() => router.push("/"), 1500);
      } else {
        // Email confirmation is required
        setSuccessMessage(
          "✅ Signup successful! Please check your email to confirm your account."
        );
      }
    }
    setLoading(false);
  };

  const signUpWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) setErrorMessage(error.message);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md bg-white shadow-lg rounded-2xl p-8 text-black">
        <h1 className="text-3xl font-bold text-center mb-6">Sign Up</h1>

        {errorMessage && (
          <p className="text-red-500 text-sm mb-3">{errorMessage}</p>
        )}
        {successMessage && (
          <p className="text-green-600 text-sm mb-3">{successMessage}</p>
        )}

        <input
          type="email"
          placeholder="Email"
          className="w-full border px-4 py-3 rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-green-500 placeholder-black text-black"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            className={`w-full border px-4 py-3 rounded-lg mb-1 focus:outline-none focus:ring-2 focus:ring-green-500 placeholder-black text-black ${
              passwordError ? "border-red-500" : ""
            }`}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-3 text-sm text-gray-600 hover:text-black"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        {passwordError && (
          <p className="text-red-500 text-sm mb-3">{passwordError}</p>
        )}

        <button
          onClick={signUpWithEmail}
          disabled={loading}
          className="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
        >
          {loading ? "Signing up..." : "Sign Up"}
        </button>

        <div className="flex items-center my-4">
          <hr className="flex-1 border-gray-300" />
          <span className="px-2 text-black text-sm">OR</span>
          <hr className="flex-1 border-gray-300" />
        </div>

        <button
          onClick={signUpWithGoogle}
          className="w-full py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
        >
          Continue with Google
        </button>
      </div>
    </div>
  );
}
