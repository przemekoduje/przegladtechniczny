// Walidacja terminów wizyt (polskie święta ustawowe, niedziele, godziny pracy) oraz pól formularza

/**
 * Oblicza datę Wielkanocy (algorytm Meeusa/Butchera) dla podanego roku.
 */
function getEasterSunday(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3 = marzec, 4 = kwiecień
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function addDays(date, days) {
  const d = new Date(date.getTime());
  d.setDate(d.getDate() + days);
  return d;
}

function toMonthDayKey(date) {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${m}-${d}`;
}

/**
 * Zwraca nazwę polskiego święta ustawowo wolnego od pracy, jeśli podana data jest świętem; w przeciwnym razie null.
 */
export function getPolishHolidayName(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return null;
  const year = date.getFullYear();
  const key = toMonthDayKey(date);

  const fixedHolidays = {
    "01-01": "Nowy Rok",
    "01-06": "Święto Trzech Króli",
    "05-01": "Święto Pracy",
    "05-03": "Święto Konstytucji 3 Maja",
    "08-15": "Wniebowzięcie NMP",
    "11-01": "Wszystkich Świętych",
    "11-11": "Narodowe Święto Niepodległości",
    "12-24": "Wigilia Bożego Narodzenia",
    "12-25": "Boże Narodzenie (I dzień)",
    "12-26": "Boże Narodzenie (II dzień)",
  };

  if (fixedHolidays[key]) return fixedHolidays[key];

  const easter = getEasterSunday(year);
  const movable = [
    { d: easter, name: "Wielkanoc" },
    { d: addDays(easter, 1), name: "Poniedziałek Wielkanocny" },
    { d: addDays(easter, 49), name: "Zielone Świątki" },
    { d: addDays(easter, 60), name: "Boże Ciało" },
  ];

  const match = movable.find((item) => toMonthDayKey(item.d) === key);
  return match ? match.name : null;
}

/**
 * Waliduje wybraną datę i godzinę wizyty (format datetime-local: YYYY-MM-DDTHH:mm).
 * Zwraca { valid: boolean, error: string | null }.
 */
export function validateAppointmentDateTime(dateStr, { required = true } = {}) {
  const trimmed = String(dateStr || "").trim();
  if (!trimmed) {
    return required
      ? { valid: false, error: "Wybierz proponowaną datę i godzinę wizyty." }
      : { valid: true, error: null };
  }

  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) {
    return { valid: false, error: "Podaj poprawny format daty i godziny." };
  }

  const now = new Date();
  if (date.getTime() < now.getTime() + 15 * 60 * 1000) {
    return {
      valid: false,
      error: "Wybrany termin już minął — wybierz przyszłą datę i godzinę wizyty.",
    };
  }

  const holidayName = getPolishHolidayName(date);
  if (holidayName) {
    return {
      valid: false,
      error: `Wybrany dzień to święto ustawowo wolne (${holidayName}). Wybierz dzień roboczy (Pon–Pt) lub sobotę.`,
    };
  }

  const dayOfWeek = date.getDay(); // 0 = niedziela, 6 = sobota
  if (dayOfWeek === 0) {
    return {
      valid: false,
      error: "W niedziele nie wykonujemy przeglądów — wybierz termin od poniedziałku do soboty.",
    };
  }

  const minutesFromMidnight = date.getHours() * 60 + date.getMinutes();

  if (dayOfWeek === 6) {
    // Sobota: 08:00 - 15:00
    if (minutesFromMidnight < 8 * 60 || minutesFromMidnight > 15 * 60) {
      return {
        valid: false,
        error: "W soboty pracujemy w godz. 08:00–15:00. Wybierz godzinę w tym przedziale.",
      };
    }
  } else {
    // Pon-Pt: 07:00 - 20:00
    if (minutesFromMidnight < 7 * 60 || minutesFromMidnight > 20 * 60) {
      return {
        valid: false,
        error: "Przeglądy wykonujemy w godz. 07:00–20:00 (Pon–Pt) oraz 08:00–15:00 (Sobota). Wybierz godzinę w tym przedziale.",
      };
    }
  }

  return { valid: true, error: null };
}

/**
 * Waliduje polski numer telefonu (9 cyfr, opcjonalny prefiks +48 / 0048 / 48).
 */
export function validatePolishPhone(phone) {
  const raw = String(phone || "").trim();
  if (!raw) {
    return { valid: false, error: "Podaj numer telefonu do potwierdzenia terminu." };
  }
  let digits = raw.replace(/[^0-9]/g, "");
  if (digits.startsWith("0048") && digits.length === 13) {
    digits = digits.slice(4);
  } else if (digits.startsWith("48") && digits.length === 11) {
    digits = digits.slice(2);
  }
  if (digits.length !== 9) {
    return {
      valid: false,
      error: "Podaj poprawny 9-cyfrowy numer telefonu (np. 690 029 414).",
    };
  }
  return { valid: true, error: null };
}

/**
 * Waliduje adres e-mail (wymagany do wysłania potwierdzenia i protokołu PDF).
 */
export function validateEmail(email, { required = true } = {}) {
  const trimmed = String(email || "").trim();
  if (!trimmed) {
    return required
      ? { valid: false, error: "Podaj adres e-mail (wyślemy potwierdzenie terminu i protokół PDF)." }
      : { valid: true, error: null };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(trimmed)) {
    return {
      valid: false,
      error: "Podaj poprawny adres e-mail (np. jan.kowalski@domena.pl).",
    };
  }
  return { valid: true, error: null };
}

/**
 * Formatuje datę/godzinę (YYYY-MM-DDTHH:mm) do czytelnej polskiej postaci, np. "12.01.2027, 10:00".
 */
export function formatAppointmentDateTime(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return String(dateStr);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${dd}.${mm}.${yyyy}, godz. ${hh}:${min}`;
}

/**
 * Łączy miasto i ulicę czytelnym separatorem ", ".
 */
export function formatAddressDisplay(city, street) {
  return [String(city || "").trim(), String(street || "").trim()]
    .filter(Boolean)
    .join(", ");
}

/**
 * Generuje czytelny numer referencyjny zgłoszenia z ID dokumentu Firestore (np. PD-A1B2C3).
 */
export function formatOrderNumber(docId) {
  if (!docId) return "";
  const clean = String(docId).replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  return `PD-${clean.slice(0, 6)}`;
}

/**
 * Zwraca minimalną wartość datetime-local (lokalny czas) za 30 minut.
 */
export function getMinDateTimeLocal() {
  const now = new Date(Date.now() + 30 * 60 * 1000);
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}
