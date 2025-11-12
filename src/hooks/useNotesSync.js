

import { useEffect } from "react";
import { ref, set, onValue } from "firebase/database";
import { db } from "../firebase";
import { saveNote, getAllNotes } from "../utils/indexedDB";

export default function useNotesSync(user) {
  useEffect(() => {
    if (!user) return;

    const notesRef = ref(db, `notes/${user.uid}`);

    // Local → Cloud
    const pushNotesToCloud = async () => {
      const localNotes = await getAllNotes();
      if (!localNotes.length) return;

      const updated = {};
      localNotes.forEach((n) => (updated[n.id] = n));
      await set(notesRef, updated);
    };

    // Cloud → Local
    const unsubscribe = onValue(notesRef, async (snapshot) => {
      const cloudNotes = snapshot.val();
      if (cloudNotes) {
        for (const id in cloudNotes) {
          await saveNote(cloudNotes[id]);
        }
      }
    });

    // Initial push
    pushNotesToCloud();

    // Sync when back online
    const handleOnline = () => {
      console.log("🔁 Back online — syncing notes...");
      pushNotesToCloud();
    };
    window.addEventListener("online", handleOnline);

    return () => {
      window.removeEventListener("online", handleOnline);
      unsubscribe();
    };
  }, [user]);
}


/*
import { useEffect } from "react";
import { ref, set, onValue } from "firebase/database";
import { db } from "../firebase";
import { saveNote, getAllNotes , getNoteById } from "../utils/indexedDB";

export default function useNotesSync(user) {
  useEffect(() => {
    if (!user) return;

    const notesRef = ref(db, `notes/${user.uid}`);

    // ✅ Local → Cloud sync when online
    async function pushNotesToCloud() {
      const localNotes = await getAllNotes();
      if (!localNotes.length) return;

      const updated = {};
      localNotes.forEach((n) => (updated[n.id] = n));
      await set(notesRef, updated);
    }

    // ✅ Cloud → Local sync (when data updates)
    onValue(notesRef, async (snapshot) => {
      const cloudNotes = snapshot.val();
      if (cloudNotes) {
        for (const id in cloudNotes) {
          await saveNote(cloudNotes[id]);
        }
      }
    });

    // ✅ Trigger initial push
    pushNotesToCloud();

    
    //  Detect when user goes from offline → online
    window.addEventListener("online", () => {
      console.log("🔁 Back online — syncing notes...");
      pushNotesToCloud();
    });

    // Cleanup event listener
    return () => window.removeEventListener("online", pushNotesToCloud);
  }, [user]);
}
*/



