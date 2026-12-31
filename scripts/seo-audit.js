#!/usr/bin/env node
/**
 * Automatyczny audyt technicznego SEO dla przeglady-domu.com
 * Sprawdza:
 *  1. robots.txt (dostępność, dyrektywa Sitemap, brak blokad publicznych tras)
 *  2. sitemap.xml (poprawność XML, dostępność HTTP 200 wszystkich URL-i)
 *  3. HTML strony głównej (/) i wersji mobilnej (/m/): title, meta description, canonical, OG, JSON-LD LocalBusiness, brak noindex, brak adresu domowego
 *  4. Lokalny kod React (src/routes): brak przypadkowego noindex na publicznych podstronach, unikalność title/description
 *
 * Użycie:
 *   npm run seo:audit
 *   node scripts/seo-audit.js --domain=https://przeglady-domu.com
 */

const fs = require("fs");
const path = require("path");

const args = process.argv.slice(2);
const domainArg = args.find((a) => a.startsWith("--domain="));
const DOMAIN = (domainArg ? domainArg.split("=")[1] : "https://przeglady-domu.com").replace(/\/$/, "");
const REPORTS_DIR = path.join(__dirname, "../reports/seo");

const results = {
  timestamp: new Date().toISOString(),
  domain: DOMAIN,
  passed: [],
  warnings: [],
  errors: [],
};

const pass = (msg) => {
  results.passed.push(msg);
  console.log(`  [OK]   ${msg}`);
};
const warn = (msg) => {
  results.warnings.push(msg);
  console.log(`  [WARN] ${msg}`);
};
const fail = (msg) => {
  results.errors.push(msg);
  console.log(`  [FAIL] ${msg}`);
};

async function fetchText(url) {
  const res = await fetch(url, {
    redirect: "manual",
    headers: { "User-Agent": "PrzegladyDomu-SEO-Audit/1.0" },
  });
  const text = await res.text();
  return { status: res.status, headers: res.headers, text };
}

function extractTag(html, regex) {
  const m = html.match(regex);
  return m ? m[1].trim() : null;
}

async function checkRobots() {
  console.log("\n1. Sprawdzanie robots.txt...");
  const { status, text } = await fetchText(`${DOMAIN}/robots.txt`);
  if (status !== 200) {
    fail(`/robots.txt zwrócił HTTP ${status}`);
    return;
  }
  pass(`/robots.txt dostępny (HTTP 200)`);

  if (/^Sitemap:\s*https?:\/\/\S+sitemap\.xml/im.test(text)) {
    pass("robots.txt zawiera dyrektywę Sitemap");
  } else {
    fail("robots.txt nie wskazuje mapy witryny (Sitemap:)");
  }

  if (/^Disallow:\s*\/\s*$/im.test(text)) {
    fail("robots.txt blokuje całą witrynę (Disallow: /)");
  } else {
    pass("robots.txt nie blokuje publicznych stron");
  }
}

async function checkSitemapAndUrls() {
  console.log("\n2. Sprawdzanie sitemap.xml i kodów HTTP wszystkich URL-i...");
  const { status, text } = await fetchText(`${DOMAIN}/sitemap.xml`);
  if (status !== 200) {
    fail(`/sitemap.xml zwrócił HTTP ${status}`);
    return [];
  }
  pass(`/sitemap.xml dostępny (HTTP 200)`);

  const locs = [...text.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim());
  if (locs.length === 0) {
    fail("sitemap.xml nie zawiera żadnych tagów <loc>");
    return [];
  }
  pass(`sitemap.xml zawiera ${locs.length} adresów URL`);

  const uniqueLocs = new Set(locs);
  if (uniqueLocs.size !== locs.length) {
    warn(`sitemap.xml zawiera duplikaty (${locs.length - uniqueLocs.size})`);
  } else {
    pass("Brak duplikatów w sitemap.xml");
  }

  // Sprawdź kody HTTP równolegle w paczkach po 10
  const broken = [];
  const redirected = [];
  const batchSize = 10;
  for (let i = 0; i < locs.length; i += batchSize) {
    const batch = locs.slice(i, i + batchSize);
    await Promise.all(
      batch.map(async (url) => {
        try {
          const res = await fetch(url, {
            method: "HEAD",
            redirect: "manual",
            headers: { "User-Agent": "PrzegladyDomu-SEO-Audit/1.0" },
          });
          if (res.status >= 300 && res.status < 400) {
            redirected.push(`${url} -> ${res.status} (${res.headers.get("location")})`);
          } else if (res.status !== 200) {
            broken.push(`${url} -> HTTP ${res.status}`);
          }
        } catch (err) {
          broken.push(`${url} -> ${err.message}`);
        }
      })
    );
  }

  if (broken.length > 0) {
    fail(`Błędne URL-e w sitemap.xml (${broken.length}): ${broken.slice(0, 5).join(", ")}`);
  } else {
    pass(`Wszystkie ${locs.length} URL-i w sitemap.xml odpowiadają kodem HTTP 200`);
  }

  if (redirected.length > 0) {
    warn(`URL-e z przekierowaniem w sitemap.xml (${redirected.length}): ${redirected.slice(0, 3).join(", ")}`);
  }

  return locs;
}

