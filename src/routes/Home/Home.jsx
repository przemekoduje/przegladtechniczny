import React, { useEffect, useState, Suspense, lazy } from "react";
import "./home.scss";
import Main from "../../sections/main/Main";
import { useLocation } from "react-router-dom";
import Scope from "../../sections/scope/Scope";
import CityListBanner from "../../sections/CityListBanner/CityListBanner";
import HeroParallaxWrapper from "../../components/HeroParallaxWrapper/HeroParallaxWrapper";
import { useSectionTracker } from "../../utils/analytics";
import { Helmet } from "react-helmet-async";
import StickyOrderBar from "../../components/StickyOrderBar/StickyOrderBar";

// Lazy-load sekcji poniżej linii zagięcia (zmniejsza main.js i przyspiesza LCP/FCP)
const CtaBanner = lazy(() => import("../../sections/ctabanner/CtaBanner"));
const WhyImportant = lazy(() => import("../../sections/WhyImportant/WhyImportant"));
const InspectionFormSlide = lazy(() => import("../../sections/inspectionsForm/InspectionForm"));
const InspectionsTimeline = lazy(() => import("../../components/InspectionsTimeline/InspectionsTimeline"));
const Process = lazy(() => import("../../sections/process/Process"));
const Faq = lazy(() => import("../../sections/faq/Faq"));
const Footer = lazy(() => import("../../sections/footer/Footer"));

export default function Home({ user }) {
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  // Analityka - Śledzenie czasu na sekcjach
  const heroRef = useSectionTracker("hero_section");
  const scopeRef = useSectionTracker("scope_section");
  const importantRef = useSectionTracker("why_important_section");
  const formRef = useSectionTracker("inspection_form_section");
  const timelineRef = useSectionTracker("timeline_section");
  const faqRef = useSectionTracker("faq_section");

  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      setTimeout(() => {
        const id = location.hash.replace("#", "");
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 300);
    } else if (!location.state?.scrollTo) {
      window.scrollTo(0, 0);
    }
  }, [location.hash]);

  useEffect(() => {
    const scrollToId = location.state?.scrollTo;
    if (scrollToId) {
      const el = document.getElementById(scrollToId);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 200);
      }
    }
  }, [location.state]);

  // Blokowanie przewijania, gdy panel jest otwarty
  useEffect(() => {
    if (isPanelOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.body.style.overflow = "auto"; // Przywróć przewijanie przy odmontowaniu
    };
  }, [isPanelOpen]);

  return (
    <div className="home">

      <Helmet>
        <title>Przeglądy Budowlane Śląsk i Przegląd Domu | Inżynier Przemysław Rakotny</title>
        <meta name="description" content="Okresowe przeglądy budowlane i kompleksowy przegląd domu na Śląsku (Gliwice, Katowice, cała aglomeracja). Kontrole roczne, 5-letnie, gaz, prąd i wentylacja." />
        <link rel="canonical" href="https://przeglady-domu.com/" />
        <meta property="og:title" content="Przeglądy Budowlane Śląsk i Przegląd Domu | Inżynier Przemysław Rakotny" />
        <meta property="og:description" content="Okresowe przeglądy budowlane (roczne i 5-letnie), przegląd domu oraz kontrole instalacji gazowych, elektrycznych i wentylacyjnych na całym Śląsku." />
        <meta property="og:url" content="https://przeglady-domu.com/" />
        <meta property="og:type" content="website" />
      </Helmet>

      {/* SEKCJA 1 i 2 połączone efektem Parallax */}
      <div ref={heroRef}>
        <HeroParallaxWrapper>
          <Main
            user={user}
            isPanelOpen={isPanelOpen}
            setIsPanelOpen={setIsPanelOpen}
          />
          <CityListBanner />
        </HeroParallaxWrapper>
      </div>

      <div ref={scopeRef}>
        <Scope user={user} />
      </div>

      <Suspense fallback={<div style={{ minHeight: "200px" }} />}>
        <CtaBanner />

        <div ref={importantRef}>
          <WhyImportant />
        </div>

        <div ref={formRef}>
          <InspectionFormSlide />
        </div>

        <div ref={timelineRef}>
          <InspectionsTimeline />
          <Process />
        </div>

        <div ref={faqRef}>
          <Faq />
        </div>

        <Footer />
      </Suspense>
      <StickyOrderBar />
    </div>
  );
}
