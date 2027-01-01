#!/usr/bin/env node
/**
 * Automatyczny raport marketingowy z Google Search Console (GSC) i Google Analytics 4 (GA4)
 * Używa lokalnego konta usługowego (Read-Only): scripts/.secrets/google-seo-reader.json
 *
 * Użycie:
 *   node scripts/analytics-report.js           # raport z ostatnich 28 dni
 *   node scripts/analytics-report.js --days=7  # raport z ostatnich 7 dni
 *   node scripts/analytics-report.js --check   # szybki test uprawnień GA4 + GSC
 */

const fs = require("fs");
const os = require("os");
const path = require("path");
const { google } = require("googleapis");

const KEY_FILE = path.join(__dirname, ".secrets/google-seo-reader.json");
const ADC_FILE = path.join(os.homedir(), ".config/gcloud/application_default_credentials.json");
const QUOTA_PROJECT_ID = "przegladtechniczny-6b336";
const GA4_PROPERTY_ID = process.env.GA4_PROPERTY_ID || "525463473";
const PREFERRED_SITE_URLS = [
  "sc-domain:przeglady-domu.com",
  "https://przeglady-domu.com/",
  "https://www.przeglady-domu.com/",
];

const args = process.argv.slice(2);
const checkOnly = args.includes("--check");
const daysArg = args.find((a) => a.startsWith("--days="));
const DAYS = Math.max(1, Math.min(365, parseInt(daysArg ? daysArg.split("=")[1] : "28", 10) || 28));

function formatDate(d) {
  return d.toISOString().slice(0, 10);
}

function getDateRange(days, offsetDays = 0) {
  const end = new Date();
  end.setDate(end.getDate() - offsetDays);
  const start = new Date(end);
  start.setDate(start.getDate() - (days - 1));
  return { startDate: formatDate(start), endDate: formatDate(end) };
}

function pct(val) {
  const n = Number(val || 0) * 100;
  return `${n.toFixed(1)}%`;
}

function num(val) {
  return Number(val || 0).toLocaleString("pl-PL");
}

function pos(val) {
  return Number(val || 0).toFixed(1);
}

async function fetchGA4(auth) {
  const analyticsdata = google.analyticsdata({ version: "v1beta", auth });
  const property = `properties/${GA4_PROPERTY_ID}`;
  const dateRanges = [{ startDate: `${DAYS}daysAgo`, endDate: "today" }];

  try {
    const overviewRes = await analyticsdata.properties.runReport({
      property,
      requestBody: {
        dateRanges,
        metrics: [
          { name: "activeUsers" },
          { name: "sessions" },
          { name: "screenPageViews" },
          { name: "engagementRate" },
          { name: "averageSessionDuration" },
        ],
      },
    });

    if (checkOnly) {
      return { ok: true, property };
    }

    const [channelsRes, pagesRes, eventsRes, devicesRes] = await Promise.all([
      analyticsdata.properties.runReport({
        property,
        requestBody: {
          dateRanges,
          dimensions: [{ name: "sessionDefaultChannelGroup" }, { name: "sessionSourceMedium" }],
          metrics: [{ name: "sessions" }, { name: "activeUsers" }],
          orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
          limit: 12,
        },
      }),
      analyticsdata.properties.runReport({
        property,
        requestBody: {
          dateRanges,
          dimensions: [{ name: "pagePath" }],
          metrics: [{ name: "screenPageViews" }, { name: "activeUsers" }],
          orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
          limit: 15,
        },
      }),
      analyticsdata.properties.runReport({
        property,
        requestBody: {
          dateRanges,
          dimensions: [{ name: "eventName" }],
          metrics: [{ name: "eventCount" }, { name: "totalUsers" }],
          orderBys: [{ metric: { metricName: "eventCount" }, desc: true }],
          limit: 20,
        },
      }),
      analyticsdata.properties.runReport({
        property,
        requestBody: {
          dateRanges,
          dimensions: [{ name: "deviceCategory" }],
          metrics: [{ name: "sessions" }, { name: "activeUsers" }],
          orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
        },
      }),
    ]);

    return {
      ok: true,
      property,
      overview: overviewRes.data.rows?.[0]?.metricValues || [],
      channels: channelsRes.data.rows || [],
      pages: pagesRes.data.rows || [],
      events: eventsRes.data.rows || [],
      devices: devicesRes.data.rows || [],
    };
  } catch (err) {
    return {
      ok: false,
      property,
      error: err?.response?.data?.error?.message || err.message,
    };
  }
}

