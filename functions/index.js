const admin = require("firebase-admin");
if (admin.apps.length === 0) {
  admin.initializeApp();
}

const functions = require("firebase-functions");
const functionsV1 = require("firebase-functions/v1");
const cors = require("cors")({ origin: true });
const OpenAI = require("openai");
const path = require("path");
const crypto = require("crypto");
const axios = require("axios");

require("dotenv").config({ path: path.resolve(__dirname, ".env") });
const nodemailer = require("nodemailer");
const webpush = require("web-push");

const BOT_EMAIL = process.env.GMAIL_USER || "przemek.rakotny@gmail.com";
const BOT_PASSWORD = process.env.GMAIL_APP_PASSWORD || "";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "przemek.rakotny@gmail.com";
const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY || "";
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || "";

if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
  try {
    webpush.setVapidDetails(
      `mailto:${ADMIN_EMAIL}`,
      VAPID_PUBLIC_KEY,
      VAPID_PRIVATE_KEY
    );
  } catch (err) {
    console.error("VAPID setup error:", err.message);
  }
}

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user: BOT_EMAIL, pass: BOT_PASSWORD },
});

const { determineNextAction, STATES } = require("./stateMachine");
const {
  checkAvailability,
  bookEvent,
  sendAlertEmail,
  notifyAdminAboutConfirmation,
} = require("./calendarManager");
const { generateDraftManual, getBlogAnalytics, generateDraftCoPilot, generateDraftFromOutline } = require("./blogAutomator");
const { postToPage } = require("./facebookService");
const { onCall } = require("firebase-functions/v2/https");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || "dummy_key_for_firebase_deploy" });

// NARZĘDZIA
const tool_Book = {
  type: "function",
  function: {
    name: "book_appointment",
    description: "Zapisz wizytę.",
    parameters: {
      type: "object",
      properties: {
        summary: { type: "string" },
        dateStart: { type: "string" },
        clientEmail: { type: "string" },
      },
      required: ["summary", "dateStart", "clientEmail"],
    },
  },
};

const tool_Check = {
  type: "function",
  function: {
    name: "check_availability",
    description: "Sprawdź dostępność.",
    parameters: {
      type: "object",
      properties: { dateStart: { type: "string" } },
      required: ["dateStart"],
    },
  },
};

const tool_Emergency = {
  type: "function",
  function: {
    name: "report_emergency",
    description: "Zgłoś zagrożenie.",
    parameters: {
      type: "object",
      properties: { description: { type: "string" } },
      required: ["description"],
    },
  },
};

function getCalendarCheatSheet() {
  const polishDays = [
    "Niedziela",
    "Poniedziałek",
    "Wtorek",
    "Środa",
    "Czwartek",
    "Piątek",
    "Sobota",
  ];
  const days = [];

  // TO JEST KLUCZOWE: Wymuszamy czas warszawski, niezależnie od ustawień serwera
  const nowInPoland = new Date(
    new Date().toLocaleString("en-US", { timeZone: "Europe/Warsaw" })
  );

  // --- DODAJ TĘ LINIJKĘ ---
  console.log(
    ">>> [DEBUG CZASU] Czas w Polsce (start kalendarza):",
    nowInPoland.toString()
  );
  // ------------------------

  for (let i = 0; i < 7; i++) {
    const d = new Date(nowInPoland);
    d.setDate(nowInPoland.getDate() + i);

    const dayName = polishDays[d.getDay()];
    // Ręczne formatowanie YYYY-MM-DD (bezpieczniejsze niż ISO)
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");

    days.push(`${dayName} = ${year}-${month}-${day}`);
  }
  return days.join("\n");
}

// --- ANALITYK (Ulepszony Snajper) ---
async function extractContext(messages, cheatSheet) {
  const userMsgs = messages.filter((m) => m.role === "user");
  const assistantMsgs = messages.filter((m) => m.role === "assistant");

  const lastUserMsg =
    userMsgs.length > 0 ? userMsgs[userMsgs.length - 1].content : "";
  const lastAssistantMsg =
    assistantMsgs.length > 0
      ? assistantMsgs[assistantMsgs.length - 1].content
      : "";

  const extractionPrompt = `
  Jesteś analitykiem.
  KALENDARZ (Polska):
  ${cheatSheet}
  
  OSTATNIA WIADOMOŚĆ KLIENTA: "${lastUserMsg}"
  
  ZASADY DATY (KRYTYCZNE):
  1. Czy klient wskazał konkretny dzień/godzinę w TEJ wiadomości?
     - TAK -> Oblicz datę (YYYY-MM-DDTHH:mm:ss) używając kalendarza. NIE ZMIENIAJ GODZINY NA UTC.
     - NIE -> Wstaw NULL. Nie wpisuj daty "domyślnej" ani "dzisiejszej".
  
  ZASADY EMAIL:
  - Czy jest znak '@'? TAK -> Zapisz. NIE -> NULL.
  
  ZASADY POTWIERDZENIA (isDateConfirmed):
  - Ustaw TRUE TYLKO I WYŁĄCZNIE, gdy Asystent w OSTATNIEJ wiadomości napisał wyraźnie: "Termin jest wolny" lub "Rezerwuję termin".
  - Jeśli Klient dopiero podaje datę (np. "To może wtorek?"), isDateConfirmed MUSI być FALSE.
  - Jeśli Klient zmienia datę na inną, isDateConfirmed MUSI być FALSE.

  Zwróć JSON:
  - city, street, type, service
  - priceAccepted (bool)
  - date (string ISO/null)
  - email (string/null)
  - isDateConfirmed (bool)
  `;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "system", content: extractionPrompt }, ...messages],
      response_format: { type: "json_object" },
      temperature: 0,
    });
    return JSON.parse(response.choices[0].message.content);
  } catch (e) {
    return {
      city: null,
      street: null,
      type: null,
      service: null,
      priceAccepted: false,
      date: null,
      email: null,
      isDateConfirmed: false,
    };
  }
}

