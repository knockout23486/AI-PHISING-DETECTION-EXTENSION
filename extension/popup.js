document.addEventListener('DOMContentLoaded', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const resBox = document.getElementById('resBox');
  const statusText = document.getElementById('statusText');
  const historyBox = document.getElementById('historyBox');
  const url = tab.url;

  // ✅ EXT-01: Escapes untrusted text before it can be interpreted as HTML.
  // Used for data.explanation, which is AI-generated and partially derived
  // from the URL being scanned — an attacker-influenced value that must
  // never be injected into innerHTML unescaped.
  function escapeHTML(str) {
    if (!str) return '';
    return String(str).replace(/[&<>"']/g, tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[tag]));
  }

  // ✅ FIX EXT-05: same validation as background.js — a missing, non-numeric,
  // or out-of-range safetyScore must never be silently treated as SAFE.
  function isValidSafetyScore(score) {
    return typeof score === 'number' && Number.isFinite(score) && score >= 0 && score <= 100;
  }

  // ✅ FIX EXT-04: same normalization as background.js — strips the query
  // string and fragment before a URL is used as a chrome.storage.local
  // cache key or written into scanHistory, since those can carry sensitive
  // tokens (password-reset links, OAuth codes, session IDs). Origin +
  // pathname are preserved so different pages on the same hostname remain
  // distinct entries. The backend fetch() below still sends the full,
  // unmodified URL — only local storage is affected.
  function normalizeUrlForStorage(u) {
    try {
      const parsed = new URL(u);
      return parsed.origin + parsed.pathname;
    } catch (e) {
      return u;
    }
  }

  // ✅ FIX EXT-04: computed once, reused for every chrome.storage.local
  // read/write below.
  const cacheKey = normalizeUrlForStorage(url);

  // --- FEATURE 1: INSTANT CACHE LOAD ---
  const cacheResult = await chrome.storage.local.get([cacheKey]);
  if (cacheResult[cacheKey]) {
    resBox.style.display = 'block';
    if (cacheResult[cacheKey] === 'SAFE') {
      resBox.style.border = "1px solid #2ed573";
      resBox.style.backgroundColor = "rgba(46, 213, 115, 0.1)";
      statusText.innerHTML = `<b style="color: #2ed573; font-size: 14px;">✅ VERIFIED SAFE (Cached)</b><br><span style="color: #94a3b8; font-size: 11px;">Loaded from Binary Beasts Memory</span>`;
    } else if (cacheResult[cacheKey] === 'RISK') {
      resBox.style.border = "1px solid #ff4757";
      resBox.style.backgroundColor = "rgba(255, 71, 87, 0.1)";
      statusText.innerHTML = `<b style="color: #ff4757; font-size: 14px;">🚨 THREAT DETECTED (Cached)</b><br><span style="color: #94a3b8; font-size: 11px;">Loaded from Binary Beasts Memory</span>`;
    }
  }

  // --- FEATURE 2: LOAD RECENT HISTORY ---
  // ✅ FIX EXT-02: rebuilt to use document.createElement()/textContent()/
  // appendChild() instead of innerHTML string concatenation. No URL-derived
  // or stored value is ever inserted as markup — textContent always renders
  // its argument as literal text, so this is safe regardless of what
  // characters (HTML, punycode, Unicode, quotes) appear in a hostname.
  const loadHistory = async () => {
    const historyData = await chrome.storage.local.get(['scanHistory']);
    const history = historyData.scanHistory || [];

    // Clear existing content via DOM removal rather than innerHTML = ''.
    while (historyBox.firstChild) {
      historyBox.removeChild(historyBox.firstChild);
    }

    if (history.length === 0) {
      const emptyMsg = document.createElement('div');
      emptyMsg.style.cssText = "color: #64748b; font-size: 12px; text-align: center; padding: 10px; font-style: italic;";
      emptyMsg.textContent = 'No recent scans on record.';
      historyBox.appendChild(emptyMsg);
      return;
    }

    history.forEach(item => {
      // Falls back to the raw stored value if it can't be parsed as a URL
      // (e.g. a malformed/legacy entry already in storage), instead of
      // throwing and breaking the entire history panel.
      let cleanUrl;
      try {
        cleanUrl = new URL(item.url).hostname.replace('www.', '');
      } catch (e) {
        cleanUrl = String(item.url || 'Unknown');
      }

      const isSafe = item.status === 'SAFE';
      const color = isSafe ? '#2ed573' : '#ff4757';
      const icon = isSafe ? '✅' : '🚨';

      const row = document.createElement('div');
      row.style.cssText = "display: flex; justify-content: space-between; align-items: center; background: rgba(30, 41, 59, 0.5); padding: 10px 14px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.05);";

      const urlSpan = document.createElement('span');
      urlSpan.style.cssText = "font-size: 13px; color: #e2e8f0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 200px;";
      urlSpan.textContent = cleanUrl;

      const statusSpan = document.createElement('span');
      statusSpan.style.cssText = "font-size: 12px; font-weight: bold; color: " + color + ";";
      statusSpan.textContent = icon + ' ' + item.status;

      row.appendChild(urlSpan);
      row.appendChild(statusSpan);
      historyBox.appendChild(row);
    });
  };
  
  // Call it immediately when popup opens
  loadHistory();

  // --- FEATURE 3: WIPE MEMORY BUTTON ---
  document.getElementById('clearCache').addEventListener('click', async () => {
    // 1. Wipe Chrome's Local Storage completely
    await chrome.storage.local.clear();
    
    // 2. Clear the History UI
    historyBox.innerHTML = `<div style="color: #2ed573; font-size: 12px; text-align: center; padding: 10px; font-weight: bold;">Memory Wiped Successfully. 🗑️</div>`;
    
    // 3. Hide the main status box if it was showing a cached result
    if (statusText.innerHTML.includes('(Cached)')) {
      resBox.style.display = 'none';
      statusText.innerHTML = '';
    }
  });

  // --- FEATURE 4: THE "SNIPE" BUTTON ---
  document.getElementById('scanUrl').addEventListener('click', async () => {
    resBox.style.display = 'block';
    resBox.style.border = "1px solid #475569";
    resBox.style.backgroundColor = "rgba(30, 41, 59, 0.8)";
    statusText.innerHTML = "⏳ <i style='color: #94a3b8;'>Analyzing Infrastructure...</i>";

    // ✅ FIX (CORS/EXT): special pages have no scannable URL — show a clear
    // message instead of sending an empty body and getting a 400 back.
    if (!url || url.startsWith('chrome://') || url.startsWith('edge://') || url.startsWith('about:') || url.startsWith('devtools://')) {
      statusText.innerHTML = `<b style="color: #60a5fa; font-size: 13px;">🔒 Cannot scan this page type (${escapeHTML(url || 'no URL')}).</b>`;
      resBox.style.border = "1px solid #3b82f6";
      resBox.style.backgroundColor = "rgba(59, 130, 246, 0.1)";
      return;
    }

    if (url.includes('localhost') || url.includes('127.0.0.1')) {
      statusText.innerHTML = `<b style="color: #60a5fa; font-size: 14px;">🛠️ DEV ENVIRONMENT</b><br><span style="color: #e2e8f0; font-size: 12px;">Binary Beasts Shield is in Developer Mode.</span>`;
      resBox.style.border = "1px solid #3b82f6";
      resBox.style.backgroundColor = "rgba(59, 130, 246, 0.1)";
      return;
    }

    // ✅ FIX (CORS/EXT): 45s timeout so the popup can't hang forever — the
    // backend's Gemini → OpenRouter → OpenRouter fallback chain can take
    // up to ~35s worst case.
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 45000);

    try {
      const response = await fetch('https://binary-beasts-imqc.onrender.com/api/analyze-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url }),
        signal: controller.signal
      });

      // ✅ FIX (CORS/EXT): surface the REAL server error (403 CORS, 429 rate
      // limit, 400 bad URL, 500 crash...) instead of the misleading
      // "invalid response" message that hid the root cause before.
      if (!response.ok) {
        let serverMsg = `Server responded with HTTP ${response.status}`;
        try {
          const errData = await response.json();
          if (errData && errData.error) serverMsg = errData.error;
        } catch (e) { /* non-JSON error body */ }
        statusText.innerHTML = `<b style="color: #f59e0b; font-size: 14px;">⚠️ SCAN ERROR</b><br><span style="color: #e2e8f0; font-size: 12px;">${escapeHTML(serverMsg)}</span>`;
        resBox.style.border = "1px solid #f59e0b";
        resBox.style.backgroundColor = "rgba(245, 158, 11, 0.1)";
        return;
      }

      const data = await response.json();

      // ✅ FIX EXT-05: reject malformed/missing safetyScore BEFORE it can be
      // compared. `data.safetyScore > 50` on an invalid value (missing, a
      // string, null, NaN) evaluates to false — silently becoming a SAFE
      // verdict for a response we couldn't actually trust.
      if (!isValidSafetyScore(data.safetyScore)) {
        statusText.innerHTML = `<b style="color: #f59e0b; font-size: 14px;">⚠️ SCAN ERROR</b><br><span style="color: #e2e8f0; font-size: 12px;">Received an invalid response from the server. Unable to verify this URL — treat with caution.</span>`;
        resBox.style.border = "1px solid #f59e0b";
        resBox.style.backgroundColor = "rgba(245, 158, 11, 0.1)";
        // Deliberately do NOT cache or write to history — same reasoning as
        // background.js — so a malformed response isn't remembered as a
        // real SAFE/RISK verdict for this URL.
        return;
      }

      // 🛠️ FIX APPLIED: Set the final status based on the AI score
      const finalStatus = data.safetyScore > 50 ? 'RISK' : 'SAFE';

      // Update the main UI banner
      if (finalStatus === 'RISK') {
        statusText.innerHTML = `<b style="color: #ff4757; font-size: 14px;">🚨 THREAT DETECTED</b><br><span style="color: #e2e8f0; font-size: 12px;">${escapeHTML(data.explanation)}</span>`;
        resBox.style.border = "1px solid #ff4757";
        resBox.style.backgroundColor = "rgba(255, 71, 87, 0.1)";
      } else {
        statusText.innerHTML = `<b style="color: #2ed573; font-size: 14px;">✅ VERIFIED SAFE</b><br><span style="color: #e2e8f0; font-size: 12px;">No semantic deception patterns found on this host.</span>`;
        resBox.style.border = "1px solid #2ed573";
        resBox.style.backgroundColor = "rgba(46, 213, 115, 0.1)";
      }

      // 🛠️ FIX APPLIED: Save the specific URL cache AND the global History Array
      await chrome.storage.local.set({ [cacheKey]: finalStatus });

      const hData = await chrome.storage.local.get(['scanHistory']);
      let hist = hData.scanHistory || [];
      
      // Remove it if it's already in the list, then add it to the top
      hist = hist.filter(item => item.url !== cacheKey);
      hist.unshift({ url: cacheKey, status: finalStatus });
      
      // Keep only the last 3 items to maintain a clean UI
      if (hist.length > 3) hist.pop();
      await chrome.storage.local.set({ scanHistory: hist });
      
      // Refresh the history log so the newly sniped URL shows up immediately!
      loadHistory(); 
      
    } catch (err) {
      clearTimeout(timeoutId);
      statusText.innerHTML = `<b style="color: #ff4757; font-size: 13px;">❌ ${err.name === 'AbortError' ? 'Scan timed out (server took too long).' : 'Connection failed. Ensure Render is awake.'}</b>`;
    }
  });
});