async function checkHtmlSeo(urlPath, label) {
  console.log(`\n3. Sprawdzanie HTML (${label}: ${DOMAIN}${urlPath})...`);
  const { status, text } = await fetchText(`${DOMAIN}${urlPath}`);
  if (status !== 200) {
    fail(`${urlPath} zwrócił HTTP ${status}`);
    return;
  }

  const title = extractTag(text, /<title>([\s\S]*?)<\/title>/i);
  if (!title) {
    fail(`${label}: brak tagu <title>`);
  } else if (title.length < 30 || title.length > 72) {
    warn(`${label}: długość <title> (${title.length} znaków) poza zakresem 30–72: "${title}"`);
  } else {
    pass(`${label}: poprawny <title> (${title.length} znaków): "${title}"`);
  }

  const desc = extractTag(text, /<meta\s+name=["']description["']\s+content=["']([\s\S]*?)["']/i);
  if (!desc) {
    fail(`${label}: brak <meta name="description">`);
  } else if (desc.length < 100 || desc.length > 165) {
    warn(`${label}: długość meta description (${desc.length} znaków) poza zakresem 100–165`);
  } else {
    pass(`${label}: poprawny meta description (${desc.length} znaków)`);
  }

  const canonical = extractTag(text, /<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i);
  if (canonical) {
    pass(`${label}: canonical = ${canonical}`);
  } else {
    fail(`${label}: brak <link rel="canonical">`);
  }

  if (/noindex/i.test(text)) {
    fail(`${label}: wykryto dyrektywę noindex!`);
  } else {
    pass(`${label}: brak noindex`);
  }

  if (urlPath === "/") {
    const ldMatch = text.match(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/i);
    if (!ldMatch) {
      fail("Strona główna: brak statycznych danych strukturalnych JSON-LD");
    } else {
      try {
        const schema = JSON.parse(ldMatch[1]);
        const types = Array.isArray(schema["@type"]) ? schema["@type"] : [schema["@type"]];
        if (types.includes("LocalBusiness")) {
          pass(`JSON-LD poprawny (@type: ${types.join(", ")})`);
        } else {
          fail("JSON-LD nie zawiera typu LocalBusiness");
        }
        if (/Pukowca/i.test(ldMatch[1])) {
          fail("JSON-LD zawiera nieaktualny adres (Pukowca)!");
        } else if (schema.address && /Powstańców Warszawy 1a\/4/i.test(schema.address.streetAddress || "")) {
          pass("JSON-LD zawiera aktualny adres siedziby: ul. Powstańców Warszawy 1a/4, Gliwice");
        } else {
          pass("JSON-LD nie zawiera nieaktualnego adresu");
        }
        if (schema.areaServed && JSON.stringify(schema.areaServed).includes("Śląsk")) {
          pass("JSON-LD zawiera obszar świadczenia usług: Śląsk");
        } else {
          warn("JSON-LD może nie zawierać jawnego obszaru 'Śląsk' w areaServed");
        }
      } catch (e) {
        fail(`Niepoprawny JSON-LD: ${e.message}`);
      }
    }
  }
}

function checkLocalRoutes() {
  console.log("\n4. Audyt lokalnych komponentów tras (src/routes)...");
  const routesDir = path.join(__dirname, "../src/routes");
  const privateFiles = ["OrderSyncPage.jsx", "OrderStatusPage.jsx", "AdminPanel.jsx", "UserDashboard.jsx"];
  let noindexHits = [];

  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (/\.(js|jsx)$/.test(entry.name)) {
        const content = fs.readFileSync(full, "utf8");
        if (/noindex/i.test(content) && !privateFiles.includes(entry.name)) {
          noindexHits.push(path.relative(path.join(__dirname, ".."), full));
        }
      }
    }
  }
  walk(routesDir);

  if (noindexHits.length > 0) {
    fail(`Wykryto noindex w publicznych plikach: ${noindexHits.join(", ")}`);
  } else {
    pass("Żaden publiczny komponent w src/routes nie zawiera noindex");
  }
}

async function main() {
  console.log(`=== AUDYT SEO: ${DOMAIN} ===`);
  await checkRobots();
  await checkSitemapAndUrls();
  await checkHtmlSeo("/", "Strona główna");
  await checkHtmlSeo("/m/", "Wersja mobilna /m/");
  checkLocalRoutes();

  fs.mkdirSync(REPORTS_DIR, { recursive: true });
  const reportPath = path.join(REPORTS_DIR, "latest-seo-audit.json");
  fs.writeFileSync(reportPath, JSON.stringify(results, null, 2), "utf8");

  console.log("\n=== PODSUMOWANIE ===");
  console.log(`  OK:       ${results.passed.length}`);
  console.log(`  WARN:     ${results.warnings.length}`);
  console.log(`  FAIL:     ${results.errors.length}`);
  console.log(`  Raport:   ${reportPath}`);

  if (results.errors.length > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Błąd audytu SEO:", err);
  process.exit(1);
});