exports.chatAgent = functions.https.onRequest((req, res) => {
  cors(req, res, async () => {
    if (req.method !== "POST")
      return res.status(405).send("Method Not Allowed");
    const { messages } = req.body;

    const calendarCheatSheet = getCalendarCheatSheet();

    try {
      // 1. Ekstrakcja
      const currentContext = await extractContext(messages, calendarCheatSheet);
      console.log("[CONTEXT]:", currentContext);

      // 2. Stan
      const nextAction = determineNextAction(currentContext);
      console.log("[STATE]:", nextAction.state);

      // 3. Narzędzia
      let activeTools = [tool_Emergency];
      if (nextAction.state === STATES.SCHEDULING) activeTools.push(tool_Check);
      else if (nextAction.state === STATES.CONFIRMATION)
        activeTools.push(tool_Book);

      // 4. Prompt
      const dynamicSystemPrompt = `
      Jesteś SYSTEMEM REZERWACJI.
      Działasz 24/7. Ignoruj weekendy.
      
      KALENDARZ:
      ${calendarCheatSheet}
      
      ZADANIE:
      ${nextAction.instruction}
      
      ZASADY:
      1. Wykonuj TYLKO instrukcję.
      2. Korzystaj z kalendarza powyżej.
      3. BEZWZGLĘDNY ZAKAZ wypowiadania prośby o email na głos.
         - Jeśli potrzebujesz emaila, Twój jedyny komunikat to: "Proszę wpisać adres e-mail w formularzu."
         - Nigdy nie pytaj "Czy może Pan podać email?".
         - Nigdy nie proś o podyktowanie.
         - Jeśli klient już podał email wcześniej, NIE pytaj o niego ponownie. Przejdź do potwierdzenia.
         - Jedyny dozwolony komunikat to: "Proszę wpisać adres e-mail w formularzu." (tylko jeśli emaila brakuje).

      `;

      const completion = await openai.chat.completions.create({
        messages: [
          { role: "system", content: dynamicSystemPrompt },
          ...messages.filter((m) => m.role !== "system"),
        ],
        model: "gpt-4o-mini",
        temperature: 0.6,
        tools: activeTools.length > 0 ? activeTools : undefined,
        tool_choice: "auto",
      });

      const message = completion.choices[0].message;

      // 5. Narzędzia
      if (message.tool_calls && message.tool_calls.length > 0) {
        const toolCall = message.tool_calls[0];
        const fnName = toolCall.function.name;
        const args = JSON.parse(toolCall.function.arguments);
        let aiResult = "";

        if (fnName === "check_availability") {
          const result = await checkAvailability(args.dateStart);
          if (result.available) {

            // === ZMIANA: WYMUSZENIE STANU EMAIL ===
            // Skoro termin jest wolny, manualnie przestawiamy stan, 
            // aby frontend wiedział, że ma otworzyć formularz.
            nextAction.state = STATES.EMAIL;

            // Nowa instrukcja warunkowa dla AI
            aiResult = `STATUS: WOLNE. 
              Sprawdź w historii czy masz już email klienta.
              - JEŚLI MASZ EMAIL: Powiedz "Termin jest dostępny. Potwierdzam rezerwację na ten adres email."
              - JEŚLI BRAK EMAILA: Powiedz "Termin dostępny. Proszę wpisać email w formularzu."`;
          } else {
            aiResult = `STATUS: ZAJĘTE. Powód: ${result.reason}. Zaproponuj inny termin.`;
          }
        } else if (fnName === "book_appointment") {
          const fullAddress = `${currentContext.city || ""}, ${currentContext.street || ""
            }`;
          const bookingData = {
            summary: args.summary,
            dateStart: args.dateStart,
            clientEmail: args.clientEmail,
            description: fullAddress,
          };
          const result = await bookEvent(bookingData);
          aiResult = result.success
            ? "SUCCESS: Zapisano."
            : `ERROR: ${result.error}`;
        } else if (fnName === "report_emergency") {
          await sendAlertEmail(args.description);
          aiResult = "ALERT_SENT";
        }

        const secondResponse = await openai.chat.completions.create({
          messages: [
            { role: "system", content: dynamicSystemPrompt },
            ...messages,
            message,
            { role: "tool", tool_call_id: toolCall.id, content: aiResult },
          ],
          model: "gpt-4o-mini",
        });

        res.json({
          response: secondResponse.choices[0].message.content,
          state: nextAction.state,
        });
      } else {
        res.json({ response: message.content, state: nextAction.state });
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: error.message });
    }
  });
});

exports.confirmVisit = functions.https.onRequest(async (req, res) => {
  const { email, date, service, address } = req.query;
  if (!email) {
    res.status(400).send("Brak danych.");
    return;
  }
  await notifyAdminAboutConfirmation(
    email,
    date,
    service,
    address || "Brak adresu"
  );
  res.status(200).send("Potwierdzono.");
});
exports.speakEleven = functions.https.onRequest((req, res) => {
  res.status(200).send("OK");
});

const isRealClientEmail = (email) =>
  Boolean(
    email &&
    typeof email === "string" &&
    email.includes("@") &&
    !email.startsWith("klient-web@") &&
    !email.startsWith("klient-mobile@")
  );

