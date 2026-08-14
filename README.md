# SoundScape — Ambient Focus Sounds

🎧 Generate soothing ambient sounds to boost focus, relaxation, and sleep — all generated locally in your browser using the Web Audio API. No internet connection required, no external resources, completely private.

## Features

- **9 Ambient Sounds**: Rain, White Noise, Campfire, Ocean, Wind, Café, Thunder, Birds, Creek
- **Mix & Match**: Layer multiple sounds with individual volume controls
- **4 Quick Presets**: Focus, Relax, Sleep, Nature — one-click sound mixes
- **Sleep Timer**: Set 15min, 30min, 1hr, or 2hr auto-stop timers
- **Master Volume**: Control overall mix volume
- **State Persistence**: Remembers your sound mix between sessions
- **100% Local**: All sounds generated with Web Audio API — zero network calls
- **Privacy First**: No data collection, no analytics, no tracking

## Sound Descriptions

| Sound | Description |
|-------|-------------|
| 🌧️ Rain | Gentle rain patter with dynamic intensity |
| 📡 White Noise | Classic broadband noise for masking distractions |
| 🔥 Campfire | Crackling fire with warm sub-bass rumble |
| 🌊 Ocean | Rhythmic ocean waves with tidal movement |
| 💨 Wind | Gentle wind gusts through open spaces |
| ☕ Café | Background coffee shop murmur with subtle clinks |
| ⛈️ Thunder | Deep rolling thunder with sub-bass |
| 🐦 Birds | Forest bird chirps with nature background |
| 🏞️ Creek | Babbling brook with flowing water |

## Presets

- **🎯 Focus**: White noise (40%) + Café (25%) + Rain (15%)
- **🧘 Relax**: Rain (50%) + Birds (30%) + Creek (25%)
- **😴 Sleep**: Ocean (50%) + Wind (20%) + Rain (30%)
- **🌿 Nature**: Birds (45%) + Creek (40%) + Wind (20%)

## Installation

1. Download or clone this repository
2. Open `chrome://extensions/` in Chrome
3. Enable "Developer mode" (top right)
4. Click "Load unpacked"
5. Select the `soundscape` folder

## Tech Stack

- Chrome Extension Manifest V3
- Web Audio API (procedural sound synthesis)
- Chrome Storage API (state persistence)
- Zero external dependencies

## License

MIT
