// src/pages/SharedNotesPage.jsx
import { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { ref, onValue, set, remove, push } from "firebase/database";
import Sidebar from "../components/Sidebar";
import { getAllNotes, saveNote, deleteNote as deleteOfflineNote } from "../utils/indexedDB";
import NoteEditor from "../components/NoteEditor";
import useNetworkStatus from "../hooks/useNetworkStatus";
import { useTheme } from "../context/ThemeContext";

const BASE_APP_URL = "https://yourapp.com"; 

const SCROLL_CONTAINER_CLASS = 'max-h-32 overflow-y-auto'; 

export default function SharedNotesPage() {
  const [userId, setUserId] = useState(null);
  const [notes, setNotes] = useState([]);
  const [editNote, setEditNote] = useState(null);
  const [view, setView] = useState("grid"); // grid or list
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("date-desc");
  
  // 
  // const [expandedNoteId, setExpandedNoteId] = useState(null); 

  const { darkMode } = useTheme(); 
  const online = useNetworkStatus();

  // Get logged-in user
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((u) => {
      if (u) setUserId(u.uid);
    });
    return () => unsubscribe();
  }, []);

  // --- Utility Functions (for IndexedDB and Firebase loading) ---

  const loadOfflineNotes = async (currentUserId) => {
    if (!currentUserId) return;
    const allOfflineNotes = await getAllNotes();
    const userOfflineNotes = (allOfflineNotes || [])
      .filter((note) => note.userId === currentUserId)
      .map((note) => ({ ...note, isOffline: true }));
    setNotes(userOfflineNotes);
    return userOfflineNotes;
  };

  useEffect(() => {
    loadOfflineNotes(userId);
  }, [userId]);

  useEffect(() => {
    if (!userId || !online) return;
    const notesRef = ref(db, `notes/${userId}`);
    const unsubscribe = onValue(notesRef, (snapshot) => {
      loadOfflineNotes(userId); 
    });
    return () => unsubscribe();
  }, [userId, online]);


  // --- CRUD Operations ---

  const handleSave = async (note) => {
    const timestamp = Date.now();
    const newNote = { ...note, lastUpdated: timestamp, userId };

    if (online) {
      const noteRef = note.id
        ? ref(db, `notes/${userId}/${note.id}`)
        : ref(db, `notes/${userId}/${push(ref(db, 'notes')).key}`);
      await set(noteRef, { title: newNote.title, content: newNote.content, lastUpdated: newNote.lastUpdated, sharedLink: newNote.sharedLink || null });
    }

    await saveNote(newNote);
    setEditNote(null);
    await loadOfflineNotes(userId); 
  };

  const handleDelete = async (note) => {
    if (online && !note.isOffline) {
      await remove(ref(db, `notes/${userId}/${note.id}`));
      if (note.sharedLink) {
          await remove(ref(db, `public_notes/${note.id}`));
      }
    }
    await deleteOfflineNote(note.id);
    await loadOfflineNotes(userId); 
  };

  // --- Share Functionality ---
  const handleShare = async (note) => {
    if (!online) {
        alert("You must be online to share a note.");
        return;
    }
    
    const noteId = note.id || push(ref(db, 'notes')).key; 
    const publicNoteRef = ref(db, `public_notes/${noteId}`);
    
    await set(publicNoteRef, { 
        title: note.title, 
        content: note.content, 
        lastUpdated: note.lastUpdated 
    });

    const sharedLink = `${BASE_APP_URL}/note/${noteId}`;
    const updatedNote = { ...note, id: noteId, sharedLink };
    await handleSave(updatedNote); 
    
    alert(`Note shared successfully! Link copied to clipboard: ${sharedLink}`);
    navigator.clipboard.writeText(sharedLink);
  };


  // Filter + sort notes
  const filteredNotes = notes
    .filter((n) => n.userId === userId) 
    .filter((n) => n.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sort === "date-desc") return b.lastUpdated - a.lastUpdated;
      if (sort === "date-asc") return a.lastUpdated - b.lastUpdated;
      if (sort === "title-asc") return a.title.localeCompare(b.title);
      if (sort === "title-desc") return b.title.localeCompare(a.title);
      return 0;
    });

  if (!userId) return <p className="p-4">Please log in to view notes.</p>;
  if (!notes.length && !online) return <p className="p-4">No notes yet. Check your connection or add a note.</p>;
  if (!notes.length && online) return <p className="p-4">No offline notes available. Add a new note.</p>;

  // See More/Less toggle function 

  return (
    <div className={`flex h-screen ${darkMode ? "bg-gray-800 text-gray-100" : "bg-white text-gray-900"}`}>
      <Sidebar />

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
              My Notes
            </p>
            {/* ... (View and Status buttons remain the same) ... */}
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  online ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                }`}
              >
                {online ? "You are online" : "You are offline. Refresh"}
              </span>
              <button
                className={`p-2 rounded-lg transition-colors ${
                  darkMode ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
                onClick={() => setView("grid")}
              >
                <span className="material-symbols-outlined">grid_view</span>
              </button>
              <button
                className={`p-2 rounded-lg transition-colors ${
                  darkMode ? "text-gray-500 hover:bg-gray-700 hover:text-gray-300" : "text-gray-400 hover:bg-gray-200 hover:text-gray-700"
                }`}
                onClick={() => setView("list")}
              >
                <span className="material-symbols-outlined">view_list</span>
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-col md:flex-row gap-4 items-center">
            <div className="flex-grow w-full md:w-auto">
              <input
                type="text"
                placeholder="Search notes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={`w-full md:min-w-[300px] px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-primary/50 ${
                  darkMode ? "border-gray-700 bg-gray-700 text-gray-100" : "border-gray-300 bg-white text-gray-900"
                }`}
              />
            </div>
            <div className="flex w-full md:w-auto md:max-w-[200px]">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-primary/50 ${
                  darkMode ? "border-gray-700 bg-gray-700 text-gray-100" : "border-gray-300 bg-white text-gray-900"
                }`}
              >
                <option value="date-desc">Date (Newest)</option>
                <option value="date-asc">Date (Oldest)</option>
                <option value="title-asc">Title (A-Z)</option>
                <option value="title-desc">Title (Z-A)</option>
              </select>
            </div>
          </div>

          <div className="mt-4">
            <button
              onClick={() => setEditNote({})}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 font-semibold transition-colors"
            >
              + Add Note
            </button>
          </div>

          {editNote && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className={`rounded-lg shadow-lg p-6 w-full max-w-md ${darkMode ? "bg-gray-900 text-white" : "bg-white text-gray-900"}`}>
                <NoteEditor initial={editNote} onSave={handleSave} />
                <button
                  className={`mt-4 px-4 py-2 rounded transition-colors ${
                    darkMode ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-300 text-gray-800 hover:bg-gray-400"
                  }`}
                  onClick={() => setEditNote(null)}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div
            className={`mt-8 grid gap-6 ${
              view === "grid"
                ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                : "grid-cols-1"
            }`}
          >
            {filteredNotes.map((n) => {
                const textColorClass = n.isOffline
                    ? (darkMode ? "text-yellow-100" : "text-gray-700")
                    : (darkMode ? "text-gray-300" : "text-gray-600");
                
                return (
                  <div
                    key={n.id}
                    className={`flex flex-col rounded-xl shadow-sm hover:shadow-lg transition-shadow duration-300 border p-5 ${
                      n.isOffline
                        ? (darkMode ? "bg-yellow-800 border-yellow-700 text-white" : "bg-yellow-100 border-yellow-300 text-gray-900")
                        : (darkMode ? "bg-gray-700 border-gray-600 text-gray-200" : "bg-gray-100 border-gray-300 text-gray-900")
                    }`}
                  >
                    <div className="flex-grow">
                      <h3 className="text-lg font-bold leading-tight tracking-[-0.015em]">
                        {n.title}
                      </h3>
                      
                      {/*  Note content container with fixed height and scroll bar */}
                      <div className={`mt-2 text-sm leading-relaxed whitespace-pre-wrap ${textColorClass} ${SCROLL_CONTAINER_CLASS}`}>
                          <p>{n.content}</p>
                      </div>
                      
                      {/*  See More / See Less Button */}
                    </div>
                    
                    {n.sharedLink && (
                        <div className="mt-2 text-xs text-blue-600 dark:text-blue-400 truncate">
                            Shared: <a href={n.sharedLink} target="_blank" rel="noopener noreferrer" className="hover:underline">{n.sharedLink.replace(BASE_APP_URL, '...')}</a>
                        </div>
                    )}

                    <div className="mt-4 flex justify-between items-center">
                      <p className={`text-xs ${
                        n.isOffline 
                          ? (darkMode ? "text-yellow-200" : "text-gray-500") 
                          : (darkMode ? "text-gray-400" : "text-gray-500")
                      }`}>
                        {new Date(n.lastUpdated).toLocaleDateString()}
                      </p>
                      <div className="flex items-center gap-2">
                        
                        <button
                            className={`p-1.5 rounded-full transition-colors ${
                                darkMode 
                                  ? "hover:bg-blue-900/50 text-blue-300 hover:text-blue-400" 
                                  : "hover:bg-blue-100 text-blue-500 hover:text-blue-700"
                              }`}
                            onClick={() => handleShare(n)}
                            title={n.sharedLink ? "Note already shared" : "Share Note"}
                            disabled={n.sharedLink !== undefined && n.sharedLink !== null}
                        >
                            <span className="material-symbols-outlined text-base">share</span>
                        </button>

                        <button
                          className={`p-1.5 rounded-full transition-colors ${
                            darkMode 
                              ? "hover:bg-gray-600 text-gray-300 hover:text-white" 
                              : "hover:bg-gray-100 text-gray-500 hover:text-gray-800"
                          }`}
                          onClick={() => setEditNote(n)}
                        >
                          <span className="material-symbols-outlined text-base">edit</span>
                        </button>
                        <button
                          className={`p-1.5 rounded-full transition-colors ${
                            darkMode 
                              ? "hover:bg-red-900/50 text-gray-300 hover:text-red-400" 
                              : "hover:bg-red-100 text-gray-500 hover:text-red-600"
                          }`}
                          onClick={() => handleDelete(n)}
                        >
                          <span className="material-symbols-outlined text-base">delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
              )})}
          </div>
        </div>
      </main>
    </div>
  );
}


