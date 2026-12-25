import React, { useState, useEffect } from "react";
import "./inspectionForm.scss";
import CustomDropdown from "../../components/CustomDropdown/CustomDropdown";
import { db } from "../../firebase";
import { collection, addDoc, Timestamp } from "firebase/firestore";

// import { auth } from "../../firebase";
// import { onAuthStateChanged } from "firebase/auth";
import { useAuth } from "../../contexts/AuthContext";
import PopupModal from "../../components/PopModal/PopModal";
import InfoIcon from "@mui/icons-material/Info";
import EventNoteIcon from "@mui/icons-material/EventNote";
import HouseIcon from "@mui/icons-material/House";
import {
  trackFormStep,
  trackGenerateLead,
  getAttribution,
} from "../../utils/analytics";
import { saveOrderLocally } from "../../utils/myOrdersStorage";

const HOUSE_INSPECTION_PRICES = {
  specjalista: 500,
  budowlany: 400,
  gaz: 250,
  elektryka: 400,
  wentylacja: 350,
  kompletny: 900,
};

const INSPECTION_LABELS = {
  specjalista: "odbiór techniczny nieruchomości",
  budowlany: "przegląd budowlany (5-letni)",
  budowlany_5lat: "przegląd budowlany (5-letni)",
  budowlany_roczny: "przegląd budowlany (roczny)",
  gaz: "przegląd instalacji gazowej",
  elektryka: "przegląd instalacji elektrycznej",
  wentylacja: "przegląd wentylacji grawitacyjnej",
  kompletny: "kompletny przegląd 5-letni",
  gas: "instalacja gazowa",
  construction: "przegląd budowlany",
  electrical: "instalacja elektryczna",
  chimney: "wentylacja",
  energy: "świadectwo energetyczne",
};

const calculatePropertyCost = (propertyType, inspections = {}) => {
  if (propertyType !== "dom jednorodzinny") {
    return inspections.specjalista ? 500 : null;
  }

  if (inspections.kompletny) {
    return 900 + (inspections.specjalista ? 500 : 0);
  }

  let total = 0;
  Object.entries(inspections).forEach(([key, checked]) => {
    if (checked && HOUSE_INSPECTION_PRICES[key]) {
      total += HOUSE_INSPECTION_PRICES[key];
    }
  });
  return total > 0 ? total : null;
};

const formatInspectionsSummary = (inspections = {}) =>
  Object.entries(inspections)
    .filter(([_, checked]) => checked)
    .map(([key]) => INSPECTION_LABELS[key] || key)
    .join(", ") || "brak";

const generateAccessToken = () => {
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    const bytes = new Uint8Array(12);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
};

