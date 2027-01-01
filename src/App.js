import React, { useEffect, Suspense, lazy } from "react";

import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  Navigate,
  useParams,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";

// --- IMPORTY KRYTYCZNE (STRONA GŁÓWNA I LAYOUT) ---
import Home from "./routes/Home/Home";
import Layout from "./layouts/Layout";
import AdminRoute from "./components/AdminRoute/AdminRoute";
import { citiesData } from "./helpers/citiesData";
import CookieConsent from "./components/CookieConsent/CookieConsent";
import MyOrderSideBanner from "./components/MyOrderSideBanner/MyOrderSideBanner";
import {
  trackPageView,
  captureAttribution,
  initGlobalLinkTracking,
  useScrollDepthTracker,
} from "./utils/analytics";

// --- LAZY-LOADED PODSTRONY (CODE SPLITTING: Quill, Recharts, podstrony usług i bloga) ---
const Login = lazy(() => import("./components/Login/Login"));
const SignUp = lazy(() => import("./components/SignUp/SignUp"));
const PrzewodnikOcena = lazy(() => import("./routes/Landingi/PrzewodnikOcena/PrzewodnikOcena"));
const BlogDB = lazy(() => import("./routes/BlogDB/BlogDB"));
const AdminPanel = lazy(() => import("./routes/AdminPanel/AdminPanel"));
const UserDashboard = lazy(() => import("./routes/UserDashboard/UserDashboard"));
const PrzegladB = lazy(() => import("./routes/PrzegladB/PrzegladB"));
const PrzegladG = lazy(() => import("./routes/PrzegladG/PrzegladG"));
const PrzegladE = lazy(() => import("./routes/PrzegladE/PrzegladE"));
const PrzegladW = lazy(() => import("./routes/PrzegladW/PrzegladW"));
const OdbiorTechniczny = lazy(() => import("./routes/OdbiorTechniczny/OdbiorTechniczny"));
const InspekcjeDronem = lazy(() => import("./routes/InspekcjeDronem/InspekcjeDronem"));
const FormLanding = lazy(() => import("./routes/FormLanding/FormLanding"));
const Terms = lazy(() => import("./routes/legal/Terms.jsx"));
const PrivacyPolicy = lazy(() => import("./routes/legal/PrivacyPolicy.jsx"));
const SingleBlogPost = lazy(() => import("./routes/SingleBlogPost/SingleBlogPost"));
const ThankYouPage = lazy(() => import("./routes/ThankYouPage/ThankYouPage"));
const OrderStatusPage = lazy(() => import("./routes/OrderStatusPage/OrderStatusPage"));
const OrderSyncPage = lazy(() => import("./routes/OrderSyncPage/OrderSyncPage"));
const CityLandingPage = lazy(() => import("./routes/CityLandingPage/CityLandingPage"));
const AggressiveLanding = lazy(() => import("./routes/AggressiveLanding/AggressiveLanding"));

function BlogSlugRedirect() {
  const { slug } = useParams();
  return <Navigate to={`/blog/${slug}`} replace />;
}

function RedirectToMobile() {
  useEffect(() => {
    window.location.href = `/m/${window.location.search || ""}`;
  }, []);
  return null;
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}