const formatPolishDate = (dateStr) => {
  if (!dateStr) return "Do ustalenia";
  const str = String(dateStr).trim();

  // Daty z <input type="datetime-local"> (np. "2026-12-28T10:00") są już w czasie polskim —
  // bez sufiksu strefy serwer Cloud Functions (UTC) interpretowałby je jako UTC i dodawał +1h/+2h!
  const naiveMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::\d{2})?$/);
  if (naiveMatch) {
    const [, year, month, day, hour, minute] = naiveMatch;
    const noonUtc = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day), 12, 0, 0));
    const weekday = noonUtc.toLocaleDateString("pl-PL", {
      weekday: "long",
      timeZone: "UTC",
    });
    return `${weekday}, ${day}.${month}.${year}, ${hour}:${minute}`;
  }

  const d = new Date(str);
  if (isNaN(d.getTime())) return str;
  return d.toLocaleString("pl-PL", {
    timeZone: "Europe/Warsaw",
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const EMAIL_INSPECTION_LABELS = {
  specjalista: "Odbiór techniczny mieszkania lub domu (600 zł)",
  budowlany: "Przegląd budowlany 5-letni (400 zł)",
  budowlany_5lat: "Przegląd budowlany 5-letni",
  budowlany_roczny: "Przegląd budowlany roczny",
  gaz: "Przegląd instalacji gazowej (250 zł)",
  elektryka: "Przegląd instalacji elektrycznej (400 zł)",
  wentylacja: "Przegląd wentylacji grawitacyjnej (350 zł)",
  kompletny: "Kompletny przegląd 5-letni – budowlany + elektryczny + gaz (900 zł)",
  construction: "Przegląd ogólnobudowlany (400 zł)",
  gas: "Przegląd instalacji gazowej (250 zł)",
  electrical: "Pomiary elektryczne (400 zł)",
  chimney: "Przegląd wentylacji grawitacyjnej (350 zł)",
  energy: "Świadectwo energetyczne (ŚCHE)",
  dron: "Inspekcja dronem, termowizja i pomiary terenowe (wyc. ind.)",
};

const formatInspectionsForEmail = (inspections) => {
  if (!inspections || typeof inspections !== "object") return "Według ustaleń";
  const list = Object.entries(inspections)
    .filter(([, checked]) => Boolean(checked))
    .map(([key]) => EMAIL_INSPECTION_LABELS[key] || key);
  return list.length > 0 ? list.join(", ") : "Według ustaleń";
};

const renderClientEmailLayout = ({ badge, heading, introHtml, highlightHtml = "", summaryRows = [], ctaHtml = "", footerNote = "" }) => `
<!DOCTYPE html>
<html lang="pl">
<head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f1f5f9;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
          <!-- HEADER -->
          <tr>
            <td style="background-color:#0f172a;padding:24px 28px;">
              <div style="font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#fb923c;font-weight:bold;margin-bottom:6px;">
                ${badge}
              </div>
              <div style="font-size:21px;font-weight:bold;color:#ffffff;line-height:1.25;">
                przeglady-domu.com
              </div>
              <div style="font-size:12px;color:#94a3b8;margin-top:4px;">
                Inżynierskie Przeglądy Techniczne • Gliwice, Katowice &amp; Śląsk • PIIB SLK/2122/OWOK/08
              </div>
            </td>
          </tr>

          <!-- BODY -->
          <tr>
            <td style="padding:28px 28px 22px;">
              <h1 style="margin:0 0 12px;font-size:22px;color:#0f172a;line-height:1.3;">
                ${heading}
              </h1>
              <div style="font-size:15px;line-height:1.6;color:#334155;">
                ${introHtml}
              </div>

              ${highlightHtml}

              ${summaryRows.length > 0 ? `
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:20px 0;background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;">
                <tr>
                  <td style="padding:16px 18px;">
                    <div style="font-size:12px;font-weight:bold;text-transform:uppercase;letter-spacing:0.6px;color:#64748b;margin-bottom:10px;">
                      Podsumowanie Twojego zgłoszenia
                    </div>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:14px;color:#1e293b;">
                      ${summaryRows.map(([label, val]) => `
                        <tr>
                          <td style="padding:5px 0;color:#64748b;width:38%;vertical-align:top;">${label}:</td>
                          <td style="padding:5px 0;font-weight:bold;color:#0f172a;">${val}</td>
                        </tr>
                      `).join("")}
                    </table>
                  </td>
                </tr>
              </table>
              ` : ""}

              ${ctaHtml}

              ${footerNote ? `<p style="margin:18px 0 0;font-size:13px;line-height:1.5;color:#64748b;">${footerNote}</p>` : ""}
            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:18px 28px;font-size:13px;color:#475569;line-height:1.6;">
              <strong>mgr inż. Przemysław Rakotny</strong><br/>
              Uprawnienia budowlane bez ograniczeń: <strong>SLK/2122/OWOK/08</strong> • Rejestr ŚCHE nr <strong>38909</strong><br/>
              Bezpośredni telefon do inżyniera: <a href="tel:690029414" style="color:#ea580c;font-weight:bold;text-decoration:none;">690 029 414</a> • <a href="https://przeglady-domu.com" style="color:#0f172a;">przeglady-domu.com</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

exports.onUserCartCreated = functionsV1.firestore
  .document("userCarts/{docId}")
  .onCreate(async (snap, context) => {
    if (!snap) return null;
    const data = snap.data();
    const docId = context.params.docId;

    if (!data || !data.property) {
      console.log("Brak wymaganych danych w userCarts, docId:", docId);
      return null;
    }

    const clientEmail = (data.contact && data.contact.email) || data.userEmail || "";
    const clientPhone = (data.contact && data.contact.phone && data.contact.phone.trim() !== "") ? data.contact.phone : "Brak telefonu";
    const clientName = (data.contact && data.contact.name && data.contact.name.trim() !== "") ? data.contact.name : "Szanowny Kliencie";

    const propertyType = data.property.propertyType || "Nieruchomość";
    const propertyAddress = data.property.propertyAddress || "Brak adresu";
    const nearestCity = data.property.nearestCity || "";
    const fullAddress = nearestCity ? `${propertyAddress}, ${nearestCity}` : propertyAddress;
    const estimatedCost = data.property.estimatedCost || "Wycena indywidualna";
    const inspectionsList = formatInspectionsForEmail(data.property.inspections);
    const scheduledDateLabel = data.scheduledDate
      ? formatPolishDate(data.scheduledDate)
      : (data.property.preferredDate || "Do ustalenia");
    const manageUrl = data.accessToken
      ? `https://przeglady-domu.com/termin/${docId}/${data.accessToken}`
      : null;
    const pickDateUrl = manageUrl ? `${manageUrl}?action=pick` : null;

    try {
      // 1. Email do Admina
      await transporter.sendMail({
        from: `"przeglady-domu.com" <${BOT_EMAIL}>`,
        to: ADMIN_EMAIL,
        subject: `[Nowe Zgłoszenie] ${propertyType} – ${fullAddress}`,
        html: `
          <h3>Otrzymano nowe zgłoszenie z formularza!</h3>
          <p><strong>Imię i nazwisko:</strong> ${clientName}</p>
          <p><strong>Telefon:</strong> <a href="tel:${clientPhone}">${clientPhone}</a></p>
          <p><strong>Email klienta:</strong> ${isRealClientEmail(clientEmail) ? clientEmail : "Brak (tylko telefon)"}</p>
          <p><strong>Obiekt:</strong> ${propertyType} (${fullAddress})</p>
          <p><strong>Zakres prac:</strong> ${inspectionsList}</p>
          <p><strong>Wycena:</strong> ${estimatedCost}</p>
          <p><strong>Termin / preferencja:</strong> ${scheduledDateLabel}</p>
          ${manageUrl ? `<p><strong>Link do wyboru terminu dla klienta (możesz wysłać SMS-em):</strong><br/><a href="${manageUrl}">${manageUrl}</a></p>` : ""}
          <br/>
          <p><a href="https://przeglady-domu.com/admin" style="display:inline-block;background:#f97316;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:bold;">Otwórz Panel Admina</a></p>
        `,
      });

      // 1b. Natywne powiadomienie Web Push (iPhone PWA / Desktop) do Admina
      await sendAdminPushNotification({
        title: "Nowe zgłoszenie przeglądu!",
        body: `${clientName} • ${nearestCity || fullAddress} • ${propertyType} (${estimatedCost})`,
        url: "/admin",
        tag: `order-new-${docId}`,
      });

      // 2. Elegancki email powitalny do Klienta z wyborem daty z poziomu maila
      if (isRealClientEmail(clientEmail)) {
        const html = renderClientEmailLayout({
          badge: "Potwierdzenie zgłoszenia",
          heading: `Dzień dobry, ${clientName}!`,
          introHtml: `
            <p style="margin:0 0 10px;">Dziękuję za zaufanie i przesłanie zgłoszenia przeglądu technicznego. Twoje zapytanie trafiło już bezpośrednio do mnie.</p>
            <p style="margin:0;">Nie musisz zakładać żadnego konta ani się logować — <strong>dogodny termin wizyty możesz wybrać lub zmienić bezpośrednio klikając przycisk poniżej</strong>.</p>
          `,
          summaryRows: [
            ["Obiekt", propertyType],
            ["Adres", fullAddress],
            ["Zakres kontroli", inspectionsList],
            ["Koszt (płatność po wizycie)", estimatedCost],
            ["Wskazany termin", scheduledDateLabel],
          ],
          ctaHtml: pickDateUrl ? `
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:22px 0 8px;">
              <tr>
                <td align="center" style="padding-bottom:10px;">
                  <a href="${pickDateUrl}" style="display:inline-block;background-color:#f97316;color:#ffffff;padding:14px 26px;border-radius:10px;text-decoration:none;font-weight:bold;font-size:15px;">
                    📅 Ustal lub zmień datę i godzinę wizyty
                  </a>
                </td>
              </tr>
              <tr>
                <td align="center">
                  <a href="${manageUrl}" style="font-size:13px;color:#0f172a;text-decoration:underline;">
                    Sprawdź aktualny status zgłoszenia (bez logowania)
                  </a>
                </td>
              </tr>
            </table>
          ` : "",
          footerNote: "Zachowaj tę wiadomość — ten sam przycisk posłuży Ci również do potwierdzenia terminu jednym kliknięciem, gdy go zatwierdzę. Płatność następuje dopiero po wykonaniu badania i wystawieniu protokołu z pieczęcią PIIB.",
        });

        await transporter.sendMail({
          from: `"Inżynier Przemysław Rakotny – przeglady-domu.com" <${BOT_EMAIL}>`,
          to: clientEmail,
          subject: `Dziękujemy za zgłoszenie, ${clientName} – ustal termin przeglądu`,
          html,
        });
      }
    } catch (error) {
      console.error("Błąd podczas wysyłania powiadomień Email:", error);
    }

    return null;
  });

