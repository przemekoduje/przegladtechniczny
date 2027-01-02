#!/usr/bin/env node
/**
 * Build-time static HTML prerenderer for przeglady-domu.com
 *
 * Generates standalone `.html` files in `build/` for every public subpage:
 *  - 4 offer/service pages (/przeglad-budowlany, /przeglad-elektryczny, /przeglad-gazowy, /przeglad-wentylacyjny)
 *  - 6 static public pages (/form, /przewodnik, /blog, /landing, /regulamin, /polityka-prywatnosci)
 *  - 20 Silesian city landing pages (/przeglad-budowlany-<slug>) from src/helpers/citiesData.js
 *  - All published blog posts (/blog/<slug>) from Firestore REST API
 *
 * Each generated HTML file gets:
 *  - Exact unique <title>, <meta name="description">, <link rel="canonical">, OG & Twitter tags
 *  - Route-specific JSON-LD structured data (without any home/street address)
 *  - Semantic HTML shell inside #root (H1, intro, key facts, internal links) so Googlebot & AI crawlers
 *    index full content at 0ms before JS executes, while React 18 createRoot() seamlessly mounts on top.
 */

const fs = require("fs");
const path = require("path");

const DOMAIN = "https://przeglady-domu.com";
const BUILD_DIR = path.join(__dirname, "../build");
const TEMPLATE_PATH = path.join(BUILD_DIR, "index.html");
const CITIES_DATA_PATH = path.join(__dirname, "../src/helpers/citiesData.js");

const escapeHtml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const stripHtml = (html = "") =>
  String(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const deburr = (str) =>
  str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l").replace(/Ł/g, "L");

const createSlug = (title) =>
  deburr(title)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/gi, "")
    .replace(/\s+/g, "-");

// Extract structured city objects from src/helpers/citiesData.js without requiring webpack assets
function loadCitiesData() {
  const raw = fs.readFileSync(CITIES_DATA_PATH, "utf8");
  const exportIdx = raw.indexOf("export const citiesData");
  if (exportIdx === -1) return [];

  let arrayCode = raw.slice(exportIdx).replace(/export\s+const\s+citiesData\s*=\s*/, "");
  // Replace imported icon identifiers (e.g. `icon: iconFamiloki,`) with empty strings so we can safely evaluate data
  arrayCode = arrayCode.replace(/icon:\s*[A-Za-z0-9_łóąęćńśźżŁÓĄĘĆŃŚŹŻ]+/g, 'icon: ""');

  try {
    // eslint-disable-next-line no-new-func
    const fn = new Function(`return ${arrayCode}`);
    const data = fn();
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.error("Failed to parse citiesData.js:", err.message);
    return [];
  }
}

async function fetchBlogPosts() {
  const posts = [];
  try {
    const baseUrl =
      "https://firestore.googleapis.com/v1/projects/przegladtechniczny-6b336/databases/(default)/documents/posts";
    let pageToken = null;
    do {
      const url = new URL(baseUrl);
      url.searchParams.set("pageSize", "300");
      if (pageToken) url.searchParams.set("pageToken", pageToken);

      const res = await fetch(url.toString());
      if (!res.ok) throw new Error(`Firestore HTTP ${res.status}`);
      const data = await res.json();
      if (Array.isArray(data.documents)) {
        for (const doc of data.documents) {
          const f = doc.fields || {};
          const title = f.title?.stringValue;
          if (!title) continue;
          const contentHtml = f.content?.stringValue || "";
          const content2Html = f.content2?.stringValue || "";
          const combinedText = `${stripHtml(contentHtml)} ${stripHtml(content2Html)}`.trim();
          const src = f.src?.stringValue || `${DOMAIN}/images/v2/hh_desktop6.png`;
          const dateVal =
            f.date?.timestampValue || f.date?.stringValue || doc.updateTime || new Date().toISOString();
          posts.push({
            title,
            slug: createSlug(title),
            excerpt: stripHtml(contentHtml).slice(0, 160),
            bodyPreview: combinedText.slice(0, 2400),
            image: src,
            date: dateVal,
          });
        }
      }
      pageToken = data.nextPageToken || null;
    } while (pageToken);
  } catch (err) {
    console.warn("Could not fetch blog posts for prerendering:", err.message);
  }
  return posts;
}

