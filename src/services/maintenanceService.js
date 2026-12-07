import {
  doc,
  onSnapshot,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

import { db, auth } from "../firebase";

const maintenanceRef = doc(
  db,
  "settings",
  "maintenance"
);

// Real-time maintenance status
export function subscribeToMaintenance(
  callback,
  onError
) {
  return onSnapshot(
    maintenanceRef,
    (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();

        callback({
          enabled: data.enabled === true,
          message: data.message || "",
        });
      } else {
        callback({
          enabled: false,
          message: "",
        });
      }
    },
    (error) => {
      console.error("Maintenance listener:", error);

      if (typeof onError === "function") {
        onError(error);
      }
    }
  );
}

// Update maintenance status
export async function updateMaintenanceMode(
  enabled,
  message = ""
) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Administrator access required.");
  }

  await setDoc(maintenanceRef, {
    enabled: enabled === true,
    message: String(message || "").trim().slice(0, 500),
    updatedBy: user.uid,
    updatedAt: serverTimestamp(),
  });
}