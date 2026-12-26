import React, { useEffect, useState } from "react";
import { Bell, BellOff, CheckCircle2, Smartphone, Send, Share } from "lucide-react";
import {
  detectPushEnvironment,
  getCurrentPushSubscription,
  subscribeAdminPush,
  unsubscribeAdminPush,
  sendTestAdminPush,
} from "../../utils/adminPush";

export default function AdminPushBanner() {
  const [env, setEnv] = useState(() => detectPushEnvironment());
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  useEffect(() => {
    let active = true;
    const check = async () => {
      const currentEnv = detectPushEnvironment();
      if (!active) return;
      setEnv(currentEnv);
      if (currentEnv.supported) {
        const sub = await getCurrentPushSubscription();
        if (active) setIsSubscribed(Boolean(sub));
      }
      if (active) setChecking(false);
    };
    check();
    return () => {
      active = false;
    };
  }, []);

  const handleEnable = async () => {
    setBusy(true);
    setStatusMsg(null);
    try {
      await subscribeAdminPush();
      setIsSubscribed(true);
      setEnv(detectPushEnvironment());
      setStatusMsg({
        type: "ok",
        text: "Powiadomienia Push włączone! Otrzymasz alert na ekranie przy każdym nowym zgłoszeniu.",
      });
    } catch (err) {
      setEnv(detectPushEnvironment());
      setStatusMsg({
        type: "error",
        text: err?.message || "Nie udało się włączyć powiadomień Push.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDisable = async () => {
    setBusy(true);
    setStatusMsg(null);
    try {
      await unsubscribeAdminPush();
      setIsSubscribed(false);
      setStatusMsg({
        type: "ok",
        text: "Powiadomienia Push wyłączone na tym urządzeniu.",
      });
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err?.message || "Nie udało się wyłączyć powiadomień.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleTest = async () => {
    setBusy(true);
    setStatusMsg(null);
    try {
      const res = await sendTestAdminPush();
      setStatusMsg({
        type: "ok",
        text:
          res?.sent > 0
            ? `Wysłano powiadomienie testowe na ${res.sent} ${res.sent === 1 ? "urządzenie" : "urządzenia"}!`
            : "Brak aktywnych urządzeń do wysłania testu. Kliknij najpierw Włącz powiadomienia.",
      });
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err?.message || "Błąd wysyłki powiadomienia testowego.",
      });
    } finally {
      setBusy(false);
    }
  };

  if (checking) return null;

  // iPhone / iPad otwarty w zwykłym Safari (niezainstalowany jeszcze na ekranie głównym)
  if (env.isIOS && !env.isStandalone) {
    return (
      <div className="admin-push-card ios-guide">
        <div className="push-card-head">
          <div className="push-icon-badge">
            <Smartphone size={18} />
          </div>
          <div>
            <h4>Zainstaluj jako aplikację na iPhone + powiadomienia Push</h4>
            <p>
              Apple wymaga zainstalowania strony na ekranie głównym (iOS 16.4+), aby uruchomić natywne powiadomienia na ekranie blokady:
            </p>
          </div>
        </div>
        <ol className="ios-install-steps">
          <li>
            Otwórz <strong>przeglady-domu.com</strong> w <strong>Safari</strong> i dotknij ikony{" "}
            <span className="inline-share-chip">
              <Share size={13} /> Udostępnij
            </span>{" "}
            na dole ekranu.
          </li>
          <li>
            Wybierz <strong>„Dodaj do ekranu początkowego”</strong> → <strong>Dodaj</strong>.
          </li>
          <li>
            Otwórz ikonę <strong>Przeglądy Domu</strong> z pulpitu iPhone’a, wejdź w Panel Admina i kliknij <strong>„Włącz powiadomienia Push”</strong>.
          </li>
        </ol>
      </div>
    );
  }

  if (!env.supported) {
    return null;
  }

  return (
    <div className={`admin-push-card ${isSubscribed ? "active" : ""}`}>
      <div className="push-card-row">
        <div className="push-card-head">
          <div className={`push-icon-badge ${isSubscribed ? "ok" : ""}`}>
            {isSubscribed ? <CheckCircle2 size={18} /> : <Bell size={18} />}
          </div>
          <div>
            <h4>
              {isSubscribed
                ? "Powiadomienia Push dla Admina są aktywne"
                : "Włącz powiadomienia Push (iPhone / Komputer)"}
            </h4>
            <p>
              {env.permission === "denied"
                ? "Powiadomienia są zablokowane w ustawieniach. Na iPhone: Ustawienia → Powiadomienia → Przeglądy Domu → Włącz."
                : isSubscribed
                ? "Dostaniesz natychmiastowe powiadomienie przy każdym nowym zgłoszeniu i zmianie terminu przez klienta."
                : "Otrzymuj natywne powiadomienia na ekranie telefonu od razu, gdy klient wyśle formularz lub zaakceptuje termin."}
            </p>
          </div>
        </div>

        <div className="push-card-actions">
          {!isSubscribed ? (
            <button
              type="button"
              className="btn-push-primary"
              onClick={handleEnable}
              disabled={busy || env.permission === "denied"}
            >
              <Bell size={15} />
              <span>{busy ? "Włączanie..." : "Włącz powiadomienia Push"}</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                className="btn-push-test"
                onClick={handleTest}
                disabled={busy}
              >
                <Send size={14} />
                <span>{busy ? "Wysyłanie..." : "Wyślij test"}</span>
              </button>
              <button
                type="button"
                className="btn-push-disable"
                onClick={handleDisable}
                disabled={busy}
                title="Wyłącz powiadomienia na tym urządzeniu"
              >
                <BellOff size={14} />
                <span>Wyłącz</span>
              </button>
            </>
          )}
        </div>
      </div>

      {statusMsg && (
        <p className={`push-status-msg ${statusMsg.type}`}>{statusMsg.text}</p>
      )}
    </div>
  );
}
