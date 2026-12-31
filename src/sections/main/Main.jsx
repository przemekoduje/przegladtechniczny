import React, { useEffect, useRef } from "react";
import "./main.scss";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import OrderButton from "../../components/OrderButton/OrderButton";
import MainFooter from "../../components/MainFooter/MainFooter";
import AnimatedText from "../../components/animations/AnimatedText";
import MagneticButton from "../../components/animations/MagneticButton";
import { trackCtaClick } from "../../utils/analytics";

gsap.registerPlugin(ScrollTrigger);

export default function Main({ user, customCity }) {
  const sectionRef = useRef(null);
  const scannerLineRef = useRef(null);
  const maskLayerRef = useRef(null);

  useEffect(() => {
    // ScrollTrigger for scanner effect
    const ctx = gsap.context(() => {
      // Animate mask revealing the "blueprint" image and the laser line moving down
      gsap.to(maskLayerRef.current, {
        clipPath: 'inset(0% 0% 0% 0%)',
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        }
      });

      gsap.to(scannerLineRef.current, {
        top: '100%',
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const scrollToInspectionForm = () => {
    trackCtaClick("Umów przegląd", customCity ? `hero_${customCity}` : "hero_main", "#inspection-form");
    const formSection = document.getElementById("inspection-form");
    if (formSection) {
      formSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="hero-section" ref={sectionRef}>
      {/* Background Layer (Normal Image) */}
      <div
        className="hero-bg-normal"
        style={{ backgroundImage: 'url("/images/v2/heading_pic.webp")' }}
      ></div>

      {/* Masked Blueprint Layer & Scanner Line */}
      <div
        className="hero-bg-blueprint"
        ref={maskLayerRef}
        style={{ backgroundImage: 'url("/images/v2/heading_pic.webp")' }}
      >
        <div className="blueprint-overlay"></div>
      </div>

      <div className="scanner-line" ref={scannerLineRef}>
        <div className="scanner-flare"></div>
      </div>

      <div className="hero-content">
        <div className="hero-header-group">
          <div className="hero-badge">
            <span className="badge-dot"></span>
            <span className="badge-text-full">
              {customCity ? `${customCity} & Śląsk` : "Gliwice & Śląsk"}
            </span>
            <span className="badge-text-short">
              {customCity ? `${customCity} & Śląsk` : "Gliwice & Śląsk"}
            </span>
          </div>

          <h1 className="hero-title-container">
            <AnimatedText
              text="PRZEGLĄDY BUDOWLANE & TECHNICZNE"
              tag="span"
              className="city-name"
              delay={0.3}
            />
          </h1>

          <div className="hero-description-lines">
            <p className="desc-line">Roczne i 5-letnie kontrole, odbiory nieruchomości (deweloper i rynek wtórny) oraz inspekcje dronem w termowizji i pomiary terenowe.</p>
            <p className="desc-line credentials">Inżynier z uprawnieniami SLK/2122/OWOK/08 • Podpisany protokół PDF na e-mail nawet w 3 godziny (ad hoc).</p>
          </div>

          <div className="order-button-wrapper">
            <MagneticButton>
              <OrderButton
                text="Umów przegląd"
                userAvatar={user?.photoURL}
                onClick={scrollToInspectionForm}
              />
            </MagneticButton>
          </div>
        </div>
      </div>

      <div className="main-footer">
        <MainFooter />
      </div>
    </div>
  );
}