exports.onUserCartUpdated = functionsV1.firestore
  .document("userCarts/{docId}")
  .onUpdate(async (change, context) => {
    const before = change.before.data();
    const after = change.after.data();
    const docId = context.params.docId;

    if (!before || !after) return null;

    const statusChanged = before.status !== after.status;
    const dateChanged = before.scheduledDate !== after.scheduledDate;
    if (!statusChanged && !dateChanged) return null;

    const clientEmail = (after.contact && after.contact.email) || after.userEmail || "";
    const clientPhone = (after.contact && after.contact.phone) || "Brak telefonu";
    const clientName = (after.contact && after.contact.name) || "Szanowny Kliencie";
    const propertyType = (after.property && after.property.propertyType) || "Nieruchomość";
    const propertyAddress = (after.property && after.property.propertyAddress) || "";
    const nearestCity = (after.property && after.property.nearestCity) || "";
    const fullAddress = nearestCity ? `${propertyAddress}, ${nearestCity}` : propertyAddress;
    const estimatedCost = (after.property && after.property.estimatedCost) || "Wycena indywidualna";
    const formattedDate = formatPolishDate(after.scheduledDate);
    const manageUrl = after.accessToken
      ? `https://przeglady-domu.com/termin/${docId}/${after.accessToken}`
      : "https://przeglady-domu.com/dashboard";
    const acceptUrl = after.accessToken ? `${manageUrl}?action=accept` : manageUrl;
    const pickUrl = after.accessToken ? `${manageUrl}?action=pick` : manageUrl;

    try {
      // 1. Admin zaproponował termin lub zatwierdził termin -> powiadom klienta
      if (after.lastUpdatedBy === "admin" && isRealClientEmail(clientEmail)) {
        if (after.status === "OCZEKUJE NA AKCEPTACJĘ" && after.scheduledDate) {
          const html = renderClientEmailLayout({
            badge: "Propozycja terminu wizyty",
            heading: `Dzień dobry, ${clientName} – mamy propozycję terminu!`,
            introHtml: `
              <p style="margin:0;">Sprawdziłem harmonogram i przygotowałem dla Ciebie termin wizyty inżyniera. Możesz go <strong>zaakceptować jednym kliknięciem</strong> albo wybrać inną pasującą Ci godzinę:</p>
            `,
            highlightHtml: `
              <div style="margin:20px 0;padding:16px 20px;background-color:#fff7ed;border-left:4px solid #f97316;border-radius:10px;">
                <div style="font-size:12px;color:#9a3412;font-weight:bold;text-transform:uppercase;">Proponowany termin przeglądu</div>
                <div style="font-size:19px;font-weight:bold;color:#0f172a;margin-top:4px;text-transform:capitalize;">${formattedDate}</div>
              </div>
            `,
            summaryRows: [
              ["Obiekt", propertyType],
              ["Adres", fullAddress],
              ["Koszt (płatność po wizycie)", estimatedCost],
            ],
            ctaHtml: `
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:22px 0 8px;">
                <tr>
                  <td align="center" style="padding-bottom:10px;">
                    <a href="${acceptUrl}" style="display:inline-block;background-color:#16a34a;color:#ffffff;padding:14px 26px;border-radius:10px;text-decoration:none;font-weight:bold;font-size:15px;">
                      ✓ Akceptuję ten termin (1 kliknięcie)
                    </a>
                  </td>
                </tr>
                <tr>
                  <td align="center">
                    <a href="${pickUrl}" style="display:inline-block;background-color:#0f172a;color:#ffffff;padding:11px 20px;border-radius:10px;text-decoration:none;font-weight:bold;font-size:13.5px;">
                      📅 Wybierz inną datę / godzinę
                    </a>
                  </td>
                </tr>
              </table>
            `,
            footerNote: "Nie musisz się logować — kliknięcie zielonego przycisku natychmiast potwierdzi termin w naszym kalendarzu.",
          });

          await transporter.sendMail({
            from: `"Inżynier Przemysław Rakotny – przeglady-domu.com" <${BOT_EMAIL}>`,
            to: clientEmail,
            subject: `Propozycja terminu przeglądu: ${formattedDate}`,
            html,
          });
        } else if (after.status === "ZATWIERDZONY" && after.scheduledDate) {
          const html = renderClientEmailLayout({
            badge: "Termin potwierdzony",
            heading: `Termin Twojego przeglądu został zatwierdzony!`,
            introHtml: `
              <p style="margin:0;">Cześć ${clientName}, z przyjemnością potwierdzam nasz termin wizyty. Wszystko jest już wpisane w kalendarz.</p>
            `,
            highlightHtml: `
              <div style="margin:20px 0;padding:16px 20px;background-color:#f0fdf4;border-left:4px solid #16a34a;border-radius:10px;">
                <div style="font-size:12px;color:#166534;font-weight:bold;text-transform:uppercase;">Zatwierdzony termin wizyty</div>
                <div style="font-size:19px;font-weight:bold;color:#0f172a;margin-top:4px;text-transform:capitalize;">${formattedDate}</div>
              </div>
            `,
            summaryRows: [
              ["Obiekt", propertyType],
              ["Adres", fullAddress],
              ["Koszt (płatność po wizycie)", estimatedCost],
            ],
            ctaHtml: `
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:20px 0 8px;">
                <tr>
                  <td align="center">
                    <a href="${pickUrl}" style="display:inline-block;background-color:#0f172a;color:#ffffff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:bold;font-size:14px;">
                      📅 Podgląd zgłoszenia / zmiana terminu
                    </a>
                  </td>
                </tr>
              </table>
            `,
            footerNote: "Płatność następuje dopiero po wykonaniu przeglądu i wystawieniu protokołu. Gdyby zmieniły Ci się plany, możesz wybrać inną godzinę przez powyższy przycisk lub zadzwonić pod 690 029 414.",
          });

          await transporter.sendMail({
            from: `"Inżynier Przemysław Rakotny – przeglady-domu.com" <${BOT_EMAIL}>`,
            to: clientEmail,
            subject: `✓ Termin przeglądu zatwierdzony: ${formattedDate}`,
            html,
          });
        }
      }

      // 2. Klient zaakceptował lub zaproponował nowy termin -> powiadom Admina
      if (after.lastUpdatedBy === "client") {
        await transporter.sendMail({
          from: `"przeglady-domu.com" <${BOT_EMAIL}>`,
          to: ADMIN_EMAIL,
          subject: `[Aktualizacja terminu: ${after.status}] ${clientName} – ${fullAddress}`,
          html: `
            <h3>Klient zaktualizował termin zgłoszenia!</h3>
            <p><strong>Nowy status:</strong> ${after.status}</p>
            <p><strong>Termin:</strong> ${formattedDate}</p>
            <p><strong>Klient:</strong> ${clientName} | Tel: <a href="tel:${clientPhone}">${clientPhone}</a></p>
            <p><strong>Obiekt:</strong> ${propertyType} (${fullAddress})</p>
            <p><a href="https://przeglady-domu.com/admin" style="display:inline-block;background:#f97316;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:bold;">Otwórz Panel Admina</a></p>
          `,
        });

        await sendAdminPushNotification({
          title: `Klient: ${after.status}`,
          body: `${clientName} (${nearestCity || fullAddress}) – ${formattedDate}`,
          url: "/admin",
          tag: `order-upd-${docId}`,
        });
      }
    } catch (error) {
      console.error("Błąd powiadomienia onUserCartUpdated:", error);
    }

    return null;
  });

