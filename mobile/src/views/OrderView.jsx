import React, { useState } from 'react';
import { 
  Check, ChevronRight, ChevronLeft, MapPin, 
  Flame, Zap, Wind, Home, Building, Briefcase,
  FileText, CheckCircle2, Loader2, Sparkles, Phone, ArrowLeft
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { db, collection, addDoc, Timestamp } from '../services/firebase';
import {
  trackFormStep,
  trackGenerateLead,
  trackEvent,
  getAttribution,
} from '../utils/analytics';
import { saveOrderLocally } from '../utils/myOrdersStorage';

const BUILDING_TYPES = [
  { id: 'dom', label: 'Dom / Mieszkanie', sub: 'Dokładne ceny', icon: Home },
  { id: 'wspolnota', label: 'Wspólnota / Blok', sub: 'Obsługa B2B / KOB', icon: Building },
  { id: 'komercyjny', label: 'Obiekt komercyjny', sub: 'Biura, hale, lokale', icon: Briefcase }
];

const INSPECTION_ITEMS = [
  { id: 'kompletny', label: 'Kompletny Przegląd 5-letni (Pakiet)', sub: 'Budowlany + elektryczny + gaz', price: 900, icon: Sparkles },
  { id: 'construction', label: 'Przegląd Budowlany (5-letni)', sub: 'Konstrukcja, dach, elewacja (Art. 62)', price: 400, icon: Home },
  { id: 'electrical', label: 'Przegląd Instalacji Elektrycznej', sub: 'Pętla zwarcia, wyłączniki RCD, gniazda', price: 400, icon: Zap },
  { id: 'gas', label: 'Przegląd Instalacji Gazowej', sub: 'Próba szczelności, detektor, piec (co 1 rok)', price: 250, icon: Flame },
  { id: 'chimney', label: 'Przegląd Wentylacji Grawitacyjnej', sub: 'Pomiary ciągu anemometrem, kratki (co 1 rok)', price: 350, icon: Wind },
  { id: 'specjalista', label: 'Odbiór Techniczny Mieszkania lub Domu', sub: 'Odbiór mieszkania od dewelopera lub kontrola przed zakupem', price: 600, icon: FileText }
];

const generateAccessToken = () => {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const bytes = new Uint8Array(12);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
};

export default function OrderView() {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [createdOrderUrl, setCreatedOrderUrl] = useState(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsMsg, setGpsMsg] = useState(null);

  // Form State
  const [buildingType, setBuildingType] = useState('dom');
  const isB2B = buildingType === 'wspolnota' || buildingType === 'komercyjny';
  const [selectedInspections, setSelectedInspections] = useState({
    kompletny: false,
    construction: true,
    electrical: true,
    chimney: false,
    gas: false,
    specjalista: false
  });

  const [location, setLocation] = useState({
    city: '',
    street: ''
  });

  const [datePreference, setDatePreference] = useState('pilne');
  const [customDate, setCustomDate] = useState('');

  const [contact, setContact] = useState({
    name: '',
    phone: '',
    email: '',
    notes: ''
  });

  const toggleInspection = (id) => {
    setSelectedInspections(prev => {
      const nextVal = !prev[id];
      if (id === 'kompletny' && nextVal) {
        return {
          ...prev,
          kompletny: true,
          construction: false,
          electrical: false,
          gas: false
        };
      }
      if (['construction', 'electrical', 'gas'].includes(id) && nextVal && prev.kompletny) {
        return {
          ...prev,
          kompletny: false,
          [id]: true
        };
      }
      return {
        ...prev,
        [id]: nextVal
      };
    });
  };

  const isFullPackageApplied = () =>
    Boolean(
      selectedInspections.kompletny ||
      (selectedInspections.construction &&
        selectedInspections.electrical &&
        selectedInspections.gas)
    );

  const calculateTotal = () => {
    const activeCount = Object.values(selectedInspections).filter(Boolean).length;
    if (activeCount === 0) return 0;

    if (isFullPackageApplied()) {
      return (
        900 +
        (selectedInspections.chimney ? 350 : 0) +
        (selectedInspections.specjalista ? 600 : 0)
      );
    }

    let sum = 0;
    INSPECTION_ITEMS.forEach(item => {
      if (selectedInspections[item.id]) {
        sum += item.price;
      }
    });

    return sum;
  };

  const handleGetGps = () => {
    trackEvent('gps_location_used', { form_name: 'mobile_order_wizard' });
    if (!navigator.geolocation) {
      setGpsMsg('Geolokalizacja nie jest wspierana.');
      return;
    }

    setGpsLoading(true);
    setGpsMsg('Pobieram współrzędne...');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=pl`);
          const data = await res.json();
          const city = data.address.city || data.address.town || data.address.village || data.address.county || 'Śląsk';
          const road = data.address.road || '';
          const houseNo = data.address.house_number || '';

          setLocation({
            city: city,
            street: road ? (houseNo ? `${road} ${houseNo}` : road) : ''
          });
          setGpsMsg(`Zlokalizowano: ${city}`);
        } catch (err) {
          setLocation(prev => ({ ...prev, city: 'Katowice / Śląsk' }));
          setGpsMsg('Wykryto lokalizację (woj. śląskie).');
        } finally {
          setGpsLoading(false);
        }
      },
      () => {
        setGpsLoading(false);
        setGpsMsg('Wpisz miejscowość ręcznie poniżej.');
      },
      { timeout: 8000 }
    );
  };

  const canGoNext = () => {
    if (step === 1) return Object.values(selectedInspections).some(Boolean);
    if (step === 2) {
      if (datePreference === 'custom' && !customDate.trim()) return false;
      return location.city.trim().length > 1;
    }
    if (step === 3) return contact.name.trim().length >= 2 && contact.phone.trim().length >= 7;
    return true;
  };

  const handleSubmit = async () => {
    if (!canGoNext()) return;
    setIsSubmitting(true);

    try {
      const selectedBuilding = BUILDING_TYPES.find(b => b.id === buildingType);
      const totalEstimated = calculateTotal();
      const accessToken = generateAccessToken();
      const hasCustomDate = datePreference === 'custom' && customDate.trim().length > 0;

      const normalizedEmail = (contact.email || '').trim().toLowerCase();
      const newOrderPayload = {
        userId: 'mobile-web-guest-' + Math.random().toString(36).substring(2, 9),
        userEmail: normalizedEmail || 'klient-mobile@przeglady-domu.com',
        isGuest: true,
        accessToken,
        createdAt: Timestamp.now(),
        source: 'Mobile Web PWA (www.przeglady-domu.com)',
        ...(hasCustomDate ? { scheduledDate: customDate } : {}),
        property: {
          propertyType: selectedBuilding ? selectedBuilding.label : buildingType,
          propertyAddress: location.street || 'Nie podano',
          nearestCity: location.city,
          inspections: selectedInspections,
          preferredDate: hasCustomDate ? customDate : (
            datePreference === 'pilne' ? 'Pilne (najbliższe 48h)' : (
              datePreference === 'tydzien' ? 'W ciągu 7 dni' : 'W tym miesiącu'
            )
          ),
          estimatedCost: isB2B ? 'Wycena indywidualna' : `${totalEstimated} zł`
        },
        contact: {
          name: contact.name,
          phone: contact.phone,
          email: normalizedEmail,
          notes: contact.notes || ''
        },
        zgody: {
          acceptPrivacy: true,
          acceptTerms: true,
          remindMe: true
        },
        attribution: getAttribution(),
        status: hasCustomDate ? "KLIENT PROPONUJE TERMIN" : "Zgłoszenie przyjęte"
      };

      const docRef = await addDoc(collection(db, "userCarts"), newOrderPayload);
      saveOrderLocally({
        orderId: docRef.id,
        token: accessToken,
        propertyLabel: `${selectedBuilding ? selectedBuilding.label : buildingType} – ${location.city}`,
        status: newOrderPayload.status,
      });
      setCreatedOrderUrl(`/termin/${docRef.id}/${accessToken}`);

      const selectedServiceKeys = Object.entries(selectedInspections)
        .filter(([, checked]) => checked)
        .map(([key]) => key);

      trackGenerateLead({
        value: totalEstimated,
        city: location.city,
        buildingType: selectedBuilding ? selectedBuilding.label : buildingType,
        services: selectedServiceKeys,
        datePreference,
      });

      setIsSuccess(true);
    } catch (err) {
      console.error("Błąd zapisu:", err);
      setIsSuccess(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="view-container">
      <div className="order-page-card">
        {/* Górny pasek kroków */}
        <div className="order-header-strip">
          <div className="order-title-group">
            <span className="section-tag">Formularz zamówienia</span>
            <h2 className="section-title">
              {isSuccess ? 'Zgłoszenie Przyjęte!' : 'Zamówienie Przeglądu'}
            </h2>
          </div>
          {!isSuccess && (
            <span className="step-counter-pill">
              Krok {step} z 3
            </span>
          )}
        </div>

        {/* Pasek postępu */}
        {!isSuccess && (
          <div className="order-progress-track">
            <div 
              className="order-progress-fill" 
              style={{ width: `${(step / 3) * 100}%` }}
            ></div>
          </div>
        )}

        {/* Ciało formularza */}
        <div className="order-form-body">
          {isSuccess ? (
            <div className="wizard-success-view">
              <div className="success-check-bubble">
                <CheckCircle2 size={38} color="#ff5f1f" />
              </div>
              <h3>Dziękujemy, {contact.name}!</h3>
              <p>
                Twoje zgłoszenie zostało zarejestrowane. Nasz inżynier z uprawnieniami PIIB oddzwoni pod numer <strong>{contact.phone}</strong> w celu ostatecznego potwierdzenia terminu.
              </p>

              <div className="summary-estimate-card" style={{ width: '100%', textAlign: 'left', marginBottom: '20px' }}>
                <div className="estimate-row">
                  <span>Miejscowość:</span>
                  <strong>{location.city} {location.street}</strong>
                </div>
                <div className="estimate-row">
                  <span>Termin:</span>
                  <strong>
                    {datePreference === 'custom' && customDate
                      ? new Date(customDate).toLocaleString('pl-PL', { dateStyle: 'short', timeStyle: 'short' })
                      : (datePreference === 'pilne' ? 'Pilne (48h)' : (datePreference === 'tydzien' ? 'W 7 dni' : 'W tym miesiącu'))}
                  </strong>
                </div>
                <div className="estimate-total">
                  <span>{isB2B ? 'Koszt:' : 'Dokładna cena:'}</span>
                  <span>{isB2B ? 'Wycena indywidualna' : `${calculateTotal()} zł`}</span>
                </div>
              </div>

              {createdOrderUrl && (
                <a href={createdOrderUrl} className="hero-btn-primary" style={{ textDecoration: 'none', marginBottom: '10px' }}>
                  <span>📅 Wybierz / zmień termin wizyty</span>
                </a>
              )}

              <a href="tel:690029414" className="hero-btn-phone" style={{ textDecoration: 'none', marginBottom: '12px' }}>
                <Phone size={17} />
                <span>Zadzwoń do inżyniera teraz</span>
              </a>

              <Link to="/" className="hero-btn-secondary" style={{ textDecoration: 'none' }}>
                Wróć na stronę główną
              </Link>
            </div>
          ) : (
            <>
              {/* KROK 1: OBIEKT I ZAKRES */}
              {step === 1 && (
                <div>
                  <h4 className="wizard-group-title">1. Jaki obiekt badamy?</h4>
                  <div className="building-type-grid">
                    {BUILDING_TYPES.map(type => {
                      const Icon = type.icon;
                      const isSel = buildingType === type.id;
                      return (
                        <div 
                          key={type.id} 
                          className={`building-type-btn ${isSel ? 'selected' : ''}`}
                          onClick={() => setBuildingType(type.id)}
                        >
                          <Icon size={20} color={isSel ? '#ff5f1f' : '#6b7280'} />
                          <span>{type.label}</span>
                          {type.sub && <small className="building-type-sub">{type.sub}</small>}
                        </div>
                      );
                    })}
                  </div>

                  <h4 className="wizard-group-title">2. Zakres kontroli (zaznacz potrzebne):</h4>
                  <div className="inspections-toggle-list">
                    {INSPECTION_ITEMS.map(item => {
                      const isChecked = !!selectedInspections[item.id];
                      const Icon = item.icon;
                      const itemLabel =
                        item.id === 'specjalista' && buildingType === 'komercyjny'
                          ? 'Odbiór techniczny lokalu komercyjnego'
                          : item.id === 'specjalista' && buildingType === 'wspolnota'
                          ? 'Odbiór techniczny / ekspertyza'
                          : item.label;
                      const itemSub =
                        item.id === 'specjalista' && buildingType === 'komercyjny'
                          ? 'Odbiór lokalu użytkowego, biura lub hali / ekspertyza'
                          : item.id === 'specjalista' && buildingType === 'wspolnota'
                          ? 'Odbiór części wspólnych lub lokalu, opinia techniczna'
                          : item.sub;
                      const priceText = isB2B
                        ? item.id === 'specjalista'
                          ? `od ${item.price} zł`
                          : 'wyc. ind.'
                        : `${item.price} zł`;
                      return (
                        <div 
                          key={item.id}
                          className={`inspection-toggle-item ${isChecked ? 'checked' : ''}`}
                          onClick={() => toggleInspection(item.id)}
                        >
                          <div className="toggle-info-group">
                            <div className="toggle-icon-wrap">
                              <Icon size={18} />
                            </div>
                            <div>
                              <div className="toggle-labels-title">
                                {itemLabel} <strong style={{ color: '#ff5f1f', marginLeft: '4px' }}>{priceText}</strong>
                              </div>
                              <div className="toggle-labels-sub">{itemSub}</div>
                            </div>
                          </div>
                          <div className="custom-checkbox">
                            <Check size={14} strokeWidth={3} />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="summary-estimate-card">
                    <div className="estimate-total">
                      <span>{isB2B ? 'Koszt:' : 'Dokładna cena:'}</span>
                      <span>{isB2B ? 'Wycena indywidualna' : `${calculateTotal()} zł`}</span>
                    </div>
                    {isFullPackageApplied() && !isB2B && (
                      <span style={{ fontSize: '11px', color: '#ff5f1f', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px', fontFamily: 'var(--font-secondary)' }}>
                        <Sparkles size={13} /> Zastosowano cenę pakietową (budowlany + elektryczny + gaz: 900 zł zamiast 1050 zł)!
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* KROK 2: LOKALIZACJA I TERMIN */}
              {step === 2 && (
                <div>
                  <h4 className="wizard-group-title">Gdzie znajduje się budynek?</h4>
                  <div className="location-input-box">
                    <button 
                      type="button" 
                      className="gps-autofill-btn"
                      onClick={handleGetGps}
                      disabled={gpsLoading}
                    >
                      {gpsLoading ? <Loader2 size={16} className="spin" /> : <MapPin size={16} />}
                      <span>Użyj mojej lokalizacji GPS</span>
                    </button>
                    {gpsMsg && (
                      <span style={{ fontSize: '11.5px', color: '#ff5f1f', paddingLeft: '4px', fontFamily: 'var(--font-secondary)' }}>
                        {gpsMsg}
                      </span>
                    )}

                    <input 
                      type="text" 
                      className="form-input-field" 
                      placeholder="Miejscowość (np. Katowice, Gliwice, Zabrze...)"
                      value={location.city}
                      onChange={(e) => setLocation(prev => ({ ...prev, city: e.target.value }))}
                    />
                    <input 
                      type="text" 
                      className="form-input-field" 
                      placeholder="Ulica i numer (opcjonalnie)"
                      value={location.street}
                      onChange={(e) => setLocation(prev => ({ ...prev, street: e.target.value }))}
                    />
                  </div>

                  <h4 className="wizard-group-title">Kiedy inżynier ma przyjechać?</h4>
                  <div className="date-pill-grid">
                    <div 
                      className={`date-pill ${datePreference === 'pilne' ? 'selected' : ''}`}
                      onClick={() => setDatePreference('pilne')}
                    >
                      🔥 Pilne (48h)
                    </div>
                    <div 
                      className={`date-pill ${datePreference === 'tydzien' ? 'selected' : ''}`}
                      onClick={() => setDatePreference('tydzien')}
                    >
                      W 7 dni
                    </div>
                    <div 
                      className={`date-pill ${datePreference === 'miesiac' ? 'selected' : ''}`}
                      onClick={() => setDatePreference('miesiac')}
                    >
                      W tym m-cu
                    </div>
                    <div 
                      className={`date-pill ${datePreference === 'custom' ? 'selected' : ''}`}
                      onClick={() => setDatePreference('custom')}
                    >
                      📅 Wybierz datę
                    </div>
                  </div>

                  {datePreference === 'custom' && (
                    <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '12px', color: 'var(--color-text-gray)' }}>
                        Proponowana data i godzina wizyty *:
                      </label>
                      <input 
                        type="datetime-local" 
                        className="form-input-field"
                        value={customDate}
                        min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)}
                        onChange={(e) => setCustomDate(e.target.value)}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* KROK 3: KONTAKT */}
              {step === 3 && (
                <div>
                  <h4 className="wizard-group-title">Dane kontaktowe do protokołu:</h4>
                  <div className="contact-inputs-group">
                    <input 
                      type="text" 
                      className="form-input-field" 
                      placeholder="Imię i Nazwisko *"
                      value={contact.name}
                      onChange={(e) => setContact(prev => ({ ...prev, name: e.target.value }))}
                    />
                    <input 
                      type="tel" 
                      className="form-input-field" 
                      placeholder="Numer telefonu (do potwierdzenia) *"
                      value={contact.phone}
                      onChange={(e) => setContact(prev => ({ ...prev, phone: e.target.value }))}
                    />
                    <input 
                      type="email" 
                      className="form-input-field" 
                      placeholder="Adres e-mail (na protokół PDF)"
                      value={contact.email}
                      onChange={(e) => setContact(prev => ({ ...prev, email: e.target.value }))}
                    />
                    <textarea 
                      className="form-input-field" 
                      rows={2}
                      placeholder="Uwagi (np. kod do domofonu, piętro)..."
                      value={contact.notes}
                      onChange={(e) => setContact(prev => ({ ...prev, notes: e.target.value }))}
                    ></textarea>
                  </div>

                  <div className="summary-estimate-card">
                    <div className="estimate-row">
                      <span>Obiekt:</span>
                      <strong>{BUILDING_TYPES.find(b => b.id === buildingType)?.label}, {location.city}</strong>
                    </div>
                    <div className="estimate-row">
                      <span>Termin:</span>
                      <strong>{datePreference === 'pilne' ? 'Pilne (w 48h)' : (datePreference === 'tydzien' ? 'W 7 dni' : 'W tym miesiącu')}</strong>
                    </div>
                    <div className="estimate-total">
                      <span>Do zapłaty po wizycie:</span>
                      <span>{calculateTotal()} zł</span>
                    </div>
                  </div>

                  <p style={{ fontSize: '11.5px', color: 'var(--color-text-gray)', textAlign: 'center', lineHeight: '1.4' }}>
                    🔒 Płatność dopiero po wykonaniu badania i wystawieniu protokołu z pieczęcią inżyniera PIIB.
                  </p>
                </div>
              )}

              {/* Dolne przyciski nawigacji kroków */}
              <div className="order-actions-footer">
                {step > 1 && (
                  <button 
                    type="button" 
                    className="sheet-back-btn"
                    onClick={() => setStep(prev => prev - 1)}
                  >
                    <ChevronLeft size={18} />
                    <span>Wstecz</span>
                  </button>
                )}

                {step < 3 ? (
                  <button 
                    type="button" 
                    className="sheet-next-btn"
                    onClick={() => {
                      if (canGoNext()) {
                        const nextStep = step + 1;
                        const stepNames = { 2: 'lokalizacja_i_termin', 3: 'dane_kontaktowe' };
                        trackFormStep(step, stepNames[nextStep] || `step_${nextStep}`, {
                          building_type: buildingType,
                          estimated_value: calculateTotal(),
                        });
                        setStep(nextStep);
                      } else {
                        alert('Uzupełnij wymagane pola przed przejściem dalej.');
                      }
                    }}
                  >
                    <span>Dalej</span>
                    <ChevronRight size={18} />
                  </button>
                ) : (
                  <button 
                    type="button" 
                    className="sheet-submit-btn"
                    disabled={isSubmitting}
                    onClick={handleSubmit}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={18} className="spin" />
                        <span>Zapisywanie...</span>
                      </>
                    ) : (
                      <>
                        <span>ZAMÓW Z PRZYJAZDEM</span>
                        <Check size={18} />
                      </>
                    )}
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
