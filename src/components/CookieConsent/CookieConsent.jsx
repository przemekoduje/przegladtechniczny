import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Shield, SlidersHorizontal, Check, X } from "lucide-react";
import {
  getStoredConsent,
  hasConsentDecision,
  updateConsent,
  onOpenCookieSettings,
} from "../../utils/analytics";
import "./CookieConsent.scss";

export default function CookieConsent() {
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
    updateConsent({
      analytics: analyticsEnabled,
      marketing: marketingEnabled,
    });
    setShowDetails(false);
    setIsVisible(false);
  };

  return (
    <div
      className="pd-cookie-banner"
      role="dialog"
      aria-live="polite"
      aria-label="Ustawienia plików cookies i analityki"
    >
      <div className="pd-cookie-card">
        <div className="pd-cookie-header">
          <div className="pd-cookie-title">
            <Shield size={18} className="pd-cookie-icon" />
            <span>Prywatność i pliki cookies</span>
          </div>
          {hasConsentDecision() && (
            <button
              type="button"
              className="pd-cookie-close"
              onClick={() => setIsVisible(false)}
              aria-label="Zamknij ustawienia cookies"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <p className="pd-cookie-text">
          Korzystamy z Google Analytics 4 (Consent Mode v2), aby mierzyć ruch i ulepszać
          formularz zamawiania przeglądów. Możesz zaakceptować wszystkie zgody lub wybrać
          tylko niezbędne. Szczegóły w{" "}
          <Link to="/polityka-prywatnosci" onClick={() => setIsVisible(false)}>
            Polityce Prywatności
          </Link>
          .
        </p>

        {showDetails && (
          <div className="pd-cookie-options">
            <label className="pd-cookie-option disabled">
              <div>
                <strong>Niezbędne (techniczne)</strong>
                <span>Wymagane do działania formularza, sesji i bezpieczeństwa.</span>
              </div>
              <input type="checkbox" checked disabled readOnly />
            </label>

            <label className="pd-cookie-option">
              <div>
                <strong>Analityczne (Google Analytics 4)</strong>
                <span>Pomiar odsłon, konwersji i jakości działania serwisu.</span>
              </div>
              <input
                type="checkbox"
                checked={analyticsEnabled}
                onChange={(e) => setAnalyticsEnabled(e.target.checked)}
              />
            </label>

            <label className="pd-cookie-option">
              <div>
                <strong>Marketingowe (Google Ads / atrybucja kampanii)</strong>
                <span>Pomiar skuteczności reklam i dopasowanie kampanii.</span>
              </div>
              <input
                type="checkbox"
                checked={marketingEnabled}
                onChange={(e) => setMarketingEnabled(e.target.checked)}
              />
            </label>
          </div>
        )}

        <div className="pd-cookie-actions">
          <button
            type="button"
            className="pd-cookie-btn pd-cookie-btn-ghost"
            onClick={handleRejectOptional}
          >
            Tylko niezbędne
          </button>

          {!showDetails ? (
            <button
              type="button"
              className="pd-cookie-btn pd-cookie-btn-outline"
              onClick={() => setShowDetails(true)}
            >
              <SlidersHorizontal size={14} />
              <span>Dostosuj</span>
            </button>
          ) : (
            <button
              type="button"
              className="pd-cookie-btn pd-cookie-btn-outline"
              onClick={handleSaveCustom}
            >
              Zapisz wybór
            </button>
          )}

          <button
            type="button"
            className="pd-cookie-btn pd-cookie-btn-primary"
            onClick={handleAcceptAll}
          >
            <Check size={14} />
            <span>Akceptuj wszystkie</span>
          </button>
        </div>
      </div>
    </div>
  );
}
