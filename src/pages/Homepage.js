// src/pages/Home.jsx (MODIFIED TO READ-ONLY WITH DARK/LIGHT MODE)
import { useEffect, useState } from "react";
import { getAllNotes } from "../utils/indexedDB"; 
import useNotesSync from "../hooks/useNotesSync"; 
import useNetworkStatus from "../hooks/useNetworkStatus";
import { auth } from "../firebase";
import Sidebar from "../components/Sidebar";
import { useTheme } from "../context/ThemeContext";


export default function Home() {
  const [notes, setNotes] = useState([]);
  const [view, setView] = useState("grid"); // grid or list
  const [user, setUser] = useState(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("date-desc");

  const { darkMode } = useTheme(); 

  // Scrollbar class added here
  const SCROLL_CONTAINER_CLASS = 'max-h-32 overflow-y-auto whitespace-pre-wrap'; // Added whitespace-pre-wrap for formatting

  //sidebar location
  const [currentView, setCurrentView] = useState("home");

  const online = useNetworkStatus();

  // Auth listener
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((u) => setUser(u));
    return () => unsubscribe();
  }, []);

  // Sync notes with Firebase (kept for data consistency, can be removed if strictly read-only local)
  useNotesSync(user);

  // Load notes from IndexedDB
  useEffect(() => {
    loadNotes();
  }, []);

  async function loadNotes() {
    const n = await getAllNotes();
    setNotes(n);
  }

  // Filter + sort notes
  const filteredNotes = notes
    .filter((n) => n.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sort === "date-desc") return b.lastUpdated - a.lastUpdated;
      if (sort === "date-asc") return a.lastUpdated - b.lastUpdated;
      if (sort === "title-asc") return a.title.localeCompare(b.title);
      if (sort === "title-desc") return b.title.localeCompare(a.title);
      return 0;
    });

  return (
    // Apply dark mode background and text colors to the entire wrapper
    <div className={`flex h-screen ${darkMode ? "bg-gray-800 text-gray-100" : "bg-white text-gray-900"}`}>
      <Sidebar onViewChange={setCurrentView} />
      
      {/*<main className="flex-1 p-8">*/}
       <main
        className={`flex-1 ml-64 p-6 overflow-auto min-h-screen transition-colors duration-300 ${
          darkMode
            ? "bg-gray-900 text-gray-100"
            : "bg-white text-gray-900"
        }`}
      >
        <div className="mx-auto max-w-7xl">
          
          <div className="flex flex-wrap justify-between gap-3 items-center">
            <p className="text-4xl font-black leading-tight tracking-[-0.033em] min-w-72">
              Notes 
            </p>
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  online
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {online ? "You are online" : "You are offline. Refresh"}
              </span>
              <button
                className={`p-2 rounded-lg transition-colors ${
                  darkMode 
                    ? "bg-gray-700 text-gray-300 hover:bg-gray-600" 
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
                onClick={() => setView("grid")}
              >
                <span className="material-symbols-outlined">grid_view</span>
              </button>
              <button
                className={`p-2 rounded-lg transition-colors ${
                  darkMode 
                    ? "text-gray-500 hover:bg-gray-700 hover:text-gray-300" 
                    : "text-gray-400 hover:bg-gray-200 hover:text-gray-700"
                }`}
                onClick={() => setView("list")}
              >
                <span className="material-symbols-outlined">view_list</span>
              </button>
            </div>
          </div>

          {/* Search + Sort */}
          <div className="mt-6 flex flex-col md:flex-row gap-4 items-center">
            <div className="flex-grow w-full md:w-auto">
              <input
                type="text"
                placeholder="Search notes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={`w-full md:min-w-[300px] px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-primary/50 ${
                  darkMode 
                    ? "border-gray-700 bg-gray-700 text-gray-100" 
                    : "border-gray-300 bg-white text-gray-900"
                }`}
              />
            </div>
            <div className="flex w-full md:w-auto md:max-w-[200px]">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-primary/50 ${
                  darkMode 
                    ? "border-gray-700 bg-gray-700 text-gray-100" 
                    : "border-gray-300 bg-white text-gray-900"
                }`}
              >
                <option value="date-desc">Date (Newest)</option>
                <option value="date-asc">Date (Oldest)</option>
                <option value="title-asc">Title (A-Z)</option>
                <option value="title-desc">Title (Z-A)</option>
              </select>
            </div>
          </div>

          {/* Notes Grid/List */}
          <div
            className={`mt-8 grid gap-6 ${
              view === "grid"
                ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                : "grid-cols-1"
            }`}
          >
            {filteredNotes.length > 0 ? (
              filteredNotes.map((n) => (
                <div
                  key={n.id}
                  className={`flex flex-col rounded-xl shadow-sm hover:shadow-lg transition-shadow duration-300 border ${
                    darkMode 
                      ? "bg-gray-700 border-gray-600" 
                      : "bg-white border-gray-300"
                  }`}
                >
                  <div className="p-5 flex-grow">
                    <h3 className={`text-lg font-bold leading-tight tracking-[-0.015em] ${darkMode ? "text-white" : "text-gray-900"}`}>
                      {n.title}
                    </h3>
                    
                    {/* 💡 Applied SCROLL_CONTAINER_CLASS to the content paragraph */}
                    <p className={`mt-2 text-sm leading-relaxed ${darkMode ? "text-gray-300" : "text-gray-600"} ${SCROLL_CONTAINER_CLASS}`}>
                      {n.content}
                    </p>
                  </div>
                  
                  <div className={`p-5 flex justify-between items-center ${darkMode ? "border-t border-gray-600" : "border-t border-gray-200"}`}>
                    <p className={`text-xs ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
                      {new Date(n.lastUpdated).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-1 sm:col-span-2 lg:col-span-3 xl:col-span-4 mt-16 flex flex-col items-center justify-center text-center p-8">
                <span className={`material-symbols-outlined text-7xl ${darkMode ? "text-gray-600" : "text-gray-300"}`}>
                  upcoming
                </span>
                <h3 className="mt-4 text-xl font-bold text-gray-800 dark:text-gray-200">
                  No notes available
                </h3>
                <p className={`mt-2 text-base ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
                  Notes will appear here once added elsewhere.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}