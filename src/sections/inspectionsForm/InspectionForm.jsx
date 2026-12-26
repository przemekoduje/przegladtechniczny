import React, { useState, useEffect } from "react";
import "./inspectionForm.scss";
import { db } from "../../firebase";
import { collection, addDoc, Timestamp } from "firebase/firestore";
import { useAuth } from "../../contexts/AuthContext";
import PopupModal from "../../components/PopModal/PopModal";
import avatarImg from "../../assets/avatar.jpg";
import {
  Home,
  Building2,
  Briefcase,
  Check,
  ChevronRight,
  ChevronLeft,
  ShieldCheck,
  Phone,
  Calendar,
  Sparkles,
  Plus,
  Trash2,
} from "lucide-react";
import {
  trackFormStep,
  trackGenerateLead,
  getAttribution,
} from "../../utils/analytics";
import { saveOrderLocally } from "../../utils/myOrdersStorage";

const HOUSE_ITEMS = [
  {
    key: "kompletny",
    title: "Kompletny przegląd 5-letni (pakiet)",
    desc: "Budowlany + elektryczny + gaz + wentylacja",
    price: 1200,
    priceLabel: "1200 zł",
    badge: "Najkorzystniej",
  },
  {
    key: "budowlany",
    title: "Przegląd budowlany",
    desc: "Konstrukcja, dach, elewacja (raz na 5 lat)",
    price: 400,
    priceLabel: "400 zł",
  },
  {
    key: "elektryka",
    title: "Przegląd instalacji elektrycznej",
    desc: "Pomiary SEP, różnicówki RCD, uziemienie (co 5 lat)",
    price: 400,
    priceLabel: "400 zł",
  },
  {
    key: "wentylacja",
    title: "Przegląd wentylacji grawitacyjnej",
    desc: "Pomiary ciągu anemometrem (co 1 rok)",
    price: 350,
    priceLabel: "350 zł",
  },
  {
    key: "gaz",
    title: "Przegląd instalacji gazowej",
    desc: "Próba szczelności, detektor gazu (co 1 rok)",
    price: 250,
    priceLabel: "250 zł",
  },
  {
    key: "specjalista",
    title: "Odbiór techniczny mieszkania lub domu",
    desc: "Odbiór mieszkania od dewelopera lub kontrola domu/lokalu przed zakupem",
    price: 600,
    priceLabel: "600 zł",
  },
];

const B2B_ITEMS = [
  {
    key: "budowlany_roczny",
    title: "Przegląd budowlany roczny (B2B / KOB)",
    desc: "Wspólnoty, bloki, hale, obiekty > 2000 m²",
    price: null,
    priceLabel: "wyc. ind.",
  },
  {
    key: "budowlany_5lat",
    title: "Przegląd budowlany 5-letni (B2B)",
    desc: "Kompleksowa kontrola + wpis do c-KOB",
    price: null,
    priceLabel: "wyc. ind.",
  },
  {
    key: "gaz",
    title: "Przegląd instalacji gazowej",
    desc: "Części wspólne i lokale (co 1 rok)",
    price: null,
    priceLabel: "wyc. ind.",
  },
  {
    key: "elektryka",
    title: "Pomiary instalacji elektrycznej (SEP)",
    desc: "Protokoły dla wspólnot i firm (co 5 lat)",
    price: null,
    priceLabel: "wyc. ind.",
  },
  {
    key: "kompletny",
    title: "Kompletny pakiet przeglądów 5-letnich",
    desc: "Pełna obsługa obiektu z jednym harmonogramem",
    price: null,
    priceLabel: "wyc. ind.",
  },
  {
    key: "specjalista",
    title: "Odbiór techniczny / ekspertyza",
    desc: "Odbiór lokalu od dewelopera, nadzór inwestorski, opinia techniczna",
    price: 600,
    priceLabel: "od 600 zł",
  },
];

