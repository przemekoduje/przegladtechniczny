import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { auth, db } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";
import { collection, query, where, getDocs } from "firebase/firestore";
import { setDeviceExcludedFromAnalytics } from "../utils/analytics";

const ADMIN_CACHE_KEY = "pd_verified_admin_uid_v1";

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

const getCachedAdminUid = () => {
  try {
    return sessionStorage.getItem(ADMIN_CACHE_KEY) || "";
  } catch {
    return "";
  }
};

const setCachedAdminUid = (uid) => {
  try {
    if (uid) {
      sessionStorage.setItem(ADMIN_CACHE_KEY, uid);
    } else {
      sessionStorage.removeItem(ADMIN_CACHE_KEY);
    }
  } catch {}
};

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [adminLoading, setAdminLoading] = useState(false);
  const verifiedAdminUidRef = useRef(getCachedAdminUid());

  useEffect(() => {
    let active = true;

    const verifyAdminWithRetry = async (email) => {
      const adminsRef = collection(db, "admins");
      const q = query(adminsRef, where("email", "==", email), where("isActive", "==", true));
      try {
        const snap = await getDocs(q);
        return !snap.empty;
      } catch (firstErr) {
        await new Promise((r) => setTimeout(r, 900));
        const snap = await getDocs(q);
        return !snap.empty;
      }
    };

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!active) return;

      if (user) {
        const alreadyVerifiedSameAdmin =
          Boolean(verifiedAdminUidRef.current) && verifiedAdminUidRef.current === user.uid;

        setCurrentUser(user);
        if (alreadyVerifiedSameAdmin) {
          // Nie odmontowuj AdminPanel przy ponownym odświeżeniu tokena w tle
          setIsAdmin(true);
          setAdminLoading(false);
          setLoading(false);
        } else {
          setAdminLoading(true);
        }

        try {
          const adminFlag = await verifyAdminWithRetry(user.email);
          if (!active) return;
          setIsAdmin(adminFlag);
          if (adminFlag) {
            verifiedAdminUidRef.current = user.uid;
            setCachedAdminUid(user.uid);
            setDeviceExcludedFromAnalytics(true);
          } else {
            verifiedAdminUidRef.current = "";
            setCachedAdminUid("");
          }
        } catch (error) {
          console.error("Error checking admin status:", error);
          if (!active) return;
          // Przy chwilowym błędzie sieci (np. wybudzenie PWA z uśpienia) nie odbieraj zweryfikowanego wcześniej statusu
          if (!alreadyVerifiedSameAdmin) {
            setIsAdmin(false);
          }
        } finally {
          if (active) {
            setAdminLoading(false);
            setLoading(false);
          }
        }
      } else {
        verifiedAdminUidRef.current = "";
        setCachedAdminUid("");
        setCurrentUser(null);
        setIsAdmin(false);
        setAdminLoading(false);
        setLoading(false);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const value = {
    currentUser,
    isAdmin,
    adminLoading,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
