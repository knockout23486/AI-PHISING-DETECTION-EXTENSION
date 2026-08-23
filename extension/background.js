const IGNORED_DOMAINS = [
  'discord.com', 'whatsapp.com', 'slack.com', 'notion.so', 'localhost', '127.0.0.1'
];

// ✅ FEATURE (high-risk notification -> web app): maps each notification's
// own auto-generated ID to the URL that triggered it. Deliberately NOT a
// single shared variable (e.g. `let lastRiskUrl`) — two high-risk
// detections arriving close together on different tabs would silently
// overwrite each other's URL with a shared variable. Each notification
// gets its own entry, so clicking notification A always opens URL A even
// if notification B was created afterward.
const highRiskUrlByNotificationId = new Map();

// ✅ FIX EXT-03: hostname-based whitelist matching instead of substring
// matching. The previous `tab.url.includes(domain)` check let any URL
// containing a trusted domain string ANYWHERE — a query parameter, path
// segment, or an attacker-registered subdomain like
// discord.com.attacker.com — silently bypass scanning entirely. This parses
// the actual hostname and only matches an exact hostname or a genuine
// subdomain of a trusted domain.
function isIgnoredDomain(url) {
  let hostname;
  try {
    hostname = new URL(url).hostname;
  } catch (e) {
    // Malformed URL: fail safe by treating it as NOT trusted, so it still
    // gets scanned rather than silently skipped.
    return false;
  }
  return IGNORED_DOMAINS.some(domain => hostname === domain || hostname.endsWith('.' + domain));
}

// ✅ FIX EXT-05: strict validation for the backend's safetyScore field.
// `data.safetyScore > 50` previously trusted this value implicitly — a
// missing field, a non-numeric type (e.g. a string), NaN, or an
// out-of-range value would all silently evaluate as "not greater than 50",
// i.e. SAFE. This validates the value is an actual finite number within the
// documented 0-100 range before it's trusted at all.
function isValidSafetyScore(score) {
  return typeof score === 'number' && Number.isFinite(score) && score >= 0 && score <= 100;
}

// ✅ FIX EXT-04: normalize a URL before it's persisted to chrome.storage.local
// (cache keys and history entries) — strips the query string and fragment,
// which can carry sensitive tokens (password-reset links, OAuth codes,
// session IDs), while preserving origin + pathname so different pages on
// the same hostname remain distinct cache/history entries. This does NOT
// affect what's sent to the backend — fetch() calls continue to use the
// full, unmodified URL.
function normalizeUrlForStorage(url) {
  try {
    const parsed = new URL(url);
    return parsed.origin + parsed.pathname;
  } catch (e) {
    // Malformed URL: fall back to the raw string rather than throwing.
    // Should not occur in practice since callers only pass tab.url, which
    // the browser has already validated.
    return url;
  }
}

