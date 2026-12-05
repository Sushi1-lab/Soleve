import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
  signOut,
} from "firebase/auth";

import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "../firebase";

const AuthContext = createContext(null);

const ADMIN_UID = import.meta.env.VITE_ADMIN_UID;

async function ensureUserProfile(user) {
  const userRef = doc(db, "users", user.uid);

  const snapshot = await getDoc(userRef);

  if (snapshot.exists()) {
    return snapshot.data();
  }

  const profile = {
    fullName: user.displayName || "",
    email: user.email,
    role:
      user.uid === ADMIN_UID
        ? "admin"
        : "customer",
    createdAt: serverTimestamp(),
  };

  await setDoc(userRef, profile);

  return profile;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  const isAdmin = Boolean(
    user && ADMIN_UID && user.uid === ADMIN_UID
  );

  useEffect(() => {
    let active = true;
    let version = 0;

    const unsubscribe = onAuthStateChanged(
      auth,
      async (currentUser) => {
        const currentVersion = ++version;

        setUser(currentUser);
        setProfile(null);
        setProfileError("");
        setLoading(true);

        try {
          if (currentUser) {
            const data =
              await ensureUserProfile(currentUser);

            if (
              active &&
              currentVersion === version
            ) {
              setProfile(data);
            }
          }
        } catch (error) {
          console.error("Profile error:", error);

          if (
            active &&
            currentVersion === version
          ) {
            setProfileError(
              "Unable to load your account profile."
            );
          }
        } finally {
          if (
            active &&
            currentVersion === version
          ) {
            setLoading(false);
          }
        }
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  async function register(fullName, email, password) {
    const credential =
      await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

    await updateProfile(credential.user, {
      displayName: fullName,
    });

    const userRef = doc(
      db,
      "users",
      credential.user.uid
    );

    // Update the name if the auth listener
    // already created the profile.
    await ensureUserProfile(credential.user);

    await setDoc(
      userRef,
      { fullName },
      { merge: true }
    );

    setProfile((previous) => ({
      ...previous,
      fullName,
      email: credential.user.email,
      role: "customer",
    }));

    return credential.user;
  }

  async function login(email, password) {
    const credential =
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

    return credential.user;
  }

  async function resetPassword(email) {
    await sendPasswordResetEmail(auth, email);
  }

  async function logout() {
    await signOut(auth);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        profileError,
        isAdmin,
        register,
        login,
        logout,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider."
    );
  }

  return context;
}

export default AuthContext;