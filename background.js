// SoundScape — Background Service Worker
// Manages side panel lifecycle, alarms, keyboard shortcuts, and offscreen audio

'use strict';

/* ── Install / Update ── */
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    chrome.storage.local.set({
      installed: Date.now(),
      version: chrome.runtime.getManifest().version,
      totalListenMinutes: 0,
      sessionsStarted: 0,
      presets: getDefaultPresets(),
      settings: getDefaultSettings(),
      timerEnd: null,
      activePreset: null,
      isPlaying: false,
      mixerState: {}
    });
    // Open onboarding
    chrome.tabs.create({ url: chrome.runtime.getURL('onboarding.html') });
  }
});

/* ── Default Presets ── */
function getDefaultPresets() {
  return [
    {
      id: 'focus',
      name: 'Deep Focus',
      icon: '🎯',
      sounds: { brownNoise: 0.4, rain: 0.3 },
      description: 'Brown noise + gentle rain for deep concentration'
    },
    {
      id: 'relax',
      name: 'Relax',
      icon: '🌊',
      sounds: { ocean: 0.5, wind: 0.2 },
      description: 'Ocean waves with soft wind'
    },
    {
      id: 'sleep',
      name: 'Sleep',
      icon: '🌙',
      sounds: { pinkNoise: 0.3, rain: 0.2, crickets: 0.15 },
      description: 'Pink noise with rain and crickets for restful sleep'
    },
    {
      id: 'nature',
      name: 'Forest Walk',
      icon: '🌲',
      sounds: { birds: 0.35, wind: 0.25, stream: 0.3 },
      description: 'Birds, wind through trees, and flowing water'
    },
    {
      id: 'cafe',
      name: 'Coffee Shop',
      icon: '☕',
      sounds: { cafe: 0.45, whiteNoise: 0.1 },
      description: 'Ambient café chatter and background hum'
    },
    {
      id: 'storm',
      name: 'Thunderstorm',
      icon: '⛈️',
      sounds: { rain: 0.5, thunder: 0.35, wind: 0.2 },
      description: 'Heavy rain with rolling thunder and wind'
    },
    {
      id: 'fireplace',
      name: 'Cozy Fireplace',
      icon: '🔥',
      sounds: { fireplace: 0.5, wind: 0.1 },
      description: 'Crackling fire with distant wind'
    },
    {
      id: 'white',
      name: 'White Noise',
      icon: '📡',
      sounds: { whiteNoise: 0.5 },
      description: 'Pure white noise for masking distractions'
    }
  ];
}

/* ── Default Settings ── */
function getDefaultSettings() {
  return {
    masterVolume: 0.7,
    fadeInSeconds: 2,
    fadeOutSeconds: 3,
    timerDurations: [15, 30, 45, 60, 90, 120],
    autoResume: false,
    showVisualizer: true,
    theme: 'auto'
  };
}

/* ── Side Panel ── */
chrome.action.onClicked.addListener(async (tab) => {
  await chrome.sidePanel.open({ windowId: tab.windowId });
});

chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

/* ── Keyboard Shortcuts ── */
chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'toggle-playback') {
    chrome.runtime.sendMessage({ type: 'TOGGLE_PLAYBACK' }).catch(() => {});
  } else if (command === 'next-preset') {
    chrome.runtime.sendMessage({ type: 'NEXT_PRESET' }).catch(() => {});
  }
});

/* ── Timer Alarm ── */
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'soundscape-timer') {
    chrome.storage.local.set({ timerEnd: null, isPlaying: false });
    chrome.runtime.sendMessage({ type: 'TIMER_EXPIRED' }).catch(() => {});
    // Update badge
    chrome.action.setBadgeText({ text: '' });
  } else if (alarm.name === 'soundscape-stats') {
    // Increment listening time every minute while playing
    const data = await chrome.storage.local.get(['isPlaying', 'totalListenMinutes']);
    if (data.isPlaying) {
      await chrome.storage.local.set({
        totalListenMinutes: (data.totalListenMinutes || 0) + 1
      });
    }
  }
});

// Start a repeating alarm every minute for stats tracking
chrome.alarms.create('soundscape-stats', { periodInMinutes: 1 });

/* ── Message Handling ── */
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  switch (msg.type) {
    case 'SET_TIMER': {
      const minutes = msg.minutes;
      if (minutes > 0) {
        chrome.alarms.create('soundscape-timer', { delayInMinutes: minutes });
        const end = Date.now() + minutes * 60 * 1000;
        chrome.storage.local.set({ timerEnd: end });
        chrome.action.setBadgeText({ text: `${minutes}m` });
        chrome.action.setBadgeBackgroundColor({ color: '#6366f1' });
      }
      sendResponse({ ok: true });
      break;
    }
    case 'CLEAR_TIMER': {
      chrome.alarms.clear('soundscape-timer');
      chrome.storage.local.set({ timerEnd: null });
      chrome.action.setBadgeText({ text: '' });
      sendResponse({ ok: true });
      break;
    }
    case 'UPDATE_STATE': {
      chrome.storage.local.set({
        isPlaying: msg.isPlaying,
        mixerState: msg.mixerState || {},
        activePreset: msg.activePreset || null
      });
      if (msg.isPlaying) {
        chrome.action.setBadgeText({ text: '▶' });
        chrome.action.setBadgeBackgroundColor({ color: '#22c55e' });
      } else {
        const timerData = chrome.storage.local.get('timerEnd');
        chrome.action.setBadgeText({ text: '' });
      }
      sendResponse({ ok: true });
      break;
    }
    case 'INCREMENT_SESSION': {
      chrome.storage.local.get('sessionsStarted', (data) => {
        chrome.storage.local.set({
          sessionsStarted: (data.sessionsStarted || 0) + 1
        });
      });
      sendResponse({ ok: true });
      break;
    }
    case 'SAVE_CUSTOM_PRESET': {
      chrome.storage.local.get('presets', (data) => {
        const presets = data.presets || getDefaultPresets();
        const existing = presets.findIndex(p => p.id === msg.preset.id);
        if (existing >= 0) {
          presets[existing] = msg.preset;
        } else {
          presets.push(msg.preset);
        }
        chrome.storage.local.set({ presets });
        sendResponse({ ok: true });
      });
      return true; // async
    }
    case 'DELETE_CUSTOM_PRESET': {
      chrome.storage.local.get('presets', (data) => {
        const presets = (data.presets || []).filter(p => p.id !== msg.presetId);
        chrome.storage.local.set({ presets });
        sendResponse({ ok: true });
      });
      return true;
    }
    case 'GET_STATS': {
      chrome.storage.local.get(['totalListenMinutes', 'sessionsStarted', 'installed'], (data) => {
        sendResponse({
          totalMinutes: data.totalListenMinutes || 0,
          sessions: data.sessionsStarted || 0,
          daysSinceInstall: Math.floor((Date.now() - (data.installed || Date.now())) / 86400000)
        });
      });
      return true;
    }
  }
});