function buildNavHtml(cities) {
  const topCities = cities.slice(0, 10);
  return `
    <nav aria-label="Nawigacja główna" style="padding:16px 24px;border-bottom:1px solid #e2e8f0;font-family:system-ui,sans-serif;font-size:14px;">
      <a href="/">Strona główna</a> ·
      <a href="/przeglad-budowlany">Przegląd budowlany</a> ·
      <a href="/przeglad-elektryczny">Przegląd elektryczny</a> ·
      <a href="/przeglad-gazowy">Przegląd gazowy</a> ·
      <a href="/przeglad-wentylacyjny">Przegląd wentylacyjny</a> ·
      <a href="/odbior-techniczny">Odbiór techniczny</a> ·
      <a href="/inspekcje-dronem-termowizja">Dron i termowizja</a> ·
      <a href="/form">Zamów przegląd</a> ·
      <a href="/blog">Poradniki</a>
    </nav>
    <footer style="padding:24px;border-top:1px solid #e2e8f0;font-family:system-ui,sans-serif;font-size:13px;color:#475569;">
      <p><strong>Przeglądy Domu – Przeglądy Budowlane Śląsk</strong> | Inżynier Przemysław Rakotny (uprawnienia budowlane SLK/2122/OWOK/08) | tel. <a href="tel:+48690029414">690 029 414</a></p>
      <p>Obszar świadczenia usług (Śląsk): ${topCities
        .map((c) => `<a href="/przeglad-budowlany-${c.slug}">${escapeHtml(c.name)}</a>`)
        .join(", ")}</p>
    </footer>`;
}

function renderHtml(template, route, cities) {
  const canonicalUrl = `${DOMAIN}${route.path}`;
  const ogType = route.ogType || "website";
  const ogImage = route.ogImage || `${DOMAIN}/images/v2/hh_desktop6.png`;

  let html = template;

  // Replace <title>
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(route.title)}</title>`);

  // Replace meta description
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(route.description)}" />`
  );

  // Replace canonical
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`
  );

  // Replace Open Graph & Twitter tags
  html = html.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:type" content="${escapeHtml(ogType)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(route.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(route.description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${escapeHtml(ogImage)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(route.title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(route.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`
  );

  // Inject route-specific JSON-LD before </head>
  if (route.jsonLd) {
    const ldTag = `<script type="application/ld+json">${JSON.stringify(route.jsonLd)}</script>`;
    html = html.replace(/<\/head>/i, `${ldTag}</head>`);
  }

  // Inject semantic HTML shell inside <div id="root"></div> (cleanly replaced by React createRoot on hydration)
  // Also remove the generic homepage <noscript> block so each subpage has exactly one route-specific <h1>
  if (route.bodyHtml) {
    html = html.replace(/<noscript>[\s\S]*?<\/noscript>/gi, "");
    const navAndFooter = buildNavHtml(cities);
    const [navPart, footerPart] = navAndFooter.split("<footer");
    const rootContent = `${navPart}<main style="max-width:960px;margin:0 auto;padding:32px 24px;font-family:system-ui,sans-serif;line-height:1.6;color:#0f172a;">${route.bodyHtml}</main><footer${footerPart}`;
    html = html.replace(/<div\s+id="root"><\/div>/i, `<div id="root">${rootContent}</div>`);
  }

  return html;
}

function writeRouteFile(routePath, html) {
  const cleanRel = routePath.replace(/^\/+/, "").replace(/\/+$/, "");
  const outPath = path.join(BUILD_DIR, `${cleanRel}.html`);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, "utf8");
}

