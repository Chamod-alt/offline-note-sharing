import React from "react";
import { auth } from "../firebase";
import { useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";


export default function Sidebar({ noteId }) {
  const { darkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await auth.signOut();
    navigate("/login");
  };

  // The active state needs to use fixed colors (e.g., indigo) that contrast well 
  // with both light and dark modes, regardless of the sidebar's overall color.
  const isActive = (path) =>
    location.pathname === path
      ? "bg-indigo-600 text-white shadow-md" 
      : "hover:bg-gray-200 dark:hover:bg-gray-700"; // Removed explicit text-colors here

  return (
   

    <aside 
  className={`fixed top-0 left-0 h-screen w-64 flex flex-col justify-between p-6 shadow-2xl transition-colors duration-300 z-10 ${
    darkMode ? "bg-gray-900 text-gray-200" : "bg-gray-100 text-gray-800"
  }`}
>

     {/*
    <aside 
      className={`w-64 flex flex-col justify-between p-6 h-screen shadow-2xl transition-colors duration-300 ${
        darkMode ? "bg-gray-900 text-gray-200" : "bg-gray-100 text-gray-800"
      }`}
    >
    */}

      {/* App title */}
      <div>
        {/* Title text color follows the parent aside's text color */}
        <h1 className="text-2xl font-bold mb-8">
          NoteShare
        </h1>

        {/* Navigation */}
        <nav className="flex flex-col gap-3">
          <button
            className={`text-left p-2 rounded transition-all duration-200 font-medium ${isActive(
              "/home"
            )}`}
            onClick={() => navigate("/home")}
          >
             Home
          </button>

          <button
            className={`text-left p-2 rounded transition-all duration-200 font-medium ${isActive(
              "/sharedNotes"
            )}`}
            onClick={() => navigate("/sharedNotes")}
          >
             Shared Notes
          </button>

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="text-left p-2 rounded transition-all duration-200 font-medium"
          >
            {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
          </button>
        </nav>
      </div>

      {/* Logout button */}
      <button
        className="bg-red-600 text-white py-2 rounded hover:bg-red-700 transition-all duration-200 font-semibold shadow-lg"
        onClick={handleLogout}
      >
         Logout
      </button>
    </aside>
  );
}


