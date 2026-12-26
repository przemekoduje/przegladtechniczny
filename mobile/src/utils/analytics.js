import { useEffect } from "react";
import { db } from "../services/firebase";
import { doc, updateDoc, setDoc, increment, getDoc } from "firebase/firestore";

export const GA_MEASUREMENT_ID =
  import.meta.env.VITE_GA_MEASUREMENT_ID || "G-032BEY0YZ9";

export const CONSENT_STORAGE_KEY = "pd_cookie_consent_v1";
export const EXCLUDE_ANALYTICS_STORAGE_KEY = "pd_exclude_analytics_v1";
const ATTRIBUTION_STORAGE_KEY = "pd_utm_attribution_v1";
const OPEN_CONSENT_EVENT = "pd:open-cookie-settings";

export const isDeviceExcludedFromAnalytics = () => {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(EXCLUDE_ANALYTICS_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
};

export const setDeviceExcludedFromAnalytics = (excluded) => {
  if (typeof window === "undefined") return;
  try {
    if (excluded) {
      localStorage.setItem(EXCLUDE_ANALYTICS_STORAGE_KEY, "true");
      window[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
    } else {
      localStorage.removeItem(EXCLUDE_ANALYTICS_STORAGE_KEY);
      window[`ga-disable-${GA_MEASUREMENT_ID}`] = false;
    }
  } catch {
    // ignore storage errors
  }
};

const getTodayDateString = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const isLocalEnvironment = () =>
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1");

const isBotOrAutomated = () => {
  if (typeof navigator === "undefined") return false;
  if (navigator.webdriver) return true;
  return /bot|crawler|spider|slurp|bingpreview|lighthouse|headless|prerender/i.test(
    navigator.userAgent || ""
  );
};

const isDebugMode = () =>
  typeof window !== "undefined" &&
  (isLocalEnvironment() || window.location.search.includes("ga_debug=true"));

const callGtag = (...args) => {
  if (typeof window === "undefined") return;
  if (isDeviceExcludedFromAnalytics() || window[`ga-disable-${GA_MEASUREMENT_ID}`]) return;
  if (typeof window.gtag === "function") {
    window.gtag(...args);
  } else {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(args);
  }
};

// ============================================================================
// 1. GOOGLE CONSENT MODE v2 (RODO / EEA) - SHARED WITH DESKTOP
// ============================================================================

export const getStoredConsent = () => {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      necessary: true,
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
      updatedAt: parsed.updatedAt || null,
    };
  } catch {
    return null;
  }
};

export const hasConsentDecision = () => getStoredConsent() !== null;

export const updateConsent = ({ analytics = false, marketing = false }) => {
  const payload = {
    necessary: true,
    analytics: Boolean(analytics),
    marketing: Boolean(marketing),
    updatedAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(payload));
  } catch (e) {
    console.warn("Could not persist cookie consent:", e);
  }

  callGtag("consent", "update", {
    analytics_storage: payload.analytics ? "granted" : "denied",
    ad_storage: payload.marketing ? "granted" : "denied",
    ad_user_data: payload.marketing ? "granted" : "denied",
    ad_personalization: payload.marketing ? "granted" : "denied",
  });

  callGtag("event", "consent_updated", {
    analytics_consent: payload.analytics ? "granted" : "denied",
    marketing_consent: payload.marketing ? "granted" : "denied",
    app_platform: "mobile_pwa",
  });

  return payload;
};

export const openCookieSettings = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_CONSENT_EVENT));
  }
};

export const onOpenCookieSettings = (callback) => {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(OPEN_CONSENT_EVENT, callback);
  return () => window.removeEventListener(OPEN_CONSENT_EVENT, callback);
};

// ============================================================================
// 2. UTM & CLICK-ID ATTRIBUTION
// ============================================================================

export const captureAttribution = () => {
  if (typeof window === "undefined") return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const keys = [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_term",
      "utm_content",
      "gclid",
      "fbclid",
    ];
    const incoming = {};
    keys.forEach((k) => {
      const val = params.get(k);
      if (val) incoming[k] = val;
    });

    const existingRaw = sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    const existing = existingRaw ? JSON.parse(existingRaw) : null;

    if (Object.keys(incoming).length > 0 || !existing) {
      const merged = {
        ...(existing || {}),
        ...incoming,
        landing_page:
          existing?.landing_page || `/m${window.location.hash || ""}${window.location.search || ""}`,
        initial_referrer: existing?.initial_referrer || document.referrer || "(direct)",
        captured_at: existing?.captured_at || new Date().toISOString(),
      };
      sessionStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(merged));
      return merged;
    }
    return existing;
  } catch {
    return null;
  }
};

