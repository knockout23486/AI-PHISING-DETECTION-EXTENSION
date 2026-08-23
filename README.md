# 🛡️ Binary Beasts AI Shield

> 🚨 **Real-Time Phishing Detection** | 🧠 **AI-Powered Threat Intelligence** | ⚡ **Manifest V3**

### Detect phishing before it fools you.

Binary Beasts AI Shield is a Manifest V3 Chrome Extension that combines AI-powered semantic analysis, Google Web Risk threat intelligence, and real-time browser monitoring to detect suspicious and potentially malicious websites.

Instead of relying only on static blacklists, Binary Beasts analyzes domain structure, semantic deception, brand impersonation, suspicious patterns, and threat intelligence signals.

---

## ✨ What's New in v2.1.1

### 🚨 High-Risk Notification → Deep Scan

When Binary Beasts detects a high-risk website, the extension can immediately notify the user.

Clicking the notification opens the **Binary Beasts Web App** with the detected URL automatically pre-filled in **Deep Link Sniper**.

```text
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

🚀 Core Features
🧠 AI-Powered Phishing Detection

Binary Beasts goes beyond static blacklists and analyzes signals such as:

🧠 Semantic deception
🔗 Suspicious URL structures
🎭 Brand impersonation
🔤 Typosquatting
⚠️ Suspicious TLDs
🧬 Social-engineering patterns
🌐 Malicious hosting characteristics
⚡ Real-Time Browser Protection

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
💾 Smart Local Caching

Previously analyzed URLs can be served from local extension storage instead of being analyzed again.

This reduces unnecessary API requests and improves repeat-scan performance.

🚨 Live Threat Alerts

When a high-risk URL is detected, Binary Beasts can display:

🔴 Toolbar risk badge
🚨 Chrome notification
📊 Threat status
🎯 Safety score

Clicking a high-risk notification opens the Binary Beasts Web App with the suspicious URL ready for a manual Deep Scan.

🔍 Deep Link Sniper

The Binary Beasts Web App includes a dedicated Deep Link Sniper for manual URL analysis.

It combines:

🛡️ Google Web Risk
🧠 AI semantic analysis
🔎 Domain heuristics
🎯 Threat scoring
✅ Trusted-domain logic
🖼️ Screenshot Intelligence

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

🤖 AI & Threat Intelligence

Binary Beasts uses a layered detection architecture.

Primary AI

Google Gemini 2.5 Flash

Used as the primary semantic analysis engine.

OpenRouter Fallback

If the primary model is unavailable, analysis can continue through configured OpenRouter fallback models.

Threat Intelligence

Google Web Risk API

Used to identify URLs already present in Google's threat intelligence database.

🛡️ Hybrid Detection Architecture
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

🔐 Security Hardening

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

🚀 Installation
For Judges / Demo
1. Clone the repository
git clone YOUR_REPOSITORY_URL
2. Open Chrome Extensions

Go to:

chrome://extensions/
3. Enable Developer Mode

Turn on Developer mode.

4. Load the extension

Click Load unpacked and select the:

/extension

folder.

5. Pin Binary Beasts

Pin the extension to your Chrome toolbar.

🎯 Live Demo
🟢 Test 1 — Legitimate Website

Visit:

https://youtube.com

Expected:

🟢 SAFE

Previously analyzed URLs may be served from the local cache.

🔴 Test 2 — Suspicious Website

Visit a suspicious website.

Expected:

🔴 RISK
🚨 Threat Notification

Click the notification.

The Binary Beasts Web App opens with the detected URL already populated in Deep Link Sniper.

Then click:

🔍 Deep Scan

🔍 Test 3 — Manual Deep Scan

Open the Binary Beasts Web App and enter a suspicious URL in Deep Link Sniper.

Click:

🔍 Deep Scan

The system combines:

🛡️ Google Web Risk
🧠 AI analysis
🔎 Domain heuristics
🎯 Threat scoring

to generate the final assessment.

⚙️ System Architecture
🖥️ Chrome Extension
Manifest V3
Background Service Worker
chrome.tabs.onUpdated
Chrome Notifications API
Local Storage Cache
Local Scan History
Popup Dashboard
Automatic URL Monitoring
☁️ Binary Beasts Backend
Node.js
Express
Render
Rate Limiting
Request Validation
URL Analysis
OCR Processing
AI Orchestration
Google Web Risk Integration
🤖 AI & Threat Intelligence
Google Gemini 2.5 Flash
OpenRouter
Google Web Risk API
Tesseract OCR
Jimp Image Processing
📊 Detection Flow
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
✨ Key Features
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
🔒 Privacy

Binary Beasts is designed to minimize extension-side data collection.

The extension:
✅ Stores cache and history locally
✅ Provides a Wipe Memory control
✅ Does not inject scripts into webpage DOMs
✅ Does not store AI provider API keys in the extension
✅ Uses HTTPS for backend communication
Data sent for analysis

The active page URL is sent to the Binary Beasts backend:

https://binary-beasts-imqc.onrender.com

for threat analysis using the backend's AI and threat-intelligence services.

🏆 Why Binary Beasts?

Traditional blacklist-based protection asks:

"Have we seen this URL before?"

Binary Beasts asks:

"Does this URL look dangerous, even if it has never been seen before?"

By combining:

Threat Intelligence + AI Reasoning + URL Heuristics + Real-Time Browser Monitoring

Binary Beasts aims to detect suspicious websites that traditional signature-only systems may miss.

📦 Tech Stack
Extension
HTML
CSS
JavaScript
Chrome Extension APIs
Manifest V3
Backend
Node.js
Express
Multer
Jimp
Tesseract.js
AI
Google Gemini
OpenRouter
Threat Intelligence
Google Web Risk API
Hosting
Render
📸 Visual Proof
🟢 Safe Badge

🔴 Risk Badge

🖥️ Extension Dashboard

🚨 Threat Notification

🗺️ Roadmap
 Real-time URL monitoring
 AI-powered threat analysis
 Google Web Risk integration
 Smart local caching
 Threat notifications
 Deep Link Sniper
 Screenshot OCR
 Notification → Web App Deep Scan workflow
 Security hardening
 Advanced threat-history analytics
 Improved notification actions
 Enhanced phishing campaign correlation
 Chrome Web Store release
👨‍💻 Team Binary Beasts

Engineering intelligent defenses for an AI-driven threat landscape.

🛡️ Binary Beasts AI Shield v2.1.1

AI-powered. Threat-intelligent. Real-time.


### Important

There are **no extra empty code fences** in this version.

Also, the image links are now:

```markdown
![Safe Badge](assets/safe-badge.png)

so GitHub will actually render the images instead of just showing clickable links.

One thing you still need to replace is:

https://github.com/knockout23486/AI-PHISING-DETECTION-EXTENSION