async function main() {
  if (!fs.existsSync(TEMPLATE_PATH)) {
    console.error(`Template not found at ${TEMPLATE_PATH}. Run react-scripts build first.`);
    process.exit(1);
  }

  const template = fs.readFileSync(TEMPLATE_PATH, "utf8");
  const cities = loadCitiesData();
  const blogPosts = await fetchBlogPosts();

  const staticRoutes = [
    {
      path: "/przeglad-budowlany",
      title: "Przegląd Budowlany Śląsk (400 zł) – Protokół do Polisy i Szkód",
      description:
        "Przegląd 5-letni i roczny domu (400 zł, pakiet 900 zł). Protokół do polisy (OWU) chroniący przed odmową odszkodowania przy szkodzie budowlanej. PDF w 3h!",
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Service",
            name: "Przeglądy budowlane roczne i 5-letnie – Śląsk",
            provider: { "@id": `${DOMAIN}/#business` },
            areaServed: { "@type": "AdministrativeArea", name: "Śląsk" },
            url: `${DOMAIN}/przeglad-budowlany`,
          },
          {
            "@type": "FAQPage",
            mainEntity: [
              {
                "@type": "Question",
                name: "Czy brak przeglądu 5-letniego grozi odmową odszkodowania przy szkodzie budowlanej (pożar, wichura, zalanie)?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Tak. Większość Ogólnych Warunków Ubezpieczenia (OWU) nakłada na właściciela domu obowiązek wykonywania przeglądów wymaganych art. 62 Prawa budowlanego. Brak ważnego protokołu może stanowić podstawę do obniżenia lub odmowy wypłaty odszkodowania.",
                },
              },
              {
                "@type": "Question",
                name: "Jakich protokołów wymagają ubezpieczyciele (PZU, Warta, Ergo Hestia, Allianz) przy likwidacji szkody?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Ubezpieczyciele wymagają aktualnego 5-letniego protokołu budowlanego, 5-letnich pomiarów elektrycznych (SEP), corocznego protokołu gazowego (jeśli jest gaz) oraz rocznego protokołu kominiarskiego/wentylacyjnego.",
                },
              },
              {
                "@type": "Question",
                name: "Jak szybko po wizycie otrzymam gotowy protokół przeglądu budowlanego?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Podpisany protokół PDF z pieczęcią inżyniera SLK/2122/OWOK/08 przesyłamy ad hoc na e-mail nawet w 3 godziny od rozpoczęcia przeglądu.",
                },
              },
            ],
          },
        ],
      },
      bodyHtml: `
        <h1>Przegląd budowlany i kontrola okresowa domu jednorodzinnego oraz budynków (Śląsk)</h1>
        <p>Zgodnie z art. 62 ustawy Prawo budowlane okresowa kontrola domu jednorodzinnego i budynków wielorodzinnych jest obowiązkowa. Aktualny protokół z pieczęcią inżyniera (uprawnienia SLK/2122/OWOK/08) chroni Cię przed odmową wypłaty odszkodowania przez ubezpieczyciela (OWU) po szkodzie budowlanej (wichura, zalanie, pożar, szkody górnicze) oraz przed mandatem PINB.</p>
        <h2>Cennik i czas realizacji kontroli okresowej na Śląsku</h2>
        <ul>
          <li>Kontrola okresowa domu jednorodzinnego / przegląd budowlany 5-letni: <strong>400 zł</strong></li>
          <li>Kompletny pakiet 5-letni (budowlany + elektryczny + gazowy): <strong>900 zł</strong></li>
          <li>Podpisany protokół PDF wysyłamy na e-mail nawet w <strong>3 godziny (ad hoc)</strong>.</li>
        </ul>
        <p><a href="/form">Umów kontrolę okresową domu online</a> lub zadzwoń: <a href="tel:+48690029414">690 029 414</a>.</p>`,
    },
    {
      path: "/przeglad-elektryczny",
      title: "Przegląd Elektryczny Śląsk – Pomiary i Przegląd Domu | Przeglądy Budowlane",
      description:
        "Okresowy przegląd elektryczny na Śląsku (uprawnienia SEP). Pomiary instalacji, protokół do polisy, 5-letni przegląd domu i przeglądy budowlane w pakiecie.",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "Service",
        name: "Przegląd instalacji elektrycznej i pomiary SEP – Śląsk",
        provider: { "@id": `${DOMAIN}/#business` },
        areaServed: { "@type": "AdministrativeArea", name: "Śląsk" },
        url: `${DOMAIN}/przeglad-elektryczny`,
      },
      bodyHtml: `
        <h1>Przegląd instalacji elektrycznej Śląsk – pomiary i protokół do ubezpieczenia</h1>
        <p>Wykonujemy obowiązkowe 5-letnie pomiary i przeglądy instalacji elektrycznej oraz odgromowej w domach i mieszkaniach na Śląsku (uprawnienia SEP E i D).</p>
        <p>Cena przeglądu elektrycznego: 400 zł (lub w pakiecie 5-letnim budowlany + elektryczny + gaz za 900 zł). <a href="/form">Zamów termin online</a>.</p>`,
    },
    {
      path: "/przeglad-gazowy",
      title: "Przegląd Gazowy Śląsk (250 zł) – Próba Szczelności i Protokół",
      description:
        "Obowiązkowy roczny przegląd instalacji gazowej na Śląsku za 250 zł (pakiet 5-letni 900 zł). Detektor gazu, protokół do polisy (OWU) i PSG — PDF nawet w 3h!",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "Service",
        name: "Roczny przegląd instalacji gazowej – Śląsk",
        provider: { "@id": `${DOMAIN}/#business` },
        areaServed: { "@type": "AdministrativeArea", name: "Śląsk" },
        url: `${DOMAIN}/przeglad-gazowy`,
      },
      bodyHtml: `
        <h1>Przegląd instalacji gazowej Śląsk (250 zł) – roczna próba szczelności i protokół do polisy</h1>
        <p>Zgodnie z art. 62 ust. 1 pkt 1 lit. c Prawa budowlanego kontrola instalacji gazowej jest obowiązkowa co najmniej raz w roku. Wykonujemy próby szczelności detektorem gazu na całym Śląsku za 250 zł (lub w pakiecie 5-letnim za 900 zł) i wysyłamy podpisany protokół PDF na e-mail nawet w 3 godziny.</p>
        <p><a href="/form">Umów przegląd gazowy online</a> lub zadzwoń: <a href="tel:+48690029414">690 029 414</a>.</p>`,
    },
    {
      path: "/przeglad-wentylacyjny",
      title: "Przegląd Wentylacyjny Śląsk – Przegląd Domu i Przeglądy Budowlane",
      description:
        "Okresowy przegląd wentylacji grawitacyjnej i mechanicznej na Śląsku. Pomiar ciągu, drożność przewodów, kompleksowy przegląd domu i przeglądy budowlane.",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "Service",
        name: "Przegląd instalacji wentylacyjnej i kominowej – Śląsk",
        provider: { "@id": `${DOMAIN}/#business` },
        areaServed: { "@type": "AdministrativeArea", name: "Śląsk" },
        url: `${DOMAIN}/przeglad-wentylacyjny`,
      },
      bodyHtml: `
        <h1>Przegląd instalacji wentylacyjnej Śląsk – kontrola ciągu i drożności</h1>
        <p>Okresowa kontrola przewodów wentylacyjnych (grawitacyjnych i mechanicznych) to obowiązek prawny oraz podstawa bezpieczeństwa domowników. Cena: 350 zł na terenie całego Śląska. <a href="/form">Zamów przegląd wentylacji</a>.</p>`,
    },
    {
      path: "/odbior-techniczny",
      title: "Odbiór Techniczny Nieruchomości Śląsk (600 zł) i Świadectwa Energetyczne (ŚCHE)",
      description:
        "Profesjonalny odbiór techniczny mieszkania i domu od dewelopera oraz przegląd przed zakupem na Śląsku (600 zł). Wykonujemy również Świadectwa Charakterystyki Energetycznej (wpis ŚCHE nr 38909). Termowizja, normy PN, inżynier SLK/2122/OWOK/08.",
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Service",
            name: "Odbiór techniczny mieszkania i domu oraz Świadectwa Charakterystyki Energetycznej (ŚCHE) – Śląsk",
            provider: { "@id": `${DOMAIN}/#business` },
            areaServed: { "@type": "AdministrativeArea", name: "Śląsk" },
            url: `${DOMAIN}/odbior-techniczny`,
          },
          {
            "@type": "FAQPage",
            mainEntity: [
              {
                "@type": "Question",
                name: "Czy wykonujecie również Świadectwa Charakterystyki Energetycznej (ŚCHE)?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Tak — mgr inż. Przemysław Rakotny posiada uprawnienia i wpis do Centralnego Rejestru Charakterystyki Energetycznej Budynków nr 38909. ŚCHE można zamówić samodzielnie (do sprzedaży, najmu, zakończenia budowy) lub w pakiecie z odbiorem technicznym.",
                },
              },
              {
                "@type": "Question",
                name: "Ile kosztuje odbiór techniczny mieszkania od dewelopera lub domu na Śląsku?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Odbiór techniczny mieszkania od dewelopera lub kontrola domu/lokalu przed zakupem na Śląsku kosztuje 600 zł. Wpisujemy usterki do protokołu odbioru i przesyłamy podsumowanie PDF nawet w 3 godziny.",
                },
              },
            ],
          },
        ],
      },
      bodyHtml: `
        <h1>Odbiór techniczny nieruchomości (600 zł) i świadectwa energetyczne (ŚCHE) – Śląsk</h1>
        <p>Niezależny inżynier z uprawnieniami budowlanymi SLK/2122/OWOK/08 oraz wpisem do wykazu uprawnionych ŚCHE nr 38909 sprawdzi mieszkanie lub dom przed odbiorem od dewelopera lub zakupem na rynku wtórnym (600 zł). Wykrywamy usterki tynków, posadzek, okien, wilgoć, szkody górnicze i wady instalacji.</p>
        <h2>Świadectwa Charakterystyki Energetycznej (ŚCHE – wpis nr 38909)</h2>
        <p>Wykonujemy również oficjalne Świadectwa Charakterystyki Energetycznej dla mieszkań i domów jednorodzinnych (do aktu notarialnego sprzedaży, umowy najmu lub odbioru budowy) wraz z wpisem do Centralnego Rejestru MRiT — samodzielnie lub podczas tej samej wizyty co odbiór techniczny.</p>
        <p><a href="/form">Umów odbiór techniczny lub ŚCHE online</a> · <a href="/inspekcje-dronem-termowizja">Inspekcje dachu dronem i termowizja</a>.</p>`,
    },
    {
      path: "/inspekcje-dronem-termowizja",
      title: "Inspekcje Dronem, Termowizja i Pomiary Terenowe Śląsk | Przeglądy Budowlane",
      description:
        "Profesjonalne przeglądy i inspekcje dronem na Śląsku: dachy, elewacje, termowizja budynków i fotowoltaiki (PV), fotogrametria i pomiary terenowe. Inżynier z uprawnieniami.",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "Service",
        name: "Inspekcje dronem, termowizja z drona i pomiary terenowe – Śląsk",
        provider: { "@id": `${DOMAIN}/#business` },
        areaServed: { "@type": "AdministrativeArea", name: "Śląsk" },
        url: `${DOMAIN}/inspekcje-dronem-termowizja`,
      },
      bodyHtml: `
        <h1>Inspekcje dronem, termowizja i pomiary terenowe – Śląsk</h1>
        <p>Przeglądy dachów, kominów, elewacji i hal bez rusztowań, termowizja z drona (straty ciepła, dachy płaskie, panele fotowoltaiczne PV) oraz fotogrametria i pomiary terenowe (ortofotomapy, modele 3D, obmiary hałd i działek) na całym Śląsku.</p>
        <p><a href="/form">Zapytaj o wycenę lotu i pomiarów</a> · <a href="/odbior-techniczny">Odbiór techniczny nieruchomości</a>.</p>`,
    },
    {
      path: "/form",
      title: "Zamów Przegląd Domu na Śląsku – Formularz | Przeglądy Budowlane",
      description:
        "Umów online przegląd domu lub okresowe przeglądy budowlane na Śląsku. Wybierz termin, sprawdź cenę pakietu (budowlany, elektryczny, gaz, wentylacja).",
      bodyHtml: `
        <h1>Zamów przegląd domu lub przegląd budowlany na Śląsku</h1>
        <p>Wybierz zakres kontroli (budowlany, elektryczny, gazowy, wentylacyjny lub kompletny pakiet 5-letni za 900 zł) i zarezerwuj dogodny termin wizyty inżyniera na Śląsku.</p>`,
    },
    {
      path: "/przewodnik",
      title: "Przewodnik: Jak Ocenić Stan Techniczny Domu | Przegląd Domu Śląsk",
      description:
        "Bezpłatny przewodnik inżyniera: jak samodzielnie ocenić stan techniczny domu i kiedy zamówić okresowe przeglądy budowlane na Śląsku.",
      bodyHtml: `
        <h1>Przewodnik inżyniera: jak ocenić stan techniczny domu</h1>
        <p>Dowiedz się, na co zwrócić uwagę przy kontroli elewacji, fundamentów, dachu oraz instalacji w domu jednorodzinnym na Śląsku i kiedy zamówić oficjalny <a href="/przeglad-budowlany">przegląd budowlany</a>.</p>`,
    },
    {
      path: "/blog",
      title: "Przeglądy Techniczne Nieruchomości – Wiedza i Porady | Inżynier Przemysław Rakotny",
      description:
        "Ekspercka baza wiedzy o przeglądach technicznych nieruchomości. Poznaj przepisy, dowiedz się jak dbać o budynek i przygotuj się do kontroli technicznej na Śląsku.",
      bodyHtml: `
        <h1>Baza wiedzy i poradniki – przeglądy budowlane i przegląd domu</h1>
        <ul>${blogPosts
          .map((p) => `<li><a href="/blog/${p.slug}">${escapeHtml(p.title)}</a></li>`)
          .join("")}</ul>`,
    },
    {
      path: "/landing",
      title: "Kary PINB i Odmowa z Polisy – Przegląd Domu Śląsk | Przeglądy Budowlane",
      description:
        "Brak ważnego przeglądu domu to ryzyko odmowy odszkodowania po pożarze i kary PINB. Zamów obowiązkowe przeglądy budowlane na Śląsku z protokołem.",
      bodyHtml: `
        <h1>Kary PINB i odmowa wypłaty odszkodowania z polisy – zadbaj o przegląd domu</h1>
        <p>Brak aktualnego przeglądu budowlanego, elektrycznego lub gazowego to najczęstsza podstawa do odmowy wypłaty odszkodowania (OWU). <a href="/form">Zamów przegląd na Śląsku</a>.</p>`,
    },
    {
      path: "/regulamin",
      title: "Regulamin Serwisu | Przeglądy Domu Śląsk",
      description:
        "Regulamin serwisu przeglady-domu.com — zasady zamawiania przeglądów budowlanych i przeglądów domu na terenie Śląska.",
      bodyHtml: `<h1>Regulamin Serwisu przeglady-domu.com</h1><p>Zasady korzystania z serwisu i składania zamówień na okresowe przeglądy budowlane na terenie Śląska.</p>`,
    },
    {
      path: "/polityka-prywatnosci",
      title: "Polityka Prywatności | Przeglądy Domu Śląsk",
      description:
        "Polityka prywatności i zasady przetwarzania danych osobowych (RODO) w serwisie przeglady-domu.com.",
      bodyHtml: `<h1>Polityka Prywatności (RODO)</h1><p>Zasady przetwarzania danych osobowych w serwisie przeglady-domu.com.</p>`,
    },
  ];

  // City landing routes
  const cityRoutes = cities.map((city) => {
    const pageUrl = `${DOMAIN}/przeglad-budowlany-${city.slug}`;
    const title =
      city.seoTitle || `Przeglądy Budowlane ${city.name} – Przegląd Domu Śląsk`;
    const description =
      city.seoDescription ||
      `Profesjonalne okresowe przeglądy budowlane i przegląd domu ${city.locative || city.name} (Śląsk). Kontrole roczne, 5-letnie, gazowe i elektryczne.`;
    const risksHtml = Array.isArray(city.risks)
      ? `<h2>Specyfika budynków ${escapeHtml(city.locative || city.name)}</h2><ul>${city.risks
          .map((r) => `<li><strong>${escapeHtml(r.title)}:</strong> ${escapeHtml(r.description)}</li>`)
          .join("")}</ul>`
      : "";
    const odbioryFaq = {
      q: `Czy wykonujecie odbiory budowlane i techniczne mieszkań od dewelopera ${city.locative || city.name}?`,
      a: `Tak — realizujemy odbiory budowlane mieszkań od dewelopera oraz przeglądy domów przed zakupem na rynku wtórnym ${city.locative || city.name} w stałej cenie 600 zł (normy PN, laser, wilgotnościomierz, termowizja). Przy jednej wizycie możemy też wystawić Świadectwo Charakterystyki Energetycznej (wpis ŚCHE nr 38909).`,
    };
    const combinedFaqs = [...(Array.isArray(city.localFaqs) ? city.localFaqs : []), odbioryFaq];

    const faqsHtml = `<h2>Przegląd domu i odbiory budowlane ${escapeHtml(city.locative || city.name)} – najczęstsze pytania (FAQ)</h2>${combinedFaqs
      .map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`)
      .join("")}`;
    const nearbyHtml = Array.isArray(city.nearbyCities) && city.nearbyCities.length > 0
      ? `<h2>Przeglądy i odbiory budowlane w okolicznych miastach</h2><ul>${city.nearbyCities
          .map((nb) => `<li><a href="/przeglad-budowlany-${nb.slug}">Przegląd budowlany ${escapeHtml(nb.name)}</a></li>`)
          .join("")}</ul>`
      : "";

    const graphItems = [
      {
        "@type": ["LocalBusiness", "ProfessionalService"],
        "@id": `${pageUrl}#business`,
        name: `Przeglądy i Odbiory Budowlane ${city.name} – Inżynier Przemysław Rakotny`,
        url: pageUrl,
        telephone: "+48690029414",
        priceRange: "$$",
        image: `${DOMAIN}/images/v2/hh_desktop6.png`,
        description,
        areaServed: [
          { "@type": "City", name: city.name },
          { "@type": "AdministrativeArea", name: "Śląsk" },
          { "@type": "AdministrativeArea", name: "Województwo śląskie" },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Strona Główna", item: `${DOMAIN}/` },
          { "@type": "ListItem", position: 2, name: "Przeglądy Budowlane", item: `${DOMAIN}/przeglad-budowlany` },
          { "@type": "ListItem", position: 3, name: `Przegląd Budowlany ${city.name}`, item: pageUrl },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        mainEntity: combinedFaqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ];

    return {
      path: `/przeglad-budowlany-${city.slug}`,
      title,
      description,
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": graphItems,
      },
      bodyHtml: `
        <h1>Przegląd budowlany i odbiory budowlane ${escapeHtml(city.name)} – kontrola okresowa domu (400 zł)</h1>
        <p>${escapeHtml(description)}</p>
        ${city.localDescription ? `<p>${escapeHtml(city.localDescription)}</p>` : ""}
        ${risksHtml}
        <h2>Odbiory budowlane i techniczne ${escapeHtml(city.locative || city.name)} (600 zł) + ŚCHE</h2>
        <p>Wykonujemy niezależne <a href="/odbior-techniczny">odbiory budowlane i techniczne mieszkań od dewelopera oraz domów na rynku wtórnym ${escapeHtml(city.locative || city.name)}</a> za 600 zł (laser, wilgotnościomierz, termowizja, opcjonalnie <a href="/inspekcje-dronem-termowizja">inspekcja dachu dronem</a> oraz Świadectwo Charakterystyki Energetycznej – wpis ŚCHE nr 38909).</p>
        <h2>Zakres przeglądów i kontroli okresowych ${escapeHtml(city.locative || city.name)}</h2>
        <ul>
          <li>Kontrola okresowa domu jednorodzinnego / przegląd budowlany 5-letni (art. 62 PB) – 400 zł (PDF w 3h)</li>
          <li>Kompletny pakiet 5-letni (budowlany + elektryczny + gazowy) – 900 zł</li>
          <li><a href="/przeglad-elektryczny">Przegląd elektryczny (pomiary SEP – 400 zł)</a>, <a href="/przeglad-gazowy">przegląd gazowy (250 zł)</a>, <a href="/przeglad-wentylacyjny">wentylacja anemometrem (350 zł)</a></li>
        </ul>
        ${faqsHtml}
        ${nearbyHtml}
        <p><a href="/form">Umów przegląd lub odbiór budowlany ${escapeHtml(city.locative || city.name)}</a> lub zadzwoń: <a href="tel:+48690029414">690 029 414</a>.</p>`,
    };
  });

  // Blog post routes
  const blogRoutes = blogPosts.map((post) => {
    const pageUrl = `${DOMAIN}/blog/${post.slug}`;
    return {
      path: `/blog/${post.slug}`,
      title: `${post.title} | Przeglądy Domu Śląsk`,
      description: post.excerpt || `${post.title} — poradnik inżyniera budownictwa na Śląsku.`,
      ogType: "article",
      ogImage: post.image,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: post.title,
        image: [post.image],
        datePublished: post.date,
        dateModified: post.date,
        mainEntityOfPage: pageUrl,
        author: {
          "@type": "Person",
          name: "Przemysław Rakotny",
          url: `${DOMAIN}/`,
        },
        publisher: { "@id": `${DOMAIN}/#business` },
      },
      bodyHtml: `
        <article>
          <h1>${escapeHtml(post.title)}</h1>
          <p>${escapeHtml(post.bodyPreview)}...</p>
          <p><a href="/blog">Powrót do wszystkich poradników</a> · <a href="/form">Zamów przegląd domu na Śląsku</a></p>
        </article>`,
    };
  });

  const allRoutes = [...staticRoutes, ...cityRoutes, ...blogRoutes];

  for (const route of allRoutes) {
    const html = renderHtml(template, route, cities);
    writeRouteFile(route.path, html);
  }

  console.log(
    `Prerendered ${allRoutes.length} static HTML routes (${staticRoutes.length} static, ${cityRoutes.length} cities, ${blogRoutes.length} blog posts).`
  );
}

main().catch((err) => {
  console.error("Prerender failed:", err);
  process.exit(1);
});