async function fetchGSC(auth) {
  const searchconsole = google.searchconsole({ version: "v1", auth });
  try {
    const sitesRes = await searchconsole.sites.list();
    const sites = sitesRes.data.siteEntry || [];
    const matchedSite =
      PREFERRED_SITE_URLS.map((u) => sites.find((s) => s.siteUrl === u)).find(Boolean) ||
      sites.find((s) => (s.siteUrl || "").includes("przeglady-domu")) ||
      sites[0];

    if (!matchedSite) {
      return {
        ok: false,
        error:
          "Konto usługowe nie ma jeszcze dostępu do żadnej usługi w Google Search Console. Dodaj je w GSC → Ustawienia → Użytkownicy i uprawnienia.",
      };
    }

    const siteUrl = matchedSite.siteUrl;
    if (checkOnly) {
      return { ok: true, siteUrl, permissionLevel: matchedSite.permissionLevel };
    }

    // Uwzględnij również świeże dane wstępne z ostatnich 24–48h (dataState: "all")
    const { startDate, endDate } = getDateRange(DAYS, 0);

    const [totalsRes, queriesRes, pagesRes, sitemapsRes] = await Promise.all([
      searchconsole.searchanalytics.query({
        siteUrl,
        requestBody: { startDate, endDate, dataState: "all" },
      }),
      searchconsole.searchanalytics.query({
        siteUrl,
        requestBody: {
          startDate,
          endDate,
          dimensions: ["query"],
          dataState: "all",
          rowLimit: 25,
        },
      }),
      searchconsole.searchanalytics.query({
        siteUrl,
        requestBody: {
          startDate,
          endDate,
          dimensions: ["page"],
          dataState: "all",
          rowLimit: 25,
        },
      }),
      searchconsole.sitemaps.list({ siteUrl }).catch(() => ({ data: { sitemap: [] } })),
    ]);

    return {
      ok: true,
      siteUrl,
      permissionLevel: matchedSite.permissionLevel,
      range: { startDate, endDate },
      totals: totalsRes.data.rows?.[0] || { clicks: 0, impressions: 0, ctr: 0, position: 0 },
      queries: queriesRes.data.rows || [],
      pages: pagesRes.data.rows || [],
      sitemaps: sitemapsRes.data.sitemap || [],
    };
  } catch (err) {
    return {
      ok: false,
      error: err?.response?.data?.error?.message || err.message,
    };
  }
}