exports.generateDraftManual = generateDraftManual;
// exports.generateDailyPost = generateDailyPost; (Removed for Co-Pilot)
exports.getBlogAnalytics = getBlogAnalytics;
exports.generateDraftCoPilot = generateDraftCoPilot;
exports.generateDraftFromOutline = generateDraftFromOutline;

/**
 * Publishes a pending post to the main posts collection.
 */
exports.publishPendingPost = onCall({ cors: true }, async (request) => {
  const { draftId } = request.data;
  if (!draftId) {
    throw new Error("Missing draftId");
  }

  const db = getFirestore();
  const draftRef = db.collection("pending_posts").doc(draftId);
  const draftDoc = await draftRef.get();

  if (!draftDoc.exists) {
    throw new Error("Draft not found");
  }

  const draftData = draftDoc.data();

  // 1. Copy to 'posts'
  const newPost = {
    ...draftData,
    date: new Date().toISOString().split('T')[0], // YYYY-MM-DD
    status: "published",
    publishedAt: FieldValue.serverTimestamp(),
  };

  // Remove pending-specific fields if any
  delete newPost.createdAt;

  const docRef = await db.collection("posts").add(newPost);

  // 2. Facebook Integration
  const pageId = process.env.FB_PAGE_ID;
  const pageAccessToken = process.env.FB_PAGE_ACCESS_TOKEN;

  if (pageId && pageAccessToken && draftData.facebookPost) {
    try {
      // Create slug for the URL (matches SingleBlogPost.jsx logic)
      const slug = draftData.title
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "") // Remove polish accents (simple deburr)
        .replace(/[^a-z0-9\s]/gi, "")
        .replace(/\s+/g, "-");

      const postUrl = `https://przeglady-domu.com/blogDB/${slug}`;

      console.log("Triggering Facebook post...");
      await postToPage(pageId, pageAccessToken, draftData.facebookPost, postUrl);
    } catch (fbError) {
      console.error("Facebook posting failed, but blog post was published:", fbError);
      // We don't throw here to ensure the blog remains published even if FB fails
    }
  } else {
    console.log("Facebook posting skipped (missing credentials or caption).");
  }

  // 3. Delete from 'pending_posts'
  await draftRef.delete();

  return { success: true };
});

