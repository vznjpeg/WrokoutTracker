// Store current settings
let settings = {};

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

// Create style element for hiding elements
const style = document.createElement('style');
document.head.appendChild(style);

// Function to update CSS based on settings
function updateCSS() {
    let css = '';

    if (settings.hideHomeFeed) {
        css += `
            /* Hide home feed recommendations */
            #content.style-scope.ytd-rich-grid-renderer {
                display: none !important;
            }
            ytd-rich-section-renderer {
                display: none !important;
            }
            ytd-rich-item-renderer {
                display: none !important;
            }
        `;
    }

    if (settings.hideSidebar) {
        css += `
            /* Hide sidebar */
            #guide-content,
            ytd-guide-section-renderer,
            yt-guide-entry-renderer {
                display: none !important;
            }
            #primary {
                width: 100% !important;
            }
        `;
    }

    if (settings.hideEndScreenFeed) {
        css += `
            /* Hide end screen feed */
            .html5-endscreen-container,
            .ytp-endscreen-overlay {
                display: none !important;
            }
        `;
    }

    if (settings.hideEndScreenCards) {
        css += `
            /* Hide end screen cards */
            .ytp-endscreen-element,
            .html5-endscreen-element {
                display: none !important;
            }
        `;
    }

    if (settings.hideShorts) {
        css += `
            /* Hide shorts */
            ytd-rich-shelf-renderer[is-shorts],
            [is-shorts],
            .shorts-container,
            a[href*="shorts"],
            ytd-video-renderer[is-shorts] {
                display: none !important;
            }
        `;
    }

    if (settings.hideComments) {
        css += `
            /* Hide comments */
            #comments,
            ytd-comments-header-renderer,
            ytd-comment-thread-renderer,
            yt-comments-section {
                display: none !important;
            }
        `;
    }

    if (settings.hideMerch) {
        css += `
            /* Hide merch shelf */
            ytd-merch-shelf-renderer,
            ytd-product-details,
            .merch-shelf-container,
            .yt-product-shelf-renderer {
                display: none !important;
            }
        `;
    }

    if (settings.hideTrending) {
        css += `
            /* Hide explore and trending */
            ytd-browse-tabbed-header-renderer[tab-title="Explore"],
            ytd-browse-tabbed-header-renderer[tab-title="Trending"],
            a[href*="feed/trending"],
            a[href*="feed/explore"],
            [href*="/browse/"] {
                display: none !important;
            }
        `;
    }

    style.textContent = css;
}

// Function to disable autoplay
function disableAutoplay() {
    const autoplayButton = document.querySelector('[aria-label*="autoplay"], .ytp-autoplay-button');
    if (autoplayButton) {
        const video = document.querySelector('video');
        if (video) {
            video.autoplay = false;
        }
    }
}

// Function to disable annotations
function disableAnnotations() {
    const video = document.querySelector('video');
    if (video) {
        video.pause();
        const container = video.parentElement;
        const annotations = container.querySelectorAll('[class*="annotation"]');
        annotations.forEach(ann => {
            ann.style.display = 'none';
        });
    }
}

// Function to hide subscriptions in sidebar
function hideSubscriptions() {
    // Hide subscription shelves and sections
    const subscriptionElements = document.querySelectorAll(
        'ytd-guide-entry-renderer[title*="Subscriptions"], ' +
        'ytd-guide-section-renderer[title*="Subscriptions"], ' +
        'ytd-sidebar-item-renderer[href*="/feed/subscriptions"]'
    );
    subscriptionElements.forEach(el => {
        el.style.display = 'none';
    });
}

// Function to apply all settings
function applySettings() {
    updateCSS();

    if (settings.disableAutoplay) {
        disableAutoplay();
    }

    if (settings.disableAnnotations) {
        disableAnnotations();
    }

    if (settings.hideSubscriptions) {
        hideSubscriptions();
    }
}

// Load settings from storage
function loadSettings() {
    chrome.storage.sync.get(DEFAULT_SETTINGS, (storedSettings) => {
        settings = storedSettings;
        applySettings();

        // Apply settings again after page fully loads
        document.addEventListener('readystatechange', () => {
            if (document.readyState === 'complete') {
                applySettings();
            }
        });

        // Watch for dynamic content changes
        observeDOM();
    });
}

// Observe DOM for dynamic changes and reapply settings
function observeDOM() {
    const observer = new MutationObserver((mutations) => {
        let shouldUpdate = false;

        mutations.forEach((mutation) => {
            if (mutation.addedNodes.length) {
                shouldUpdate = true;
            }
        });

        if (shouldUpdate) {
            applySettings();
        }
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'updateSettings') {
        settings = request.settings;
        applySettings();
        sendResponse({ status: 'settings updated' });
    }
});

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadSettings);
} else {
    loadSettings();
}
