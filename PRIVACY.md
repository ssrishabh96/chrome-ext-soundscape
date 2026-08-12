# Privacy Policy — SoundScape

**Last Updated:** August 9, 2026

## Summary

SoundScape does not collect, transmit, or store any personal data. Period.

## Data Collection

**We collect nothing.** SoundScape:

- ❌ Does NOT collect personal information
- ❌ Does NOT track browsing activity
- ❌ Does NOT use analytics services
- ❌ Does NOT make network requests
- ❌ Does NOT transmit data to any server
- ❌ Does NOT use cookies for tracking
- ❌ Does NOT share data with third parties

## Local Storage

SoundScape stores the following data **locally on your device only** using Chrome's `chrome.storage.local` API:

- **Presets:** Your saved sound presets (name, icon, volume levels)
- **Settings:** Your preferences (theme, fade durations, visualizer toggle)
- **Stats:** Listening time and session counts
- **Engagement events:** Feature usage data for review prompt timing

This data:
- Never leaves your device
- Is not accessible to any website
- Is not synced to any cloud service
- Can be deleted by uninstalling the extension

## Audio Generation

All sounds are generated mathematically using the Web Audio API directly in your browser. No audio files are downloaded, streamed, or fetched from any server. The extension makes zero network requests.

## Permissions Explained

| Permission | Purpose |
|-----------|---------|
| `sidePanel` | To display the sound mixer in Chrome's side panel alongside your browsing |
| `storage` | To save your presets, settings, and listening statistics locally on your device |
| `alarms` | To implement the sleep timer that auto-stops playback after a set duration |
| `offscreen` | To support audio generation capabilities in background service worker contexts |

## Changes

If we ever change this policy, we will update the "Last Updated" date above and notify users through the extension's changelog.

## Contact

For questions about this privacy policy, please open an issue on our [GitHub repository](https://github.com/ssrishabh96/chrome-extensions).
