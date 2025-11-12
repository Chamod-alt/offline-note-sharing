NoteShare — Offline/Online Notes App

*********Overview************

A React app with Firebase and IndexedDB to manage notes online and offline. Users can add, edit, delete, and view their notes even without internet. Offline notes are highlighted with a yellow background.


********Offline/Online Sync************

Offline: Notes saved to IndexedDB (isOffline: true) and displayed locally.

Online: Notes fetched from Firebase, merged with local offline notes. Duplicates are avoided. Offline notes sync to Firebase when online.



*******Data Storage****************

IndexedDB: saveNote, getAllNotes, deleteNote for local storage.

Firebase: Stores notes per user under notes/{userId}/{noteId}.


*******Features**************

Offline/Online synchronization

Dark/Light mode with global toggle

Fixed sidebar, responsive layout

Search and sort notes

CRUD operations
