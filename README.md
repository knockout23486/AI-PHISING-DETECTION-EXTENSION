# 🛡️ Binary Beasts AI Shield

🚨 REAL-TIME PHISHING DETECTION | 🧠 AI-POWERED THREAT INTELLIGENCE | ⚡ MANIFEST V3

Detect phishing before it fools you.

Binary Beasts AI Shield is a Manifest V3 Chrome Extension that combines AI-powered semantic analysis, Google Web Risk threat intelligence, and real-time browser monitoring to detect suspicious and potentially malicious websites.

Instead of relying only on static blacklists, Binary Beasts analyzes domain structure, semantic deception, brand impersonation, suspicious patterns, and threat intelligence signals.


============================================================
✨ WHAT'S NEW IN v2.1.1
============================================================

🚨 HIGH-RISK NOTIFICATION → DEEP SCAN

When Binary Beasts detects a high-risk website, the extension can immediately notify the user.

Clicking the notification opens the Binary Beasts Web App with the detected URL automatically pre-filled in Deep Link Sniper.

🚨 High-Risk Website Detected
            ↓
      User clicks alert
            ↓
   Binary Beasts Web App
            ↓
  URL automatically filled
            ↓
       🔍 Deep Scan
            ↓
     Full threat analysis

The URL is NOT automatically scanned.

The user remains in control and manually starts the Deep Scan.


============================================================
🚀 CORE FEATURES
============================================================

🧠 AI-POWERED PHISHING DETECTION

Binary Beasts goes beyond static blacklists and analyzes:

- Semantic deception
- Suspicious URL structures
- Brand impersonation
- Typosquatting
- Suspicious TLDs
- Social-engineering patterns
- Malicious hosting characteristics


⚡ REAL-TIME BROWSER PROTECTION

Binary Beasts monitors completed browser navigations and analyzes new URLs.

Website opened
      ↓
URL extracted
      ↓
Trusted-domain check
      ↓
Local cache check
      ↓
AI + Threat Intelligence
      ↓
Safety Score
      ↓
🟢 SAFE / 🔴 RISK / ⚠️ SKIP / ❌ ERR


💾 SMART LOCAL CACHING

Previously analyzed URLs can be served from local extension storage instead of being analyzed again.

This reduces unnecessary API requests and improves repeat-scan performance.


🚨 LIVE THREAT ALERTS

When a high-risk URL is detected, Binary Beasts can display:

- 🔴 Toolbar risk badge
- 🚨 Chrome notification
- Threat status
- Safety score

Clicking a high-risk notification opens the Binary Beasts Web App with the suspicious URL ready for a manual Deep Scan.


🔍 DEEP LINK SNIPER

The Binary Beasts Web App includes a dedicated Deep Link Sniper for manual URL analysis.

It combines:

- Google Web Risk
- AI semantic analysis
- Domain heuristics
- Threat scoring
- Trusted-domain logic


🖼️ SCREENSHOT INTELLIGENCE

The Binary Beasts Web App can analyze screenshots of suspicious messages.

Screenshot
    ↓
Image validation
    ↓
OCR preprocessing
    ↓
AI / OCR extraction
    ↓
Threat analysis

The OCR pipeline uses image validation, preprocessing, AI vision models, and a local Tesseract fallback.


============================================================
🤖 AI & THREAT INTELLIGENCE
============================================================

Binary Beasts uses a layered detection architecture.

PRIMARY AI

Google Gemini 2.5 Flash

Used as the primary semantic analysis engine.


OPENROUTER FALLBACK

If the primary model is unavailable, analysis can continue through configured OpenRouter fallback models.


THREAT INTELLIGENCE

Google Web Risk API

Used to identify URLs already present in Google's threat intelligence database.


============================================================
🛡️ HYBRID DETECTION ARCHITECTURE
============================================================

                 ┌──────────────────────┐
                 │     Browser URL      │
                 └──────────┬───────────┘
                            ↓
                 ┌──────────────────────┐
                 │ Trusted Domain Check │
                 └──────────┬───────────┘
                            ↓
                 ┌──────────────────────┐
                 │     Local Cache      │
                 └──────────┬───────────┘
                            ↓
              ┌─────────────┴─────────────┐
              ↓                           ↓
      Google Web Risk                AI Analysis
              │                           │
              └─────────────┬─────────────┘
                            ↓
                  ┌──────────────────┐
                  │   Safety Score   │
                  └────────┬─────────┘
                           ↓
             ┌─────────────┼─────────────┐
             ↓             ↓             ↓
          🟢 SAFE       🔴 RISK       ❌ ERROR


============================================================
🔐 SECURITY HARDENING
============================================================

Binary Beasts has undergone multiple security-hardening iterations, including:

✅ AI-output XSS protection
✅ Secure hostname-based trusted-domain matching
✅ Safety-score validation
✅ URL normalization for local storage
✅ Secure history rendering
✅ Minimal Manifest V3 permissions
✅ Request timeout protection
✅ Safe handling of malformed backend responses
✅ No extension-side AI API secrets
✅ HTTPS-only backend communication
✅ Local storage controls
✅ Chrome notification handling

The extension was independently reviewed after these changes with no confirmed P0, P1, or P2 security issues remaining.


============================================================
🚀 INSTALLATION
============================================================

FOR JUDGES / DEMO

1. Clone the repository

git clone YOUR_REPOSITORY_URL


2. Open Chrome Extensions

chrome://extensions/


3. Enable Developer Mode

Turn on Developer mode.


4. Load the extension

Click Load unpacked and select:

/extension

folder.


5. Pin Binary Beasts

Pin the extension to your Chrome toolbar.


