import { useEffect, useRef } from "react";
import { db } from "../firebase";
import { doc, updateDoc, setDoc, increment, getDoc } from "firebase/firestore";

export const GA_MEASUREMENT_ID =
  process.env.REACT_APP_GA_MEASUREMENT_ID || "G-032BEY0YZ9";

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

// Helper to get today's date in YYYY-MM-DD format based on local timezone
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

const isInternalRoute = (path = "") =>
  /^\/(admin|login|signUp|dashboard|moje-zgloszenia)/i.test(path);

const isDebugMode = () =>
  typeof window !== "undefined" &&
  (isLocalEnvironment() ||
    window.location.search.includes("ga_debug=true"));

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
// 1. GOOGLE CONSENT MODE v2 (RODO / EEA)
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
    app_platform: "desktop",
  });

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("pd:consent-changed", { detail: payload }));
  }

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
        landing_page: existing?.landing_page || window.location.pathname + window.location.search,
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
// 3. IP EXCLUSION (FIRESTORE SETTINGS)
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
    return true; // Zawsze ignoruj zapis do Firestore z localhost
  }

  isCheckingIp = (async () => {
    try {
      const response = await fetch("https://api.ipify.org?format=json");
      const data = await response.json();
      const currentIp = data.ip;
      sessionStorage.setItem("current_ip", currentIp);

      const settingsDocRef = doc(db, "settings", "analytics");
      const settingsDoc = await getDoc(settingsDocRef);
      let ignoredIps = [];
      if (settingsDoc.exists()) {
        ignoredIps = settingsDoc.data().ignoredIps || [];
      }

      const isIgnored = ignoredIps.includes(currentIp);
      sessionStorage.setItem("is_ip_ignored", isIgnored.toString());

      if (isIgnored) {
        window[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
      }

      return isIgnored;
    } catch (error) {
      console.warn("Could not check IP exclusion status.", error.message);
      return false;
    } finally {
      isCheckingIp = null;
    }
  })();

  return isCheckingIp;
};

// ============================================================================
// 4. CORE GA4 EVENT & PAGEVIEW TRACKING
// ============================================================================

export const trackEvent = (eventName, params = {}) => {
  if (typeof window === "undefined") return;
  if (isDeviceExcludedFromAnalytics() || window[`ga-disable-${GA_MEASUREMENT_ID}`]) return;

  const attribution = getAttribution();
  const payload = {
    app_platform: "desktop",
    page_path: window.location.pathname,
    ...(attribution.utm_source ? { utm_source: attribution.utm_source } : {}),
    ...(attribution.utm_medium ? { utm_medium: attribution.utm_medium } : {}),
    ...(attribution.utm_campaign ? { utm_campaign: attribution.utm_campaign } : {}),
    ...(isDebugMode() ? { debug_mode: true } : {}),
    ...params,
  };

  callGtag("event", eventName, payload);
};

let lastPageView = { path: null, ts: 0 };
let isWritingDailyVisit = false;
const DAILY_VISIT_STORAGE_KEY = "pd_counted_visit_date_v1";

/**
 * Tracks a GA4 virtual page_view on every SPA route change
 * AND keeps daily unique visitor counting in Firestore (max 1 per browser/day).
 */
export const trackPageView = async (customPath, customTitle) => {
  if (typeof window === "undefined") return;
  if (isDeviceExcludedFromAnalytics() || isBotOrAutomated()) return;

  const pagePath =
    customPath || `${window.location.pathname}${window.location.search}`;

  if (isInternalRoute(pagePath)) return;

  captureAttribution();

  const now = Date.now();

  // Deduplikacja dla React.StrictMode (podwójne wywołanie useEffect w dev)
  const shouldSendGa =
    !(lastPageView.path === pagePath && now - lastPageView.ts < 1000);

  if (shouldSendGa) {
    lastPageView = { path: pagePath, ts: now };

    // Krótkie opóźnienie, aby react-helmet-async zdążył zaktualizować document.title
    window.setTimeout(() => {
      if (isDeviceExcludedFromAnalytics() || window[`ga-disable-${GA_MEASUREMENT_ID}`]) return;
      callGtag("event", "page_view", {
        page_title: customTitle || document.title,
        page_location: window.location.href,
        page_path: pagePath,
        app_platform: "desktop",
        ...(isDebugMode() ? { debug_mode: true } : {}),
      });
    }, 120);
  }

  // Firestore daily unique browser counter (pomijany dla localhost, admina, botów i wykluczonych IP)
  const today = getTodayDateString();
  try {
    if (isWritingDailyVisit || localStorage.getItem(DAILY_VISIT_STORAGE_KEY) === today) {
      return;
    }
  } catch {
    // fallback if localStorage blocked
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
    console.error("Failed to track page view:", error);
  } finally {
    isWritingDailyVisit = false;
  }
};

// ============================================================================
// 5. DOMAIN CONVERSION & ENGAGEMENT HELPERS
// ============================================================================

export const trackPhoneClick = (phoneNumber = "690029414", placement = "unknown") => {
  const cleaned = String(phoneNumber).replace(/\s+/g, "");
  trackEvent("phone_click", {
    phone_number: cleaned,
    placement,
    method: "tel",
  });
  trackEvent("contact", {
    method: "phone",
    placement,
  });
};

export const trackCtaClick = (ctaLabel, placement, target = "#inspection-form") => {
  trackEvent("cta_click", {
    cta_label: ctaLabel,
    placement,
    target,
  });
};

