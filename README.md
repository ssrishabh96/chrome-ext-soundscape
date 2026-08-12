# SoundScape: Ambient Sound Generator

> Generate ambient sounds entirely in your browser. Mix rain, ocean waves, forest, fireplace, coffee shop, white/pink/brown noise, and more — all procedurally generated with zero audio files. 100% private, zero cloud dependency.

## Features

### 🎵 12 Ambient Sounds
All sounds are generated mathematically using the Web Audio API:
- **Nature:** Rain, Ocean Waves, Wind, Thunder, Birds, Crickets, Stream
- **Cozy:** Fireplace (crackling + pops)
- **Urban:** Coffee Shop (chatter + espresso machine + dish clinks)
- **Noise:** White Noise, Pink Noise, Brown Noise

### 🎛️ Sound Mixer
- Individual volume controls for each sound
- Mix multiple sounds simultaneously
- Visual feedback showing active channels
- Reset all sounds with one click

### 🎯 8 Built-in Presets
- **Deep Focus** — Brown noise + gentle rain
- **Relax** — Ocean waves with soft wind
- **Sleep** — Pink noise with rain and crickets
- **Forest Walk** — Birds, wind, and flowing stream
- **Coffee Shop** — Café chatter and background hum
- **Thunderstorm** — Heavy rain with rolling thunder
- **Cozy Fireplace** — Crackling fire with distant wind
- **White Noise** — Pure white noise

### 💾 Custom Presets
- Save any mix as a custom preset with name and emoji
- Delete custom presets you no longer need
- Presets persist across browser sessions

### ⏱️ Sleep Timer
- Set timers: 15m, 30m, 45m, 1h, 1.5h, 2h
- Live countdown display
- Auto-stops playback when timer expires
- Cancel timer at any time

### 📊 Audio Visualizer
- Real-time frequency visualizer
- Beautiful gradient bar display
- Can be toggled on/off in settings

### 📈 Listening Stats
- Total minutes listened
- Sessions started
- Days active
- Average session length

### ⚙️ Settings
- Adjustable fade in/out duration
- Visualizer toggle
- Theme: System Default, Light, Dark

### ⌨️ Keyboard Shortcuts
- `Alt+S` — Toggle playback
- `Alt+P` — Cycle through presets

## Technical Details

### Procedural Audio Generation
Every sound is generated using the Web Audio API:
- **Noise generators** use mathematical algorithms (white = random, pink = Voss-McCartney, brown = Brownian motion)
- **Nature sounds** combine filtered noise with oscillators and amplitude modulation
- **Fireplace** uses brown noise base + high-frequency crackling + bandpass pop layer
- **Coffee shop** layers speech-rhythm modulated noise + room tone + dish clinks + espresso hiss
- **Birds** use multiple sine oscillators with chirp frequency modulation

### Zero External Dependencies
- No audio files downloaded or streamed
- No CDN or API calls
- No analytics or tracking services
- Everything runs on-device in the browser

## Installation

### From Chrome Web Store
1. Visit the [Chrome Web Store listing](#)
2. Click "Add to Chrome"
3. Click the SoundScape icon in your toolbar to open the side panel

### Developer Mode
1. Download or clone this repository
2. Go to `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked"
5. Select the `soundscape` directory

## Privacy

SoundScape collects zero data. No analytics, no tracking, no network requests. All data (presets, settings, stats) is stored locally in Chrome's `chrome.storage.local` and never leaves your device.

Read the full [Privacy Policy](https://ssrishabh96.github.io/chrome-extensions/privacy/soundscape.html).

## Permissions

| Permission | Why |
|-----------|-----|
| `sidePanel` | Display the sound mixer in Chrome's side panel |
| `storage` | Save presets, settings, and listening stats locally |
| `alarms` | Power the sleep timer functionality |
| `offscreen` | Support audio generation in background contexts |

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for version history.

## License

MIT License — see LICENSE file for details.
