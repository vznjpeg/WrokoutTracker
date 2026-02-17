// Initialize extension with default settings
chrome.runtime.onInstalled.addListener(() => {
    const DEFAULT_SETTINGS = {
        hideHomeFeed: false,
        hideSidebar: false,
        hideEndScreenFeed: false,
        hideEndScreenCards: false,
        hideShorts: false,
        hideComments: false,
        hideMerch: false,
        hideTrending: false,
        disableAutoplay: false,
        disableAnnotations: false,
        hideSubscriptions: false
    };

    chrome.storage.sync.get(DEFAULT_SETTINGS, (settings) => {
        // Only set if settings don't exist
        const keysToSet = {};
        let hasNewSettings = false;

        Object.keys(DEFAULT_SETTINGS).forEach(key => {
            if (!(key in settings)) {
                keysToSet[key] = DEFAULT_SETTINGS[key];
                hasNewSettings = true;
            }
        });

        if (hasNewSettings) {
            chrome.storage.sync.set(keysToSet);
        }
    });

    console.log('YouTube Distraction Blocker installed successfully!');
});

// Listen for tab updates
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url && tab.url.includes('youtube.com')) {
        // Content script will load automatically based on manifest
    }
});
