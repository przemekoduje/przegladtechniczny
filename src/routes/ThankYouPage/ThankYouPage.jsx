import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { trackEvent } from "../../utils/analytics";
import "./ThankYouPage.scss";

const ThankYouPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    trackEvent("thank_you_view", {
      page_path: "/dziekuje",
    });
  }, []);

  return (
    <div className="thank-you-page">
      <div className="thank-you-content">
        <CheckCircleOutlineIcon className="success-icon" />
        <h1>Dziękuję za zapytanie!</h1>
        <p className="highlight-text">Twój numer jest u mnie.</p>
        <p className="details-text">
          Będę dzwonił w ciągu najbliższych 24 godzin z numeru{" "}
          <strong>
            <a href="tel:690029414" style={{ color: "inherit", textDecoration: "none" }}>
              690 029 414
            </a>
          </strong>.{" "}
          Przygotuj proszę informację o metrażu domu.
        </p>
        <button onClick={() => navigate("/")} className="back-btn">
          Wróć do strony głównej
        </button>
      </div>
    </div>
  );
};

export default ThankYouPage;
