import { openDB } from 'idb';

export const dbPromise = openDB("notes-db", 1, {
  upgrade(db) {
    if (!db.objectStoreNames.contains("notes")) {
      db.createObjectStore("notes", { keyPath: "id" });
    }
  },
});

export async function saveNote(note) {
  const db = await dbPromise;
  await db.put("notes", note);
}

export async function getAllNotes() {
  const db = await dbPromise;
  return await db.getAll("notes");
}

export async function getNoteById(id) {
  const db = await dbPromise;
  return await db.get("notes", id);
}

export async function deleteNote(id) {
  const db = await dbPromise;
  return await db.delete("notes", id);
}
