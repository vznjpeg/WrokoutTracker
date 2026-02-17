// Default settings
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

// Get all toggle checkboxes
const toggles = {
    hideHomeFeed: document.getElementById('hideHomeFeed'),
    hideSidebar: document.getElementById('hideSidebar'),
    hideEndScreenFeed: document.getElementById('hideEndScreenFeed'),
    hideEndScreenCards: document.getElementById('hideEndScreenCards'),
    hideShorts: document.getElementById('hideShorts'),
    hideComments: document.getElementById('hideComments'),
    hideMerch: document.getElementById('hideMerch'),
    hideTrending: document.getElementById('hideTrending'),
    disableAutoplay: document.getElementById('disableAutoplay'),
    disableAnnotations: document.getElementById('disableAnnotations'),
    hideSubscriptions: document.getElementById('hideSubscriptions')
};

const resetBtn = document.getElementById('resetBtn');

// Load settings from storage
function loadSettings() {
    chrome.storage.sync.get(DEFAULT_SETTINGS, (settings) => {
        Object.keys(toggles).forEach(key => {
            toggles[key].checked = settings[key];
        });
    });
}

// Save settings to storage
function saveSettings() {
    const settings = {};
    Object.keys(toggles).forEach(key => {
        settings[key] = toggles[key].checked;
    });
    chrome.storage.sync.set(settings);

    // Notify content scripts to update
    chrome.tabs.query({ url: '*://www.youtube.com/*' }, (tabs) => {
        tabs.forEach(tab => {
            chrome.tabs.sendMessage(tab.id, {
                action: 'updateSettings',
                settings: settings
            }).catch(() => {
                // Tab might not have content script loaded
            });
        });
    });
}

// Add event listeners to all toggles
Object.keys(toggles).forEach(key => {
    toggles[key].addEventListener('change', saveSettings);
});

// Reset button functionality
resetBtn.addEventListener('click', () => {
    Object.keys(toggles).forEach(key => {
        toggles[key].checked = DEFAULT_SETTINGS[key];
    });
    saveSettings();

    // Add a subtle animation
    resetBtn.style.transform = 'rotate(180deg)';
    setTimeout(() => {
        resetBtn.style.transform = 'rotate(0deg)';
    }, 600);
});

// Load settings when popup opens
loadSettings();
