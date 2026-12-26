import React, { useEffect, useState, useRef } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import {
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  AlertCircle,
  Home,
  FileText,
  Edit3,
  ArrowLeft,
  RefreshCw,
} from "lucide-react";
import { db, functions } from "../../firebase";
import { trackEvent } from "../../utils/analytics";
import {
  saveOrderLocally,
  saveOrdersBatchLocally,
  markOrderStatusSeen,
} from "../../utils/myOrdersStorage";
import {
  validateAppointmentDateTime,
  formatOrderNumber,
} from "../../utils/bookingValidation";
import "./OrderStatusPage.scss";

const INSPECTION_LABELS = {
  specjalista: "Odbiór techniczny mieszkania lub domu",
  budowlany: "Przegląd budowlany (5-letni)",
  budowlany_5lat: "Przegląd budowlany (5-letni)",
  budowlany_roczny: "Przegląd budowlany (roczny)",
  gaz: "Przegląd instalacji gazowej",
  elektryka: "Przegląd instalacji elektrycznej",
  wentylacja: "Przegląd wentylacji grawitacyjnej",
  kompletny: "Kompletny przegląd 5-letni (pakiet)",
  construction: "Przegląd ogólnobudowlany",
  gas: "Przegląd instalacji gazowej",
  electrical: "Pomiary elektryczne",
  chimney: "Przegląd wentylacji",
  energy: "Świadectwo energetyczne (ŚCHE)",
};

