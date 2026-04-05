// VideoFlow Pro — popup.js
// Small launcher popup (200x80px) — keyboard shortcuts reference

document.getElementById('openPanelBtn').addEventListener('click', async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab) {
      await chrome.sidePanel.open({ tabId: tab.id });
      window.close();
    }
  } catch (err) {
    console.error('VideoFlow Pro: could not open side panel', err);
  }
});
