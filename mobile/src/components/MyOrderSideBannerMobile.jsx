import React, { useEffect, useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import {
  doc,
  collection,
  query,
  where,
  getDocs,
  onSnapshot,
  updateDoc,
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { httpsCallable } from 'firebase/functions';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Bell,
  X,
  Phone,
  Trash2,
  ChevronLeft,
  RefreshCw,
  Mail,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import { db, auth, functions } from '../services/firebase';
import {
  getSavedOrders,
  markOrderStatusSeen,
  removeSavedOrder,
  onSavedOrdersChange,
  getOrderAlertSignature,
  getAdminSeenSnapshot,
  markOrdersSeenByAdmin,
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

const getSortMs = (order) => {
  const ts = order?.createdAt;
  if (!ts) return 0;
  if (typeof ts.toMillis === 'function') return ts.toMillis();
  if (typeof ts.seconds === 'number') return ts.seconds * 1000;
  return 0;
};

const ADMIN_ACTION_STATUSES = [
  'Zgłoszenie przyjęte',
  'NOWE ZGŁOSZENIE',
  'KLIENT PROPONUJE TERMIN',
  'DO ZMIANY',
  '',
];

export default function MyOrderSideBannerMobile() {
  const location = useLocation();
  const isOrderFormRoute = location.pathname === '/zamow';
  const [savedOrders, setSavedOrders] = useState(() => getSavedOrders());
  const [currentUser, setCurrentUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecking, setAdminChecking] = useState(true);
  const [localLiveMap, setLocalLiveMap] = useState({});
  const [authLiveMap, setAuthLiveMap] = useState({});
  const [adminAllOrders, setAdminAllOrders] = useState([]);
  const [adminAlerts, setAdminAlerts] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [savingId, setSavingId] = useState(null);
  const [showSyncForm, setShowSyncForm] = useState(false);
  const [syncEmail, setSyncEmail] = useState('');
  const [syncSending, setSyncSending] = useState(false);
  const [syncMsg, setSyncMsg] = useState(null);
  const autoOpenedRef = useRef(new Set());

  useEffect(() => {
    const ADMIN_CACHE_KEY = 'pd_verified_admin_uid_v1';
    let active = true;
    const unsubStorage = onSavedOrdersChange((orders) => setSavedOrders(orders));
    const unsubAuth = onAuthStateChanged(auth, async (u) => {
      if (!active) return;
      setCurrentUser(u);
      if (u && u.email) {
        let cachedAdmin = false;
        try {
          cachedAdmin = sessionStorage.getItem(ADMIN_CACHE_KEY) === u.uid;
        } catch {}
        if (cachedAdmin) {
          setIsAdmin(true);
          setAdminChecking(false);
        } else {
          setAdminChecking(true);
        }
        const q = query(
          collection(db, 'admins'),
          where('email', '==', u.email),
          where('isActive', '==', true)
        );
        try {
          const snap = await getDocs(q);
          if (!active) return;
          const flag = !snap.empty;
          setIsAdmin(flag);
          try {
            if (flag) sessionStorage.setItem(ADMIN_CACHE_KEY, u.uid);
            else sessionStorage.removeItem(ADMIN_CACHE_KEY);
          } catch {}
        } catch {
          try {
            await new Promise((r) => setTimeout(r, 900));
            const retrySnap = await getDocs(q);
            if (!active) return;
            const flag = !retrySnap.empty;
            setIsAdmin(flag);
          } catch {
            if (!cachedAdmin && active) setIsAdmin(false);
          }
        } finally {
          if (active) setAdminChecking(false);
        }
      } else {
        setIsAdmin(false);
        setAdminChecking(false);
      }
    });
    return () => {
      active = false;
      unsubStorage();
      unsubAuth();
    };
  }, []);

  // TRYB ADMINA: tylko alert przy nowym zgłoszeniu lub zmianie od klienta
  useEffect(() => {
    if (!isAdmin) {
      setAdminAlerts([]);
      setAdminAllOrders([]);
      return;
    }

    const unsub = onSnapshot(
      collection(db, 'userCarts'),
      (snap) => {
        const all = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => getSortMs(b) - getSortMs(a));

        setAdminAllOrders(all);

        const seenSnapshot = getAdminSeenSnapshot();
        const unseen = all.filter((order) => {
          const status = order.status || 'Zgłoszenie przyjęte';
          const sig = getOrderAlertSignature(order);
          if (!seenSnapshot) {
            return ADMIN_ACTION_STATUSES.includes(status);
          }
          if (seenSnapshot[order.id] === sig) return false;
          if (order.lastUpdatedBy === 'admin') return false;
          return true;
        });

        setAdminAlerts(unseen);
      },
      () => {}
    );

    return () => unsub();
  }, [isAdmin]);

  // 1. Live listener dla localStorage (wyłączony dla admina)
  useEffect(() => {
    if (isAdmin || adminChecking || savedOrders.length === 0) {
      setLocalLiveMap({});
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

          setLocalLiveMap((prev) => ({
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
  }, [savedOrders, isAdmin, adminChecking]);

  // 2. Live sync dla zalogowanego konta Google (wyłączony dla admina)
  useEffect(() => {
    if (!currentUser || isAdmin || adminChecking) {
      setAuthLiveMap({});
      return;
    }

    const buckets = { uid: {}, userEmail: {}, contactEmail: {} };
    const publish = () =>
      setAuthLiveMap({ ...buckets.uid, ...buckets.userEmail, ...buckets.contactEmail });

    const unsubs = [];
    const sub = (key, q) => {
      unsubs.push(
        onSnapshot(
          q,
          (snap) => {
            const next = {};
            snap.forEach((docSnap) => {
              const d = docSnap.data();
              next[docSnap.id] = { id: docSnap.id, token: d.accessToken || '', ...d };
            });
            buckets[key] = next;
            publish();
          },
          () => {}
        )
      );
    };

    if (currentUser.uid) {
      sub('uid', query(collection(db, 'userCarts'), where('userId', '==', currentUser.uid)));
    }
    if (currentUser.email) {
      sub('userEmail', query(collection(db, 'userCarts'), where('userEmail', '==', currentUser.email)));
      sub('contactEmail', query(collection(db, 'userCarts'), where('contact.email', '==', currentUser.email)));
    }

    return () => unsubs.forEach((u) => u());
  }, [currentUser, isAdmin, adminChecking]);

  if (adminChecking) return null;

  // Podczas wypełniania formularza zamówienia ukryj pływający przycisk, aby nie zasłaniał pól
  if (!isAdmin && isOrderFormRoute) return null;

  // WIDOK ADMINA NA MOBILE: nigdy boczny panel klienta — tylko komunikat przy nowym zgłoszeniu/zmianie
  if (isAdmin) {
    if (adminAlerts.length === 0) return null;

    const latest = adminAlerts[0];
    const isClientUpdate = latest.lastUpdatedBy === 'client';
    const headline =
      adminAlerts.length > 1
        ? `Nowe zgłoszenia / zmiany (${adminAlerts.length})`
        : isClientUpdate
        ? 'Aktualizacja od klienta'
        : 'Nowe zgłoszenie!';

    return (
      <aside className="mobile-admin-alert-toast" aria-label="Powiadomienie administratora">
        <div className="mobile-admin-alert-head">
          <div className="mobile-admin-alert-title">
            <span className="mobile-admin-dot" />
            <Bell size={14} />
            <span>{headline}</span>
          </div>
          <button
            type="button"
            className="mobile-admin-close"
            onClick={() => {
              markOrdersSeenByAdmin(adminAllOrders);
              setAdminAlerts([]);
            }}
            aria-label="Zamknij powiadomienie"
          >
            <X size={15} />
          </button>
        </div>

        <p className="mobile-admin-alert-body">
          <strong>{latest.contact?.name || 'Klient'}</strong>
          {latest.property?.nearestCity ? ` • ${latest.property.nearestCity}` : ''}
          {' — '}
          {latest.status || 'Zgłoszenie przyjęte'}
        </p>

        <a
          href="/admin"
          className="mobile-admin-alert-cta"
          onClick={() => markOrdersSeenByAdmin(adminAllOrders)}
        >
          <span>Przejdź do panelu admina</span>
          <ArrowRight size={14} />
        </a>
      </aside>
    );
  }

  // WIDOK KLIENTA
  const savedById = new Map(savedOrders.map((s) => [s.orderId, s]));
  const combinedMap = new Map();

  Object.values(authLiveMap).forEach((order) => {
    combinedMap.set(order.id, { saved: savedById.get(order.id) || null, live: order });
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

  const priority =
    activeOrders.find((e) => e.live.status === 'OCZEKUJE NA AKCEPTACJĘ') ||
    activeOrders.find((e) => e.live.status === 'ZATWIERDZONY') ||
    activeOrders[0];

  const primaryStatus = priority.live.status || 'Zgłoszenie przyjęte';
  const hasUnread = activeOrders.some(
    (e) =>
      e.saved &&
      ['ZATWIERDZONY', 'OCZEKUJE NA AKCEPTACJĘ'].includes(e.live.status) &&
      e.saved.lastSeenStatus !== e.live.status
  );

  const markAllSeen = () => {
    activeOrders.forEach((e) => {
      if (e.saved) {
        markOrderStatusSeen(e.saved.orderId, e.live.status || 'Zgłoszenie przyjęte');
      }
    });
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

  const handleSendSyncLink = async (e) => {
    e.preventDefault();
    const trimmed = syncEmail.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setSyncMsg({ type: 'error', text: 'Wpisz poprawny adres e-mail.' });
      return;
    }
    setSyncSending(true);
    setSyncMsg(null);
    try {
      const requestFn = httpsCallable(functions, 'requestOrdersSyncLink');
      await requestFn({ email: trimmed });
      setSyncMsg({ type: 'ok', text: 'Wysłano link synchronizacji na e-mail.' });
      setSyncEmail('');
    } catch {
      setSyncMsg({ type: 'error', text: 'Błąd wysyłki. Spróbuj ponownie.' });
    } finally {
      setSyncSending(false);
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
              <span>Twoje zgłoszenia ({activeOrders.length})</span>
            </div>
            <button type="button" className="mobile-side-close" onClick={handleClose} aria-label="Zwiń">
              <X size={17} />
            </button>
          </div>

          <div className="mobile-side-body">
            {activeOrders.map(({ live, saved }) => {
              const status = live.status || 'Zgłoszenie przyjęte';
              const isConfirmed = status === 'ZATWIERDZONY';
              const needsApproval = status === 'OCZEKUJE NA AKCEPTACJĘ';
              const manageUrl = live.token
                ? `/termin/${live.id}/${live.token}`
                : '/dashboard';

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
                    {saved && (
                      <button
                        type="button"
                        className="mobile-side-del"
                        onClick={() => removeSavedOrder(live.id)}
                        aria-label="Ukryj z urządzenia"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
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

          <div className="mobile-side-sync">
            {currentUser ? (
              <div className="mobile-sync-ok">
                <ShieldCheck size={13} />
                <span>Zsynchronizowano z kontem Google</span>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  className="mobile-sync-toggle"
                  onClick={() => {
                    setShowSyncForm((v) => !v);
                    setSyncMsg(null);
                  }}
                >
                  <RefreshCw size={12} />
                  <span>Inne urządzenie? Zsynchronizuj e-mailem</span>
                </button>
                {showSyncForm && (
                  <form className="mobile-sync-form" onSubmit={handleSendSyncLink}>
                    <div className="mobile-sync-row">
                      <Mail size={12} />
                      <input
                        type="email"
                        required
                        placeholder="E-mail ze zgłoszenia"
                        value={syncEmail}
                        onChange={(e) => setSyncEmail(e.target.value)}
                      />
                      <button type="submit" disabled={syncSending}>
                        {syncSending ? '...' : 'Wyślij'}
                      </button>
                    </div>
                    {syncMsg && (
                      <p className={`mobile-sync-msg ${syncMsg.type}`}>{syncMsg.text}</p>
                    )}
                  </form>
                )}
              </>
            )}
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
