import React, { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";
import { collection, query, where, getDocs } from "firebase/firestore";
import { setDeviceExcludedFromAnalytics } from "../utils/analytics";

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [adminLoading, setAdminLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setAdminLoading(true);
        setCurrentUser(user);
        try {
          const adminsRef = collection(db, "admins");
          const q = query(adminsRef, where("email", "==", user.email), where("isActive", "==", true));
          const querySnapshot = await getDocs(q);
          const adminFlag = !querySnapshot.empty;
          setIsAdmin(adminFlag);
          if (adminFlag) {
            // Automatycznie wyklucz każde urządzenie/przeglądarkę, na której zalogował się admin
            setDeviceExcludedFromAnalytics(true);
          }
        } catch (error) {
          console.error("Error checking admin status:", error);
          setIsAdmin(false);
        } finally {
          setAdminLoading(false);
        }
      } else {
        setCurrentUser(null);
        setIsAdmin(false);
        setAdminLoading(false);
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    isAdmin,
    adminLoading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