/**
 * Toggles the automation gate for the next AI generation cycle.
 */
exports.setAutomationGate = onCall({ cors: true }, async (request) => {
  const { isEnabled } = request.data;
  const db = getFirestore();

  await db.collection("settings").doc("blogAutomator").set({
    isNextCycleEnabled: !!isEnabled,
    updatedAt: FieldValue.serverTimestamp()
  }, { merge: true });

  return { success: true };
});

/**
 * Triggered when a new lead is created in the "leads" collection.
 * Sends an SMS notification to the lead's phone number via SMSAPI.pl
 */
exports.onLeadCreated = functionsV1.firestore
  .document("leads/{leadId}")
  .onCreate(async (snap, context) => {
    const data = snap.data();
    const leadId = context.params.leadId;
    
    // Ustawienie numeru (bramka SMSAPI przyjmuje telefony bez plusów np 48500xxx)
    let phone = data.phone || "";
    phone = phone.replace(/[^0-9]/g, ""); // usuń spaje, myślniki
    
    if (phone.length === 9) {
      phone = "48" + phone; // Dodaj polski prefiks w razie braku
    }

    if (!phone) {
      console.log(`Brak numeru telefonu dla leada ${leadId}. Pomijam SMS.`);
      return snap.ref.update({ smsStatus: "failed_no_phone" });
    }

    const name = data.name || "Klient";
    // Nie używamy polskich znaków, żeby SMS był tańszy (wiadomość ECO) i 100% dostarczalny
    const message = `Czesc ${name}, tu Inz. Przemek Rakotny. Potwierdzam wplyw zapytania o darmowa wycene. Odezwe sie zeby ustalic metraz i szczegoly. Pozdrawiam!`;
    const smsApiToken = process.env.SMSAPI_TOKEN; // Pobieramy z env
    
    if (!smsApiToken) {
        console.error("BRAK SMSAPI_TOKEN w environment variables (.env). SMS nie wysłany.");
        return snap.ref.update({ smsStatus: "failed_missing_token" });
    }

    try {
      console.log(`Próba wysłania SMS do: ${phone}`);
      
      const response = await axios.post(
        "https://api.smsapi.pl/sms.do",
        null,
        {
          params: {
            to: phone,
            message: message,
            format: "json",
            from: "Test" // Od kogo (musi być zarejestrowane pole nadawcy w panelu SMSAPI.pl - domyślnie "Test" dla testów)
          },
          headers: {
            "Authorization": `Bearer ${smsApiToken}`
          }
        }
      );

      console.log("Odpowiedź z SMSAPI:", response.data);
      
      return snap.ref.update({ smsStatus: "sent" });
    } catch (error) {
      console.error("Błąd podczas wysyłania SMS przez SMSAPI:", error?.response?.data || error.message);
      return snap.ref.update({ smsStatus: "failed_api_error" });
    }
});

// ============================================================
// CROSS-DEVICE ORDER SYNC (BEZ LOGOWANIA — MAGIC LINK & TOKEN)
// ============================================================
const generateSecureHex = (bytes = 12) => crypto.randomBytes(bytes).toString("hex");

const getTimestampMillis = (ts) => {
  if (!ts) return 0;
  if (typeof ts.toMillis === "function") return ts.toMillis();
  if (typeof ts._seconds === "number") return ts._seconds * 1000;
  if (typeof ts.seconds === "number") return ts.seconds * 1000;
  const parsed = Date.parse(ts);
  return isNaN(parsed) ? 0 : parsed;
};