function buildMarkdownReport(ga4, gsc) {
  const lines = [];
  const today = formatDate(new Date());
  lines.push(`# Raport SEO & Analityki — przeglady-domu.com (${today}, ostatnie ${DAYS} dni)`);
  lines.push("");

  // GA4
  lines.push(`## 1. Google Analytics 4 (property \`${GA4_PROPERTY_ID}\`)`);
  if (!ga4.ok) {
    lines.push(`- ❌ **Brak dostępu:** ${ga4.error}`);
  } else {
    const [users, sessions, views, engRate, avgDur] = ga4.overview.map((m) => m.value);
    lines.push(
      `- **Użytkownicy:** ${num(users)} | **Sesje:** ${num(sessions)} | **Odsłony:** ${num(views)} | **Zaangażowanie:** ${pct(engRate)} | **Śr. czas sesji:** ${Math.round(Number(avgDur || 0))} s`
    );
    lines.push("");

    if (ga4.devices.length > 0) {
      lines.push("### Urządzenia");
      ga4.devices.forEach((r) => {
        lines.push(`- **${r.dimensionValues[0].value}:** ${num(r.metricValues[0].value)} sesji (${num(r.metricValues[1].value)} użytkowników)`);
      });
      lines.push("");
    }

    if (ga4.channels.length > 0) {
      lines.push("### Źródła ruchu (Top 12)");
      lines.push("| Kanał | Źródło / Medium | Sesje | Użytkownicy |");
      lines.push("|---|---|---:|---:|");
      ga4.channels.forEach((r) => {
        lines.push(`| ${r.dimensionValues[0].value} | ${r.dimensionValues[1].value} | ${num(r.metricValues[0].value)} | ${num(r.metricValues[1].value)} |`);
      });
      lines.push("");
    }

    if (ga4.events.length > 0) {
      lines.push("### Kluczowe zdarzenia i konwersje");
      lines.push("| Zdarzenie | Liczba | Użytkownicy |");
      lines.push("|---|---:|---:|");
      ga4.events.forEach((r) => {
        lines.push(`| \`${r.dimensionValues[0].value}\` | ${num(r.metricValues[0].value)} | ${num(r.metricValues[1].value)} |`);
      });
      lines.push("");
    }

    if (ga4.pages.length > 0) {
      lines.push("### Najczęściej odwiedzane podstrony (Top 15)");
      lines.push("| Ścieżka | Odsłony | Użytkownicy |");
      lines.push("|---|---:|---:|");
      ga4.pages.forEach((r) => {
        lines.push(`| \`${r.dimensionValues[0].value}\` | ${num(r.metricValues[0].value)} | ${num(r.metricValues[1].value)} |`);
      });
      lines.push("");
    }
  }

  // GSC
  lines.push("## 2. Google Search Console (GSC)");
  if (!gsc.ok) {
    lines.push(`- ❌ **Brak dostępu:** ${gsc.error}`);
  } else {
    lines.push(`- **Usługa:** \`${gsc.siteUrl}\` (${gsc.permissionLevel}) | **Zakres:** ${gsc.range.startDate} → ${gsc.range.endDate}`);
    lines.push(
      `- **Kliknięcia:** ${num(gsc.totals.clicks)} | **Wyświetlenia:** ${num(gsc.totals.impressions)} | **Śr. CTR:** ${pct(gsc.totals.ctr)} | **Śr. pozycja:** ${pos(gsc.totals.position)}`
    );
    lines.push("");

    if (gsc.sitemaps.length > 0) {
      lines.push("### Mapy witryny (Sitemaps)");
      gsc.sitemaps.forEach((sm) => {
        lines.push(`- \`${sm.path}\` — ostatnio pobrana: ${sm.lastDownloaded || "brak"}, błędy: ${sm.errors || 0}, ostrzeżenia: ${sm.warnings || 0}`);
      });
      lines.push("");
    }

    if (gsc.queries.length > 0) {
      lines.push("### Top zapytania w Google (Top 25)");
      lines.push("| Zapytanie | Kliknięcia | Wyświetlenia | CTR | Pozycja |");
      lines.push("|---|---:|---:|---:|---:|");
      gsc.queries.forEach((r) => {
        lines.push(`| ${r.keys[0]} | ${num(r.clicks)} | ${num(r.impressions)} | ${pct(r.ctr)} | ${pos(r.position)} |`);
      });
      lines.push("");

      const quickWins = gsc.queries
        .filter((r) => r.impressions >= 10 && r.position >= 4 && r.position <= 20)
        .sort((a, b) => b.impressions - a.impressions)
        .slice(0, 10);
      if (quickWins.length > 0) {
        lines.push("### Szanse SEO (Quick Wins — pozycje 4–20 z największą liczbą wyświetleń)");
        quickWins.forEach((r) => {
          lines.push(`- **${r.keys[0]}** — poz. ${pos(r.position)}, ${num(r.impressions)} wyśw., ${num(r.clicks)} klik. (CTR ${pct(r.ctr)})`);
        });
        lines.push("");
      }
    }

    if (gsc.pages.length > 0) {
      lines.push("### Top podstrony w wynikach Google (Top 25)");
      lines.push("| URL | Kliknięcia | Wyświetlenia | CTR | Pozycja |");
      lines.push("|---|---:|---:|---:|---:|");
      gsc.pages.forEach((r) => {
        const shortUrl = r.keys[0].replace(/^https?:\/\/przeglady-domu\.com/, "") || "/";
        lines.push(`| \`${shortUrl}\` | ${num(r.clicks)} | ${num(r.impressions)} | ${pct(r.ctr)} | ${pos(r.position)} |`);
      });
      lines.push("");
    }
  }

  return lines.join("\n");
}

async function main() {
  const scopes = [
    "https://www.googleapis.com/auth/analytics.readonly",
    "https://www.googleapis.com/auth/webmasters.readonly",
  ];

  let auth;
  const preferSA = args.includes("--sa");
  if (!preferSA && fs.existsSync(ADC_FILE)) {
    auth = new google.auth.GoogleAuth({
      scopes,
      quotaProjectId: QUOTA_PROJECT_ID,
    });
  } else if (fs.existsSync(KEY_FILE)) {
    auth = new google.auth.GoogleAuth({
      keyFile: KEY_FILE,
      scopes,
    });
  } else {
    console.error("Brak poświadczeń Google (ani ADC, ani klucza konta usługowego).");
    process.exit(1);
  }

  const [ga4, gsc] = await Promise.all([fetchGA4(auth), fetchGSC(auth)]);

  if (checkOnly) {
    console.log("GA4:", ga4.ok ? `OK (${ga4.property})` : `BRAK DOSTĘPU — ${ga4.error}`);
    console.log("GSC:", gsc.ok ? `OK (${gsc.siteUrl}, ${gsc.permissionLevel})` : `BRAK DOSTĘPU — ${gsc.error}`);
    process.exit(ga4.ok && gsc.ok ? 0 : 2);
  }

  const report = buildMarkdownReport(ga4, gsc);
  console.log(report);

  const reportsDir = path.join(__dirname, "../reports");
  fs.mkdirSync(reportsDir, { recursive: true });
  const outPath = path.join(reportsDir, `marketing-report-${formatDate(new Date())}.md`);
  fs.writeFileSync(outPath, report, "utf8");
  console.log(`\nZapisano raport do: ${outPath}`);
}

main().catch((err) => {
  console.error("Krytyczny błąd raportu:", err);
  process.exit(1);
});
