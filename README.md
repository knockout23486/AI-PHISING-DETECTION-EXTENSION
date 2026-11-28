# Binary Beasts: AI Shield (Chrome Extension)

A **Manifest V3** Chrome extension that analyzes active browser page URLs through a hosted backend service and displays cached phishing-risk verdicts (`SAFE` / `RISK`) directly in the browser toolbar.

---

## Overview

Binary Beasts: AI Shield brings automated phishing-risk checks into the Chrome toolbar. When you browse a webpage, the extension's background service worker queries its backend analysis API and updates the extension badge and popup so you can review a quick risk indicator for the active page.

## Key Features

- **Manifest V3 Extension Architecture:** Uses a Chrome Manifest V3 background service worker and popup UI (`extension/`).
- **Automated URL Risk Analysis:** Communicates with a hosted backend service (`backend/`) to evaluate active page URLs for phishing and spoofed-domain indicators.
- **Local Result Caching:** Caches verdicts locally using normalized URLs to reduce repeated backend requests for the same page.
- **Toolbar Badge Indicators:** Displays live status indicators (such as `SAFE` / `RISK`) on the extension icon and details in the popup.

## Architecture

- **`extension/` (Client):** Manifest V3 Chrome extension containing `manifest.json`, background service worker (`background.js`), popup interface (`popup.js` / HTML), and caching logic.
- **`backend/` (API Service):** Node.js/Express backend (`server.js`) that receives URL analysis requests and coordinates AI/threat evaluation.
- **`assets/`:** Extension icons and static visual assets.

## Project Structure

```text
AI-PHISING-DETECTION-EXTENSION/
├── extension/           # Manifest V3 Chrome extension source (load unpacked in Chrome)
├── backend/             # Backend API server for URL analysis
├── assets/              # Icons and static assets
├── .gitignore
└── README.md
```

## Installation & Testing (Load Unpacked in Chrome)

1. **Clone the repository:**
   ```bash
   git clone https://github.com/knockout23486/AI-PHISING-DETECTION-EXTENSION.git
   cd AI-PHISING-DETECTION-EXTENSION
   ```
2. Open Google Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** using the toggle in the top-right corner.
4. Click **Load unpacked** and select the `extension/` folder inside the cloned repository.
5. Pin **Binary Beasts: AI Shield** to your Chrome toolbar and visit a webpage to test the badge and popup verdict.

### Running the Backend Locally (Optional)

If you want to run the backend locally instead of pointing to a hosted endpoint:
1. `cd backend`
2. `npm install`
3. Configure any required environment variables referenced in `backend/server.js` in a local `.env` file (never commit secrets).
4. Start the server (`npm start` or `node server.js`) and update the backend API URL in `extension/background.js` for local testing.

## Privacy, Data Transmission & Permissions

### Actual Data Transmission Behavior
- **Full Active URL Sent to Backend:** The current `extension/background.js` implementation transmits the **complete active page URL**—including **query parameters** (`?key=value`) and **URL fragments** (`#section`)—to the hosted backend for analysis.
- **Local Cache Normalization vs. Network Transmission:** Although the extension normalizes URLs by removing query parameters and fragments when storing verdicts in **local cache**, this normalization applies to local storage only and does **not** strip query parameters or fragments before sending the request to the backend.
- **Privacy Implication:** Because full URLs are transmitted externally, query parameters that contain **session identifiers, password-reset tokens, OAuth codes, search queries, or private links** may be sent to the backend service. **Do not use this prototype on sensitive authenticated dashboards, banking sites, or confidential internal portals** unless you audit and restrict URL transmission first.

### Manifest Permissions
Before installing or deploying, review `extension/manifest.json` to verify all requested Chrome permissions (such as `tabs`, `activeTab`, `storage`, `notifications`, and `host_permissions` matching the backend/inspected origins) so you understand exactly what browser APIs the extension can access.

## Security Limitations & Ethical Usage

- **Assistive Prototype Only:** Verdict badges (`SAFE` / `RISK`) are probabilistic signals and can produce false positives or false negatives. Do not treat them as a substitute for Chrome Safe Browsing or endpoint security tools.
- **External Dependency:** Detection depends on backend uptime, network availability, and third-party AI/threat API quotas.
- **Authorized Use:** Intended solely for educational cybersecurity testing and defensive browsing awareness on devices you own or are authorized to test.

## Contributing

Contributions to improve privacy (such as stripping query parameters and fragments before backend transmission), refine caching, or harden Manifest V3 permissions are welcome via issues and pull requests.
