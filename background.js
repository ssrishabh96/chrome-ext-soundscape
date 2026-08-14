// SoundScape background service worker
let audioState = {
  playing: false,
  sounds: {},
  masterVolume: 50
};

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'getState') {
    sendResponse(audioState);
  } else if (msg.type === 'setState') {
    audioState = { ...audioState, ...msg.state };
    chrome.storage.local.set({ audioState });
    sendResponse({ ok: true });
  }
  return true;
});

chrome.runtime.onStartup.addListener(() => {
  chrome.storage.local.get('audioState', (data) => {
    if (data.audioState) {
      audioState = data.audioState;
      audioState.playing = false;
    }
  });
});
