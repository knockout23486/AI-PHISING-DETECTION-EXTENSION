> 🚨 **Live Demo Ready** | ⚡ **Real-Time Detection** | 🧠 **AI-Powered**

# 🛡️ Binary Beasts: AI Shield v2.1.0
**Detecting AI-powered phishing before it fools you.**

A Manifest V3 Chrome Extension that uses a hybrid AI pipeline + threat intelligence to detect zero-day phishing, spoofed domains, and semantic deception in real time.

---

### ⚡ What Makes This Different?
Traditional security tools rely on static blacklists → they fail against new (zero-day) attacks. Binary Beasts AI Shield goes beyond signatures:

* **🧠 Understands Intent:** Detects semantic deception, urgency, and impersonation — not just URLs.
* **⚡ Real-Time Protection:** Automatically scans every tab you open.
* **💾 0ms Smart Caching:** Previously scanned sites load instantly.
* **🚨 Live Threat Alerts:** Badge indicators + instant notifications.
* **🔒 Privacy-First by Design:** No external tracking. Full local control.

---

### 🚀 How to Install & Test (For Judges)

**1. Install the Extension**
* Download or clone this repository
* Open Chrome → `chrome://extensions/`
* Enable **Developer Mode** (top right)
* Click **Load Unpacked** → select the `/extension` folder
* 📌 **Pin** the extension to your toolbar


👉 **After installation:** Open any website → badge shows: `🟢 SAFE` | `🔴 RISK` | `...` (Scanning)
**Note:** On your very first scan, please allow ~50s for the Render backend to "wake up." Every scan after that will be near-instant!

**2. See It In Action**
* Click the extension icon
* Press “Scan Current URL”
* View real-time results + recent scan history

---

### 🎯 Live Demo Tests (The "Aha!" Moments)

**🟢 Test 1: Legitimate Site**
* **Visit:** `https://youtube.com`
* **Expected:** * Badge → 🟢 SAFE
  * Instant (or cached) response
  * Added to recent activity

**🔴 Test 2: Suspicious Hosting Pattern**
* **Visit:** `https://fitgirl-repacks.site/popular-repacks/`
* **Expected:** * Badge → 🔴 RISK
  * 🚨 Notification: Threat Detected
  * AI flags suspicious structure + deceptive signals

**🔴 Test 3: Institutional Spoofing**
* **Visit:** `https://centralbank.bank.in/en`
* **Expected:** * Badge → 🔴 RISK
  * Detects brand impersonation pattern
  * Flags lack of authentic institutional identity

---

### ⚙️ How It Works

> User opens a website
> ↓
> Extension intercepts URL
> ↓
> Checks local cache (instant if known)
> ↓
> If new → sends to backend API
> ↓
> AI analyzes: Domain patterns | Semantic deception | Brand impersonation
> ↓
> Returns safety score
> ↓
> Extension displays: `🟢 SAFE` | `🔴 RISK` | `⚠️ SKIP` | `❌ ERR`

---

### 🧠 System Architecture

**🖥️ Frontend (Chrome Extension)**
* Manifest V3 Service Worker
* Real-time tab monitoring (`chrome.tabs.onUpdated`)
* Badge-based risk visualization
* Interactive popup dashboard
* Local storage caching (0ms repeat scans)

**☁️ Backend (Node.js + Express on Render)**
* Endpoint: `/api/analyze-link`
* Real-time URL processing
* Rate limiting + request control
* AI orchestration + fallback handling

**🤖 AI Decision Pipeline (3-Tier Waterfall)**
1. **Primary: Gemini 2.5 Flash** → Deep semantic reasoning
2. **Fallback: DeepSeek** → Fast, reliable validation
3. **Redundancy: Llama 3.1** → Ensures uptime under failures

**🛡️ Threat Intelligence Layer**
* **Google Web Risk API** → Detects known malicious URLs
* ✅ Combined with AI → enables true zero-day phishing detection

---

### ✨ Key Features
* ⚡ Real-time URL scanning (auto + manual)
* 🧠 AI-powered phishing detection (beyond blacklists)
* 💾 Smart caching (instant repeat results)
* 📊 Recent scan history in popup UI
* 🧹 One-click memory wipe
* 🚨 Live threat notifications
* ⏱️ Graceful timeout handling (SKIP state)

---

### 🔒 Privacy First
Built with a Data Sovereignty model:
* ❌ No browsing data stored externally
* 🌐 Only active URL is analyzed
* 💾 All data stored locally (Chrome storage)
* 🧹 “Wipe Memory” = instant full reset

---

### 🏆 Why This Wins
* 🧠 Solves a real modern threat (AI-generated phishing)
* 🛡️ Combines AI + verified threat intelligence
* ⚡ Delivers instant, frictionless UX
* 🔄 Built with multi-model resilience
* ✅ Fully functional end-to-end deployed system

---

### 📦 Tech Stack
* **Frontend:** HTML, CSS, JavaScript, Chrome Extension API (Manifest V3)
* **Backend:** Node.js, Express
* **Processing:** Multer, Jimp (OCR preprocessing)
* **AI Models:** Gemini 2.5 Flash, DeepSeek Chat, Llama 3.1
* **APIs:** Google Web Risk API, OpenRouter
* **Hosting:** Render

---

### 🖼️ Visual Proof (The Shield in Action)

**1. Real-Time Badge Scanning**
![Safe Badge](assets/safe-badge.png)
![Risk Badge](assets/risk-badge.png)

**2. Dashboard UI**
![Popup UI Dashboard](assets/popup-ui.png)

**3. Threat Detection Alert**
![Threat Alert Notification](assets/threat-alert.png)

---
*👨‍💻 **Team Binary Beasts** — Engineering intelligent defenses for an AI-driven threat landscape.*