// Helper function to maintain a log of the last 3 scans
async function updateHistory(url, status) {
  // ✅ FIX EXT-04: normalize before persisting to scanHistory.
  const normalizedUrl = normalizeUrlForStorage(url);

  const data = await chrome.storage.local.get(['scanHistory']);
  let history = data.scanHistory || [];
  
  // Remove duplicate if we scan the same site again, so it moves to the top
  history = history.filter(item => item.url !== normalizedUrl);
  
  // Add the new scan to the front of the list
  history.unshift({ url: normalizedUrl, status: status });
  
  // Keep only the last 3 to keep the UI clean
  if (history.length > 3) history.pop();
  
  await chrome.storage.local.set({ scanHistory: history });
}

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url && tab.url.startsWith('http')) {
    
    const isIgnored = isIgnoredDomain(tab.url);
    if (isIgnored) {
      chrome.action.setBadgeText({ text: '', tabId: tabId });
      return; 
    }

    // ✅ FIX EXT-04: normalize once and reuse for every storage read/write
    // below. The backend request further down still uses the full, raw
    // tab.url — only the local cache key is normalized.
    const cacheKey = normalizeUrlForStorage(tab.url);

    const cacheResult = await chrome.storage.local.get([cacheKey]);
    if (cacheResult[cacheKey]) {
        const cachedStatus = cacheResult[cacheKey];
        if (cachedStatus === 'SAFE') {
            chrome.action.setBadgeText({ text: 'SAFE', tabId: tabId });
            chrome.action.setBadgeBackgroundColor({ color: '#2ed573', tabId: tabId });
        } else if (cachedStatus === 'RISK') {
            chrome.action.setBadgeText({ text: 'RISK', tabId: tabId });
            chrome.action.setBadgeBackgroundColor({ color: '#ff4757', tabId: tabId });
        }
        // Update history even if loaded from cache!
        updateHistory(tab.url, cachedStatus);
        return; 
    }

    chrome.action.setBadgeText({ text: '...', tabId: tabId });
    chrome.action.setBadgeBackgroundColor({ color: '#64748b', tabId: tabId });

    const controller = new AbortController();
    // ✅ FIX (CORS/EXT): the server's Gemini → OpenRouter → OpenRouter
    // fallback chain can take up to ~35s worst case; 10s was aborting
    // before the server could succeed → constant SKIP badges.
    const timeoutId = setTimeout(() => controller.abort(), 45000);

    try {
      const response = await fetch('https://binary-beasts-imqc.onrender.com/api/analyze-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: tab.url }),
        signal: controller.signal 
      });

      clearTimeout(timeoutId); 

      // ✅ FIX (CORS/EXT): handle server errors (403 CORS, 429 rate limit,
      // 400, 500) explicitly so the badge reflects the real reason instead
      // of falling into the misleading "invalid safetyScore" branch.
      if (!response.ok) {
        let reason = 'HTTP ' + response.status;
        try {
          const errData = await response.json();
          if (errData && errData.error) reason = errData.error;
        } catch (e) { /* non-JSON error body */ }
        console.warn('Binary Beasts: server rejected scan ->', reason);
        chrome.action.setBadgeText({ text: 'ERR', tabId: tabId });
        chrome.action.setBadgeBackgroundColor({ color: '#ff4757', tabId: tabId });
        return;
      }

      const data = await response.json();

      // ✅ FIX EXT-05: reject malformed/missing safetyScore BEFORE it can be
      // compared. Without this check, `data.safetyScore > 50` on an invalid
      // value (missing, a string, null, NaN) evaluates to false — silently
      // becoming a SAFE verdict for a response we couldn't actually trust.
      if (!isValidSafetyScore(data.safetyScore)) {
        console.warn('Binary Beasts: invalid safetyScore in response, refusing to classify as SAFE.', data.safetyScore);
        chrome.action.setBadgeText({ text: 'ERR', tabId: tabId });
        chrome.action.setBadgeBackgroundColor({ color: '#ff4757', tabId: tabId });
        // Deliberately do NOT cache or log to history here — same as the
        // existing catch() error paths below — so a malformed response
        // isn't remembered as a real SAFE/RISK verdict for this URL.
        return;
      }

      if (data.safetyScore > 50) {
        chrome.action.setBadgeText({ text: 'RISK', tabId: tabId });
        chrome.action.setBadgeBackgroundColor({ color: '#ff4757', tabId: tabId });
        await chrome.storage.local.set({ [cacheKey]: 'RISK' });
        updateHistory(tab.url, 'RISK'); // Log it!

        // ✅ FEATURE: capture this notification's own auto-generated ID
        // (chrome.notifications.create resolves with it) and record which
        // URL it belongs to, so a later click on THIS notification can be
        // mapped back to the exact URL — not whatever the most recent scan
        // happened to be.
        const notificationId = await chrome.notifications.create({
          type: 'basic',
          iconUrl: 'icon.png', 
          title: '🚨 THREAT DETECTED',
          message: 'Binary Beasts intercepted a high-risk URL. Proceed with extreme caution!',
          priority: 2
        });
        highRiskUrlByNotificationId.set(notificationId, tab.url);
      } else {
        chrome.action.setBadgeText({ text: 'SAFE', tabId: tabId });
        chrome.action.setBadgeBackgroundColor({ color: '#2ed573', tabId: tabId });
        await chrome.storage.local.set({ [cacheKey]: 'SAFE' });
        updateHistory(tab.url, 'SAFE'); // Log it!
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        chrome.action.setBadgeText({ text: 'SKIP', tabId: tabId });
        chrome.action.setBadgeBackgroundColor({ color: '#f59e0b', tabId: tabId }); 
      } else {
        chrome.action.setBadgeText({ text: 'ERR', tabId: tabId });
        chrome.action.setBadgeBackgroundColor({ color: '#ff4757', tabId: tabId });
      }
    }
  }
});

// ✅ FEATURE: clicking a high-risk notification opens the Binary Beasts web
// app's Deep Link Sniper, pre-filled with the URL that triggered THAT
// specific notification — looked up via the Map above, never a single
// shared variable, so concurrent notifications from different tabs can't
// get mixed up. This does NOT call /api/analyze-link a second time from
// the extension — the web app tab is opened with a query parameter only;
// the user must still click Deep Scan themselves.
chrome.notifications.onClicked.addListener((notificationId) => {
  const riskyUrl = highRiskUrlByNotificationId.get(notificationId);
  if (!riskyUrl) {
    // Unknown/expired notification ID (e.g. already cleaned up by
    // onClosed below, or from a previous service-worker lifetime) —
    // nothing safe to open, so do nothing rather than guessing.
    return;
  }

  const webAppUrl = 'https://binary-beasts-imqc.onrender.com/?url=' + encodeURIComponent(riskyUrl);
  chrome.tabs.create({ url: webAppUrl });

  highRiskUrlByNotificationId.delete(notificationId);
  chrome.notifications.clear(notificationId);
});

// ✅ FEATURE: clean up the mapping if a notification is dismissed or times
// out without being clicked, so the Map doesn't grow unboundedly over a
// long browsing session.
chrome.notifications.onClosed.addListener((notificationId) => {
  highRiskUrlByNotificationId.delete(notificationId);
});