/*
// src/pages/SharedNotesPage.jsx (MODIFIED with Dark/Light Mode)
import { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { ref, onValue, set, remove, push } from "firebase/database";
import Sidebar from "../components/Sidebar";
import { getAllNotes, saveNote, deleteNote as deleteOfflineNote } from "../utils/indexedDB";
import NoteEditor from "../components/NoteEditor";
import useNetworkStatus from "../hooks/useNetworkStatus";
//  Import useTheme
import { useTheme } from "../context/ThemeContext";

export default function SharedNotesPage() {
  const [userId, setUserId] = useState(null);
  const [notes, setNotes] = useState([]);
  const [editNote, setEditNote] = useState(null);
  const [view, setView] = useState("grid"); // grid or list
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("date-desc");

  // Get darkMode state
  const { darkMode } = useTheme();

  const online = useNetworkStatus();

  // Get logged-in user
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((u) => {
      if (u) setUserId(u.uid);
    });
    return () => unsubscribe();
  }, []);

  // Load offline notes for logged-in user only (from IndexedDB)
  const loadOfflineNotes = async (currentUserId) => {
    if (!currentUserId) return;
    const allOfflineNotes = await getAllNotes();
    const userOfflineNotes = (allOfflineNotes || [])
      .filter((note) => note.userId === currentUserId) // only user's notes
      .map((note) => ({ ...note, isOffline: true }));
    setNotes(userOfflineNotes);
    return userOfflineNotes;
  };

  useEffect(() => {
    loadOfflineNotes(userId);
  }, [userId]);

  // Load online notes from Firebase (Modified to show only IndexedDB notes)
  useEffect(() => {
    if (!userId || !online) return;

    const notesRef = ref(db, `notes/${userId}`);
    const unsubscribe = onValue(notesRef, (snapshot) => {
      loadOfflineNotes(userId);
    });

    return () => unsubscribe();
  }, [userId, online]);


  // Save note (online/offline)
  const handleSave = async (note) => {
    const timestamp = Date.now();
    const newNote = { ...note, lastUpdated: timestamp, userId };

    if (online) {
      const noteRef = note.id
        ? ref(db, `notes/${userId}/${note.id}`)
        : ref(db, `notes/${userId}/${push(ref(db, 'notes')).key}`);
      await set(noteRef, { title: newNote.title, content: newNote.content, lastUpdated: newNote.lastUpdated });
    }

    await saveNote(newNote);
    setEditNote(null);
    await loadOfflineNotes(userId);
  };

  // Delete note (online/offline)
  const handleDelete = async (note) => {
    if (online && !note.isOffline) {
      await remove(ref(db, `notes/${userId}/${note.id}`));
    }
    await deleteOfflineNote(note.id);
    await loadOfflineNotes(userId);
  };

  // Filter + sort notes
  const filteredNotes = notes
    .filter((n) => n.userId === userId) // only logged-in user's notes
    .filter((n) => n.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sort === "date-desc") return b.lastUpdated - a.lastUpdated;
      if (sort === "date-asc") return a.lastUpdated - b.lastUpdated;
      if (sort === "title-asc") return a.title.localeCompare(b.title);
      if (sort === "title-desc") return b.title.localeCompare(a.title);
      return 0;
    });

  if (!userId) return <p className="p-4">Please log in to view notes.</p>;
  if (!notes.length && !online) return <p className="p-4">No notes yet. Check your connection or add a note.</p>;
  if (!notes.length && online) return <p className="p-4">No offline notes available. Add a new note.</p>;

  return (
    //  Apply dynamic background and text color to the main wrapper
    <div className={`flex h-screen ${darkMode ? "bg-gray-800 text-gray-100" : "bg-white text-gray-900"}`}>
      <Sidebar />

      <main className="flex-1 p-8">
        <div className="mx-auto max-w-7xl">

          <div className="flex flex-wrap justify-between gap-3 items-center">
           
            <p className="text-4xl font-black leading-tight tracking-[-0.033em] min-w-72">
              My Notes
            </p>
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  online ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                }`}
              >
                {online ? "You are online" : "You are offline. Refresh"}
              </span>
              <button
                //  Adjusted view toggle button colors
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
                // Adjusted view toggle button colors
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

          <div className="mt-6 flex flex-col md:flex-row gap-4 items-center">
            <div className="flex-grow w-full md:w-auto">
              <input
                type="text"
                placeholder="Search notes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                // Adjusted input field styles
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
                //  Adjusted select field styles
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

          <div className="mt-4">
            <button
              onClick={() => setEditNote({})}
              // Button color remains fixed as green (accent)
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 font-semibold transition-colors"
            >
              + Add Note
            </button>
          </div>

          {editNote && (
            // Adjusted Note Editor Modal background and container
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className={`rounded-lg shadow-lg p-6 w-full max-w-md ${darkMode ? "bg-gray-900 text-white" : "bg-white text-gray-900"}`}>
                <NoteEditor initial={editNote} onSave={handleSave} />
                <button
                  //  Adjusted Cancel button styles
                  className={`mt-4 px-4 py-2 rounded transition-colors ${
                    darkMode 
                      ? "bg-gray-700 text-gray-300 hover:bg-gray-600" 
                      : "bg-gray-300 text-gray-800 hover:bg-gray-400"
                  }`}
                  onClick={() => setEditNote(null)}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div
            className={`mt-8 grid gap-6 ${
              view === "grid"
                ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                : "grid-cols-1"
            }`}
          >
            {filteredNotes.map((n) => (
              <div
                key={n.id}
                className={`flex flex-col rounded-xl shadow-sm hover:shadow-lg transition-shadow duration-300 border p-5 ${
                  //  Adjusted Offline/Online Note Card Styles
                  n.isOffline
                    ? (darkMode ? "bg-yellow-800 border-yellow-700 text-white" : "bg-yellow-100 border-yellow-300 text-gray-900")
                    : (darkMode ? "bg-gray-700 border-gray-600 text-gray-200" : "bg-gray-100 border-gray-300 text-gray-900")
                }`}
              >
                <div className="flex-grow">
                  
                  <h3 className="text-lg font-bold leading-tight tracking-[-0.015em]">
                    {n.title}
                  </h3>
                 
                  <p className={`mt-2 text-sm leading-relaxed ${
                    n.isOffline
                      ? (darkMode ? "text-yellow-100" : "text-gray-700")
                      : (darkMode ? "text-gray-300" : "text-gray-600")
                  }`}>
                    {n.content.slice(0, 100)}
                  </p>
                </div>
                <div className="mt-4 flex justify-between items-center">
                 
                  <p className={`text-xs ${
                    n.isOffline 
                      ? (darkMode ? "text-yellow-200" : "text-gray-500") 
                      : (darkMode ? "text-gray-400" : "text-gray-500")
                  }`}>
                    {new Date(n.lastUpdated).toLocaleDateString()}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      //  Adjusted Edit button colors
                      className={`p-1.5 rounded-full transition-colors ${
                        darkMode 
                          ? "hover:bg-gray-600 text-gray-300 hover:text-white" 
                          : "hover:bg-gray-100 text-gray-500 hover:text-gray-800"
                      }`}
                      onClick={() => setEditNote(n)}
                    >
                      <span className="material-symbols-outlined text-base">edit</span>
                    </button>
                    <button
                      //  Adjusted Delete button colors
                      className={`p-1.5 rounded-full transition-colors ${
                        darkMode 
                          ? "hover:bg-red-900/50 text-gray-300 hover:text-red-400" 
                          : "hover:bg-red-100 text-gray-500 hover:text-red-600"
                      }`}
                      onClick={() => handleDelete(n)}
                    >
                      <span className="material-symbols-outlined text-base">delete</span>
                    </button>


                    
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

*/















