const IGNORED_DOMAINS = [
  'discord.com', 'whatsapp.com', 'slack.com', 'notion.so', 'localhost', '127.0.0.1'
];

// Helper function to maintain a log of the last 3 scans
async function updateHistory(url, status) {
  const data = await chrome.storage.local.get(['scanHistory']);
  let history = data.scanHistory || [];
  
  // Remove duplicate if we scan the same site again, so it moves to the top
  history = history.filter(item => item.url !== url);
  
  // Add the new scan to the front of the list
  history.unshift({ url: url, status: status });
  
  // Keep only the last 3 to keep the UI clean
  if (history.length > 3) history.pop();
  
  await chrome.storage.local.set({ scanHistory: history });
}

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url && tab.url.startsWith('http')) {
    
    const isIgnored = IGNORED_DOMAINS.some(domain => tab.url.includes(domain));
    if (isIgnored) {
      chrome.action.setBadgeText({ text: '', tabId: tabId });
      return; 
    }

    const cacheResult = await chrome.storage.local.get([tab.url]);
    if (cacheResult[tab.url]) {
        const cachedStatus = cacheResult[tab.url];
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
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch('https://binary-beasts-imqc.onrender.com/api/analyze-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: tab.url }),
        signal: controller.signal 
      });

      clearTimeout(timeoutId); 
      const data = await response.json();

      if (data.safetyScore > 50) {
        chrome.action.setBadgeText({ text: 'RISK', tabId: tabId });
        chrome.action.setBadgeBackgroundColor({ color: '#ff4757', tabId: tabId });
        await chrome.storage.local.set({ [tab.url]: 'RISK' });
        updateHistory(tab.url, 'RISK'); // Log it!

        chrome.notifications.create({
          type: 'basic',
          iconUrl: 'icon.png', 
          title: '🚨 THREAT DETECTED',
          message: 'Binary Beasts intercepted a high-risk URL. Proceed with extreme caution!',
          priority: 2
        });
      } else {
        chrome.action.setBadgeText({ text: 'SAFE', tabId: tabId });
        chrome.action.setBadgeBackgroundColor({ color: '#2ed573', tabId: tabId });
        await chrome.storage.local.set({ [tab.url]: 'SAFE' });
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