const collectOrdersForEmail = async (db, rawEmails = []) => {
  const candidates = Array.from(
    new Set(
      rawEmails
        .filter((e) => typeof e === "string" && isRealClientEmail(e.trim()))
        .flatMap((e) => [e.trim(), e.trim().toLowerCase()])
    )
  );
  if (candidates.length === 0) return [];

  const matchedMap = new Map();
  const queryPromises = [];
  for (const emailVal of candidates) {
    queryPromises.push(
      db.collection("userCarts").where("contact.email", "==", emailVal).limit(15).get()
    );
    queryPromises.push(
      db.collection("userCarts").where("userEmail", "==", emailVal).limit(15).get()
    );
  }

  const snapshots = await Promise.all(queryPromises);
  for (const snap of snapshots) {
    snap.forEach((docSnap) => {
      if (!matchedMap.has(docSnap.id)) {
        matchedMap.set(docSnap.id, docSnap);
      }
    });
  }

  const results = [];
  for (const [docId, docSnap] of matchedMap.entries()) {
    const data = docSnap.data() || {};
    let token = data.accessToken;
    if (!token) {
      token = generateSecureHex(12);
      try {
        await docSnap.ref.update({ accessToken: token });
      } catch (err) {
        console.warn("Failed to backfill accessToken for", docId, err.message);
      }
    }
    const createdMs = getTimestampMillis(data.createdAt);
    results.push({
      orderId: docId,
      token,
      propertyLabel: `${data.property?.propertyType || "Przegląd"} – ${data.property?.nearestCity || ""}`.trim(),
      status: data.status || "Zgłoszenie przyjęte",
      scheduledDate: data.scheduledDate || null,
      address: [data.property?.propertyAddress, data.property?.nearestCity].filter(Boolean).join(", "),
      savedAt: createdMs ? new Date(createdMs).toISOString() : new Date().toISOString(),
      _sortMs: createdMs,
    });
  }

  results.sort((a, b) => b._sortMs - a._sortMs);
  return results.slice(0, 10).map(({ _sortMs, ...clean }) => clean);
};

/**
 * 1. Automatyczna synchronizacja paczki zgłoszeń po otwarciu /termin/:orderId/:token
 * Wymaga poprawnego orderId + accessToken -> zwraca wszystkie zgłoszenia z tego samego e-maila.
 */
exports.syncOrdersByOrderToken = onCall({ cors: true }, async (request) => {
  const { orderId, token } = request.data || {};
  if (!orderId || !token || typeof orderId !== "string" || typeof token !== "string") {
    return { ok: false, orders: [] };
  }

  const db = getFirestore();
  const docSnap = await db.collection("userCarts").doc(orderId).get();
  if (!docSnap.exists) {
    return { ok: false, orders: [] };
  }

  const data = docSnap.data() || {};
  if (!data.accessToken || data.accessToken !== token) {
    return { ok: false, orders: [] };
  }

  const emailCandidates = [data.contact?.email, data.userEmail].filter(Boolean);
  const allOrders = await collectOrdersForEmail(db, emailCandidates);

  if (allOrders.length === 0) {
    return {
      ok: true,
      orders: [
        {
          orderId,
          token,
          propertyLabel: `${data.property?.propertyType || "Przegląd"} – ${data.property?.nearestCity || ""}`.trim(),
          status: data.status || "Zgłoszenie przyjęte",
          scheduledDate: data.scheduledDate || null,
          address: [data.property?.propertyAddress, data.property?.nearestCity].filter(Boolean).join(", "),
          savedAt: new Date().toISOString(),
        },
      ],
    };
  }

  return { ok: true, orders: allOrders };
});

/**
 * 2. Wysyłka zbiorczego Magic Linku do synchronizacji wszystkich zgłoszeń na nowym urządzeniu.
 * Zawsze zwraca ok: true (ochrona RODO przed sprawdzaniem czy e-mail istnieje w bazie).
 */
exports.requestOrdersSyncLink = onCall({ cors: true }, async (request) => {
  const rawEmail = request.data && typeof request.data.email === "string" ? request.data.email.trim() : "";
  if (!isRealClientEmail(rawEmail)) {
    throw new Error("Podaj poprawny adres e-mail.");
  }

  const normalizedEmail = rawEmail.toLowerCase();
  const db = getFirestore();

  // Podstawowy rate-limit: maks 1 mail synchronizujący na 45 sekund na ten sam adres
  const recentSnap = await db
    .collection("orderSyncTokens")
    .where("email", "==", normalizedEmail)
    .limit(5)
    .get();

  const now = Date.now();
  let recentlySent = false;
  recentSnap.forEach((docSnap) => {
    const d = docSnap.data();
    if (d && typeof d.createdAtMs === "number" && now - d.createdAtMs < 45 * 1000) {
      recentlySent = true;
    }
  });
  if (recentlySent) {
    return { ok: true };
  }

  const orders = await collectOrdersForEmail(db, [rawEmail, normalizedEmail]);
  if (orders.length === 0) {
    // Nie ujawniamy czy e-mail istnieje w bazie
    return { ok: true };
  }

  const syncToken = generateSecureHex(24);
  const expiresAt = now + 24 * 60 * 60 * 1000; // ważny 24h (wielokrotnego użytku na telefon + laptop)

  await db.collection("orderSyncTokens").doc(syncToken).set({
    email: normalizedEmail,
    rawEmail,
    createdAt: FieldValue.serverTimestamp(),
    createdAtMs: now,
    expiresAt,
  });

  const syncUrl = `https://przeglady-domu.com/moje-zgloszenia/${syncToken}`;
  const html = renderClientEmailLayout({
    badge: "Synchronizacja zgłoszeń",
    heading: "Twoje zgłoszenia przeglądów na nowym urządzeniu",
    introHtml: `
      <p style="margin:0 0 10px;">Otrzymaliśmy prośbę o wyświetlenie Twoich zgłoszeń powiązanych z adresem <strong>${rawEmail}</strong>.</p>
      <p style="margin:0;">Kliknij przycisk poniżej na telefonie lub komputerze, aby <strong>jednym kliknięciem zsynchronizować wszystkie zgłoszenia (${orders.length})</strong> w panelu bocznym – bez zakładania konta i hasła.</p>
    `,
    summaryRows: orders.slice(0, 5).map((o, i) => [
      `Zgłoszenie #${i + 1}`,
      `${o.propertyLabel || o.address || "Przegląd"} (${o.status})`,
    ]),
    ctaHtml: `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:22px 0 8px;">
        <tr>
          <td align="center">
            <a href="${syncUrl}" style="display:inline-block;background-color:#f97316;color:#ffffff;padding:14px 26px;border-radius:10px;text-decoration:none;font-weight:bold;font-size:15px;">
              🔗 Otwórz i zsynchronizuj moje zgłoszenia
            </a>
          </td>
        </tr>
      </table>
    `,
    footerNote: "Link jest ważny przez 24 godziny i możesz go otworzyć zarówno na telefonie, jak i na komputerze. Jeśli to nie Ty prosiłeś o synchronizację, zignoruj tę wiadomość.",
  });

  try {
    await transporter.sendMail({
      from: `"Inżynier Przemysław Rakotny – przeglady-domu.com" <${BOT_EMAIL}>`,
      to: rawEmail,
      subject: `Link do Twoich zgłoszeń przeglądów (${orders.length}) – przeglady-domu.com`,
      html,
    });
  } catch (err) {
    console.error("Błąd wysyłki maila synchronizującego:", err);
  }

  return { ok: true };
});

