import React, { useState, useEffect } from 'react';
import { Shield, SlidersHorizontal, Check, X } from 'lucide-react';
import {
  getStoredConsent,
  hasConsentDecision,
  updateConsent,
  onOpenCookieSettings,
} from '../utils/analytics';

export default function CookieConsentMobile() {
  const [isVisible, setIsVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(true);
  const [marketingEnabled, setMarketingEnabled] = useState(false);

  useEffect(() => {
    const stored = getStoredConsent();
    if (stored) {
      setAnalyticsEnabled(stored.analytics);
      setMarketingEnabled(stored.marketing);
      setIsVisible(false);
    } else {
      setIsVisible(true);
    }

    const unsubscribe = onOpenCookieSettings(() => {
      const current = getStoredConsent();
      if (current) {
        setAnalyticsEnabled(current.analytics);
        setMarketingEnabled(current.marketing);
      }
      setShowDetails(true);
      setIsVisible(true);
    });

    return unsubscribe;
  }, []);

  if (!isVisible) return null;

  const handleAcceptAll = () => {
    updateConsent({ analytics: true, marketing: true });
    setAnalyticsEnabled(true);
    setMarketingEnabled(true);
    setShowDetails(false);
    setIsVisible(false);
  };

  const handleRejectOptional = () => {
    updateConsent({ analytics: false, marketing: false });
    setAnalyticsEnabled(false);
    setMarketingEnabled(false);
    setShowDetails(false);
    setIsVisible(false);
  };

  const handleSaveCustom = () => {
    updateConsent({ analytics: analyticsEnabled, marketing: marketingEnabled });
    setShowDetails(false);
    setIsVisible(false);
  };

  return (
    <div
      className="mobile-cookie-banner"
      role="dialog"
      aria-live="polite"
      aria-label="Ustawienia plików cookies"
    >
      <div className="mobile-cookie-card">
        <div className="mobile-cookie-head">
          <div className="mobile-cookie-title">
            <Shield size={16} color="#ff5f1f" />
            <span>Prywatność i pliki cookies</span>
          </div>
          {hasConsentDecision() && (
            <button
              type="button"
              className="mobile-cookie-close"
              onClick={() => setIsVisible(false)}
              aria-label="Zamknij"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <p className="mobile-cookie-desc">
          Używamy Google Analytics 4 (Consent Mode v2) do pomiaru ruchu i usprawniania formularza zamówień.{' '}
          <a href="/polityka-prywatnosci" target="_blank" rel="noopener noreferrer">
            Polityka prywatności
          </a>
        </p>

        {showDetails && (
          <div className="mobile-cookie-toggles">
            <label className="mobile-cookie-toggle">
              <span>
                <strong>Niezbędne</strong>
                <small>Działanie aplikacji i formularza</small>
              </span>
              <input type="checkbox" checked disabled readOnly />
            </label>
            <label className="mobile-cookie-toggle">
              <span>
                <strong>Analityczne (GA4)</strong>
                <small>Statystyki odwiedzin i konwersji</small>
              </span>
              <input
                type="checkbox"
                checked={analyticsEnabled}
                onChange={(e) => setAnalyticsEnabled(e.target.checked)}
              />
            </label>
            <label className="mobile-cookie-toggle">
              <span>
                <strong>Marketingowe</strong>
                <small>Pomiar skuteczności reklam</small>
              </span>
              <input
                type="checkbox"
                checked={marketingEnabled}
                onChange={(e) => setMarketingEnabled(e.target.checked)}
              />
            </label>
          </div>
        )}

        <div className="mobile-cookie-actions">
          <button
            type="button"
            className="mobile-cookie-btn ghost"
            onClick={handleRejectOptional}
          >
            Niezbędne
          </button>

          {!showDetails ? (
            <button
              type="button"
              className="mobile-cookie-btn outline"
              onClick={() => setShowDetails(true)}
            >
              <SlidersHorizontal size={13} />
              <span>Dostosuj</span>
            </button>
          ) : (
            <button
              type="button"
              className="mobile-cookie-btn outline"
              onClick={handleSaveCustom}
            >
              Zapisz
            </button>
          )}

          <button
            type="button"
            className="mobile-cookie-btn primary"
            onClick={handleAcceptAll}
          >
            <Check size={14} />
            <span>Akceptuj</span>
          </button>
        </div>
      </div>
    </div>
  );
}
