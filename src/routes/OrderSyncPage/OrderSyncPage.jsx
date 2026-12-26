import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { httpsCallable } from "firebase/functions";
import {
  RefreshCw,
  Mail,
  CheckCircle2,
  AlertCircle,
  Calendar,
  ArrowLeft,
  ArrowRight,
  Clock,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { functions } from "../../firebase";
import { saveOrdersBatchLocally } from "../../utils/myOrdersStorage";
import { useAuth } from "../../contexts/AuthContext";
import "./OrderSyncPage.scss";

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

export default function OrderSyncPage() {
  const { syncToken } = useParams();
  const { currentUser } = useAuth();

  // State for redeeming a link (/moje-zgloszenia/:syncToken)
  const [redeeming, setRedeeming] = useState(Boolean(syncToken));
  const [redeemError, setRedeemError] = useState(null);
  const [syncedEmail, setSyncedEmail] = useState("");
  const [syncedOrders, setSyncedOrders] = useState([]);

  // State for requesting a link (/moje-zgloszenia)
  const [email, setEmail] = useState(currentUser?.email || "");
  const [sending, setSending] = useState(false);
  const [sentNotice, setSentNotice] = useState(false);
  const [sendError, setSendError] = useState(null);

  useEffect(() => {
    if (!syncToken) {
      setRedeeming(false);
      return;
    }

    let cancelled = false;
    const redeem = async () => {
      setRedeeming(true);
      setRedeemError(null);
      try {
        const redeemFn = httpsCallable(functions, "redeemOrdersSyncToken");
        const res = await redeemFn({ syncToken });
        if (cancelled) return;
        const payload = res.data || {};
        if (!payload.ok) {
          setRedeemError(payload.error || "Link synchronizacji wygasł lub jest nieprawidłowy.");
        } else {
          const list = Array.isArray(payload.orders) ? payload.orders : [];
          if (list.length > 0) {
            saveOrdersBatchLocally(list);
          }
          setSyncedEmail(payload.email || "");
          setSyncedOrders(list);
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Sync redeem error:", err);
          setRedeemError("Nie udało się zsynchronizować zgłoszeń. Spróbuj ponownie lub wyślij nowy link.");
        }
      } finally {
        if (!cancelled) setRedeeming(false);
      }
    };

    redeem();
    return () => {
      cancelled = true;
    };
  }, [syncToken]);

  const handleRequestLink = async (e) => {
    e.preventDefault();
    setSendError(null);
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@")) {
      setSendError("Wpisz poprawny adres e-mail podany w formularzu zgłoszenia.");
      return;
    }

    setSending(true);
    try {
      const requestFn = httpsCallable(functions, "requestOrdersSyncLink");
      await requestFn({ email: trimmed });
      setSentNotice(true);
    } catch (err) {
      console.error("Sync request error:", err);
      setSendError("Nie udało się wysłać wiadomości. Spróbuj ponownie za chwilę.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="order-sync-page">
      <Helmet>
        <title>Moje zgłoszenia i synchronizacja | przeglady-domu.com</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="order-sync-card">
        <div className="sync-topbar">
          <Link to="/" className="sync-back-link">
            <ArrowLeft size={16} /> Wróć na stronę główną
          </Link>
          <span className="sync-brand">przeglady-domu.com</span>
        </div>

        {syncToken ? (
          <div className="sync-redeem-body">
            {redeeming ? (
              <div className="sync-loading">
                <RefreshCw size={28} className="spin" />
                <h1>Synchronizujemy Twoje zgłoszenia...</h1>
                <p>Łączymy to urządzenie z Twoimi aktywnymi terminami przeglądów.</p>
              </div>
            ) : redeemError ? (
              <div className="sync-error-box">
                <AlertCircle size={32} />
                <h1>Link wygasł lub jest nieprawidłowy</h1>
                <p>{redeemError}</p>
                <Link to="/moje-zgloszenia" className="sync-btn primary">
                  Wyślij nowy link synchronizacji
                </Link>
              </div>
            ) : (
              <div className="sync-success-body">
                <div className="sync-badge success">
                  <CheckCircle2 size={16} /> Urządzenie zsynchronizowane
                </div>
                <h1>Gotowe! Zsynchronizowano {syncedOrders.length} {syncedOrders.length === 1 ? "zgłoszenie" : "zgłoszeń"}</h1>
                <p className="sync-lead">
                  Wszystkie zgłoszenia przypisane do adresu <strong>{syncedEmail}</strong> są już zapisane w panelu bocznym tego urządzenia.
                </p>

                {syncedOrders.length === 0 ? (
                  <div className="sync-empty">
                    Nie znaleziono aktywnych zgłoszeń dla tego adresu e-mail.
                  </div>
                ) : (
                  <div className="sync-orders-list">
                    {syncedOrders.map((o) => {
                      const isConfirmed = o.status === "ZATWIERDZONY";
                      const needsAction = o.status === "OCZEKUJE NA AKCEPTACJĘ";
                      return (
                        <div
                          key={o.orderId}
                          className={`sync-order-item ${
                            isConfirmed ? "confirmed" : needsAction ? "action" : ""
                          }`}
                        >
                          <div className="sync-order-info">
                            <span className="sync-order-status">
                              {isConfirmed ? (
                                <><CheckCircle2 size={13} /> Termin zatwierdzony</>
                              ) : needsAction ? (
                                <><Clock size={13} /> Oczekuje na akceptację</>
                              ) : (
                                <><Clock size={13} /> {o.status}</>
                              )}
                            </span>
                            <strong>{o.propertyLabel || "Przegląd techniczny"}</strong>
                            {o.address && <small>{o.address}</small>}
                            {o.scheduledDate && (
                              <span className="sync-order-date">
                                <Calendar size={13} /> {formatShortDate(o.scheduledDate)}
                              </span>
                            )}
                          </div>
                          <Link
                            to={`/termin/${o.orderId}/${o.token}`}
                            className="sync-order-link"
                          >
                            Zarządzaj <ArrowRight size={14} />
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="sync-footer-actions">
                  <Link to="/" className="sync-btn primary">
                    Przejdź na stronę główną (z panelem bocznym)
                  </Link>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="sync-request-body">
            <div className="sync-badge">
              <Smartphone size={15} /> Synchronizacja między urządzeniami bez hasła
            </div>
            <h1>Zsynchronizuj swoje zgłoszenia</h1>
            <p className="sync-lead">
              Składałeś zgłoszenie na telefonie, a teraz przeglądasz stronę na komputerze (lub odwrotnie)?
              Podaj adres e-mail użyty w formularzu — wyślemy bezpieczny link, który jednym kliknięciem wyświetli wszystkie Twoje zgłoszenia w panelu bocznym tego urządzenia.
            </p>

            {sentNotice ? (
              <div className="sync-sent-box">
                <CheckCircle2 size={24} />
                <div>
                  <strong>Sprawdź swoją skrzynkę e-mail!</strong>
                  <p>
                    Jeśli pod adresem <strong>{email.trim()}</strong> istnieją zgłoszenia, wysłaliśmy link synchronizujący (ważny 24h). Kliknij go na dowolnym urządzeniu, aby zobaczyć pełną listę terminów.
                  </p>
                </div>
              </div>
            ) : (
              <form className="sync-form" onSubmit={handleRequestLink}>
                <label htmlFor="sync-email-input">Adres e-mail podany przy zamówieniu</label>
                <div className="sync-input-row">
                  <div className="sync-input-wrap">
                    <Mail size={17} />
                    <input
                      id="sync-email-input"
                      type="email"
                      required
                      placeholder="np. jan.kowalski@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="sync-btn primary" disabled={sending}>
                    {sending ? "Wysyłanie..." : "Wyślij link na e-mail"}
                  </button>
                </div>
                {sendError && <p className="sync-inline-error">{sendError}</p>}
              </form>
            )}

            <div className="sync-divider">
              <span>lub</span>
            </div>

            <div className="sync-google-box">
              <ShieldCheck size={18} />
              <div>
                <strong>Korzystasz z konta Google lub jesteś zarządcą B2B?</strong>
                <p>
                  Zaloguj się w <Link to="/dashboard">Strefie Klienta</Link>, aby wszystkie Twoje zgłoszenia były synchronizowane automatycznie w czasie rzeczywistym na każdym urządzeniu.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