const formatDateTime = (dateString) => {
  if (!dateString) return null;
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  return date.toLocaleString("pl-PL", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const toDateTimeLocalValue = (dateString) => {
  if (!dateString) return "";
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return "";
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
};

const getInspectionsList = (inspections = {}) =>
  Object.entries(inspections)
    .filter(([, checked]) => checked)
    .map(([key]) => INSPECTION_LABELS[key] || key)
    .join(", ") || "Według ustaleń z inżynierem";

export default function OrderStatusPage() {
  const { orderId, token } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [dateError, setDateError] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [syncedCount, setSyncedCount] = useState(0);
  const handledActionRef = useRef(false);
  const syncedTokenRef = useRef(null);

  useEffect(() => {
    if (!orderId || !token) {
      setError("Nieprawidłowy link do zgłoszenia.");
      setLoading(false);
      return;
    }

    const docRef = doc(db, "userCarts", orderId);
    const unsubscribe = onSnapshot(
      docRef,
      (snap) => {
        if (!snap.exists()) {
          setError("Nie znaleziono takiego zgłoszenia.");
          setOrder(null);
        } else {
          const data = snap.data();
          if (!data.accessToken || data.accessToken !== token) {
            setError("Link jest nieprawidłowy lub wygasł. Skontaktuj się telefonicznie pod 690 029 414.");
            setOrder(null);
          } else {
            setOrder({ id: snap.id, ...data });
            setError(null);
            saveOrderLocally({
              orderId: snap.id,
              token,
              propertyLabel: `${data.property?.propertyType || "Przegląd"} – ${data.property?.nearestCity || ""}`,
              status: data.status || "Zgłoszenie przyjęte",
            });
            markOrderStatusSeen(snap.id, data.status || "Zgłoszenie przyjęte");
            if (data.scheduledDate) {
              setSelectedDate(toDateTimeLocalValue(data.scheduledDate));
            }
          }
        }
        setLoading(false);
      },
      (err) => {
        console.error("Błąd odczytu zgłoszenia:", err);
        setError("Nie udało się załadować zgłoszenia. Spróbuj odświeżyć stronę.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [orderId, token]);

  // Automatyczna synchronizacja paczki wszystkich zgłoszeń z tego samego e-maila na to urządzenie
  useEffect(() => {
    if (!order || !orderId || !token) return;
    const syncKey = `${orderId}:${token}`;
    if (syncedTokenRef.current === syncKey) return;
    syncedTokenRef.current = syncKey;

    const syncFn = httpsCallable(functions, "syncOrdersByOrderToken");
    syncFn({ orderId, token })
      .then((res) => {
        const list = res?.data?.orders;
        if (Array.isArray(list) && list.length > 0) {
          saveOrdersBatchLocally(list);
          if (list.length > 1) {
            setSyncedCount(list.length);
          }
        }
      })
      .catch((err) => {
        console.warn("Background multi-order sync skipped:", err?.message || err);
      });
  }, [order, orderId, token]);

  // Obsługa bezpośrednich akcji 1-kliknięciowych z e-maila (?action=accept lub ?action=pick)
  useEffect(() => {
    if (!order || handledActionRef.current) return;
    const action = searchParams.get("action");
    if (!action) return;

    handledActionRef.current = true;

    if (action === "pick") {
      setShowDatePicker(true);
      setSearchParams({}, { replace: true });
      window.setTimeout(() => {
        const input = document.getElementById("client-date-input");
        if (input) {
          input.scrollIntoView({ behavior: "smooth", block: "center" });
          input.focus();
        }
      }, 200);
    } else if (action === "accept" && order.status === "OCZEKUJE NA AKCEPTACJĘ" && order.scheduledDate) {
      setSaving(true);
      updateDoc(doc(db, "userCarts", order.id), {
        status: "ZATWIERDZONY",
        lastUpdatedBy: "client",
      })
        .then(() => {
          markOrderStatusSeen(order.id, "ZATWIERDZONY");
          trackEvent("appointment_date_accepted", {
            order_id: order.id,
            placement: "email_one_click",
          });
          setNotice("Termin został potwierdzony jednym kliknięciem z wiadomości e-mail! Do zobaczenia na miejscu.");
        })
        .catch((err) => {
          console.error("Email 1-click accept failed:", err);
        })
        .finally(() => {
          setSaving(false);
          setSearchParams({}, { replace: true });
        });
    } else {
      setSearchParams({}, { replace: true });
    }
  }, [order, searchParams, setSearchParams]);

  const handleAcceptDate = async () => {
    if (!order || saving) return;
    setSaving(true);
    setNotice(null);
    try {
      await updateDoc(doc(db, "userCarts", order.id), {
        status: "ZATWIERDZONY",
        lastUpdatedBy: "client",
      });
      trackEvent("appointment_date_accepted", { order_id: order.id });
      setShowDatePicker(false);
      setNotice("Termin został potwierdzony! Inżynier otrzymał powiadomienie.");
    } catch (err) {
      console.error(err);
      alert("Nie udało się zatwierdzić terminu. Spróbuj ponownie lub zadzwoń pod 690 029 414.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProposedDate = async (e) => {
    e.preventDefault();
    const res = validateAppointmentDateTime(selectedDate, { required: true });
    if (!res.valid) {
      setDateError(res.error);
      return;
    }
    setDateError(null);
    setSaving(true);
    setNotice(null);
    try {
      await updateDoc(doc(db, "userCarts", order.id), {
        scheduledDate: selectedDate,
        status: "KLIENT PROPONUJE TERMIN",
        lastUpdatedBy: "client",
      });
      trackEvent("appointment_date_proposed", { order_id: order.id });
      setShowDatePicker(false);
      setNotice("Twoja propozycja terminu została zapisana! Inżynier potwierdzi ją mailowo lub telefonicznie.");
    } catch (err) {
      console.error(err);
      setDateError("Nie udało się zapisać terminu. Spróbuj ponownie lub zadzwoń pod 690 029 414.");
    } finally {
      setSaving(false);
    }
  };

  const getStatusMeta = (status) => {
    switch (status) {
      case "ZATWIERDZONY":
        return {
          cls: "confirmed",
          label: "Termin zatwierdzony",
          hint: "Wizyta jest potwierdzona. Płatność następuje dopiero po przeglądzie.",
        };
      case "OCZEKUJE NA AKCEPTACJĘ":
        return {
          cls: "action-needed",
          label: "Inżynier zaproponował termin — potwierdź",
          hint: "Sprawdź poniższą propozycję terminu. Możesz ją zaakceptować jednym kliknięciem lub wybrać inną datę.",
        };
      case "KLIENT PROPONUJE TERMIN":
        return {
          cls: "pending",
          label: "Czeka na potwierdzenie inżyniera",
          hint: "Twoja propozycja terminu jest już u inżyniera. Po jej zatwierdzeniu otrzymasz powiadomienie.",
        };
      case "DO ZMIANY":
        return {
          cls: "warning",
          label: "Termin do zmiany",
          hint: "Wybierz poniżej nowy dogodny termin wizyty.",
        };
      default:
        return {
          cls: "pending",
          label: status || "Zgłoszenie przyjęte",
          hint: "Możesz już teraz zaproponować dogodną datę i godzinę wizyty poniżej lub poczekać na propozycję inżyniera.",
        };
    }
  };

  const minDateTime = new Date(
    Date.now() - new Date().getTimezoneOffset() * 60000
  )
    .toISOString()
    .slice(0, 16);

  if (loading) {
    return (
      <div className="order-status-page">
        <div className="order-status-card center">
          <p>Ładowanie szczegółów Twojego zgłoszenia...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="order-status-page">
        <div className="order-status-card center">
          <AlertCircle size={40} color="#ef4444" />
          <h1>Nie można otworzyć zgłoszenia</h1>
          <p>{error || "Brak danych zgłoszenia."}</p>
          <div className="status-actions-row">
            <a href="tel:690029414" className="btn-primary">
              <Phone size={16} /> Zadzwoń: 690 029 414
            </a>
            <Link to="/" className="btn-secondary">
              <ArrowLeft size={16} /> Strona główna
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const statusMeta = getStatusMeta(order.status);

  return (
    <div className="order-status-page">
      <div className="order-status-card">
        <div className="order-status-topbar">
          <div className="brand-badge">
            <ShieldCheck size={18} color="#f97316" />
            <span>przeglady-domu.com • Bez logowania</span>
          </div>
          <Link to="/" className="back-link">
            <ArrowLeft size={15} /> Wróć na stronę
          </Link>
        </div>

        <h1>Zarządzanie terminem przeglądu</h1>
        <p className="subtitle">
          Zgłoszenie nr <code>{order.id.slice(0, 8).toUpperCase()}</code>
          {order.contact?.name ? ` • ${order.contact.name}` : ""}
        </p>

        {syncedCount > 1 && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "9px 13px",
              marginBottom: "14px",
              borderRadius: "10px",
              background: "#f0fdf4",
              border: "1px solid #bbf7d0",
              color: "#166534",
              fontSize: "13px",
              fontWeight: 600,
            }}
          >
            <RefreshCw size={14} />
            <span>
              Zsynchronizowano wszystkie Twoje zgłoszenia ({syncedCount}) w panelu bocznym tego urządzenia.
            </span>
          </div>
        )}

        <div className={`status-banner ${statusMeta.cls}`}>
          <div className="status-banner-title">
            {order.status === "ZATWIERDZONY" ? (
              <CheckCircle2 size={20} />
            ) : (
              <Clock size={20} />
            )}
            <strong>{statusMeta.label}</strong>
          </div>
          <p>{statusMeta.hint}</p>
        </div>

        {notice && <div className="success-toast">{notice}</div>}

        {/* SEKCJA TERMINU */}
        <div className="appointment-box">
          <div className="appointment-box-head">
            <Calendar size={20} color="#f97316" />
            <h2>Termin wizyty inżyniera</h2>
          </div>

          {order.scheduledDate ? (
            <div className="current-date-display">
              <span className="label">Aktualnie wskazany termin:</span>
              <strong>{formatDateTime(order.scheduledDate)}</strong>
            </div>
          ) : (
            <p className="no-date-info">
              Nie wybrano jeszcze konkretnej daty i godziny. Możesz ją zaproponować teraz:
            </p>
          )}

          {order.status === "OCZEKUJE NA AKCEPTACJĘ" && order.scheduledDate && (
            <div className="approval-buttons">
              <button
                type="button"
                className="btn-accept"
                onClick={handleAcceptDate}
                disabled={saving}
              >
                <CheckCircle2 size={17} />
                {saving ? "Zapisywanie..." : "Akceptuję ten termin"}
              </button>
              <button
                type="button"
                className="btn-outline"
                onClick={() => setShowDatePicker(true)}
                disabled={saving}
              >
                <Edit3 size={16} /> Zaproponuj inny termin
              </button>
            </div>
          )}

          {(showDatePicker ||
            !order.scheduledDate ||
            order.status === "DO ZMIANY") && (
            <form className="date-picker-form" onSubmit={handleSaveProposedDate}>
              <label htmlFor="client-date-input">
                Wybierz dogodną datę i godzinę wizyty:
              </label>
              <input
                id="client-date-input"
                type="datetime-local"
                value={selectedDate}
                min={minDateTime}
                style={{
                  width: "100%",
                  maxWidth: "100%",
                  minWidth: 0,
                  boxSizing: "border-box",
                  borderColor: dateError ? "#dc2626" : undefined,
                }}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedDate(val);
                  if (val) {
                    const check = validateAppointmentDateTime(val, { required: true });
                    setDateError(check.valid ? null : check.error);
                  } else {
                    setDateError(null);
                  }
                }}
                required
              />
              <small style={{ display: "block", fontSize: "12px", color: "#64748b", marginTop: "6px" }}>
                Godziny wizyt: Pon–Pt 07:00–20:00, Sobota 08:00–15:00 (bez niedziel i świąt). Numer zgłoszenia:{" "}
                <strong>{formatOrderNumber(order.id)}</strong>
              </small>
              {dateError && (
                <div
                  role="alert"
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "6px",
                    marginTop: "8px",
                    padding: "8px 10px",
                    borderRadius: "8px",
                    background: "#fef2f2",
                    border: "1px solid #fecaca",
                    color: "#dc2626",
                    fontSize: "12.5px",
                    fontWeight: 600,
                  }}
                >
                  <AlertCircle size={14} style={{ flexShrink: 0, marginTop: "2px" }} />
                  <span>{dateError}</span>
                </div>
              )}
              <div className="picker-actions">
                <button type="submit" className="btn-primary" disabled={saving}>
                  <Calendar size={16} />
                  {saving ? "Zapisywanie..." : "Zapisz proponowany termin"}
                </button>
                {showDatePicker && order.scheduledDate && (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setShowDatePicker(false)}
                  >
                    Anuluj
                  </button>
                )}
              </div>
            </form>
          )}

          {!showDatePicker &&
            order.scheduledDate &&
            order.status !== "OCZEKUJE NA AKCEPTACJĘ" &&
            order.status !== "DO ZMIANY" && (
              <button
                type="button"
                className="btn-outline"
                style={{ marginTop: "12px" }}
                onClick={() => setShowDatePicker(true)}
              >
                <Edit3 size={16} />{" "}
                {order.status === "ZATWIERDZONY"
                  ? "Poproś o zmianę terminu"
                  : "Zmień proponowany termin"}
              </button>
            )}
        </div>

        {/* SZCZEGÓŁY ZGŁOSZENIA */}
        <div className="details-grid">
          <div className="detail-item">
            <Home size={16} />
            <div>
              <span>Obiekt</span>
              <strong>{order.property?.propertyType || "Nieruchomość"}</strong>
            </div>
          </div>

          <div className="detail-item">
            <MapPin size={16} />
            <div>
              <span>Adres</span>
              <strong>
                {order.property?.propertyAddress || "Nie podano"},{" "}
                {order.property?.nearestCity || ""}
              </strong>
            </div>
          </div>

          <div className="detail-item full">
            <FileText size={16} />
            <div>
              <span>Zakres kontroli</span>
              <strong>{getInspectionsList(order.property?.inspections)}</strong>
            </div>
          </div>

          {order.property?.estimatedCost && (
            <div className="detail-item full highlight-cost">
              <ShieldCheck size={16} />
              <div>
                <span>Koszt przeglądu (płatność po wizycie)</span>
                <strong>{order.property.estimatedCost}</strong>
              </div>
            </div>
          )}
        </div>

        <div className="contact-footer">
          <p>
            Zapisz ten link (lub wróć do niego z e-maila), aby w dowolnym momencie
            sprawdzić lub zmienić termin wizyty bez zakładania konta.
          </p>
          <a href="tel:690029414" className="btn-call">
            <Phone size={16} /> Bezpośredni kontakt z inżynierem: 690 029 414
          </a>
        </div>
      </div>
    </div>
  );
}
