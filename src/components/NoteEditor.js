

import { useState } from "react";
import { auth, db } from "../firebase";
import { ref, set } from "firebase/database";
import { saveNote as saveNoteLocal } from "../utils/indexedDB";

export default function NoteEditor({ onSave, initial }) {
  const [title, setTitle] = useState(initial?.title || "");
  const [content, setContent] = useState(initial?.content || "");

  const handleSave = async () => {
    const user = auth.currentUser;
    if (!user) {
      alert("Please log in first!");
      return;
    }

    const noteId = initial?.id ?? crypto.randomUUID();
    const noteData = {
      id: noteId,
      title,
      content,
      lastUpdated: Date.now(),
      userId: user.uid,
    };

    try {
      // 1️⃣ Save offline
      await saveNoteLocal(noteData);

      // 2️⃣ Save online if connected
      if (navigator.onLine) {
        await set(ref(db, `notes/${user.uid}/${noteId}`), noteData);
      }

      if (onSave) onSave(noteData);

      setTitle("");
      setContent("");
    } catch (err) {
      console.error(err);
      alert("Failed to save note!");
    }
  };

  return (
    <div className="p-4 flex flex-col gap-2 bg-white dark:bg-gray-900 rounded-lg shadow-md">
      <input
        className="border border-gray-300 dark:border-gray-700 rounded p-2 bg-background-light dark:bg-background-dark text-gray-900 dark:text-white"
        placeholder="Title..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <textarea
        className="border border-gray-300 dark:border-gray-700 rounded p-2 h-40 bg-background-light dark:bg-background-dark text-gray-900 dark:text-white"
        placeholder="Write your note..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />
      <button
        onClick={handleSave}
        className="bg-primary text-white py-2 rounded font-semibold hover:bg-primary/90"
      >
        Save
      </button>
    </div>
  );
}




