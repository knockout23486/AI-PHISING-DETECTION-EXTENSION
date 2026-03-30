document.addEventListener('DOMContentLoaded', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const resBox = document.getElementById('resBox');
  const statusText = document.getElementById('statusText');
  const historyBox = document.getElementById('historyBox');
  const url = tab.url;

  // --- FEATURE 1: INSTANT CACHE LOAD ---
  const cacheResult = await chrome.storage.local.get([url]);
  if (cacheResult[url]) {
    resBox.style.display = 'block';
    if (cacheResult[url] === 'SAFE') {
      resBox.style.border = "1px solid #2ed573";
      resBox.style.backgroundColor = "rgba(46, 213, 115, 0.1)";
      statusText.innerHTML = `<b style="color: #2ed573; font-size: 14px;">✅ VERIFIED SAFE (Cached)</b><br><span style="color: #94a3b8; font-size: 11px;">Loaded from Binary Beasts Memory</span>`;
    } else if (cacheResult[url] === 'RISK') {
      resBox.style.border = "1px solid #ff4757";
      resBox.style.backgroundColor = "rgba(255, 71, 87, 0.1)";
      statusText.innerHTML = `<b style="color: #ff4757; font-size: 14px;">🚨 THREAT DETECTED (Cached)</b><br><span style="color: #94a3b8; font-size: 11px;">Loaded from Binary Beasts Memory</span>`;
    }
  }

  // --- FEATURE 2: LOAD RECENT HISTORY ---
  const loadHistory = async () => {
    const historyData = await chrome.storage.local.get(['scanHistory']);
    const history = historyData.scanHistory || [];
    
    if (history.length === 0) {
      historyBox.innerHTML = `<div style="color: #64748b; font-size: 12px; text-align: center; padding: 10px; font-style: italic;">No recent scans on record.</div>`;
    } else {
      historyBox.innerHTML = ''; 
      history.forEach(item => {
        const cleanUrl = new URL(item.url).hostname.replace('www.', '');
        const color = item.status === 'SAFE' ? '#2ed573' : '#ff4757';
        const icon = item.status === 'SAFE' ? '✅' : '🚨';
        
        historyBox.innerHTML += `
          <div style="display: flex; justify-content: space-between; align-items: center; background: rgba(30, 41, 59, 0.5); padding: 10px 14px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.05);">
            <span style="font-size: 13px; color: #e2e8f0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 200px;">${cleanUrl}</span>
            <span style="font-size: 12px; font-weight: bold; color: ${color};">${icon} ${item.status}</span>
          </div>
        `;
      });
    }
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

    if (url.includes('localhost') || url.includes('127.0.0.1')) {
      statusText.innerHTML = `<b style="color: #60a5fa; font-size: 14px;">🛠️ DEV ENVIRONMENT</b><br><span style="color: #e2e8f0; font-size: 12px;">Binary Beasts Shield is in Developer Mode.</span>`;
      resBox.style.border = "1px solid #3b82f6";
      resBox.style.backgroundColor = "rgba(59, 130, 246, 0.1)";
      return;
    }

    try {
      const response = await fetch('https://binary-beasts-imqc.onrender.com/api/analyze-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url })
      });

      const data = await response.json();
      
      // 🛠️ FIX APPLIED: Set the final status based on the AI score
      const finalStatus = data.safetyScore > 50 ? 'RISK' : 'SAFE';

      // Update the main UI banner
      if (finalStatus === 'RISK') {
        statusText.innerHTML = `<b style="color: #ff4757; font-size: 14px;">🚨 THREAT DETECTED</b><br><span style="color: #e2e8f0; font-size: 12px;">${data.explanation}</span>`;
        resBox.style.border = "1px solid #ff4757";
        resBox.style.backgroundColor = "rgba(255, 71, 87, 0.1)";
      } else {
        statusText.innerHTML = `<b style="color: #2ed573; font-size: 14px;">✅ VERIFIED SAFE</b><br><span style="color: #e2e8f0; font-size: 12px;">No semantic deception patterns found on this host.</span>`;
        resBox.style.border = "1px solid #2ed573";
        resBox.style.backgroundColor = "rgba(46, 213, 115, 0.1)";
      }

      // 🛠️ FIX APPLIED: Save the specific URL cache AND the global History Array
      await chrome.storage.local.set({ [url]: finalStatus });

      const hData = await chrome.storage.local.get(['scanHistory']);
      let hist = hData.scanHistory || [];
      
      // Remove it if it's already in the list, then add it to the top
      hist = hist.filter(item => item.url !== url);
      hist.unshift({ url: url, status: finalStatus });
      
      // Keep only the last 3 items to maintain a clean UI
      if (hist.length > 3) hist.pop();
      await chrome.storage.local.set({ scanHistory: hist });
      
      // Refresh the history log so the newly sniped URL shows up immediately!
      loadHistory(); 
      
    } catch (err) {
      statusText.innerHTML = "<b style='color: #ff4757; font-size: 13px;'>❌ Connection failed. Ensure Render is awake.</b>";
    }
  });
});