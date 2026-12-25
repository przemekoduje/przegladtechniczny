import React, { useEffect, useState, useRef } from 'react';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { Calendar, CheckCircle2, Clock, Bell, X, Phone, Trash2, ChevronLeft } from 'lucide-react';
import { db } from '../services/firebase';
import {
  getSavedOrders,
  markOrderStatusSeen,
  removeSavedOrder,
  onSavedOrdersChange,
} from '../utils/myOrdersStorage';
import { trackEvent } from '../utils/analytics';

const formatShortDate = (dateString) => {
  if (!dateString) return null;
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return dateString;
  return d.toLocaleString('pl-PL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function MyOrderSideBannerMobile() {
  const [savedOrders, setSavedOrders] = useState(() => getSavedOrders());
  const [liveMap, setLiveMap] = useState({});
  const [isOpen, setIsOpen] = useState(false);
  const [savingId, setSavingId] = useState(null);
  const autoOpenedRef = useRef(new Set());

  useEffect(() => {
    return onSavedOrdersChange((orders) => setSavedOrders(orders));
  }, []);

  useEffect(() => {
    if (savedOrders.length === 0) {
      setLiveMap({});
      return;
    }

    const unsubs = savedOrders.map((saved) =>
      onSnapshot(
        doc(db, 'userCarts', saved.orderId),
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
            [saved.orderId]: { id: snap.id, token: saved.token, ...data },
          }));

          const status = data.status || 'Zgłoszenie przyjęte';
          const autoKey = `${saved.orderId}:${status}`;
          if (
            ['ZATWIERDZONY', 'OCZEKUJE NA AKCEPTACJĘ'].includes(status) &&
            saved.lastSeenStatus !== status &&
            !autoOpenedRef.current.has(autoKey)
          ) {
            autoOpenedRef.current.add(autoKey);
            setIsOpen(true);
          }
        },
        () => {}
      )
    );

    return () => unsubs.forEach((u) => u());
  }, [savedOrders]);

  if (savedOrders.length === 0) return null;

  const activeOrders = savedOrders
    .map((s) => ({ saved: s, live: liveMap[s.orderId] }))
    .filter((e) => Boolean(e.live));

  if (activeOrders.length === 0) return null;

  const priority =
    activeOrders.find((e) => e.live.status === 'OCZEKUJE NA AKCEPTACJĘ') ||
    activeOrders.find((e) => e.live.status === 'ZATWIERDZONY') ||
    activeOrders[0];

  const primaryStatus = priority.live.status || 'Zgłoszenie przyjęte';
  const hasUnread = activeOrders.some(
    (e) =>
      ['ZATWIERDZONY', 'OCZEKUJE NA AKCEPTACJĘ'].includes(e.live.status) &&
      e.saved.lastSeenStatus !== e.live.status
  );

  const markAllSeen = () => {
    activeOrders.forEach((e) =>
      markOrderStatusSeen(e.saved.orderId, e.live.status || 'Zgłoszenie przyjęte')
    );
    setSavedOrders(getSavedOrders());
  };

  const handleOpen = () => {
    setIsOpen(true);
    markAllSeen();
  };

  const handleClose = () => {
    markAllSeen();
    setIsOpen(false);
  };

  const handleQuickAccept = async (order) => {
    setSavingId(order.id);
    try {
      await updateDoc(doc(db, 'userCarts', order.id), {
        status: 'ZATWIERDZONY',
        lastUpdatedBy: 'client',
      });
      markOrderStatusSeen(order.id, 'ZATWIERDZONY');
      setSavedOrders(getSavedOrders());
      trackEvent('appointment_date_accepted', {
        order_id: order.id,
        placement: 'side_banner_mobile',
      });
    } catch {
      alert('Nie udało się zatwierdzić terminu. Spróbuj ponownie.');
    } finally {
      setSavingId(null);
    }
  };

  const themeClass =
    primaryStatus === 'ZATWIERDZONY'
      ? 'm-side-confirmed'
      : primaryStatus === 'OCZEKUJE NA AKCEPTACJĘ'
      ? 'm-side-action'
      : 'm-side-default';

  const tabText =
    primaryStatus === 'ZATWIERDZONY'
      ? 'Termin OK!'
      : primaryStatus === 'OCZEKUJE NA AKCEPTACJĘ'
      ? 'Nowy termin!'
      : 'Zgłoszenie';

  return (
    <aside className={`mobile-order-side-banner ${themeClass}`} aria-label="Status Twojego zgłoszenia">
      {!isOpen ? (
        <button type="button" className="mobile-side-tab" onClick={handleOpen}>
          <span className={`mobile-side-dot ${hasUnread ? 'pulse' : ''}`} />
          {primaryStatus === 'ZATWIERDZONY' ? (
            <CheckCircle2 size={15} />
          ) : primaryStatus === 'OCZEKUJE NA AKCEPTACJĘ' ? (
            <Bell size={15} />
          ) : (
            <Calendar size={15} />
          )}
          <span>{tabText}</span>
          <ChevronLeft size={14} />
        </button>
      ) : (
        <div className="mobile-side-drawer">
          <div className="mobile-side-head">
            <div className="mobile-side-title">
              <Calendar size={16} />
              <span>Twoje zgłoszenie</span>
            </div>
            <button type="button" className="mobile-side-close" onClick={handleClose} aria-label="Zwiń">
              <X size={17} />
            </button>
          </div>

          <div className="mobile-side-body">
            {activeOrders.map(({ live }) => {
              const status = live.status || 'Zgłoszenie przyjęte';
              const isConfirmed = status === 'ZATWIERDZONY';
              const needsApproval = status === 'OCZEKUJE NA AKCEPTACJĘ';
              const manageUrl = `/termin/${live.id}/${live.token}`;

              return (
                <div
                  key={live.id}
                  className={`mobile-side-card ${isConfirmed ? 'confirmed' : needsApproval ? 'action' : ''}`}
                >
                  <div className="mobile-side-card-top">
                    <span className="mobile-side-badge">
                      {isConfirmed ? (
                        <><CheckCircle2 size={12} /> Zatwierdzony</>
                      ) : needsApproval ? (
                        <><Bell size={12} /> Potwierdź termin</>
                      ) : (
                        <><Clock size={12} /> {status}</>
                      )}
                    </span>
                    <button
                      type="button"
                      className="mobile-side-del"
                      onClick={() => removeSavedOrder(live.id)}
                      aria-label="Ukryj z urządzenia"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  <p className="mobile-side-addr">
                    <strong>{live.property?.propertyType || 'Przegląd'}</strong>
                    {live.property?.nearestCity ? ` • ${live.property.nearestCity}` : ''}
                  </p>

                  {live.scheduledDate && (
                    <div className="mobile-side-date-box">
                      <small>
                        {isConfirmed
                          ? 'Zatwierdzony termin wizyty:'
                          : needsApproval
                          ? 'Propozycja inżyniera:'
                          : 'Twój wybrany termin:'}
                      </small>
                      <strong>{formatShortDate(live.scheduledDate)}</strong>
                    </div>
                  )}

                  <div className="mobile-side-btns">
                    {needsApproval && (
                      <button
                        type="button"
                        className="mobile-side-btn accept"
                        disabled={savingId === live.id}
                        onClick={() => handleQuickAccept(live)}
                      >
                        <CheckCircle2 size={14} />
                        {savingId === live.id ? 'Zapisywanie...' : 'Akceptuję termin'}
                      </button>
                    )}
                    <a href={manageUrl} className="mobile-side-btn primary">
                      <Calendar size={14} />
                      {needsApproval ? 'Zmień termin' : 'Zarządzaj terminem'}
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mobile-side-foot">
            <a href="tel:690029414">
              <Phone size={13} /> Inżynier: 690 029 414
            </a>
          </div>
        </div>
      )}
    </aside>
  );
}