/**
 * 3. Realizacja zbiorczego Magic Linku (/moje-zgloszenia/:syncToken)
 * Zwraca komplet zgłoszeń do zapisania w localStorage urządzenia.
 */
exports.redeemOrdersSyncToken = onCall({ cors: true }, async (request) => {
  const { syncToken } = request.data || {};
  if (!syncToken || typeof syncToken !== "string") {
    return { ok: false, error: "Nieprawidłowy link synchronizacji." };
  }

  const db = getFirestore();
  const tokenSnap = await db.collection("orderSyncTokens").doc(syncToken).get();
  if (!tokenSnap.exists) {
    return { ok: false, error: "Link wygasł lub jest nieprawidłowy. Wyślij nowy link na swój e-mail." };
  }

  const tokenData = tokenSnap.data() || {};
  if (!tokenData.expiresAt || Date.now() > tokenData.expiresAt) {
    return { ok: false, error: "Ten link synchronizacji wygasł (ważność 24h). Wyślij nowy link na swój e-mail." };
  }

  const orders = await collectOrdersForEmail(db, [tokenData.rawEmail, tokenData.email]);
  return {
    ok: true,
    email: tokenData.email,
    orders,
  };
});

// ============================================================
// APPLE iOS PWA & WEB PUSH NOTIFICATIONS FOR ADMINS
// ============================================================
const isActiveAdminEmail = async (db, email) => {
  if (!email || typeof email !== "string") return false;
  const snap = await db
    .collection("admins")
    .where("email", "==", email)
    .where("isActive", "==", true)
    .limit(1)
    .get();
  return !snap.empty;
};

const getSubscriptionDocId = (endpoint) =>
  crypto.createHash("sha256").update(String(endpoint)).digest("hex").slice(0, 32);

async function sendAdminPushNotification({ title, body, url = "/admin", tag = "pd-admin-push" }) {
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
    console.warn("Web Push skipped: VAPID keys not configured.");
    return { sent: 0, removed: 0 };
  }

  try {
    const db = getFirestore();
    const snap = await db.collection("adminPushSubscriptions").get();
    if (snap.empty) return { sent: 0, removed: 0 };

    const payload = JSON.stringify({ title, body, url, tag });
    let sent = 0;
    let removed = 0;

    await Promise.all(
      snap.docs.map(async (docSnap) => {
        const subData = docSnap.data();
        if (!subData || !subData.subscription || !subData.subscription.endpoint) return;
        try {
          await webpush.sendNotification(subData.subscription, payload, {
            TTL: 60 * 60 * 12,
            urgency: "high",
          });
          sent += 1;
        } catch (err) {
          const status = err && err.statusCode;
          if (status === 404 || status === 410) {
            await docSnap.ref.delete().catch(() => {});
            removed += 1;
          } else {
            console.error("Web Push send failed for", docSnap.id, status, err?.message || err);
          }
        }
      })
    );

    return { sent, removed };
  } catch (err) {
    console.error("sendAdminPushNotification error:", err);
    return { sent: 0, removed: 0 };
  }
}

exports.registerAdminPushSubscription = onCall({ cors: true }, async (request) => {
  const email = request.auth && request.auth.token && request.auth.token.email;
  const db = getFirestore();
  if (!(await isActiveAdminEmail(db, email))) {
    throw new Error("Brak uprawnień administratora.");
  }

  const { subscription, deviceLabel = "" } = request.data || {};
  if (
    !subscription ||
    !subscription.endpoint ||
    !subscription.keys ||
    !subscription.keys.p256dh ||
    !subscription.keys.auth
  ) {
    throw new Error("Nieprawidłowe dane subskrypcji Push.");
  }

  const subId = getSubscriptionDocId(subscription.endpoint);
  await db.collection("adminPushSubscriptions").doc(subId).set(
    {
      email,
      deviceLabel: String(deviceLabel).slice(0, 140),
      subscription: {
        endpoint: subscription.endpoint,
        expirationTime: subscription.expirationTime || null,
        keys: {
          p256dh: subscription.keys.p256dh,
          auth: subscription.keys.auth,
        },
      },
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  return { ok: true, id: subId };
});

exports.unregisterAdminPushSubscription = onCall({ cors: true }, async (request) => {
  const email = request.auth && request.auth.token && request.auth.token.email;
  const db = getFirestore();
  if (!(await isActiveAdminEmail(db, email))) {
    throw new Error("Brak uprawnień administratora.");
  }

  const { endpoint } = request.data || {};
  if (!endpoint) return { ok: true };

  const subId = getSubscriptionDocId(endpoint);
  await db.collection("adminPushSubscriptions").doc(subId).delete().catch(() => {});
  return { ok: true };
});

exports.sendTestAdminPush = onCall({ cors: true }, async (request) => {
  const email = request.auth && request.auth.token && request.auth.token.email;
  const db = getFirestore();
  if (!(await isActiveAdminEmail(db, email))) {
    throw new Error("Brak uprawnień administratora.");
  }

  const result = await sendAdminPushNotification({
    title: "Przeglądy Domu – Test powiadomień 🔔",
    body: "Powiadomienia Push dla administratora działają poprawnie na tym urządzeniu!",
    url: "/admin",
    tag: `admin-test-${Date.now()}`,
  });

  return { ok: true, ...result };
});
