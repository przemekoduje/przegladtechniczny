import React, { useEffect } from 'react';
import { HashRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import './styles/mobile.css';
import DesktopHeaderMobile from './components/DesktopHeaderMobile';
import BottomTabBar from './components/BottomTabBar';
import CookieConsentMobile from './components/CookieConsentMobile';
import MyOrderSideBannerMobile from './components/MyOrderSideBannerMobile';
import {
  trackMobilePageView,
  captureAttribution,
  initGlobalLinkTracking,
  useScrollDepthTracker,
} from './utils/analytics';

// Subpage Views
import HomeView from './views/HomeView';
import OrderView from './views/OrderView';
import ScopeView from './views/ScopeView';
import WhyView from './views/WhyView';
import BlogView from './views/BlogView';
import FaqView from './views/FaqView';

function RouteTracker() {
  const { pathname } = useLocation();

  useScrollDepthTracker(pathname);

  useEffect(() => {
    captureAttribution();
    initGlobalLinkTracking();
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (document.body) {
      document.body.scrollTop = 0;
    }
    trackMobilePageView(pathname);
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <Router>
      <RouteTracker />
      <div className="mobile-app-wrapper">
        {/* Header wzorowany na desktopie (Logo + Tel 690 029 414 + Hamburger Panel) */}
        <DesktopHeaderMobile />

        {/* Dedykowane Podstrony */}
        <main>
          <Routes>
            <Route path="/" element={<HomeView />} />
            <Route path="/zamow" element={<OrderView />} />
            <Route path="/audyt" element={<ScopeView />} />
            <Route path="/warto-wiedziec" element={<WhyView />} />
            <Route path="/poradniki" element={<BlogView />} />
            <Route path="/faq" element={<FaqView />} />
            {/* Fallback do strony głównej */}
            <Route path="*" element={<HomeView />} />
          </Routes>
        </main>

        {/* Dyskretna dolna nawigacja kciukowa */}
        <BottomTabBar />
        <MyOrderSideBannerMobile />
        <CookieConsentMobile />
      </div>
    </Router>
  );
}