const INSPECTION_LABELS = {
  specjalista: "odbiór techniczny mieszkania lub domu",
  budowlany: "przegląd budowlany (5-letni)",
  budowlany_5lat: "przegląd budowlany (5-letni)",
  budowlany_roczny: "przegląd budowlany (roczny)",
  gaz: "przegląd instalacji gazowej",
  elektryka: "przegląd instalacji elektrycznej",
  wentylacja: "przegląd wentylacji grawitacyjnej",
  kompletny: "kompletny przegląd 5-letni (pakiet)",
};

const PROPERTY_TYPES = [
  {
    value: "dom jednorodzinny",
    label: "Dom / Mieszkanie",
    sub: "Dokładne ceny • przeglądy i odbiory",
    icon: Home,
  },
  {
    value: "budynek wielorodzinny",
    label: "Wspólnota / Blok",
    sub: "Obsługa B2B i KOB",
    icon: Building2,
  },
  {
    value: "nieruchomość komercyjna",
    label: "Obiekt komercyjny",
    sub: "Biura, hale, lokale",
    icon: Briefcase,
  },
];

const TIME_OPTIONS = [
  { value: "pilne", label: "🔥 Jak najszybciej (48h)" },
  { value: "konkretna_data", label: "📅 Wybieram datę i godzinę" },
  { value: "miesiac", label: "W przyszłym miesiącu" },
  { value: "inny", label: "Inny termin" },
];

const generateAccessToken = () => {
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    const bytes = new Uint8Array(12);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
};

const isFullHousePackage = (propertyType, inspections = {}) => {
  if (propertyType !== "dom jednorodzinny") return false;
  return Boolean(
    inspections.kompletny ||
      (inspections.budowlany &&
        inspections.elektryka &&
        inspections.gaz &&
        inspections.wentylacja)
  );
};

const calculatePropertyCost = (propertyType, inspections = {}) => {
  if (propertyType !== "dom jednorodzinny") {
    return null;
  }

  if (isFullHousePackage(propertyType, inspections)) {
    return 1200 + (inspections.specjalista ? 600 : 0);
  }

  let total = 0;
  HOUSE_ITEMS.forEach((item) => {
    if (inspections[item.key] && item.price) {
      total += item.price;
    }
  });
  return total > 0 ? total : null;
};

const formatInspectionsSummary = (inspections = {}) =>
  Object.entries(inspections)
    .filter(([, checked]) => checked)
    .map(([key]) => INSPECTION_LABELS[key] || key)
    .join(", ") || "brak";

