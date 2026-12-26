import React, { useEffect, useState, useRef } from "react";
import { useLocation, Link } from "react-router-dom";
import {
  doc,
  collection,
  query,
  where,
  onSnapshot,
  updateDoc,
} from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import {
  Calendar,
  CheckCircle2,
  Clock,
  ChevronLeft,
  X,
  Phone,
  Bell,
  Trash2,
  RefreshCw,
  Mail,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { db, functions } from "../../firebase";
import { useAuth } from "../../contexts/AuthContext";
import {
  getSavedOrders,
  markOrderStatusSeen,
  removeSavedOrder,
  onSavedOrdersChange,
  getOrderAlertSignature,
  getAdminSeenSnapshot,
  markOrdersSeenByAdmin,
} from "../../utils/myOrdersStorage";
import { trackEvent } from "../../utils/analytics";
import "./MyOrderSideBanner.scss";

const formatShortDate = (dateString) => {
  if (!dateString) return null;
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return dateString;
  return d.toLocaleString("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getSortMs = (order) => {
  const ts = order?.createdAt;
  if (!ts) return 0;
  if (typeof ts.toMillis === "function") return ts.toMillis();
  if (typeof ts.seconds === "number") return ts.seconds * 1000;
  return 0;
};

const ADMIN_ACTION_STATUSES = [
  "Zgłoszenie przyjęte",
  "NOWE ZGŁOSZENIE",
  "KLIENT PROPONUJE TERMIN",
  "DO ZMIANY",
  "",
];

export default function MyOrderSideBanner() {
  const location = useLocation();
  const { currentUser, isAdmin, adminLoading } = useAuth();
  const [savedOrders, setSavedOrders] = useState(() => getSavedOrders());
  const [localLiveMap, setLocalLiveMap] = useState({});
  const [authLiveMap, setAuthLiveMap] = useState({});
  const [adminAllOrders, setAdminAllOrders] = useState([]);
  const [adminAlerts, setAdminAlerts] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [savingId, setSavingId] = useState(null);
  const [showSyncForm, setShowSyncForm] = useState(false);
  const [syncEmail, setSyncEmail] = useState("");
  const [syncSending, setSyncSending] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState(null);
  const autoOpenedIdsRef = useRef(new Set());

  const isHiddenRoute =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/termin/") ||
    location.pathname.startsWith("/moje-zgloszenia");

  useEffect(() => {
    const unsubStorage = onSavedOrdersChange((orders) => {
      setSavedOrders(orders);
    });
    return unsubStorage;
  }, []);

  // =========================================================================
  // TRYB ADMINA: Brak panelu klienta! Tylko czysty komunikat o nowym zgłoszeniu
  // lub aktualizacji od klienta z przyciskiem przejścia do /admin.
  // =========================================================================
  useEffect(() => {
    if (!isAdmin || isHiddenRoute) {
      setAdminAlerts([]);
      setAdminAllOrders([]);
      return;
    }

    const unsub = onSnapshot(
      collection(db, "userCarts"),
      (snap) => {
        const all = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => getSortMs(b) - getSortMs(a));

        setAdminAllOrders(all);

        const seenSnapshot = getAdminSeenSnapshot();
        const unseen = all.filter((order) => {
          const status = order.status || "Zgłoszenie przyjęte";
          const sig = getOrderAlertSignature(order);

          if (!seenSnapshot) {
            // Pierwsza wizyta na urządzeniu: pokaż tylko zgłoszenia wymagające reakcji admina
            return ADMIN_ACTION_STATUSES.includes(status);
          }

          const seenSig = seenSnapshot[order.id];
          if (seenSig === sig) return false;
          // Ignoruj zmiany wykonane przez samego admina
          if (order.lastUpdatedBy === "admin") return false;
          // Nowe zgłoszenie lub zmiana po stronie klienta
          return true;
        });

        setAdminAlerts(unseen);
      },
      (err) => console.warn("Admin live alert listener error:", err.message)
    );

    return () => unsub();
  }, [isAdmin, isHiddenRoute]);

  // 1. Live Firestore listener dla zgłoszeń z localStorage (tylko dla NIE-adminów)
  useEffect(() => {
    if (isAdmin || adminLoading || savedOrders.length === 0) {
      setLocalLiveMap({});
      return;
    }

    const unsubscribers = savedOrders.map((saved) =>
      onSnapshot(
        doc(db, "userCarts", saved.orderId),
        (snap) => {
          if (!snap.exists()) {
            removeSavedOrder(saved.orderId);
            return;
          }
          const data = snap.data();
          if (!data.accessToken || data.accessToken !== saved.token) {
            removeSavedOrder(saved.orderId);
            return;
          }

          setLocalLiveMap((prev) => ({
            ...prev,
            [saved.orderId]: {
              id: snap.id,
              token: saved.token,
              source: "local",
              ...data,
            },
          }));

          const importantStatuses = ["ZATWIERDZONY", "OCZEKUJE NA AKCEPTACJĘ"];
          const currentStatus = data.status || "Zgłoszenie przyjęte";
          const autoKey = `${saved.orderId}:${currentStatus}`;

          if (
            importantStatuses.includes(currentStatus) &&
            saved.lastSeenStatus !== currentStatus &&
            !autoOpenedIdsRef.current.has(autoKey)
          ) {
            autoOpenedIdsRef.current.add(autoKey);
            setIsOpen(true);
          }
        },
        (err) => {
          console.warn("Side banner listener error:", err.message);
        }
      )
    );

    return () => {
      unsubscribers.forEach((u) => u());
    };
  }, [savedOrders, isAdmin, adminLoading]);

  // 2. Live Firestore sync dla zalogowanego konta Google (tylko dla NIE-adminów)
  useEffect(() => {
    if (!currentUser || isAdmin || adminLoading) {
      setAuthLiveMap({});
      return;
    }

    const buckets = { uid: {}, userEmail: {}, contactEmail: {} };
    const publishMerged = () => {
      setAuthLiveMap({
        ...buckets.uid,
        ...buckets.userEmail,
        ...buckets.contactEmail,
      });
    };

    const unsubs = [];
    const subscribeQuery = (key, q) => {
      const unsub = onSnapshot(
        q,
        (snap) => {
          const next = {};
          snap.forEach((docSnap) => {
            const data = docSnap.data();
            next[docSnap.id] = {
              id: docSnap.id,
              token: data.accessToken || "",
              source: "auth",
              ...data,
            };
          });
          buckets[key] = next;
          publishMerged();
        },
        (err) => console.warn(`Auth banner sync (${key}) error:`, err.message)
      );
      unsubs.push(unsub);
    };

    if (currentUser.uid) {
      subscribeQuery(
        "uid",
        query(collection(db, "userCarts"), where("userId", "==", currentUser.uid))
      );
    }
    if (currentUser.email) {
      subscribeQuery(
        "userEmail",
        query(collection(db, "userCarts"), where("userEmail", "==", currentUser.email))
      );
      subscribeQuery(
        "contactEmail",
        query(collection(db, "userCarts"), where("contact.email", "==", currentUser.email))
      );
    }

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [currentUser, isAdmin, adminLoading]);

  if (isHiddenRoute || adminLoading) return null;

  // =========================================================================
  // WIDOK ADMINA: brak bocznego panelu klienta, tylko alert przy nowym zgłoszeniu/zmianie
  // =========================================================================
  if (isAdmin) {
    if (adminAlerts.length === 0) return null;

    const latest = adminAlerts[0];
    const isClientUpdate = latest.lastUpdatedBy === "client";
    const headline =
      adminAlerts.length > 1
        ? `Nowe zgłoszenia / aktualizacje (${adminAlerts.length})`
        : isClientUpdate
        ? "Aktualizacja terminu od klienta"
        : "Nowe zgłoszenie przeglądu!";

    const handleDismissAdminAlerts = () => {
      markOrdersSeenByAdmin(adminAllOrders);
      setAdminAlerts([]);
    };

    return (
      <aside className="pd-admin-alert-toast" aria-label="Powiadomienie administratora">
        <div className="pd-admin-alert-head">
          <div className="pd-admin-alert-title">
            <span className="pd-admin-alert-dot" />
            <Bell size={15} />
            <span>{headline}</span>
          </div>
          <button
            type="button"
            className="pd-admin-alert-close"
            onClick={handleDismissAdminAlerts}
            aria-label="Oznacz jako przeczytane"
            title="Oznacz jako przeczytane"
          >
            <X size={15} />
          </button>
        </div>

        <p className="pd-admin-alert-body">
          <strong>{latest.contact?.name || "Klient"}</strong>
          {latest.property?.nearestCity ? ` • ${latest.property.nearestCity}` : ""}
          {" — "}
          <span>{latest.status || "Zgłoszenie przyjęte"}</span>
        </p>

        <Link
          to="/admin"
          className="pd-admin-alert-cta"
          onClick={() => markOrdersSeenByAdmin(adminAllOrders)}
        >
          <span>Przejdź do panelu admina</span>
          <ArrowRight size={15} />
        </Link>
      </aside>
    );
  }

  // =========================================================================
  // WIDOK KLIENTA (localStorage + opcjonalnie Google)
  // =========================================================================
  const savedById = new Map(savedOrders.map((s) => [s.orderId, s]));
  const combinedMap = new Map();

  Object.values(authLiveMap).forEach((order) => {
    combinedMap.set(order.id, {
      saved: savedById.get(order.id) || null,
      live: order,
    });
  });

  savedOrders.forEach((s) => {
    const live = localLiveMap[s.orderId];
    if (live && !combinedMap.has(s.orderId)) {
      combinedMap.set(s.orderId, { saved: s, live });
    }
  });

  const activeOrders = Array.from(combinedMap.values()).sort(
    (a, b) => getSortMs(b.live) - getSortMs(a.live)
  );

  if (activeOrders.length === 0) return null;

  const priorityOrder =
    activeOrders.find((e) => e.live.status === "OCZEKUJE NA AKCEPTACJĘ") ||
    activeOrders.find((e) => e.live.status === "ZATWIERDZONY") ||
    activeOrders[0];

  const primaryStatus = priorityOrder.live.status || "Zgłoszenie przyjęte";
  const hasUnreadUpdate = activeOrders.some(
    (e) =>
      e.saved &&
      ["ZATWIERDZONY", "OCZEKUJE NA AKCEPTACJĘ"].includes(e.live.status) &&
      e.saved.lastSeenStatus !== e.live.status
  );

  const handleOpen = () => {
    setIsOpen(true);
    activeOrders.forEach((e) => {
      if (e.saved) {
        markOrderStatusSeen(e.saved.orderId, e.live.status || "Zgłoszenie przyjęte");
      }
    });
    setSavedOrders(getSavedOrders());
  };

  const handleClose = () => {
    activeOrders.forEach((e) => {
      if (e.saved) {
        markOrderStatusSeen(e.saved.orderId, e.live.status || "Zgłoszenie przyjęte");
      }
    });
    setSavedOrders(getSavedOrders());
    setIsOpen(false);
  };

  const handleQuickAccept = async (order) => {
    setSavingId(order.id);
    try {
      await updateDoc(doc(db, "userCarts", order.id), {
        status: "ZATWIERDZONY",
        lastUpdatedBy: "client",
      });
      markOrderStatusSeen(order.id, "ZATWIERDZONY");
      setSavedOrders(getSavedOrders());
      trackEvent("appointment_date_accepted", {
        order_id: order.id,
        placement: "side_banner_desktop",
      });
    } catch (err) {
      console.error("Quick accept failed:", err);
      alert("Nie udało się zatwierdzić terminu. Spróbuj ponownie.");
    } finally {
      setSavingId(null);
    }
  };

  const handleSendSyncLink = async (e) => {
    e.preventDefault();
    const trimmed = syncEmail.trim();
    if (!trimmed || !trimmed.includes("@")) {
      setSyncFeedback({ type: "error", text: "Podaj poprawny adres e-mail." });
      return;
    }
    setSyncSending(true);
    setSyncFeedback(null);
    try {
      const requestFn = httpsCallable(functions, "requestOrdersSyncLink");
      await requestFn({ email: trimmed });
      setSyncFeedback({
        type: "ok",
        text: "Wysłano link synchronizujący na e-mail (sprawdź skrzynkę).",
      });
      setSyncEmail("");
    } catch {
      setSyncFeedback({
        type: "error",
        text: "Nie udało się wysłać linku. Spróbuj ponownie.",
      });
    } finally {
      setSyncSending(false);
    }
  };

  const tabTheme =
    primaryStatus === "ZATWIERDZONY"
      ? "theme-confirmed"
      : primaryStatus === "OCZEKUJE NA AKCEPTACJĘ"
      ? "theme-action"
      : "theme-default";

  const tabLabel =
    primaryStatus === "ZATWIERDZONY"
      ? "Termin zatwierdzony!"
      : primaryStatus === "OCZEKUJE NA AKCEPTACJĘ"
      ? "Nowa propozycja terminu"
      : "Twoje zgłoszenie";

  return (
    <aside
      className={`pd-order-side-banner ${isOpen ? "open" : "collapsed"} ${tabTheme}`}
      aria-label="Status Twojego zgłoszenia przeglądu"
    >
      {!isOpen ? (
        <button
          type="button"
          className="pd-side-tab"
          onClick={handleOpen}
          title="Sprawdź status terminu Twojego zgłoszenia"
        >
          <span className={`pd-side-dot ${hasUnreadUpdate ? "pulse" : ""}`} />
          <span className="pd-side-tab-icon">
            {primaryStatus === "ZATWIERDZONY" ? (
              <CheckCircle2 size={17} />
            ) : primaryStatus === "OCZEKUJE NA AKCEPTACJĘ" ? (
              <Bell size={17} />
            ) : (
              <Calendar size={17} />
            )}
          </span>
          <span className="pd-side-tab-text">{tabLabel}</span>
          <ChevronLeft size={16} className="pd-side-chevron" />
        </button>
      ) : (
        <div className="pd-side-drawer">
          <div className="pd-side-header">
            <div className="pd-side-header-title">
              <Calendar size={18} />
              <span>Twoje zgłoszenia ({activeOrders.length})</span>
            </div>
            <button
              type="button"
              className="pd-side-close"
              onClick={handleClose}
              aria-label="Zwiń baner zgłoszenia"
            >
              <X size={18} />
            </button>
          </div>

          <div className="pd-side-list">
            {activeOrders.map(({ live, saved }) => {
              const status = live.status || "Zgłoszenie przyjęte";
              const isConfirmed = status === "ZATWIERDZONY";
              const needsApproval = status === "OCZEKUJE NA AKCEPTACJĘ";
              const manageUrl = live.token
                ? `/termin/${live.id}/${live.token}`
                : "/dashboard";

              return (
                <div
                  key={live.id}
                  className={`pd-side-item ${
                    isConfirmed
                      ? "item-confirmed"
                      : needsApproval
                      ? "item-action"
                      : "item-pending"
                  }`}
                >
                  <div className="pd-side-item-top">
                    <span className="pd-side-status-pill">
                      {isConfirmed ? (
                        <>
                          <CheckCircle2 size={13} /> Termin zatwierdzony
                        </>
                      ) : needsApproval ? (
                        <>
                          <Bell size={13} /> Potwierdź termin!
                        </>
                      ) : (
                        <>
                          <Clock size={13} /> {status}
                        </>
                      )}
                    </span>
                    {saved && (
                      <button
                        type="button"
                        className="pd-side-remove"
                        title="Ukryj to zgłoszenie na tym urządzeniu"
                        onClick={() => removeSavedOrder(live.id)}
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>

                  <p className="pd-side-address">
                    <strong>{live.property?.propertyType || "Przegląd"}</strong>
                    {" — "}
                    {live.property?.propertyAddress || ""}
                    {live.property?.nearestCity
                      ? `, ${live.property.nearestCity}`
                      : ""}
                  </p>

                  {isConfirmed && live.scheduledDate && (
                    <div className="pd-side-highlight confirmed">
                      <strong>Wizyta potwierdzona przez inżyniera:</strong>
                      <span>{formatShortDate(live.scheduledDate)}</span>
                    </div>
                  )}

                  {needsApproval && live.scheduledDate && (
                    <div className="pd-side-highlight action">
                      <strong>Inżynier zaproponował termin:</strong>
                      <span>{formatShortDate(live.scheduledDate)}</span>
                    </div>
                  )}

                  {!isConfirmed && !needsApproval && live.scheduledDate && (
                    <div className="pd-side-highlight pending">
                      <strong>Twoja propozycja terminu:</strong>
                      <span>{formatShortDate(live.scheduledDate)}</span>
                    </div>
                  )}

                  <div className="pd-side-actions">
                    {needsApproval && (
                      <button
                        type="button"
                        className="pd-side-btn accept"
                        disabled={savingId === live.id}
                        onClick={() => handleQuickAccept(live)}
                      >
                        <CheckCircle2 size={15} />
                        {savingId === live.id
                          ? "Zapisywanie..."
                          : "Akceptuję termin"}
                      </button>
                    )}

                    <a href={manageUrl} className="pd-side-btn primary">
                      <Calendar size={15} />
                      {needsApproval
                        ? "Zmień termin"
                        : isConfirmed
                        ? "Szczegóły / zmiana"
                        : "Wybierz / zmień termin"}
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

          {/* SEKCJA SYNCHRONIZACJI MIĘDZY URZĄDZENIAMI */}
          <div className="pd-side-sync">
            {currentUser ? (
              <div className="pd-sync-auth-ok">
                <ShieldCheck size={14} />
                <span>Zsynchronizowano z kontem Google</span>
                <Link to="/dashboard" onClick={() => setIsOpen(false)}>
                  Panel
                </Link>
              </div>
            ) : (
              <>
                <div className="pd-sync-bar">
                  <button
                    type="button"
                    className="pd-sync-toggle"
                    onClick={() => {
                      setShowSyncForm((v) => !v);
                      setSyncFeedback(null);
                    }}
                  >
                    <RefreshCw size={12} />
                    <span>Inne urządzenie? Zsynchronizuj</span>
                  </button>
                  <Link
                    to="/dashboard"
                    className="pd-sync-google-link"
                    onClick={() => setIsOpen(false)}
                  >
                    Zaloguj Google
                  </Link>
                </div>

                {showSyncForm && (
                  <form className="pd-sync-form" onSubmit={handleSendSyncLink}>
                    <div className="pd-sync-input-row">
                      <Mail size={13} />
                      <input
                        type="email"
                        required
                        placeholder="Twój e-mail ze zgłoszenia"
                        value={syncEmail}
                        onChange={(e) => setSyncEmail(e.target.value)}
                      />
                      <button type="submit" disabled={syncSending}>
                        {syncSending ? "..." : "Wyślij"}
                      </button>
                    </div>
                    {syncFeedback && (
                      <p className={`pd-sync-msg ${syncFeedback.type}`}>
                        {syncFeedback.text}
                      </p>
                    )}
                  </form>
                )}
              </>
            )}
          </div>

          <div className="pd-side-footer">
            <span>
              {currentUser
                ? currentUser.email
                : "Zapisano lokalnie (bez logowania)"}
            </span>
            <a href="tel:690029414" className="pd-side-phone">
              <Phone size={13} /> 690 029 414
            </a>
          </div>
        </div>
      )}
    </aside>
  );
}
