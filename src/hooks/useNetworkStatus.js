
import { useEffect, useState } from "react";
import { ref, onValue } from "firebase/database";
import { db } from "../firebase";

export default function useRealOnlineStatus() {
  const [online, setOnline] = useState(false);

  useEffect(() => {
    const checkFirebase = () => {
      const connectedRef = ref(db, ".info/connected");
      onValue(connectedRef, (snap) => {
        if (snap.val() === true) {
          setOnline(true);
        } else {
          setOnline(false);
        }
      });
    };

    window.addEventListener("online", checkFirebase);
    window.addEventListener("offline", () => setOnline(false));

    checkFirebase();

    return () => {
      window.removeEventListener("online", checkFirebase);
      window.removeEventListener("offline", () => setOnline(false));
    };
  }, []);

  return online;
}



/*
import { useEffect, useState } from "react";

export default function useNetworkStatus() {
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);

    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);

    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  return online;
}
*/