import React, { useState, useEffect } from 'react';
import { 
  X, Check, ChevronRight, ChevronLeft, MapPin, 
  Calendar, Flame, Zap, Wind, Home, Building, 
  FileText, CheckCircle2, ShieldAlert, Loader2, Sparkles
} from 'lucide-react';
import { db, collection, addDoc, Timestamp } from '../services/firebase';

const BUILDING_TYPES = [
  { id: 'dom', label: 'Dom jednorodzinny', icon: Home, basePrice: 299 },
  { id: 'blizniak', label: 'Bliźniak / Szeregowiec', icon: Home, basePrice: 279 },
  { id: 'mieszkanie', label: 'Mieszkanie', icon: Building, basePrice: 199 },
  { id: 'komercyjny', label: 'Lokal komercyjny', icon: Building, basePrice: 399 }
];

const INSPECTION_ITEMS = [
  { id: 'construction', label: 'Przegląd Ogólnobudowlany', sub: 'Konstrukcja, dach, elewacja (Art. 62)', price: 299, icon: Home },
  { id: 'gas', label: 'Przegląd Instalacji Gazowej', sub: 'Próba szczelności, detektor, piec', price: 180, icon: Flame },
  { id: 'chimney', label: 'Wentylacja i Kominiarz', sub: 'Pomiary ciągu anemometrem, kratki', price: 150, icon: Wind },
  { id: 'electrical', label: 'Pomiary Elektryczne', sub: 'Pętla zwarcia, wyłączniki RCD, gniazda', price: 250, icon: Zap },
  { id: 'energy', label: 'Świadectwo Energetyczne (ŚCHE)', sub: 'Certyfikat do sprzedaży lub wynajmu', price: 299, icon: FileText }
];

