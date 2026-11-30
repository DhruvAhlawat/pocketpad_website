/**
 * Generates how-to.html, faq.html and whats-new.html with static SEO content.
 * Run: node pocketpad_website/tools/generate_guide_html.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PocketPadFaqEntries } from "../site_content/pocketpad_faq_entries.js";
import { pocketpadPlayStoreUrl, pocketpadWhatsNewUrl } from "../site_content/public_site_urls.js";
import {
  PocketPadWhatsNewEntries,
  PocketPadWhatsNewGroups,
  formatWhatsNewDate,
} from "../site_content/pocketpad_whats_new_entries.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteRoot = path.resolve(__dirname, "..");
const appsDir = path.join(siteRoot, "apps", "pocketpad");

const schema = JSON.parse(
  fs.readFileSync(path.join(siteRoot, "site_content", "pocketpad_faq_schema.json"), "utf8"),
);

// Regenerate schema from entries so faq.html embed stays current
const faqSchemaOut = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: PocketPadFaqEntries.map((e) => ({
    "@type": "Question",
    name: e.question,
    acceptedAnswer: { "@type": "Answer", text: e.answer },
  })),
};
fs.writeFileSync(
  path.join(siteRoot, "site_content", "pocketpad_faq_schema.json"),
  JSON.stringify(faqSchemaOut),
);
const schemaForHtml = faqSchemaOut;

function seoFaq() {
  return PocketPadFaqEntries.map((e) => `<h3>${e.question}</h3><p>${e.answer}</p>`).join("\n");
}

const howToSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "HowTo",
      name: "Connect PocketPad via Bluetooth HID (no PC install)",
      description:
        "Pair your Android phone as a Bluetooth gamepad, keyboard, or mouse with zero software on the host.",
      step: [
        { "@type": "HowToStep", position: 1, name: "Install PocketPad", text: "Install PocketPad on your Android phone from Google Play." },
        { "@type": "HowToStep", position: 2, name: "Select Bluetooth", text: "Open Connect and choose Bluetooth as the transport." },
        { "@type": "HowToStep", position: 3, name: "Prepare for pairing", text: "Tap Prepare for pairing in the app." },
        { "@type": "HowToStep", position: 4, name: "Pair from host", text: "On PC/Mac/TV, open Bluetooth settings, add device, and select your phone." },
        { "@type": "HowToStep", position: 5, name: "Choose a layout", text: "Pick Gamepad, Universal, Media Remote, or Slide Controller and start controlling." },
      ],
    },
    {
      "@type": "HowTo",
      name: "Connect PocketPad over Wi-Fi with Companion on Windows",
      description:
        "Use PocketPad Companion for LAN discovery, virtual Xbox controllers, and multiplayer on Windows.",
      step: [
        { "@type": "HowToStep", position: 1, name: "Install Companion", text: "Download and run the PocketPad Companion installer EXE on Windows." },
        { "@type": "HowToStep", position: 2, name: "Firewall", text: "Allow PocketPad Companion on private networks in Windows Firewall." },
        { "@type": "HowToStep", position: 3, name: "Same Wi-Fi", text: "Connect phone and PC to the same LAN." },
        { "@type": "HowToStep", position: 4, name: "Connect", text: "Open Companion, then in PocketPad tap Connect and select your PC." },
        { "@type": "HowToStep", position: 5, name: "Pairing code", text: "No code is needed by default. If you turn on the pairing code in Companion, enter it on your phone when asked." },
      ],
    },
  ],
};

const howToSeo = `
        <h1>How to connect PocketPad — Bluetooth & Wi‑Fi</h1>
        <p>Connect in under a minute via <strong>Bluetooth HID</strong> (no PC install) or <strong>Wi‑Fi + Companion</strong> on Windows.</p>
        <h2 id="bluetooth">Bluetooth HID — instant pairing</h2>
        <ol>
          <li>Install PocketPad on Android from <a href="${pocketpadPlayStoreUrl}">Google Play</a>.</li>
          <li>Open Connect → choose <strong>Bluetooth</strong>.</li>
          <li>Tap <strong>Prepare for pairing</strong>.</li>
          <li>On your PC/Mac/TV: Bluetooth settings → Add device → select your phone.</li>
          <li>Pick a layout (Gamepad, Universal, Media Remote, or Slide Controller).</li>
        </ol>
        <h2 id="wifi">Wi‑Fi + PocketPad Companion (Windows)</h2>
        <ol>
          <li>Install Companion from the <a href="./index.html">overview page</a> (EXE installer).</li>
          <li>If the browser warns about the download, choose <strong>Keep</strong>; if Windows says “Windows protected your PC”, click <strong>More info → Run anyway</strong>.</li>
          <li>Allow private network access in Windows Firewall.</li>
          <li>Same Wi‑Fi for phone and PC.</li>
          <li>Open Companion; in PocketPad tap Connect → Wi‑Fi → your PC.</li>
          <li>No code is needed by default. If you turn on the pairing code in Companion, enter it on your phone when asked.</li>
        </ol>
        <p><a href="./faq.html">FAQ</a> · <a href="./index.html">Overview</a> · <a href="${pocketpadPlayStoreUrl}">Google Play</a></p>`;

const headCommon = (title, desc, canonical, ogTitle) => `
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
    <meta name="description" content="${desc}" />
    <link rel="canonical" href="${canonical}" />
    <!-- i18n:alternates -->
    <!-- /i18n:alternates -->
    <!-- i18n:script -->
    <!-- /i18n:script -->
    <!-- Google tag (gtag.js) -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-XHYGFNHM91"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag() {
        dataLayer.push(arguments);
      }
      gtag("js", new Date());
      gtag("config", "G-XHYGFNHM91");
    </script>
    <script src="../../site_content/analytics_events.js" defer></script>
    <link rel="icon" type="image/png" sizes="512x512" href="../../assets/icons/gamepad_512.png" />
    <link rel="apple-touch-icon" href="../../assets/icons/gamepad_512.png" />
    <link rel="manifest" href="../../manifest.json" />
    <meta name="theme-color" content="#111215" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:title" content="${ogTitle}" />
    <meta property="og:description" content="${desc}" />
    <meta property="og:image" content="https://pocketpad.datronapps.com/assets/banners/banner_final_2.png" />
    <meta property="og:site_name" content="PocketPad" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..800&amp;display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="../../styles.css" />`;

const faqHtml = `<!DOCTYPE html>
<html lang="en" class="page-pocketpad">
  <head>${headCommon(
    "PocketPad FAQ — Phone as Gamepad, Keyboard, Mouse, TV Remote & More",
    "Answers about using PocketPad: Bluetooth vs Wi‑Fi, no PC install, multiplayer, Steam, Mac/Linux/TV, latency, privacy, Pro, and troubleshooting.",
    "https://pocketpad.datronapps.com/apps/pocketpad/faq.html",
    "PocketPad FAQ",
  )}
    <script type="application/ld+json">${JSON.stringify(schemaForHtml)}</script>
  </head>
  <body class="page-pocketpad">
    <div class="bg-glow bg-glow-a" aria-hidden="true"></div>
    <div class="bg-glow bg-glow-b" aria-hidden="true"></div>
    <div class="container lang-row">
      <!-- i18n:switcher -->
      <!-- /i18n:switcher -->
    </div>
    <div class="container pocket-top" id="fq-top"></div>
    <main class="container main-wide" id="fq-main">
      <!-- Crawlable HTML (JS replaces this after load). Avoid empty-body soft 404s. -->
      <article class="seo-static">
        <h1>PocketPad — Frequently Asked Questions</h1>
        <p>Answers about using your phone as a wireless gamepad, keyboard & mouse, TV remote, and presentation controller. <a href="./how-to.html">How-to guide</a> · <a href="${pocketpadPlayStoreUrl}">Get it on Google Play</a>.</p>
        ${seoFaq()}
        <p><a href="./how-to.html">Connection guide</a> · <a href="./index.html">Overview</a> · <a href="${pocketpadPlayStoreUrl}">Google Play</a></p>
      </article>
    </main>
    <footer class="container footer" id="fq-footer"></footer>
    <script type="module" src="../../site_content/pocketpad_faq_site.js"></script>
  </body>
</html>
`;

const howToHtml = `<!DOCTYPE html>
<html lang="en" class="page-pocketpad">
  <head>${headCommon(
    "How to Connect PocketPad — Instant Bluetooth & Wi‑Fi Setup Guide",
    "Step-by-step: connect PocketPad via Bluetooth HID in seconds (no PC install) or over Wi‑Fi with PocketPad Companion on Windows for lowest latency and multiplayer.",
    "https://pocketpad.datronapps.com/apps/pocketpad/how-to.html",
    "How to Connect PocketPad",
  )}
    <script type="application/ld+json">${JSON.stringify(howToSchema)}</script>
  </head>
  <body class="page-pocketpad">
    <div class="bg-glow bg-glow-a" aria-hidden="true"></div>
    <div class="bg-glow bg-glow-b" aria-hidden="true"></div>
    <div class="container lang-row">
      <!-- i18n:switcher -->
      <!-- /i18n:switcher -->
    </div>
    <div class="container pocket-top" id="ht-top"></div>
    <main class="container main-wide" id="ht-main">
      <!-- Crawlable HTML (JS replaces this after load). Avoid empty-body soft 404s. -->
      <article class="seo-static">${howToSeo}
      </article>
    </main>
    <footer class="container footer" id="ht-footer"></footer>
    <script type="module" src="../../site_content/pocketpad_howto_site.js"></script>
  </body>
</html>
`;

// ——— What's new (Companion release notes) ———
const escHtml = (t) =>
  String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const whatsNewDesc =
  "Release notes for PocketPad Companion on Windows: new features, improvements, and fixes in each version, including up to 16 phones as controllers at once.";

function seoWhatsNew() {
  return PocketPadWhatsNewEntries.map((e) => {
    const when = e.upcoming
      ? "Coming soon"
      : e.date
        ? `Released <time datetime="${e.date}">${formatWhatsNewDate(e.date)}</time>`
        : "";
    const id = "v" + String(e.version).replace(/[^0-9a-z]+/gi, "-");
    const groups = PocketPadWhatsNewGroups.filter((g) => (e[g.key] || []).length)
      .map(
        (g) =>
          `<h3>${g.label}</h3><ul>${e[g.key].map((t) => `<li>${escHtml(t)}</li>`).join("")}</ul>`,
      )
      .join("");
    const summary = e.summary ? `<p>${escHtml(e.summary)}</p>` : "";
    return `<section id="${id}"><h2>Version ${escHtml(e.version)}</h2><p>${when}</p>${summary}${groups}</section>`;
  }).join("\n        ");
}

const latestReleased = PocketPadWhatsNewEntries.find((e) => !e.upcoming);
const whatsNewSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "PocketPad Companion",
  operatingSystem: "Windows 10, Windows 11",
  applicationCategory: "UtilitiesApplication",
  softwareVersion: latestReleased ? latestReleased.version : undefined,
  releaseNotes: pocketpadWhatsNewUrl,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

const whatsNewHtml = `<!DOCTYPE html>
<html lang="en" class="page-pocketpad">
  <head>${headCommon(
    "What's New in PocketPad Companion for Windows — Release Notes",
    whatsNewDesc,
    pocketpadWhatsNewUrl,
    "What's New in PocketPad Companion",
  )}
    <script type="application/ld+json">${JSON.stringify(whatsNewSchema)}</script>
  </head>
  <body class="page-pocketpad">
    <div class="bg-glow bg-glow-a" aria-hidden="true"></div>
    <div class="bg-glow bg-glow-b" aria-hidden="true"></div>
    <div class="container lang-row">
      <!-- i18n:switcher -->
      <!-- /i18n:switcher -->
    </div>
    <div class="container pocket-top" id="wn-top"></div>
    <main class="container main-wide" id="wn-main">
      <!-- Crawlable HTML (JS replaces this after load). Avoid empty-body soft 404s. -->
      <!-- Generated from site_content/pocketpad_whats_new_entries.js — run tools/generate_guide_html.mjs after editing. -->
      <article class="seo-static">
        <h1>What's new in PocketPad Companion for Windows</h1>
        <p>Release notes for PocketPad Companion, the optional Windows app for Wi‑Fi connections, the live dashboard, and multiplayer. Newest version first.</p>
        <p><strong>Using an older Companion?</strong> Your phone keeps working, but update to get these fixes. <a href="./index.html#downloads-heading">Download the latest Companion</a>.</p>
        ${seoWhatsNew()}
        <p><a href="./index.html#downloads-heading">Download Companion</a> · <a href="./how-to.html">How-to guide</a> · <a href="./faq.html">FAQ</a> · <a href="./index.html">Overview</a></p>
      </article>
    </main>
    <footer class="container footer" id="wn-footer"></footer>
    <script type="module" src="../../site_content/pocketpad_whats_new_site.js"></script>
  </body>
</html>
`;

fs.writeFileSync(path.join(appsDir, "faq.html"), faqHtml);
fs.writeFileSync(path.join(appsDir, "how-to.html"), howToHtml);
fs.writeFileSync(path.join(appsDir, "whats-new.html"), whatsNewHtml);
console.log("Generated faq.html, how-to.html and whats-new.html");