const InspectionFormSlide = ({ customCity = "" }) => {
  const { currentUser } = useAuth();
  const [step, setStep] = useState(1); // 1: Obiekt i zakres, 2: Adres i termin, 3: Kontakt i wysyłka
  const [extraProperties, setExtraProperties] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [popupMessage, setPopupMessage] = useState(null);

  const [formData, setFormData] = useState({
    propertyType: "dom jednorodzinny",
    numberOfBlocks: "",
    propertyAddress: "",
    nearestCity: customCity || "",
    inspections: {
      budowlany: true,
      elektryka: true,
    },
    preferredDate: "pilne",
    customDate: "",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    selectAll: false,
    remindMe: true,
    acceptPrivacy: false,
    acceptTerms: false,
  });

  useEffect(() => {
    if (customCity) {
      setFormData((prev) =>
        prev.nearestCity ? prev : { ...prev, nearestCity: customCity }
      );
    }
  }, [customCity]);

  useEffect(() => {
    const emailFromAuth = currentUser?.email;
    const savedUser = (() => {
      try {
        return JSON.parse(localStorage.getItem("firebaseUser"));
      } catch {
        return null;
      }
    })();

    const initialEmail = emailFromAuth || savedUser?.email || "";
    if (initialEmail) {
      setFormData((prev) =>
        prev.contactEmail ? prev : { ...prev, contactEmail: initialEmail }
      );
    }
  }, [currentUser]);

  const isHouse = formData.propertyType === "dom jednorodzinny";
  const currentItems = isHouse ? HOUSE_ITEMS : B2B_ITEMS;
  const liveCost = calculatePropertyCost(formData.propertyType, formData.inspections);
  const fullPackageActive = isFullHousePackage(formData.propertyType, formData.inspections);

  const handlePropertyTypeChange = (typeValue) => {
    setFormData((prev) => ({
      ...prev,
      propertyType: typeValue,
      numberOfBlocks: typeValue === "budynek wielorodzinny" ? prev.numberOfBlocks : "",
      inspections:
        typeValue === "dom jednorodzinny"
          ? { budowlany: true, elektryka: true }
          : { budowlany_roczny: true },
    }));
  };

  const toggleInspection = (key) => {
    setFormData((prev) => {
      const nextChecked = !prev.inspections[key];
      if (prev.propertyType === "dom jednorodzinny") {
        if (key === "kompletny" && nextChecked) {
          return {
            ...prev,
            inspections: {
              ...prev.inspections,
              kompletny: true,
              budowlany: false,
              elektryka: false,
              gaz: false,
              wentylacja: false,
            },
          };
        }
        if (
          key !== "kompletny" &&
          key !== "specjalista" &&
          nextChecked &&
          prev.inspections.kompletny
        ) {
          return {
            ...prev,
            inspections: {
              ...prev.inspections,
              kompletny: false,
              [key]: true,
            },
          };
        }
      }

      return {
        ...prev,
        inspections: {
          ...prev.inspections,
          [key]: nextChecked,
        },
      };
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const isStep1Valid = () => {
    const hasService = Object.values(formData.inspections).some(Boolean);
    if (!hasService) return false;
    if (
      formData.propertyType === "budynek wielorodzinny" &&
      !String(formData.numberOfBlocks || "").trim()
    ) {
      return false;
    }
    return true;
  };

  const isStep2Valid = () => {
    if (!formData.propertyAddress.trim() || !formData.nearestCity.trim()) {
      return false;
    }
    if (formData.preferredDate === "konkretna_data" && !formData.customDate.trim()) {
      return false;
    }
    return true;
  };

  const buildCurrentPropertyEntry = () => {
    const calculatedCost = calculatePropertyCost(
      formData.propertyType,
      formData.inspections
    );
    return {
      propertyType: formData.propertyType,
      numberOfBlocks: formData.numberOfBlocks,
      propertyAddress: formData.propertyAddress.trim(),
      nearestCity: formData.nearestCity.trim(),
      inspections: formData.inspections,
      preferredDate:
        formData.preferredDate === "konkretna_data"
          ? formData.customDate
          : formData.preferredDate,
      customDate: formData.customDate || "",
      estimatedCost: calculatedCost ? `${calculatedCost} zł` : "Wycena indywidualna",
      estimatedCostValue: calculatedCost,
    };
  };

  const handleAddAnotherProperty = () => {
    if (!isStep1Valid() || !isStep2Valid()) {
      alert("Uzupełnij zakres i adres bieżącej nieruchomości przed dodaniem kolejnej.");
      return;
    }
    setExtraProperties((prev) => [...prev, buildCurrentPropertyEntry()]);
    setFormData((prev) => ({
      ...prev,
      propertyAddress: "",
      customDate: "",
      inspections:
        prev.propertyType === "dom jednorodzinny"
          ? { budowlany: true, elektryka: true }
          : { budowlany_roczny: true },
    }));
    setStep(1);
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (!isStep1Valid()) {
        alert(
          formData.propertyType === "budynek wielorodzinny" &&
            !String(formData.numberOfBlocks || "").trim()
            ? "Podaj liczbę klatek dla budynku wielorodzinnego."
            : "Wybierz co najmniej jeden rodzaj przeglądu."
        );
        return;
      }
      trackFormStep("desktop_inspection_form", 1, "adres_i_termin", {
        property_type: formData.propertyType,
        estimated_value: liveCost || undefined,
      });
      setStep(2);
      return;
    }

    if (step === 2) {
      if (!isStep2Valid()) {
        alert(
          formData.preferredDate === "konkretna_data" && !formData.customDate.trim()
            ? "Wybierz proponowaną datę i godzinę wizyty."
            : "Podaj adres budynku oraz miasto."
        );
        return;
      }
      trackFormStep("desktop_inspection_form", 2, "dane_kontaktowe", {
        property_type: formData.propertyType,
        city: formData.nearestCity.trim(),
      });
      setStep(3);
    }
  };

  const allPropertiesForSummary = [
    ...extraProperties,
    ...(formData.propertyAddress.trim() && formData.nearestCity.trim()
      ? [buildCurrentPropertyEntry()]
      : []),
  ];

  const handleFinalSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!formData.acceptPrivacy || !formData.acceptTerms) {
      alert("Zaakceptuj politykę prywatności i regulamin serwisu.");
      return;
    }

    const cleanedPhone = (formData.contactPhone || "").replace(/[^0-9]/g, "");
    const trimmedName = (formData.contactName || "").trim();
    const trimmedEmail = (formData.contactEmail || currentUser?.email || "")
      .trim()
      .toLowerCase();

    if (trimmedName.length < 2) {
      alert("Podaj proszę swoje imię i nazwisko.");
      return;
    }

    if (cleanedPhone.length < 7) {
      alert("Podaj poprawny numer telefonu, aby inżynier mógł potwierdzić termin.");
      return;
    }

    const propertiesToSave = allPropertiesForSummary;
    if (propertiesToSave.length === 0) {
      alert("Uzupełnij dane nieruchomości przed wysłaniem.");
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

      for (const property of propertiesToSave) {
        const accessToken = generateAccessToken();
        const hasChosenDate = Boolean(property.customDate && property.customDate.trim());
        const initialStatus = hasChosenDate
          ? "KLIENT PROPONUJE TERMIN"
          : "Zgłoszenie przyjęte";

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
        });
      }

      const firstProp = propertiesToSave[0] || {};
      const selectedServices = Object.entries(firstProp.inspections || {})
        .filter(([, checked]) => checked)
        .map(([key]) => key);

      const totalLeadValue = propertiesToSave.reduce(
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
          properties_count: propertiesToSave.length,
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
            {trimmedEmail
              ? ` oraz wysłaliśmy wiadomość z przyciskiem wyboru terminu na adres ${trimmedEmail}`
              : ""}
            .
          </p>
          {primaryLink && (
            <p style={{ marginTop: "14px" }}>
              <a
                href={primaryLink}
                style={{
                  display: "inline-block",
                  background: "#f97316",
                  color: "#fff",
                  padding: "11px 18px",
                  borderRadius: "10px",
                  textDecoration: "none",
                  fontWeight: 700,
                }}
              >
                📅 Wybierz lub sprawdź termin wizyty (bez logowania)
              </a>
            </p>
          )}
          {currentUser && (
            <p style={{ marginTop: "10px" }}>
              Wszystkie zgłoszenia znajdziesz też w{" "}
              <a
                href="/dashboard"
                style={{ color: "#ea580c", textDecoration: "underline", fontWeight: 600 }}
              >
                panelu klienta
              </a>
              .
            </p>
          )}
        </>
      );

      setExtraProperties([]);
      setStep(1);
      setFormData((prev) => ({
        ...prev,
        propertyAddress: "",
        customDate: "",
        contactName: "",
        contactPhone: "",
        contactEmail: currentUser?.email || "",
        selectAll: false,
        acceptPrivacy: false,
        acceptTerms: false,
      }));
    } catch (error) {
      console.error("Błąd zapisu do bazy:", error);
      alert(
        "Wystąpił błąd podczas zapisu. Zadzwoń bezpośrednio pod 690 029 414 lub spróbuj ponownie."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const minDateTime = new Date(
    Date.now() - new Date().getTimezoneOffset() * 60000
  )
    .toISOString()
    .slice(0, 16);

  return (
    <section className="inspection-form-wrapper" id="inspection-form">
      <div className="inspection-form-grid">
        {/* LEWA KOLUMNA: 3-KROKOWY KALKULATOR I FORMULARZ BEZ LOGOWANIA */}
        <div className="inspection-form-card">
          <div className="form-card-header">
            <span className="form-badge">
              <Sparkles size={13} /> Bez logowania • Wycena na żywo
            </span>
            <h2>Umów certyfikowany przegląd w 60 sekund</h2>

            <div className="steps-indicator" aria-label="Postęp formularza">
              {[
                { num: 1, label: "Obiekt i zakres" },
                { num: 2, label: "Adres i termin" },
                { num: 3, label: "Kontakt" },
              ].map((s) => (
                <button
                  key={s.num}
                  type="button"
                  className={`step-pill ${step === s.num ? "active" : ""} ${
                    step > s.num ? "done" : ""
                  }`}
                  onClick={() => {
                    if (s.num < step) setStep(s.num);
                  }}
                >
                  <span className="step-num">
                    {step > s.num ? <Check size={13} /> : s.num}
                  </span>
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* KROK 1: OBIEKT I ZAKRES + CENA NA ŻYWO */}
          {step === 1 && (
            <div className="step-body">
              <div className="field-group">
                <span className="group-label">1. Wybierz rodzaj nieruchomości</span>
                <div className="property-type-cards">
                  {PROPERTY_TYPES.map((type) => {
                    const Icon = type.icon;
                    const active = formData.propertyType === type.value;
                    return (
                      <button
                        key={type.value}
                        type="button"
                        className={`property-type-card ${active ? "selected" : ""}`}
                        onClick={() => handlePropertyTypeChange(type.value)}
                      >
                        <Icon size={20} />
                        <strong>{type.label}</strong>
                        <span>{type.sub}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {formData.propertyType === "budynek wielorodzinny" && (
                <div className="field-group">
                  <label className="group-label" htmlFor="blocks-input">
                    Liczba klatek schodowych *
                  </label>
                  <input
                    id="blocks-input"
                    type="number"
                    min="1"
                    name="numberOfBlocks"
                    value={formData.numberOfBlocks}
                    onChange={handleChange}
                    placeholder="np. 3"
                    className="modern-input"
                  />
                </div>
              )}

              <div className="field-group">
                <span className="group-label">2. Zaznacz potrzebne przeglądy</span>
                <div className="inspection-checklist">
                  {currentItems.map((item) => {
                    const checked = Boolean(formData.inspections[item.key]);
                    const isCommercialHandover =
                      item.key === "specjalista" &&
                      formData.propertyType === "nieruchomość komercyjna";
                    const displayTitle = isCommercialHandover
                      ? "Odbiór techniczny lokalu komercyjnego"
                      : item.title;
                    const displayDesc = isCommercialHandover
                      ? "Odbiór lokalu użytkowego, biura lub hali, nadzór inwestorski, opinia techniczna"
                      : item.desc;
                    return (
                      <label
                        key={item.key}
                        className={`inspection-option ${checked ? "checked" : ""}`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleInspection(item.key)}
                        />
                        <div className="label-texts">
                          <span className="title">
                            {displayTitle}
                            {item.badge && (
                              <span className="option-badge">{item.badge}</span>
                            )}
                          </span>
                          <span className="desc">{displayDesc}</span>
                        </div>
                        <div className="price">{item.priceLabel}</div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="live-price-bar">
                <div>
                  <span className="live-price-label">
                    {isHouse ? "Dokładna cena (płatność po wizycie):" : "Szacunkowa wycena:"}
                  </span>
                  {fullPackageActive && (
                    <span className="package-note">
                      Naliczono cenę pakietową kompletnego przeglądu 5-letniego (1200 zł zamiast 1400 zł)!
                    </span>
                  )}
                </div>
                <strong className="live-price-value">
                  {isHouse
                    ? liveCost
                      ? `${liveCost} zł`
                      : "Wybierz zakres"
                    : "Wycena indywidualna"}
                </strong>
              </div>

              <div className="form-navigation">
                <div />
                <button
                  type="button"
                  className="btn-next"
                  onClick={handleNextStep}
                  disabled={!isStep1Valid()}
                >
                  <span>Dalej: Adres i termin</span>
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}

          {/* KROK 2: ADRES I TERMIN */}
          {step === 2 && (
            <div className="step-body">
              <div className="field-group">
                <span className="group-label">Gdzie znajduje się nieruchomość?</span>
                <div className="two-col-inputs">
                  <input
                    type="text"
                    name="propertyAddress"
                    value={formData.propertyAddress}
                    onChange={handleChange}
                    placeholder="Ulica i numer budynku *"
                    className="modern-input"
                    required
                  />
                  <input
                    type="text"
                    name="nearestCity"
                    value={formData.nearestCity}
                    onChange={handleChange}
                    placeholder="Miasto (np. Gliwice, Katowice) *"
                    className="modern-input"
                    required
                  />
                </div>
              </div>

              <div className="field-group">
                <span className="group-label">Kiedy inżynier ma przyjechać?</span>
                <div className="time-pills-grid">
                  {TIME_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      className={`time-pill ${
                        formData.preferredDate === opt.value ? "selected" : ""
                      }`}
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          preferredDate: opt.value,
                          ...(opt.value !== "konkretna_data" && opt.value !== "inny"
                            ? { customDate: "" }
                            : {}),
                        }))
                      }
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {(formData.preferredDate === "konkretna_data" ||
                  formData.preferredDate === "inny") && (
                  <div className="custom-date-box">
                    <label htmlFor="desktop-custom-date">
                      <Calendar size={15} /> Proponowana data i godzina wizyty
                      {formData.preferredDate === "konkretna_data" ? " *" : " (opcjonalnie)"}:
                    </label>
                    <input
                      id="desktop-custom-date"
                      type="datetime-local"
                      name="customDate"
                      value={formData.customDate}
                      min={minDateTime}
                      onChange={handleChange}
                      className="modern-input"
                    />
                  </div>
                )}
              </div>

              <button
                type="button"
                className="btn-add-property"
                onClick={handleAddAnotherProperty}
              >
                <Plus size={15} /> Zgłaszasz więcej budynków? Dodaj kolejną nieruchomość
              </button>

              <div className="form-navigation">
                <button
                  type="button"
                  className="btn-prev"
                  onClick={() => setStep(1)}
                >
                  <ChevronLeft size={17} /> Wstecz
                </button>
                <button
                  type="button"
                  className="btn-next"
                  onClick={handleNextStep}
                  disabled={!isStep2Valid()}
                >
                  <span>Dalej: Dane kontaktowe</span>
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}

          {/* KROK 3: PODSUMOWANIE, KONTAKT I ZGODY */}
          {step === 3 && (
            <form className="step-body" onSubmit={handleFinalSubmit}>
              <div className="compact-summary">
                <h4>Podsumowanie ({allPropertiesForSummary.length})</h4>
                <ul>
                  {allPropertiesForSummary.map((prop, idx) => (
                    <li key={idx}>
                      <div>
                        <strong>{prop.propertyType}</strong> — {prop.propertyAddress},{" "}
                        {prop.nearestCity}
                        <small>
                          {formatInspectionsSummary(prop.inspections)} •{" "}
                          <strong>{prop.estimatedCost}</strong>
                        </small>
                      </div>
                      {idx < extraProperties.length && (
                        <button
                          type="button"
                          className="remove-prop-btn"
                          title="Usuń nieruchomość"
                          onClick={() =>
                            setExtraProperties((prev) => prev.filter((_, i) => i !== idx))
                          }
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="field-group">
                <span className="group-label">Dane do kontaktu (bez zakładania konta)</span>
                <div className="contact-inputs-stack">
                  <div className="two-col-inputs">
                    <input
                      type="text"
                      name="contactName"
                      value={formData.contactName}
                      onChange={handleChange}
                      placeholder="Imię i nazwisko *"
                      className="modern-input"
                      required
                    />
                    <input
                      type="tel"
                      name="contactPhone"
                      value={formData.contactPhone}
                      onChange={handleChange}
                      placeholder="Numer telefonu *"
                      className="modern-input"
                      required
                    />
                  </div>
                  <input
                    type="email"
                    name="contactEmail"
                    value={formData.contactEmail}
                    onChange={handleChange}
                    placeholder="Adres e-mail (wyślemy link do ustalenia/akceptacji daty oraz protokół PDF)"
                    className="modern-input"
                  />
                </div>
              </div>

              <div className="consents">
                <label className="consent-all">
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
                  />
                  <span>Zaznacz wszystkie zgody</span>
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
                  />
                  <span>
                    Zgadzam się na przetwarzanie danych zgodnie z{" "}
                    <a
                      href="/polityka-prywatnosci"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      polityką prywatności
                    </a>{" "}
                    (wymagane)
                  </span>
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
                  />
                  <span>
                    Akceptuję{" "}
                    <a href="/regulamin" target="_blank" rel="noopener noreferrer">
                      regulamin
                    </a>{" "}
                    serwisu (wymagane)
                  </span>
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
                  />
                  <span>Przypomnij mi o dacie kolejnego obowiązkowego przeglądu</span>
                </label>
              </div>

              <div className="form-navigation">
                <button
                  type="button"
                  className="btn-prev"
                  onClick={() => setStep(2)}
                >
                  <ChevronLeft size={17} /> Wstecz
                </button>
                <button
                  type="submit"
                  className="btn-submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? "Wysyłanie zgłoszenia..."
                    : "Wyślij zgłoszenie (płatność po wizycie)"}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* PRAWA KOLUMNA: KARTA WIARYGODNOŚCI I UPRAWNIEŃ INŻYNIERÓW (PIIB / SEP) */}
        <aside className="engineer-trust-card" aria-label="Kadra inżynierska i uprawnienia">
          <div className="trust-card-tag">
            <ShieldCheck size={15} /> Uprawnieni inżynierowie • Śląsk
          </div>

          <h3>Twoją nieruchomość zbada uprawniony inżynier</h3>

          <div className="engineer-profile">
            <img
              src={avatarImg}
              alt="mgr inż. Przemysław Rakotny – Inżynier budownictwa PIIB"
              className="engineer-avatar"
              loading="lazy"
            />
            <div>
              <strong>mgr inż. Przemysław Rakotny</strong>
              <span className="cred-line">
                Uprawnienia budowlane: <b>SLK/2122/OWOK/08</b>
              </span>
              <span className="cred-line">
                Członek PIIB • Rejestr ŚCHE nr <b>38909</b>
              </span>
            </div>
          </div>

          <div className="engineer-profile secondary">
            <div className="engineer-initials">MW</div>
            <div>
              <strong>Marcin Wróbel</strong>
              <span className="cred-line">
                Uprawnienia SEP: <b>E-1/1276/691/22, D-1/1277/691/22</b>
              </span>
              <span className="cred-line">Pomiary instalacji elektrycznych</span>
            </div>
          </div>

          <ul className="trust-guarantees">
            <li>
              <Check size={16} />
              <span>
                <strong>Płatność dopiero po wizycie</strong> i wystawieniu protokołu
              </span>
            </li>
            <li>
              <Check size={16} />
              <span>
                <strong>100% zgodności z Art. 62</strong> i wymogami polis (OWU)
              </span>
            </li>
            <li>
              <Check size={16} />
              <span>
                <strong>Termin nawet w 48h</strong> — bez zakładania konta i logowania
              </span>
            </li>
            <li>
              <Check size={16} />
              <span>
                <strong>Wpis do c-KOB / KOB</strong> dla wspólnot i obiektów B2B
              </span>
            </li>
          </ul>

          <div className="trust-direct-call">
            <span>Wolisz ustalić termin telefonicznie?</span>
            <a href="tel:690029414" className="trust-phone-btn">
              <Phone size={16} />
              <span>Zadzwoń: 690 029 414</span>
            </a>
          </div>
        </aside>
      </div>

      {popupMessage && (
        <PopupModal
          message={popupMessage}
          onClose={() => {
            setPopupMessage(null);
          }}
        />
      )}
    </section>
  );
};

export default InspectionFormSlide;