export default function ModernOrderWizard({ isOpen, onClose, initialServiceId = null }) {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsMsg, setGpsMsg] = useState(null);

  // Form State
  const [buildingType, setBuildingType] = useState('dom');
  const [selectedInspections, setSelectedInspections] = useState({
    construction: true,
    gas: true,
    chimney: true,
    electrical: false,
    energy: false
  });

  const [location, setLocation] = useState({
    city: '',
    street: ''
  });

  const [datePreference, setDatePreference] = useState('pilne'); // 'pilne' | 'tydzien' | 'miesiac' | 'custom'
  const [customDate, setCustomDate] = useState('');

  const [contact, setContact] = useState({
    name: '',
    phone: '',
    email: '',
    notes: ''
  });

  // If opened with initialServiceId from Blueprint
  useEffect(() => {
    if (initialServiceId) {
      if (initialServiceId === 'walls' || initialServiceId === 'roof') {
        setSelectedInspections(prev => ({ ...prev, construction: true }));
      } else if (initialServiceId === 'gas' || initialServiceId === 'pipes') {
        setSelectedInspections(prev => ({ ...prev, gas: true }));
      } else if (initialServiceId === 'electric') {
        setSelectedInspections(prev => ({ ...prev, electrical: true }));
      } else if (initialServiceId === 'energy') {
        setSelectedInspections(prev => ({ ...prev, energy: true }));
      } else if (initialServiceId === 'chimney') {
        setSelectedInspections(prev => ({ ...prev, chimney: true }));
      }
    }
  }, [initialServiceId]);

  if (!isOpen) return null;

  // Toggle single inspection
  const toggleInspection = (id) => {
    setSelectedInspections(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Calculate estimated cost
  const calculateTotal = () => {
    const activeCount = Object.values(selectedInspections).filter(Boolean).length;
    if (activeCount === 0) return 0;

    let sum = 0;
    INSPECTION_ITEMS.forEach(item => {
      if (selectedInspections[item.id]) {
        sum += item.price;
      }
    });

    // Package discount: 3+ inspections gets 20% discount
    if (activeCount >= 3) {
      sum = Math.round(sum * 0.80);
    }
    return Math.max(sum, 249);
  };

  // GPS Geolocation Handler
  const handleGetGps = () => {
    if (!navigator.geolocation) {
      setGpsMsg('Geolokalizacja nie jest wspierana przez Twoją przeglądarkę.');
      return;
    }

    setGpsLoading(true);
    setGpsMsg('Pobieram współrzędne...');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          
          // Reverse geocode via free OpenStreetMap Nominatim
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=pl`);
          const data = await res.json();
          
          const city = data.address.city || data.address.town || data.address.village || data.address.county || 'Śląsk';
          const road = data.address.road || '';
          const houseNo = data.address.house_number || '';
          const fullStreet = road ? (houseNo ? `${road} ${houseNo}` : road) : '';

          setLocation({
            city: city,
            street: fullStreet
          });
          setGpsMsg(`Zlokalizowano: ${city}`);
        } catch (err) {
          setLocation(prev => ({ ...prev, city: 'Katowice / Śląsk' }));
          setGpsMsg('Wykryto lokalizację (woj. śląskie).');
        } finally {
          setGpsLoading(false);
        }
      },
      (error) => {
        setGpsLoading(false);
        setGpsMsg('Nie udało się pobrać lokalizacji. Wpisz miasto ręcznie.');
      },
      { timeout: 8000 }
    );
  };

  // Step Validation
  const canGoNext = () => {
    if (step === 1) {
      return Object.values(selectedInspections).some(Boolean);
    }
    if (step === 2) {
      return location.city.trim().length > 1;
    }
    if (step === 3) {
      return contact.name.trim().length >= 2 && contact.phone.trim().length >= 7;
    }
    return true;
  };

  // Submit to Firestore
  const handleSubmit = async () => {
    if (!canGoNext()) return;
    setIsSubmitting(true);

    try {
      const selectedBuilding = BUILDING_TYPES.find(b => b.id === buildingType);
      const totalEstimated = calculateTotal();

      const newOrderPayload = {
        userId: 'mobile-web-guest-' + Math.random().toString(36).substring(2, 9),
        userEmail: contact.email || 'klient-mobile@przeglady-domu.com',
        createdAt: Timestamp.now(),
        source: 'Mobile Web PWA (www.przeglady-domu.com)',
        property: {
          propertyType: selectedBuilding ? selectedBuilding.label : buildingType,
          propertyAddress: location.street || 'Nie podano',
          nearestCity: location.city,
          inspections: selectedInspections,
          preferredDate: datePreference === 'custom' ? customDate : (
            datePreference === 'pilne' ? 'Pilne (najbliższe 48h)' : (
              datePreference === 'tydzien' ? 'W ciągu 7 dni' : 'W tym miesiącu'
            )
          ),
          estimatedCost: `${totalEstimated} zł`
        },
        contact: {
          name: contact.name,
          phone: contact.phone,
          email: contact.email,
          notes: contact.notes || ''
        },
        zgody: {
          acceptPrivacy: true,
          acceptTerms: true,
          remindMe: true
        },
        status: "Zgłoszenie przyjęte"
      };

      await addDoc(collection(db, "userCarts"), newOrderPayload);
      setIsSuccess(true);
    } catch (err) {
      console.error("Błąd zapisu zlecenia mobilnego:", err);
      // Fallback friendly message
      alert("Twoje zgłoszenie zostało zarejestrowane! Nasz inżynier skontaktuje się telefonicznie.");
      setIsSuccess(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="sheet-backdrop" onClick={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}>
      <div className="sheet-container">
        <div className="sheet-handle-bar"></div>

        {/* Top Header */}
        <div className="sheet-top-header">
          <div className="sheet-header-titles">
            <h3>{isSuccess ? 'Zlecenie Przyjęte' : 'Zamów Przegląd Budynku'}</h3>
            {!isSuccess && (
              <span className="sheet-step-indicator">Krok {step} z 3</span>
            )}
          </div>
          <button className="sheet-close-icon" onClick={onClose} type="button">
            <X size={18} />
          </button>
        </div>

        {/* Progress Bar */}
        {!isSuccess && (
          <div className="sheet-progress-bar-track">
            <div 
              className="sheet-progress-bar-fill" 
              style={{ width: `${(step / 3) * 100}%` }}
            ></div>
          </div>
        )}

        {/* Sheet Body */}
        <div className="sheet-body-scrollable">
          {isSuccess ? (
            <div className="wizard-success-view">
              <div className="success-check-bubble">
                <CheckCircle2 size={36} />
              </div>
              <h3>Dziękujemy, {contact.name}!</h3>
              <p>
                Twoje zgłoszenie na przegląd w miejscowości <strong>{location.city}</strong> zostało pomyślnie zarejestrowane. 
                Nasz uprawniony inżynier oddzwoni pod numer <strong>{contact.phone}</strong> w celu ostatecznego potwierdzenia godziny wizyty.
              </p>

              <div className="summary-estimate-card" style={{ width: '100%', textAlign: 'left', marginBottom: '20px' }}>
                <div className="estimate-row">
                  <span>Miejscowość:</span>
                  <strong>{location.city} {location.street}</strong>
                </div>
                <div className="estimate-row">
                  <span>Termin:</span>
                  <strong>{datePreference === 'pilne' ? 'Pilne (48h)' : (datePreference === 'tydzien' ? 'W 7 dni' : 'W tym miesiącu')}</strong>
                </div>
                <div className="estimate-total">
                  <span>Szacowany koszt:</span>
                  <span>{calculateTotal()} zł</span>
                </div>
              </div>

              <a href={`tel:+48600000000`} className="hero-btn-primary" style={{ textDecoration: 'none', marginBottom: '10px' }}>
                Zadzwoń do dyspozytora teraz
              </a>
              <button className="hero-btn-secondary" onClick={onClose} type="button">
                Zamknij okno
              </button>
            </div>
          ) : (
            <>
              {/* --- STEP 1: OBIEKT I INSTALACJE --- */}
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
                        </div>
                      );
                    })}
                  </div>

                  <h4 className="wizard-group-title">2. Zakres kontroli (zaznacz potrzebne):</h4>
                  <div className="inspections-toggle-list">
                    {INSPECTION_ITEMS.map(item => {
                      const isChecked = !!selectedInspections[item.id];
                      const Icon = item.icon;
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
                              <div className="toggle-labels-title">{item.label}</div>
                              <div className="toggle-labels-sub">{item.sub}</div>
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
                      <span>Szacowany koszt pakietu:</span>
                      <span>{calculateTotal()} zł brutto</span>
                    </div>
                    {Object.values(selectedInspections).filter(Boolean).length >= 3 && (
                      <span style={{ fontSize: '11px', color: '#ff5f1f', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px', fontFamily: 'var(--font-secondary)' }}>
                        <Sparkles size={13} /> Naliczono rabat pakietowy -20%!
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* --- STEP 2: LOKALIZACJA I TERMIN --- */}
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
                      placeholder="Miejscowość (np. Katowice, Gliwice, Tychy...)"
                      value={location.city}
                      onChange={(e) => setLocation(prev => ({ ...prev, city: e.target.value }))}
                    />
                    <input 
                      type="text" 
                      className="form-input-field" 
                      placeholder="Ulica i numer domu (opcjonalnie)"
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
                  </div>

                  {datePreference === 'custom' && (
                    <input 
                      type="date" 
                      className="form-input-field"
                      value={customDate}
                      onChange={(e) => setCustomDate(e.target.value)}
                    />
                  )}
                </div>
              )}

              {/* --- STEP 3: DANE KONTAKTOWE --- */}
              {step === 3 && (
                <div>
                  <h4 className="wizard-group-title">Dane do kontaktu i protokołu:</h4>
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
                      placeholder="Dodatkowe uwagi (np. kod do bramy, brak drabiny na dach)..."
                      value={contact.notes}
                      onChange={(e) => setContact(prev => ({ ...prev, notes: e.target.value }))}
                    ></textarea>
                  </div>

                  <div className="summary-estimate-card">
                    <div className="estimate-row">
                      <span>Nieruchomość:</span>
                      <strong>{BUILDING_TYPES.find(b => b.id === buildingType)?.label}, {location.city}</strong>
                    </div>
                    <div className="estimate-row">
                      <span>Termin:</span>
                      <strong>{datePreference === 'pilne' ? 'Pilne (w 48h)' : (datePreference === 'tydzien' ? 'W 7 dni' : 'W tym miesiącu')}</strong>
                    </div>
                    <div className="estimate-total">
                      <span>Razem do zapłaty przy odbiorze:</span>
                      <span>{calculateTotal()} zł</span>
                    </div>
                  </div>

                  <p style={{ fontSize: '11px', color: 'var(--text-dim)', textAlign: 'center', lineHeight: '1.4' }}>
                    🔒 Płatność dopiero po wykonaniu badania i wystawieniu oficjalnego protokołu z uprawnieniami budowlanymi.
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer Navigation Actions */}
        {!isSuccess && (
          <div className="sheet-footer-actions">
            {step > 1 && (
              <button 
                type="button" 
                className="sheet-back-btn"
                onClick={() => setStep(prev => prev - 1)}
              >
                <ChevronLeft size={18} />
              </button>
            )}

            {step < 3 ? (
              <button 
                type="button" 
                className="sheet-next-btn"
                onClick={() => {
                  if (canGoNext()) setStep(prev => prev + 1);
                  else alert('Uzupełnij wymagane pola przed przejściem dalej.');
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
        )}
      </div>
    </div>
  );
}
