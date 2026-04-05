// VideoFlow Pro — background.js (Service Worker)
// Opens the Chrome Side Panel when the toolbar icon is clicked.

chrome.action.onClicked.addListener(async (tab) => {
  await chrome.sidePanel.open({ tabId: tab.id });
});

// Enable the side panel for all URLs by default
chrome.runtime.onInstalled.addListener(async (details) => {
  await chrome.sidePanel.setOptions({
    enabled: true,
    path: 'sidepanel.html'
  });

  // Seed default data on first install
  if (details.reason === 'install') {
    const existing = await chrome.storage.local.get(['prompts', 'templates', 'settings', 'projects']);
    if (!existing.prompts) {
      // Signal the side panel to seed defaults on first open
      await chrome.storage.local.set({ _firstRun: true });
    }
  }
});

// Handle keyboard command: copy last used prompt
chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'copy_last_prompt') {
    const data = await chrome.storage.local.get('prompts');
    const prompts = data.prompts || [];
    const lastUsed = prompts
      .filter(p => p.lastUsed)
      .sort((a, b) => new Date(b.lastUsed) - new Date(a.lastUsed))[0];

    if (lastUsed) {
      // Can't write clipboard directly from background; notify side panel
      chrome.runtime.sendMessage({ type: 'COPY_PROMPT', promptId: lastUsed.id }).catch(() => {});
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon48.png',
        title: 'VideoFlow Pro',
        message: `Prompt ready: "${lastUsed.name}"`
      });
    }
  }

  if (command === 'new_project') {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab) {
      await chrome.sidePanel.open({ tabId: tab.id });
      // Signal to open new project modal
      setTimeout(() => {
        chrome.runtime.sendMessage({ type: 'OPEN_NEW_PROJECT' }).catch(() => {});
      }, 600);
    }
  }
});

// Notification click: focus Chrome
chrome.notifications.onClicked.addListener(() => {
  chrome.windows.getCurrent(w => chrome.windows.update(w.id, { focused: true }));
});
