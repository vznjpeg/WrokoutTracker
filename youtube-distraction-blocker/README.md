# 🎬 YouTube Distraction Blocker

A colorful, fun, and cute Chrome extension that helps you stay focused by hiding YouTube's most distracting elements.

## Features

The extension provides toggles for:

- 🏠 **Hide Home Feed** - Remove video recommendations from your YouTube homepage
- 📋 **Hide Sidebar** - Remove the left sidebar with subscriptions and browse options
- 🎥 **Hide End Screen Feed** - Remove video suggestions that appear at the end of videos
- 🎞️ **Hide End Screen Cards** - Hide the end screen cards overlay
- 📱 **Hide Shorts** - Block YouTube Shorts from your feed
- 💬 **Hide Comments** - Remove the comments section completely
- 🛍️ **Hide Merch & Tickets** - Hide merchandise and ticket shelves
- 🔥 **Hide Explore & Trending** - Remove the Explore and Trending sections
- ▶️ **Disable Autoplay** - Stop videos from playing automatically
- 📝 **Disable Annotations** - Hide video annotations
- 🔔 **Hide Subscriptions** - Hide subscription sections from sidebar

## Installation

1. Clone or download this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" (toggle in the top right)
4. Click "Load unpacked"
5. Select the `youtube-distraction-blocker` folder
6. The extension is now installed and ready to use!

## Usage

1. Click the extension icon in your Chrome toolbar
2. Toggle the features you want to enable
3. Your preferences are automatically saved
4. Refresh YouTube to see the changes take effect
5. Use the "↻ Reset All" button to revert all settings to defaults

## Customization

### Modify CSS Selectors

If YouTube changes their DOM structure, you can update the CSS selectors in `content.js`:

```javascript
if (settings.hideComments) {
    css += `
        /* Update these selectors if they change */
        #comments,
        ytd-comments-header-renderer {
            display: none !important;
        }
    `;
}
```

### Add New Features

To add a new feature:

1. Add a new toggle in `popup.html`
2. Add the setting to `DEFAULT_SETTINGS` in `popup.js` and `content.js`
3. Add the hiding logic in `content.js`
4. Add corresponding CSS or JavaScript in the `applySettings()` function

## Technical Details

- **Manifest Version**: MV3 (Chrome's latest extension format)
- **Storage**: Chrome Sync Storage (settings sync across devices)
- **Content Script**: Runs on all YouTube pages to apply hiding rules
- **Popup UI**: React-inspired with smooth animations

## Permissions

This extension requires:
- `storage` - To save your preferences
- `scripting` - To modify YouTube pages
- `host_permissions` - Access to youtube.com

## Troubleshooting

### Settings not applying?
- Refresh the YouTube page
- Check that the extension is enabled in `chrome://extensions/`
- Try resetting all settings and toggling features again

### Some elements still visible?
- YouTube frequently updates their DOM structure
- You may need to update CSS selectors in `content.js`
- Report the issue to get selectors updated

### Extension not working?
- Clear your browser cache
- Disable and re-enable the extension
- Reinstall the extension from scratch

## Privacy

This extension:
- Does NOT collect any data about you
- Does NOT track your YouTube activity
- Only stores your preferences locally (or synced via Chrome account)
- Does NOT connect to external servers

## License

MIT License - Feel free to modify and share!

## Tips for Maximum Productivity

1. Start by hiding the Home Feed to reduce initial temptation
2. Hide Comments to reduce engagement and algorithm-driven distractions
3. Disable Autoplay to prevent endless watching
4. Hide Shorts to avoid the infinite short-form content trap
5. Combine multiple toggles based on your viewing habits

Enjoy a more focused YouTube experience! 🎉
