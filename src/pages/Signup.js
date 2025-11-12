import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { ref, set } from "firebase/database";

export function SignupPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();

    try {
      // 🔹 Create user with Firebase Authentication
      const userCred = await createUserWithEmailAndPassword(auth, email, password);

      // 🔹 Update Firebase Authentication profile (add full name)
      await updateProfile(userCred.user, { displayName: fullName });

      // 🔹 Save user details to Realtime Database
      await set(ref(db, `users/${userCred.user.uid}`), {
        fullName: fullName,
        email: email,
        createdAt: new Date().toISOString(),
      });

      alert("Signup successful!");
      navigate("/Login"); // redirect after signup
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="bg-background-light dark:bg-background-dark font-display text-gray-800 dark:text-gray-200 min-h-screen flex items-center justify-center p-4">
      <div className="w-full lg:grid lg:grid-cols-2 max-w-5xl">

        {/* Left Branding */}
        <div className="hidden lg:flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-900/50 p-10 relative">
          <div className="absolute top-8 left-8 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-3xl">description</span>
            <span className="text-xl font-bold text-gray-900 dark:text-white">NoteShare</span>
          </div>

          <div className="w-full max-w-md text-center">
            <img
              className="w-full h-auto object-cover rounded-xl mb-8"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCUXQtxe2H_Rb9Q13Hvpt15zX4KKlmAq8m2OFdrUJQjhj70_2kSX1Jdl-_A96yIjqxnhXzjo_Nm0J80Y5TR6g3Cto4RMHFlRwBNwHS6Z5dboViYhl3UbhfdatOZ96Hx98rHn9ChWxoTiZi8YwrjjC6inyQ4OgykpYbXrVYUWhL-gv4g23wu4TdCQNIaL4Dlt540RD28yjCsBuAMZNPhwbyi7qBSs-UPlQk9tIAmfYInA86sDntIlnEvQvZFP2rN2AYI_WypPEmvevk4"
            />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Join NoteShare</h2>
            <p className="text-gray-600 dark:text-gray-400">Create an account to start your journey.</p>
          </div>
        </div>

        {/* Right Signup Form */}
        <div className="flex flex-col items-center justify-center w-full p-6">
          <div className="w-full max-w-sm">

            <div className="flex lg:hidden items-center gap-2 mb-10">
              <span className="material-symbols-outlined text-primary text-3xl">description</span>
              <span className="text-xl font-bold text-gray-900 dark:text-white">NoteShare</span>
            </div>

            <h1 className="text-gray-900 dark:text-white text-[32px] font-bold leading-tight pb-1">
              Create Account
            </h1>

            <form onSubmit={handleSignup} className="space-y-6">

              {/* Full Name */}
              <div className="flex flex-col">
                <label className="text-gray-800 dark:text-gray-200 text-sm pb-2">Full Name</label>
                <input
                  type="text"
                  placeholder="John Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="form-input w-full rounded-lg h-12 px-4 border border-gray-300 dark:border-gray-700 bg-background-light dark:bg-background-dark"
                />
              </div>

              {/* Email */}
              <div className="flex flex-col">
                <label className="text-gray-800 dark:text-gray-200 text-sm pb-2">Email Address</label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-input w-full rounded-lg h-12 px-4 border border-gray-300 dark:border-gray-700 bg-background-light dark:bg-background-dark"
                />
              </div>

              {/* Password */}
              <div>
                <label className="text-gray-800 dark:text-gray-200 text-sm pb-2">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="form-input w-full h-12 rounded-lg px-4 pr-10 border border-gray-300 dark:border-gray-700 bg-background-light dark:bg-background-dark"
                  />

                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 flex items-center px-3"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <span className="material-symbols-outlined">
                      {showPassword ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>
              </div>

              {/* Signup Button */}
              <button
                type="submit"
                className="w-full bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary/90"
              >
                Sign Up
              </button>
            </form>

            <p className="mt-10 text-center text-sm text-gray-500 dark:text-gray-400">
              Already have an account?{" "}
              <Link to="/login" className="text-primary font-semibold hover:text-primary/90">
                Login
              </Link>
            </p>

          </div>
        </div>
      </div>
    </div>
  );
}
