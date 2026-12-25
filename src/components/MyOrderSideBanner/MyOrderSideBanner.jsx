import React, { useEffect, useState, useRef } from "react";
import { useLocation } from "react-router-dom";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import {
  Calendar,
  CheckCircle2,
  Clock,
  ChevronLeft,
  X,
  Phone,
  Bell,
  Trash2,
} from "lucide-react";
import { db } from "../../firebase";
import {
  getSavedOrders,
  markOrderStatusSeen,
  removeSavedOrder,
  onSavedOrdersChange,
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

export default function MyOrderSideBanner() {
  const location = useLocation();
  const [savedOrders, setSavedOrders] = useState(() => getSavedOrders());
  const [liveMap, setLiveMap] = useState({});
  const [isOpen, setIsOpen] = useState(false);
  const [savingId, setSavingId] = useState(null);
  const autoOpenedIdsRef = useRef(new Set());

  const isHiddenRoute =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/termin/");

  useEffect(() => {
    const unsubStorage = onSavedOrdersChange((orders) => {
      setSavedOrders(orders);
    });
    return unsubStorage;
  }, []);

  useEffect(() => {
    if (savedOrders.length === 0) {
      setLiveMap({});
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

          setLiveMap((prev) => ({
            ...prev,
            [saved.orderId]: {
              id: snap.id,
              token: saved.token,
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
  }, [savedOrders]);

  if (isHiddenRoute || savedOrders.length === 0) return null;

  const activeOrders = savedOrders
    .map((s) => ({ saved: s, live: liveMap[s.orderId] }))
    .filter((entry) => Boolean(entry.live));

  if (activeOrders.length === 0) return null;

  // Pick highest-priority order for the collapsed tab badge
  const priorityOrder =
    activeOrders.find((e) => e.live.status === "OCZEKUJE NA AKCEPTACJĘ") ||
    activeOrders.find((e) => e.live.status === "ZATWIERDZONY") ||
    activeOrders[0];

  const primaryStatus = priorityOrder.live.status || "Zgłoszenie przyjęte";
  const hasUnreadUpdate = activeOrders.some(
    (e) =>
      ["ZATWIERDZONY", "OCZEKUJE NA AKCEPTACJĘ"].includes(e.live.status) &&
      e.saved.lastSeenStatus !== e.live.status
  );

  const handleOpen = () => {
    setIsOpen(true);
    activeOrders.forEach((e) => {
      markOrderStatusSeen(e.saved.orderId, e.live.status || "Zgłoszenie przyjęte");
    });
    setSavedOrders(getSavedOrders());
  };

  const handleClose = () => {
    activeOrders.forEach((e) => {
      markOrderStatusSeen(e.saved.orderId, e.live.status || "Zgłoszenie przyjęte");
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
            {activeOrders.map(({ live }) => {
              const status = live.status || "Zgłoszenie przyjęte";
              const isConfirmed = status === "ZATWIERDZONY";
              const needsApproval = status === "OCZEKUJE NA AKCEPTACJĘ";
              const manageUrl = `/termin/${live.id}/${live.token}`;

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
                    <button
                      type="button"
                      className="pd-side-remove"
                      title="Ukryj to zgłoszenie na tym urządzeniu"
                      onClick={() => removeSavedOrder(live.id)}
                    >
                      <Trash2 size={13} />
                    </button>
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

          <div className="pd-side-footer">
            <span>Zapisano lokalnie na tym urządzeniu (bez logowania)</span>
            <a href="tel:690029414" className="pd-side-phone">
              <Phone size={13} /> 690 029 414
            </a>
          </div>
        </div>
      )}
    </aside>
  );
}