export const getAttribution = () => {
  if (typeof window === "undefined") return {};
  try {
    const raw = sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

// ============================================================================
// 3. IP EXCLUSION (SHARED FIRESTORE SETTINGS)
// ============================================================================

let isCheckingIp = null;

export const checkIsIpIgnored = async () => {
  if (isDeviceExcludedFromAnalytics()) {
    window[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
    return true;
  }

  const cachedStatus = sessionStorage.getItem("is_ip_ignored");
  if (cachedStatus !== null) {
    const isIgnored = cachedStatus === "true";
    if (isIgnored) {
      window[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
    }
    return isIgnored;
  }

  if (isCheckingIp) return isCheckingIp;

  if (isLocalEnvironment()) {
    return true;
  }

  isCheckingIp = (async () => {
    try {
      const response = await fetch("https://api.ipify.org?format=json");
      const data = await response.json();
      const currentIp = data.ip;
      sessionStorage.setItem("current_ip", currentIp);

      const settingsDoc = await getDoc(doc(db, "settings", "analytics"));
      const ignoredIps = settingsDoc.exists() ? settingsDoc.data().ignoredIps || [] : [];
      const isIgnored = ignoredIps.includes(currentIp);
      sessionStorage.setItem("is_ip_ignored", isIgnored.toString());

      if (isIgnored) {
        window[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
      }
      return isIgnored;
    } catch {
      return false;
    } finally {
      isCheckingIp = null;
    }
  })();

  return isCheckingIp;
};

// ============================================================================
// 4. GA4 EVENTS & HASH-ROUTE PAGEVIEWS
// ============================================================================

const ROUTE_TITLES = {
  "/": "Przeglądy Domu (Mobile) | Strona Główna",
  "/zamow": "Przeglądy Domu (Mobile) | Formularz Zamówienia",
  "/audyt": "Przeglądy Domu (Mobile) | Interaktywny Audyt Budowlany",
  "/warto-wiedziec": "Przeglądy Domu (Mobile) | Prawo, Kary i Terminy",
  "/poradniki": "Przeglądy Domu (Mobile) | Poradniki i Blog",
  "/faq": "Przeglądy Domu (Mobile) | Często Zadawane Pytania (FAQ)",
};

export const trackEvent = (eventName, params = {}) => {
  if (typeof window === "undefined") return;
  if (isDeviceExcludedFromAnalytics() || window[`ga-disable-${GA_MEASUREMENT_ID}`]) return;

  const attribution = getAttribution();
  callGtag("event", eventName, {
    app_platform: "mobile_pwa",
    ...(attribution.utm_source ? { utm_source: attribution.utm_source } : {}),
    ...(attribution.utm_medium ? { utm_medium: attribution.utm_medium } : {}),
    ...(attribution.utm_campaign ? { utm_campaign: attribution.utm_campaign } : {}),
    ...(isDebugMode() ? { debug_mode: true } : {}),
    ...params,
  });
};

let lastPageView = { path: null, ts: 0 };
let isWritingDailyVisit = false;
const DAILY_VISIT_STORAGE_KEY = "pd_counted_visit_date_v1";

export const trackMobilePageView = async (hashPathname = "/") => {
  if (typeof window === "undefined") return;
  if (isDeviceExcludedFromAnalytics() || isBotOrAutomated()) return;

  captureAttribution();

  const normalized = hashPathname === "/" ? "/m/" : `/m${hashPathname}`;
  const title = ROUTE_TITLES[hashPathname] || document.title;
  document.title = title;

  const now = Date.now();
  if (!(lastPageView.path === normalized && now - lastPageView.ts < 1000)) {
    lastPageView = { path: normalized, ts: now };

    if (!window[`ga-disable-${GA_MEASUREMENT_ID}`]) {
      callGtag("event", "page_view", {
        page_title: title,
        page_location: `${window.location.origin}${normalized}${window.location.search}`,
        page_path: normalized,
        app_platform: "mobile_pwa",
        ...(isDebugMode() ? { debug_mode: true } : {}),
      });
    }
  }

  // Zliczanie unikalnych dziennych odsłon w Firestore (max 1 na przeglądarkę dziennie, wspólne z desktopem)
  const today = getTodayDateString();
  try {
    if (isWritingDailyVisit || localStorage.getItem(DAILY_VISIT_STORAGE_KEY) === today) {
      return;
    }
  } catch {
    // ignore storage errors
  }

  const isIgnored = await checkIsIpIgnored();
  if (isIgnored || isDeviceExcludedFromAnalytics()) return;

  try {
    if (isWritingDailyVisit || localStorage.getItem(DAILY_VISIT_STORAGE_KEY) === today) {
      return;
    }
    isWritingDailyVisit = true;
    localStorage.setItem(DAILY_VISIT_STORAGE_KEY, today);

    const docRef = doc(db, "page_views", today);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      await updateDoc(docRef, { count: increment(1) });
    } else {
      await setDoc(docRef, { date: today, count: 1 });
    }
  } catch (error) {
    console.error("Failed to track mobile page view:", error);
  } finally {
    isWritingDailyVisit = false;
  }
};

export const trackPhoneClick = (phoneNumber = "690029414", placement = "mobile") => {
  const cleaned = String(phoneNumber).replace(/\s+/g, "");
  trackEvent("phone_click", { phone_number: cleaned, placement, method: "tel" });
  trackEvent("contact", { method: "phone", placement });
};

export const trackCtaClick = (ctaLabel, placement, target = "/zamow") => {
  trackEvent("cta_click", { cta_label: ctaLabel, placement, target });
};

export const trackFormStep = (stepNumber, stepName, extra = {}) => {
  if (stepNumber === 1) {
    trackEvent("form_start", { form_name: "mobile_order_wizard", ...extra });
  }
  trackEvent("form_step", {
    form_name: "mobile_order_wizard",
    step_number: stepNumber,
    step_name: stepName,
    ...extra,
  });
};

export const trackGenerateLead = ({
  value = 299,
  city = "",
  buildingType = "",
  services = [],
  datePreference = "",
} = {}) => {
  trackEvent("generate_lead", {
    form_name: "mobile_order_wizard",
    value: Number(value) || 299,
    currency: "PLN",
    city,
    property_type: buildingType,
    services: Array.isArray(services) ? services.join(",") : String(services || ""),
    date_preference: datePreference,
  });
};

export const trackAuditInteraction = (areaId, areaName) => {
  trackEvent("audit_interaction", { service_id: areaId, service_title: areaName });
};

export const trackFaqExpand = (question, index) => {
  trackEvent("faq_expand", {
    question: String(question).slice(0, 100),
    faq_index: index,
  });
};

// ============================================================================
// 5. GLOBAL LINK DELEGATION & SCROLL DEPTH
// ============================================================================

let globalLinkTrackingInitialized = false;

export const initGlobalLinkTracking = () => {
  if (typeof document === "undefined" || globalLinkTrackingInitialized) return;
  globalLinkTrackingInitialized = true;

  document.addEventListener("click", (event) => {
    const anchor = event.target?.closest?.("a[href]");
    if (!anchor) return;

    const href = anchor.getAttribute("href") || "";
    const text = (anchor.textContent || "").trim().slice(0, 80);

    if (href.startsWith("tel:")) {
      const placement =
        anchor.closest("header") ? "mobile_header" :
        anchor.closest(".desktop-panel-drawer") ? "mobile_drawer" :
        anchor.closest(".wizard-success-view") ? "order_success" :
        anchor.closest(".home-hero") ? "mobile_hero" : "mobile_body";
      trackPhoneClick(href.replace(/^tel:/i, ""), placement);
      return;
    }

    if (href.startsWith("http://") || href.startsWith("https://")) {
      try {
        const url = new URL(href);
        if (url.hostname !== window.location.hostname) {
          trackEvent("outbound_click", {
            link_url: href,
            link_domain: url.hostname,
            link_text: text,
          });
        }
      } catch {}
    }
  });
};

export const useScrollDepthTracker = (routeKey) => {
  useEffect(() => {
    const milestones = [25, 50, 75, 90];
    const reached = new Set();
    let rafId = null;

    const checkScroll = () => {
      rafId = null;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 150) return;
      const percent = Math.round((window.scrollY / docHeight) * 100);

      milestones.forEach((m) => {
        if (percent >= m && !reached.has(m)) {
          reached.add(m);
          trackEvent("scroll_depth", {
            percent_scrolled: m,
            page_path: `/m${routeKey === "/" ? "/" : routeKey}`,
          });
        }
      });
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(checkScroll);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [routeKey]);
};