export const trackFormStep = (formName, stepNumber, stepName, extra = {}) => {
  if (stepNumber === 1) {
    trackEvent("form_start", {
      form_name: formName,
      ...extra,
    });
  }
  trackEvent("form_step", {
    form_name: formName,
    step_number: stepNumber,
    step_name: stepName,
    ...extra,
  });
};

export const trackGenerateLead = ({
  formName = "inspection_form",
  value = 300,
  currency = "PLN",
  city = "",
  propertyType = "",
  services = [],
  extra = {},
} = {}) => {
  const numericValue = Number(value) || 300;
  trackEvent("generate_lead", {
    form_name: formName,
    value: numericValue,
    currency,
    city,
    property_type: propertyType,
    services: Array.isArray(services) ? services.join(",") : String(services || ""),
    ...extra,
  });
};

export const trackAuditInteraction = (serviceId, serviceTitle) => {
  trackEvent("audit_interaction", {
    service_id: serviceId,
    service_title: serviceTitle,
  });
};

export const trackFaqExpand = (question, index) => {
  trackEvent("faq_expand", {
    question: String(question).slice(0, 100),
    faq_index: index,
  });
};

export const trackBlogPostView = (slug, title, category = "") => {
  trackEvent("blog_article_view", {
    article_slug: slug,
    article_title: title,
    article_category: category,
  });
};

// ============================================================================
// 6. GLOBAL LINK DELEGATION (TEL / MAILTO / OUTBOUND)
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
      const number = href.replace(/^tel:/i, "");
      const placement =
        anchor.closest("header, nav") ? "header" :
        anchor.closest("footer") ? "footer" :
        anchor.closest(".cta-section") ? "cta_banner" :
        anchor.closest(".panel") ? "side_menu" : "page_body";
      trackPhoneClick(number, placement);
      return;
    }

    if (href.startsWith("mailto:")) {
      trackEvent("email_click", {
        email_target: href.replace(/^mailto:/i, ""),
        link_text: text,
      });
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
      } catch {
        // ignore invalid URL
      }
    }
  });
};

// ============================================================================
// 7. SCROLL DEPTH TRACKING (25%, 50%, 75%, 90%)
// ============================================================================

export const useScrollDepthTracker = (routeKey) => {
  useEffect(() => {
    const milestones = [25, 50, 75, 90];
    const reached = new Set();
    let rafId = null;

    const checkScroll = () => {
      rafId = null;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 200) return;
      const percent = Math.round((window.scrollY / docHeight) * 100);

      milestones.forEach((m) => {
        if (percent >= m && !reached.has(m)) {
          reached.add(m);
          trackEvent("scroll_depth", {
            percent_scrolled: m,
            page_path: window.location.pathname,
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

// ============================================================================
// 8. CORE WEB VITALS -> GA4
// ============================================================================

let webVitalsInitialized = false;

export const initWebVitalsTracking = () => {
  if (typeof window === "undefined" || webVitalsInitialized) return;
  webVitalsInitialized = true;

  import("web-vitals")
    .then((wv) => {
      const sendToGA = ({ name, delta, value, id, rating }) => {
        trackEvent("web_vitals", {
          metric_name: name,
          metric_id: id,
          metric_value: Math.round(name === "CLS" ? value * 1000 : value),
          metric_delta: Math.round(name === "CLS" ? delta * 1000 : delta),
          metric_rating: rating || "unknown",
          non_interaction: true,
        });
      };

      const cls = wv.onCLS || wv.getCLS;
      const fid = wv.onFID || wv.getFID;
      const fcp = wv.onFCP || wv.getFCP;
      const lcp = wv.onLCP || wv.getLCP;
      const ttfb = wv.onTTFB || wv.getTTFB;
      const inp = wv.onINP;

      if (cls) cls(sendToGA);
      if (fid) fid(sendToGA);
      if (fcp) fcp(sendToGA);
      if (lcp) lcp(sendToGA);
      if (ttfb) ttfb(sendToGA);
      if (inp) inp(sendToGA);
    })
    .catch(() => {
      // web-vitals unavailable
    });
};

// ============================================================================
// 9. SECTION TIME TRACKING (FIRESTORE + GA4)
// ============================================================================

export const trackSectionTime = async (sectionId, timeInSeconds) => {
  if (timeInSeconds < 1) return;

  if (timeInSeconds >= 3) {
    trackEvent("section_engagement", {
      section_id: sectionId,
      engagement_time_sec: timeInSeconds,
    });
  }

  const isIgnored = await checkIsIpIgnored();
  if (isIgnored) return;

  try {
    const today = getTodayDateString();
    const docRef = doc(db, "section_time", today);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      await updateDoc(docRef, {
        [sectionId]: increment(timeInSeconds),
      });
    } else {
      await setDoc(docRef, {
        date: today,
        [sectionId]: timeInSeconds,
      });
    }
  } catch (error) {
    console.error(`Failed to track section time for ${sectionId}:`, error);
  }
};

export const useSectionTracker = (sectionId) => {
  const elementRef = useRef(null);
  const startTimeRef = useRef(null);
  const accumulatedTimeRef = useRef(0);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          startTimeRef.current = Date.now();
        } else if (startTimeRef.current) {
          const timeSpent = (Date.now() - startTimeRef.current) / 1000;
          accumulatedTimeRef.current += timeSpent;
          startTimeRef.current = null;
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
      if (startTimeRef.current) {
        const timeSpent = (Date.now() - startTimeRef.current) / 1000;
        accumulatedTimeRef.current += timeSpent;
      }

      const roundedTime = Math.round(accumulatedTimeRef.current);
      if (roundedTime > 0) {
        trackSectionTime(sectionId, roundedTime);
      }
    };
  }, [sectionId]);

  return elementRef;
};