const InspectionFormSlide = () => {
  const [submittedProperties, setSubmittedProperties] = useState([]);
  const [showSummary, setShowSummary] = useState(false);
  const [showList, setShowList] = useState(false);
  const [selectedType, setSelectedType] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { currentUser } = useAuth();
  // const [currentUser, setCurrentUser] = useState(null);
  const [popupMessage, setPopupMessage] = useState(null);

  const [formData, setFormData] = useState({
    propertyType: "",
    numberOfBlocks: "",
    propertyAddress: "",
    nearestCity: "",
    area: "",
    volume: "",
    floors: "",
    inspections: {
      gas: false,
      construction: false,
      electrical: false,
      chimney: false,
      energy: false,
    },
    preferredDate: "",
    customDate: "",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    selectAll: false,
    remindMe: false,
    acceptPrivacy: false,
    acceptTerms: false,
  });

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("firebaseUser"));
    if (user?.email) {
      setFormData((prev) => ({
        ...prev,
        contactEmail: user.email,
      }));
    }
  }, []);

  // useEffect(() => {
  //   const unsubscribe = onAuthStateChanged(auth, (user) => {
  //     if (user) {
  //       setCurrentUser(user);
  //     }
  //   });
  //
  //   return () => unsubscribe();
  // }, []);

  // 1. Odczyt danych po powrocie z logowania
  useEffect(() => {
    const savedProps = localStorage.getItem("pendingProperties");
    const savedContact = localStorage.getItem("pendingContact");

    if (savedProps) {
      setSubmittedProperties(JSON.parse(savedProps));
      setShowSummary(true);
      localStorage.removeItem("pendingProperties");
    }

    if (savedContact) {
      const contact = JSON.parse(savedContact);
      setFormData((prev) => ({
        ...prev,
        contactName: contact.name,
        contactEmail: contact.email,
        contactPhone: contact.phone,
        remindMe: contact.remindMe,
        acceptPrivacy: contact.acceptPrivacy,
        acceptTerms: contact.acceptTerms,
      }));
      localStorage.removeItem("pendingContact");
    }

    // 2. Przewiń do #inspectionForm
    // const hash = window.location.hash;
    // if (hash === "#inspectionForm") {
    //   const section = document.querySelector(hash);
    //   if (section) {
    //     setTimeout(() => section.scrollIntoView({ behavior: "smooth" }), 300);
    //   }
    // }
  }, []);




  const options = [
    { value: "dom jednorodzinny", label: "Dom jednorodzinny" },
    { value: "budynek wielorodzinny", label: "Budynek wielorodzinny" },
    { value: "nieruchomość komercyjna", label: "Nieruchomość komercyjna" },
  ];
  const optionsTime = [
    { value: "pilne", label: "jak najszybciej" },
    { value: "miesiac", label: "w przyszłym miesiącu" },
    { value: "konkretna_data", label: "wybieram konkretną datę i godzinę" },
    { value: "inny", label: "w innym terminie" },
  ];

  const isCurrentStepValid = () => {
    const step = filteredSteps[currentStep];

    if (step.title === "Wybierz rodzaj nieruchomości") {
      return formData.propertyType !== "";
    }

    if (step.title === "Podaj liczbę klatek") {
      return formData.numberOfBlocks !== "";
    }

    if (step.title === "Wybierz zakres przeglądów") {
      return Object.values(formData.inspections).some((v) => v === true);
    }

    if (step.title === "Adres nieruchomości") {
      return (
        formData.propertyAddress.trim() !== "" &&
        formData.nearestCity.trim() !== ""
      );
    }

    if (step.title === "Jak pilne jest przeprowadzenie przeglądu?") {
      if (formData.preferredDate === "konkretna_data") {
        return formData.customDate.trim() !== "";
      }
      return formData.preferredDate !== "";
    }

    return true;
  };

  const next = () => {
    if (!isCurrentStepValid()) {
      alert("Uzupełnij wymagane dane przed przejściem dalej.");
      return;
    }

    if (currentStep < filteredSteps.length - 1) {
      const nextStepIndex = currentStep + 1;
      const nextStepObj = filteredSteps[nextStepIndex];
      trackFormStep(
        "desktop_inspection_form",
        nextStepIndex,
        nextStepObj?.title?.trim() || `step_${nextStepIndex}`,
        { property_type: formData.propertyType || undefined }
      );
      setCurrentStep(nextStepIndex);
    }
  };

  const prev = () => {
    if (currentStep > 0) setCurrentStep((prev) => prev - 1);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmitProperty = () => {
    const calculatedCost = calculatePropertyCost(
      formData.propertyType,
      formData.inspections
    );

    const newEntry = {
      propertyType: formData.propertyType,
      numberOfBlocks: formData.numberOfBlocks,
      propertyAddress: formData.propertyAddress,
      nearestCity: formData.nearestCity,
      area: formData.area,
      volume: formData.volume,
      floors: formData.floors,
      inspections: formData.inspections,
      preferredDate:
        formData.preferredDate === "konkretna_data"
          ? formData.customDate
          : formData.preferredDate,
      customDate: formData.customDate || "",
      estimatedCost: calculatedCost ? `${calculatedCost} zł` : "Wycena indywidualna",
      estimatedCostValue: calculatedCost,
      contact: {
        name: formData.contactName,
        email: formData.contactEmail,
        phone: formData.contactPhone,
      },
    };

    setSubmittedProperties((prev) => [...prev, newEntry]);
    setShowList(true);
    setShowSummary(false);
    setCurrentStep(0);
    setFormData((prev) => ({
      ...prev,
      propertyType: "",
      numberOfBlocks: "",
      propertyAddress: "",
      nearestCity: "",
      area: "",
      volume: "",
      floors: "",
      inspections: {},
      preferredDate: "",
      customDate: "",
    }));
    setSelectedType(null);
  };

  const handleSendAndShowSummary = () => {
    if (formData.propertyAddress || formData.nearestCity) {
      handleSubmitProperty(); // tylko jeśli mamy coś wpisane
    }

    setShowList(false);
    setShowSummary(true);
  };

  const handleFinalSubmit = async () => {
    if (isSubmitting) return;

    if (!formData.acceptPrivacy || !formData.acceptTerms) {
      alert("Musisz zaakceptować wymagane zgody.");
      return;
    }

    const cleanedPhone = (formData.contactPhone || "").replace(/[^0-9]/g, "");
    const trimmedName = (formData.contactName || "").trim();
    const trimmedEmail = (formData.contactEmail || currentUser?.email || "").trim().toLowerCase();

    if (trimmedName.length < 2) {
      alert("Podaj proszę swoje imię, abyśmy wiedzieli, jak się do Ciebie zwrócić.");
      return;
    }

    if (cleanedPhone.length < 7) {
      alert("Podaj poprawny numer telefonu, aby inżynier mógł oddzwonić i potwierdzić termin.");
      return;
    }

    setIsSubmitting(true);

    try {
      const userId = currentUser
        ? currentUser.uid
        : "web-guest-" + Math.random().toString(36).substring(2, 9);
      const userEmail = trimmedEmail || "klient-web@przeglady-domu.com";
      const attribution = getAttribution();

      const createdLinks = [];

      for (const property of submittedProperties) {
        const accessToken = generateAccessToken();
        const hasChosenDate = Boolean(property.customDate && property.customDate.trim());
        const initialStatus = hasChosenDate ? "KLIENT PROPONUJE TERMIN" : "Zgłoszenie przyjęte";
        const docRef = await addDoc(collection(db, "userCarts"), {
          userId,
          userEmail,
          isGuest: !currentUser,
          accessToken,
          source: "Desktop Web (przeglady-domu.com)",
          createdAt: Timestamp.now(),
          property,
          ...(hasChosenDate ? { scheduledDate: property.customDate } : {}),
          contact: {
            name: trimmedName,
            email: trimmedEmail,
            phone: formData.contactPhone.trim(),
          },
          zgody: {
            remindMe: formData.remindMe,
            acceptPrivacy: formData.acceptPrivacy,
            acceptTerms: formData.acceptTerms,
          },
          attribution,
          status: initialStatus,
        });

        saveOrderLocally({
          orderId: docRef.id,
          token: accessToken,
          propertyLabel: `${property.propertyType} – ${property.nearestCity || ""}`,
          status: initialStatus,
        });

        createdLinks.push({
          id: docRef.id,
          url: `/termin/${docRef.id}/${accessToken}`,
          label: `${property.propertyAddress || property.propertyType} (${property.nearestCity || ""})`,
        });
      }

      const firstProp = submittedProperties[0] || {};
      const selectedServices = Object.entries(firstProp.inspections || {})
        .filter(([, checked]) => checked)
        .map(([key]) => key);

      const totalLeadValue = submittedProperties.reduce(
        (sum, prop) => sum + (prop.estimatedCostValue || 400),
        0
      );

      trackGenerateLead({
        formName: "desktop_inspection_form",
        value: Math.max(250, totalLeadValue),
        city: firstProp.nearestCity || "",
        propertyType: firstProp.propertyType || "",
        services: selectedServices,
        extra: {
          properties_count: submittedProperties.length,
          is_guest: !currentUser,
        },
      });

      const primaryLink = createdLinks[0]?.url;

      setPopupMessage(
        <>
          <p>
            <strong>Dziękujemy, {trimmedName}!</strong> Zgłoszenie zostało przyjęte i wysłane do inżyniera.
          </p>
          <p>
            Oddzwonimy pod numer <strong>{formData.contactPhone.trim()}</strong>
            {trimmedEmail ? ` oraz wyślemy link do zarządzania terminem na adres ${trimmedEmail}` : ""}.
          </p>
          {primaryLink && (
            <p style={{ marginTop: "12px" }}>
              <a
                href={primaryLink}
                style={{
                  display: "inline-block",
                  background: "#f97316",
                  color: "#fff",
                  padding: "10px 16px",
                  borderRadius: "10px",
                  textDecoration: "none",
                  fontWeight: 600,
                }}
              >
                📅 Wybierz lub sprawdź termin wizyty (bez logowania)
              </a>
            </p>
          )}
          {currentUser && (
            <p style={{ marginTop: "10px" }}>
              Wszystkie swoje zgłoszenia znajdziesz również w&nbsp;
              <a
                href="/dashboard"
                style={{ color: "#506446", textDecoration: "underline" }}
              >
                panelu klienta
              </a>
              .
            </p>
          )}
        </>
      );

      setSubmittedProperties([]);
      setShowSummary(false);
      setFormData((prev) => ({
        ...prev,
        contactName: "",
        contactPhone: "",
        contactEmail: currentUser?.email || "",
        selectAll: false,
        remindMe: false,
        acceptPrivacy: false,
        acceptTerms: false,
      }));
    } catch (error) {
      console.error("Błąd zapisu do bazy:", error);
      alert("Wystąpił błąd podczas zapisu. Zadzwoń bezpośrednio pod 690 029 414 lub spróbuj ponownie.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStepIcon = () => {
    if (step.title === " ") {
      return <InfoIcon style={{ color: "#395840", fontSize: 40 }} />;
    }

    if (step.isFinalStep) {
      return <HouseIcon style={{ color: "#395840", fontSize: 40 }} />;
    }

    return <EventNoteIcon style={{ color: "#395840", fontSize: 40 }} />;
  };

  const steps = [
    {
      title: " ",
      noValidation: true, // brak walidacji
      content: (
        <div className="form-steps">
          <div className="info-content">
            <h2>
              Umów certyfikowany przegląd w 3 minuty
            </h2>
            <ul>
              <li>
                <span>1</span>
                Wybierz co i gdzie mamy sprawdzić.
              </li>
              <li>
                <span>2</span>Otrzymasz wycenę błyskawicznie na maila/telefon.
              </li>
              <li>
                <span>3</span>
                Ty wybierasz dogodny termin. My dopasowujemy się do Ciebie.
              </li>
              <li>
                <span>4</span>Gotowe! Płacisz dopiero po otrzymaniu kompletu dokumentów.
              </li>
            </ul>
            {/* <button className="start-button" onClick={next}>Zaczynamy!</button> */}
          </div>
        </div>
      ),
    },
    {
      title: "Wybierz rodzaj nieruchomości",
      content: (
        <div className="form-steps">
          <CustomDropdown
            className="slide-version"
            options={options}
            placeholder="Wybierz typ nieruchomości"
            onSelect={(option) => {
              setFormData((prev) => ({ ...prev, propertyType: option.value }));
              setSelectedType(option.value);
            }}
            selectedValue={selectedType}
          />
        </div>
      ),
    },
    {
      title: "Podaj liczbę klatek",
      condition: formData.propertyType === "budynek wielorodzinny",
      content: (
        <input
          type="number"
          name="numberOfBlocks"
          value={formData.numberOfBlocks}
          onChange={handleChange}
          placeholder="np. 3"
        />
      ),
    },
    {
      title: "Wybierz zakres przeglądów",
      content: (
        <div className="inspection-checklist">
          {(formData.propertyType === "dom jednorodzinny" ? [
            {
              key: "specjalista",
              title: "Odbiór techniczny nieruchomości",
              desc: " ",
              newPrice: "500 zł",
            },
            {
              key: "budowlany",
              title: "Przegląd budowlany",
              desc: " (raz na 5 lat)",
              newPrice: "400 zł",
            },
            {
              key: "gaz",
              title: "Przegląd instalacji gazowej",
              desc: " (co 1 rok)",
              newPrice: "250 zł",
            },
            {
              key: "elektryka",
              title: "Przegląd instalacji elektrycznej",
              desc: " (raz na 5 lat)",
              newPrice: "400 zł",
            },
            {
              key: "wentylacja",
              title: "Przegląd wentylacji grawitacyjnej",
              desc: " (co 1 rok)",
              newPrice: "350 zł",
            },
            {
              key: "kompletny",
              title: "Kompletny przegląd 5-cio letni",
              desc: " (pakiet: budowlany + elektryczny + gaz + wentylacja)",
              newPrice: "900 zł",
            },
          ] : [
            {
              key: "specjalista",
              title: "Odbiór techniczny nieruchomości",
              desc: " ",
              newPrice: "od 500 zł",
            },
            {
              key: "budowlany_5lat",
              title: "Przegląd budowlany",
              desc: " (raz na 5 lat)",
              newPrice: "wyc. ind.",
            },
            {
              key: "budowlany_roczny",
              title: "Przegląd budowlany",
              desc: " (co 1 rok)",
              newPrice: "wyc. ind.",
            },
            {
              key: "gaz",
              title: "Przegląd instalacji gazowej",
              desc: " (co 1 rok)",
              newPrice: "wyc. ind.",
            },
            {
              key: "elektryka",
              title: "Przegląd instalacji elektrycznej",
              desc: " ",
              newPrice: "wyc. ind.",
            },
            {
              key: "kompletny",
              title: "Kompletny przegląd 5-cio letni",
              desc: " ",
              newPrice: "wyc. ind.",
            },
          ]).map((item) => (
            <label key={item.key} className="inspection-option">
              <input
                type="checkbox"
                name={item.key}
                checked={formData.inspections[item.key] || false}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    inspections: {
                      ...prev.inspections,
                      [item.key]: e.target.checked,
                    },
                  }))
                }
              />
              <div className="label-texts">
                <span className="title">{item.title}</span>
                <span className="desc">{item.desc}</span>
              </div>
              <div className="price">
                <span className="new">{item.newPrice}</span>
              </div>
            </label>
          ))}
        </div>
      ),
    },
    {
      title: "Adres nieruchomości",
      content: (
        <div className="contact-form">
          <input
            type="text"
            name="propertyAddress"
            value={formData.propertyAddress}
            onChange={handleChange}
            placeholder="Adres budynku/ulica *"
            required
          />
          <input
            type="text"
            name="nearestCity"
            value={formData.nearestCity || ""}
            onChange={handleChange}
            placeholder="Miasto *"
            required
          />
        </div>
      ),
    },
    {
      title: "Jak pilne jest przeprowadzenie przeglądu?",
      isFinalStep: true,
      content: (
        <div className="form-steps" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <CustomDropdown
            className="slide-version"
            options={optionsTime}
            placeholder="Wybierz termin"
            onSelect={(option) => {
              setFormData((prev) => ({
                ...prev,
                preferredDate: option.value,
                ...(option.value !== "konkretna_data" && option.value !== "inny"
                  ? { customDate: "" }
                  : {}),
              }));
            }}
            selectedValue={formData.preferredDate}
          />
          {(formData.preferredDate === "konkretna_data" || formData.preferredDate === "inny") && (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <label style={{ fontSize: "14px", fontWeight: 500, color: "#475569" }}>
                Proponowana data i godzina wizyty{formData.preferredDate === "konkretna_data" ? " *" : " (opcjonalnie)"}:
              </label>
              <input
                type="datetime-local"
                name="customDate"
                value={formData.customDate}
                onChange={handleChange}
                min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)}
              />
            </div>
          )}
        </div>
      ),
    },
    {
      title: "Co dalej?",
      isDecisionStep: true,
      content: (
        <div className="form-steps">
          <p>
            W następnym kroku podsumujemy wprowadzone dane nieruchomości.
            <br />
            Jeśli chcesz zgłosić kolejną nieruchomość, kliknij odpowiedni
            przycisk.
          </p>
        </div>
      ),
    },
  ];

  const filteredSteps = steps.filter((step) => step.condition !== false);
  const step = filteredSteps[currentStep];


  // Usunięto IntersectionObserver, który blokował przewijanie do sekcji poniżej formularza (np. do FAQ)

  useEffect(() => {
    if (currentStep <= 1) return; // nie przewijaj przy pierwszym kroku
    const section = document.getElementById("inspection-form");
    if (!section) return;

    const rect = section.getBoundingClientRect();
    const isFullyVisible = rect.top >= 0 && rect.bottom <= window.innerHeight;

    if (!isFullyVisible) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [currentStep]);




  return (
    <div className="inspection-form-wrapper" id="inspection-form">
      {!showSummary && (
        <div className="inspection-form-slide">
          <div className="icon-wrapper">{getStepIcon()}</div>

          {step.title.trim() !== "" ? <h3>{step.title}</h3> : null}
          <div className="form-content">{step.content}</div>

          <div className="form-navigation">
            {currentStep > 0 && !step.isDecisionStep && (
              <button className="prev" onClick={prev}>
                Wstecz
              </button>
            )}
            <div className="spacer" />
            {step.isDecisionStep ? (
              <>
                <button
                  className="prev"
                  onClick={() => {
                    handleSubmitProperty();
                    setCurrentStep(1); // pomijamy step 0 (intro)
                  }}
                >
                  Dodaj nieruchomość
                </button>
                <div className="spacer" />
                <button className="next" onClick={handleSendAndShowSummary}>
                  Dalej
                </button>
              </>
            ) : (
              <button
                className={`next ${!isCurrentStepValid() ? "disabled" : ""}`}
                onClick={next}
                disabled={!isCurrentStepValid()}
              >
                Dalej
              </button>
            )}
          </div>
        </div> // zamknięcie inspection-form-slide
      )}
      {showList && (
        <div className="summary-section">
          <h3>Dodane nieruchomości:</h3>
          <ul className="property-list">
            {submittedProperties.map((property, index) => (
              <li key={index} className="property-item">
                <strong>{property.propertyType}</strong> –{" "}
                {property.propertyAddress}, {property.nearestCity}
                <br />
                <small>
                  Zakres: {formatInspectionsSummary(property.inspections)}
                  {property.estimatedCost ? ` • Koszt: ${property.estimatedCost}` : ""}
                </small>
              </li>
            ))}
          </ul>
        </div>
      )}

      {showSummary && (
        <>
          <div className="summary-section">
            <h3>Dodane nieruchomości:</h3>
            <ul className="property-list">
              {submittedProperties.map((property, index) => (
                <li key={index} className="property-item">
                  <strong>{property.propertyType}</strong> –{" "}
                  {property.propertyAddress}, {property.nearestCity}
                  <br />
                  <small>
                    Zakres: {formatInspectionsSummary(property.inspections)}
                    {property.estimatedCost ? ` • Koszt: ${property.estimatedCost}` : ""}
                  </small>
                </li>
              ))}
            </ul>
          </div>

          <div className="consents">
            <label>
              <input
                type="checkbox"
                checked={formData.selectAll}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setFormData((prev) => ({
                    ...prev,
                    selectAll: checked,
                    remindMe: checked,
                    acceptPrivacy: checked,
                    acceptTerms: checked,
                  }));
                }}
              />{" "}
              Zaznacz wszystkie
            </label>

            <label>
              <input
                type="checkbox"
                checked={formData.remindMe}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    remindMe: e.target.checked,
                  }))
                }
              />{" "}
              Przypomnij mi o dacie kolejnego przeglądu
            </label>

            <label>
              <input
                type="checkbox"
                checked={formData.acceptPrivacy}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    acceptPrivacy: e.target.checked,
                  }))
                }
              />{" "}
              Zgadzam się na przekazanie danych zgodnie z{" "}
              <a
                href="/polityka-prywatnosci"
                target="_blank"
                rel="noopener noreferrer"
              >
                polityką prywatności
              </a>{" "}
              (wymagane)
            </label>

            <label>
              <input
                type="checkbox"
                checked={formData.acceptTerms}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    acceptTerms: e.target.checked,
                  }))
                }
              />{" "}
              Akceptuję{" "}
              <a href="/regulamin" target="_blank" rel="noopener noreferrer">
                regulamin
              </a>{" "}
              serwisu (wymagane)
            </label>

            <div className="contactData">
              <h4>Dane do kontaktu (bez zakładania konta)</h4>
              <div className="contactData-name">
                <label>
                  <input
                    type="text"
                    name="contactName"
                    value={formData.contactName}
                    onChange={handleChange}
                    placeholder="Imię i nazwisko *"
                    required
                  />
                </label>
              </div>
              <div className="contactData-phone">
                <label>
                  <input
                    type="tel"
                    name="contactPhone"
                    value={formData.contactPhone}
                    onChange={handleChange}
                    placeholder="Numer telefonu (do potwierdzenia terminu) *"
                    required
                  />
                </label>
              </div>
              <div className="contactData-email">
                <label>
                  <input
                    type="email"
                    name="contactEmail"
                    value={formData.contactEmail}
                    onChange={handleChange}
                    placeholder="Adres e-mail (opcjonalnie – na potwierdzenie i protokół PDF)"
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="form-navigation">
            <button
              className="next"
              onClick={handleFinalSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Wysyłanie..." : "Wyślij zapytanie do Wykonawcy"}
            </button>
          </div>
        </>
      )}
      {popupMessage && (
        <PopupModal
          message={popupMessage}
          onClose={() => {
            setPopupMessage(null);
            setCurrentStep(0);
          }}
        />
      )}
    </div>
  );
};

export default InspectionFormSlide;