function AppContent() {
  const { currentUser: user } = useAuth();
  // const [user, setUser] = useState(null); // Managed by AuthProvider
  // const [loadingUser, setLoadingUser] = useState(true); // Managed by AuthProvider
  // const [isPanelOpen, setIsPanelOpen] = useState(false); // Jeśli nieużywane w App.js, można usunąć
  // const [showFlyout, setShowFlyout] = useState(false);

  const location = useLocation();

  useScrollDepthTracker(location.pathname);

  useEffect(() => {
    captureAttribution();
    initGlobalLinkTracking();
  }, []);

  useEffect(() => {
    trackPageView(`${location.pathname}${location.search}`);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const isMobileDevice = /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || (window.innerWidth <= 768 && 'ontouchstart' in window);
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.get('forceDesktop') === 'true') {
      sessionStorage.setItem('forceDesktop', 'true');
    }
    const forceDesktop = sessionStorage.getItem('forceDesktop') === 'true';

    if (isMobileDevice && !forceDesktop && location.pathname === '/') {
      window.location.href = `/m/${window.location.search || ""}`;
    }
  }, [location.pathname]);

  const isFullWidthPage = [
    "/login",
    "/signUp",
    "/adminLogin",
    "/przewodnik",
  ].includes(location.pathname);

  // --- EFEKTY (Flyout, Scroll) ---
  // useEffect(() => {
  //   const interval = setInterval(() => {
  //     setShowFlyout(true);
  //     setTimeout(() => setShowFlyout(false), 4000);
  //   }, Math.random() * 20000 + 10000);
  //   return () => clearInterval(interval);
  // }, []);

  useEffect(() => {
    const locationState = location.state;
    const isScrollTarget = locationState?.scrollTo === "inspectionForm";
    const isAllowedPath = ["/", "/form"].includes(location.pathname);

    if (isScrollTarget && isAllowedPath) {
      const inspectionFormElement = document.querySelector(".inspection-form");
      if (inspectionFormElement) {
        inspectionFormElement.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, [location.state, location.pathname]);

  return (
    <div className={`App ${isFullWidthPage ? "full-width" : ""}`}>
      <ScrollToTop />
      <Suspense fallback={<div style={{ minHeight: "100vh", background: "#f8fafc" }} />}>
      <Routes>
        {/* --- STRONA GŁÓWNA --- */}
        <Route
          path="/"
          element={
            <Layout user={user}>
              <Home user={user} />
            </Layout>
          }
        />

        {/* --- AUTH & ADMIN --- */}
        <Route path="/login" element={<Login />} />
        <Route path="/signUp" element={<SignUp />} />

        {/* Protected Admin Routes */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminPanel />
            </AdminRoute>
          }
        />

        <Route
          path="/dashboard"
          element={
            <UserDashboard user={user} />
          }
        />

        {/* --- BEZ LOGOWANIA: ZARZĄDZANIE TERMINEM I SYNCHRONIZACJA URZĄDZEŃ --- */}
        <Route path="/termin/:orderId/:token" element={<OrderStatusPage />} />
        <Route path="/moje-zgloszenia" element={<OrderSyncPage />} />
        <Route path="/moje-zgloszenia/:syncToken" element={<OrderSyncPage />} />


        {/* --- LANDINGI SPECJALNE --- */}
        <Route path="/przewodnik" element={<PrzewodnikOcena />} />
        {/* <Route path="/fach" element={<Fachowiec user={user} />} /> */}
        {/* <Route path="/hero" element={<HeroSnapScroller user={user} />} /> */}
        <Route path="/landing" element={<Layout user={user}><AggressiveLanding /></Layout>} />
        <Route path="/dziekuje" element={<Layout user={user}><ThankYouPage /></Layout>} />

        {/* --- BLOG --- */}
        <Route
          path="/blog"
          element={
            <Layout user={user}>
              <BlogDB />
            </Layout>
          }
        />
        <Route
          path="/blog/:slug"
          element={
            <Layout user={user}>
              <SingleBlogPost />
            </Layout>
          }
        />
        {/* Redirect legacy / deleted / renamed blog URLs */}
        <Route path="/blog/dom-bez-niespodzianek-10-awarii-ktorym-mozesz-z-latwoscia-zapobiec" element={<Navigate to="/przeglad-budowlany" replace />} />
        <Route path="/blog/plan-zagospodarowania-przestrzennego-klucz-do-spokojnego-zycia-w-nowym-domu" element={<Navigate to="/blog/kupujesz-dom-czesc-615-mpzp-plan-ogolny-gminy-2027-i-ryzyko-sasiedztwa-inwestycji" replace />} />
        <Route path="/blog/ubezpieczenia-a-koszty-eksploatacji-budynkow-co-warto-wiedziec" element={<Navigate to="/blog/szkody-budowlane-a-ubezpieczenie-domu-owu-kiedy-ubezpieczyciel-moze-odmowic-odszkodowania" replace />} />
        <Route path="/blog/-kupujesz-dom-oto-15-rzeczy-o-ktorych-nie-mozesz-zapomniec-zanim-sie-ostatecznie-zdecydujesz-aby-pozniej-mieszkac-i-spac-spokojnie-czesc-115-ksiega-wieczysta" element={<Navigate to="/blog/kupujesz-dom-czesc-115-ksiega-wieczysta-i-stan-prawny-nieruchomosci" replace />} />
        <Route path="/blog/kupujesz-dom-oto-15-rzeczy-o-ktorych-nie-mozesz-zapomniec-zanim-sie-ostatecznie-zdecydujesz-aby-pozniej-mieszkac-i-spac-spokojnie-czesc-215-pozwoleniu-na-budowe-i-uzytkowanie-odbior-budynku-i-dokumentacja-techniczna" element={<Navigate to="/blog/kupujesz-dom-czesc-215-pozwolenie-na-budowe-odbior-budynku-i-dokumentacja-techniczna" replace />} />
        <Route path="/blog/kupujesz-dom-oto-15-rzeczy-o-ktorych-nie-mozesz-zapomniec-zanim-sie-ostatecznie-zdecydujesz-aby-pozniej-mieszkac-i-spac-spokojnie-czesc-315-uzytkowanie-wieczyste-i-oplaty-przeksztalceniowe-" element={<Navigate to="/blog/kupujesz-dom-czesc-315-uzytkowanie-wieczyste-i-oplaty-przeksztalceniowe" replace />} />
        <Route path="/blog/kupujesz-dom-oto-15-rzeczy-o-ktorych-nie-mozesz-zapomniec-zanim-sie-ostatecznie-zdecydujesz-aby-pozniej-mieszkac-i-spac-spokojnie-czesc-415-stan-techniczny-budynku" element={<Navigate to="/blog/kupujesz-dom-czesc-415-stan-techniczny-budynku-i-instalacji" replace />} />
        <Route path="/blog/kupujesz-dom-oto-15-rzeczy-o-ktorych-nie-mozesz-zapomniec-zanim-sie-ostatecznie-zdecydujesz-aby-pozniej-mieszkac-i-spac-spokojnie-cz-515-dlaczego-warto-zasiegnac-opinii-sasiadow-przed-zakupem-domu" element={<Navigate to="/blog/kupujesz-dom-czesc-515-dlaczego-warto-zasiegnac-opinii-sasiadow-przed-zakupem-domu" replace />} />
        <Route path="/blog/czy-przeglad-techniczny-budynku-jest-obowiazkowy-w-2025-roku" element={<Navigate to="/blog/czy-przeglad-techniczny-budynku-jest-obowiazkowy-przepisy-2027" replace />} />
        <Route path="/blog/ile-kosztuje-przeglad-5letni-domu-w-2026-roku-cennik-i-ukryte-pulapki" element={<Navigate to="/blog/ile-kosztuje-przeglad-5letni-domu-w-2027-roku-cennik-i-ukryte-pulapki" replace />} />
        {/* Redirect legacy /blogDB URLs to canonical /blog */}
        <Route path="/blogDB" element={<Navigate to="/blog" replace />} />
        <Route path="/blogDB/:slug" element={<BlogSlugRedirect />} />

        {/* --- USŁUGI GŁÓWNE --- */}
        <Route
          path="/przeglad-budowlany"
          element={
            <Layout user={user}>
              <PrzegladB />
            </Layout>
          }
        />
        <Route
          path="/przeglad-gazowy"
          element={
            <Layout user={user}>
              <PrzegladG />
            </Layout>
          }
        />
        <Route
          path="/przeglad-wentylacyjny"
          element={
            <Layout user={user}>
              <PrzegladW />
            </Layout>
          }
        />
        <Route
          path="/przeglad-elektryczny"
          element={
            <Layout user={user}>
              <PrzegladE />
            </Layout>
          }
        />
        <Route
          path="/odbior-techniczny"
          element={
            <Layout user={user}>
              <OdbiorTechniczny user={user} />
            </Layout>
          }
        />
        <Route
          path="/inspekcje-dronem-termowizja"
          element={
            <Layout user={user}>
              <InspekcjeDronem user={user} />
            </Layout>
          }
        />

        {/* --- NOWOŚĆ: DYNAMICZNE LANDINGI DLA MIAST --- */}
        <Route
          path="/przeglad-budowlany-Rybnik"
          element={<Navigate to="/przeglad-budowlany-rybnik" replace />}
        />
        {citiesData.map((city) => (
          <Route
            key={city.slug}
            path={`/przeglad-budowlany-${city.slug}`}
            element={
              <Layout user={user}>
                <CityLandingPage />
              </Layout>
            }
          />
        ))}

        {/* --- FORMULARZ & LEGAL --- */}
        <Route
          path="/form"
          element={
            <Layout user={user}>
              <FormLanding user={user} />
            </Layout>
          }
        />
        <Route path="/kontakt" element={<Navigate to="/form" replace />} />
        <Route path="/cennik" element={<Navigate to="/#scope" replace />} />
        <Route path="/regulamin" element={<Terms />} />
        <Route path="/polityka-prywatnosci" element={<PrivacyPolicy />} />

        {/* --- DEDYKOWANA INSTANCJA MOBILNA --- */}
        <Route path="/m" element={<RedirectToMobile />} />
        <Route path="/m/*" element={<RedirectToMobile />} />
        <Route path="/mobile" element={<RedirectToMobile />} />

        {/* --- FALLBACK 404 --- */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
      <MyOrderSideBanner />
      <CookieConsent />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}