import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth, googleProvider } from "../firebase";
import { signInWithEmailAndPassword, signInWithPopup } from "firebase/auth";

export function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/Home");
    } catch (err) {
      alert(err.message);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      navigate("/Home");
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
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Your Ideas, Connected.</h2>
            <p className="text-gray-600 dark:text-gray-400">Collaborate, organize, and share your notes seamlessly.</p>
          </div>
        </div>

        {/* Right Login Form */}
        <div className="flex flex-col items-center justify-center w-full p-6">
          <div className="w-full max-w-sm">

            <div className="flex lg:hidden items-center gap-2 mb-10">
              <span className="material-symbols-outlined text-primary text-3xl">description</span>
              <span className="text-xl font-bold text-gray-900 dark:text-white">NoteShare</span>
            </div>

            <h1 className="text-gray-900 dark:text-white text-[32px] font-bold leading-tight pb-1">Welcome Back</h1>
            <p className="text-gray-600 dark:text-gray-400 pb-8">Log in to access your notes.</p>

            <form onSubmit={handleEmailLogin} className="space-y-6">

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

              <div>
                <div className="flex items-center justify-between pb-2">
                  <label className="text-gray-800 dark:text-gray-200 text-sm">Password</label>
                  <a className="text-primary text-sm hover:underline" href="#">Forgot Password?</a>
                </div>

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

              <button className="w-full bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary/90">
                Login
              </button>
            </form>

            {/* Google Login */}
            <button
              onClick={handleGoogleLogin}
              className="mt-4 w-full bg-red-500 text-white py-3 rounded-lg font-semibold hover:bg-red-600 flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined">account_circle</span>
              Login with Google
            </button>

            <p className="mt-10 text-center text-sm text-gray-500 dark:text-gray-400">
              Don't have an account?{" "}
              <Link to="/" className="text-primary font-semibold hover:text-primary/90">
                Sign Up
              </Link>
            </p>

          </div>
        </div>
      </div>
    </div>
  );
}