============================================================
🎯 LIVE DEMO
============================================================

🟢 TEST 1 — LEGITIMATE WEBSITE

Visit:

https://youtube.com

Expected:

🟢 SAFE

Previously analyzed URLs may be served from the local cache.


🔴 TEST 2 — SUSPICIOUS WEBSITE

Visit a suspicious website.

Expected:

🔴 RISK
🚨 Threat Notification

Click the notification.

The Binary Beasts Web App opens with the detected URL already populated in Deep Link Sniper.

Then click:

🔍 Deep Scan


🔍 TEST 3 — MANUAL DEEP SCAN

Open the Binary Beasts Web App and enter a suspicious URL in Deep Link Sniper.

Click:

🔍 Deep Scan

The system combines:

- Google Web Risk
- AI analysis
- Domain heuristics
- Threat scoring

to generate the final assessment.


============================================================
⚙️ SYSTEM ARCHITECTURE
============================================================

🖥️ CHROME EXTENSION

- Manifest V3
- Background Service Worker
- chrome.tabs.onUpdated
- Chrome Notifications API
- Local Storage Cache
- Local Scan History
- Popup Dashboard
- Automatic URL Monitoring


☁️ BINARY BEASTS BACKEND

- Node.js
- Express
- Render
- Rate Limiting
- Request Validation
- URL Analysis
- OCR Processing
- AI Orchestration
- Google Web Risk Integration


🤖 AI & THREAT INTELLIGENCE

- Google Gemini 2.5 Flash
- OpenRouter
- Google Web Risk API
- Tesseract OCR
- Jimp Image Processing


============================================================
📊 DETECTION FLOW
============================================================

┌──────────────────────────┐
│ User opens a website     │
└────────────┬─────────────┘
             ↓
┌──────────────────────────┐
│ Binary Beasts reads URL  │
└────────────┬─────────────┘
             ↓
┌──────────────────────────┐
│ Trusted-domain check     │
└────────────┬─────────────┘
             ↓
┌──────────────────────────┐
│ Local cache lookup       │
└───────┬───────────┬──────┘
        │ HIT       │ MISS
        ↓           ↓
   Show result   Backend API
                    ↓
          ┌─────────┴─────────┐
          ↓                   ↓
     Google Web Risk       AI Analysis
          │                   │
          └─────────┬─────────┘
                    ↓
             Safety Score
                    ↓
          ┌─────────┼─────────┐
          ↓         ↓         ↓
        SAFE       RISK      ERROR
          │         │
          │         └────→ 🚨 Notification
          │                    ↓
          │             User clicks alert
          │                    ↓
          │             Binary Beasts Web App
          │                    ↓
          │             URL pre-filled
          │                    ↓
          │               🔍 Deep Scan


============================================================
✨ KEY FEATURES
============================================================

⚡ Real-time URL scanning
🧠 AI-powered phishing analysis
🛡️ Google Web Risk intelligence
💾 Smart local caching
📊 Recent scan history
🧹 One-click memory wipe
🚨 Real-time threat notifications
🔗 Notification → Web App Deep Scan workflow
🔍 Deep Link Sniper
🖼️ Screenshot OCR analysis
⏱️ Request timeout protection
🔐 Secure AI-output handling
🧩 Multi-model fallback architecture
📱 Responsive Binary Beasts Web App


============================================================
🔒 PRIVACY
============================================================

Binary Beasts is designed to minimize extension-side data collection.

THE EXTENSION:

✅ Stores cache and history locally
✅ Provides a Wipe Memory control
✅ Does not inject scripts into webpage DOMs
✅ Does not store AI provider API keys in the extension
✅ Uses HTTPS for backend communication


DATA SENT FOR ANALYSIS

The active page URL is sent to the Binary Beasts backend:

https://binary-beasts-imqc.onrender.com

for threat analysis using the backend's AI and threat-intelligence services.


============================================================
🏆 WHY BINARY BEASTS?
============================================================

Traditional blacklist-based protection asks:

"Have we seen this URL before?"

Binary Beasts asks:

"Does this URL look dangerous, even if it has never been seen before?"

By combining:

Threat Intelligence + AI Reasoning + URL Heuristics + Real-Time Browser Monitoring

Binary Beasts aims to detect suspicious websites that traditional signature-only systems may miss.


============================================================
📦 TECH STACK
============================================================

EXTENSION

- HTML
- CSS
- JavaScript
- Chrome Extension APIs
- Manifest V3


BACKEND

- Node.js
- Express
- Multer
- Jimp
- Tesseract.js


AI

- Google Gemini
- OpenRouter


THREAT INTELLIGENCE

- Google Web Risk API


HOSTING

- Render


============================================================
📸 VISUAL PROOF
============================================================

Safe Badge:
assets/safe-badge.png

Risk Badge:
assets/risk-badge.png

Popup UI Dashboard:
assets/popup-ui.png

Threat Alert Notification:
assets/threat-alert.png


============================================================
🗺️ ROADMAP
============================================================

✅ Real-time URL monitoring
✅ AI-powered threat analysis
✅ Google Web Risk integration
✅ Smart local caching
✅ Threat notifications
✅ Deep Link Sniper
✅ Screenshot OCR
✅ Notification → Web App Deep Scan workflow
✅ Security hardening

⬜ Advanced threat-history analytics
⬜ Improved notification actions
⬜ Enhanced phishing campaign correlation
⬜ Chrome Web Store release


============================================================
👨‍💻 TEAM BINARY BEASTS
============================================================

Engineering intelligent defenses for an AI-driven threat landscape.

🛡️ Binary Beasts AI Shield v2.1.1

AI-powered. Threat-intelligent. Real-time.
