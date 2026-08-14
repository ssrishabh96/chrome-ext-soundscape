// SoundScape — Ambient Focus Sounds (Web Audio API)
// All sounds generated procedurally — no external resources needed

class AmbientSoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.sounds = {};
    this.playing = false;
    this.timer = null;
    this.timerEnd = null;
    this.timerInterval = null;
  }

  init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.5;
    this.masterGain.connect(this.ctx.destination);
  }

  setMasterVolume(val) {
    if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(val, this.ctx.currentTime);
    }
  }

  // Generate white noise buffer
  createNoiseBuffer(duration = 2) {
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * duration;
    const buffer = this.ctx.createBuffer(2, length, sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    return buffer;
  }

  // Brown noise (low-pass filtered white noise) for rain/wind
  createBrownNoiseBuffer(duration = 2) {
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * duration;
    const buffer = this.ctx.createBuffer(2, length, sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = data[i];
        data[i] *= 3.5; // Boost
      }
    }
    return buffer;
  }

  // Pink noise for natural sounds
  createPinkNoiseBuffer(duration = 2) {
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * duration;
    const buffer = this.ctx.createBuffer(2, length, sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
      }
    }
    return buffer;
  }

  startSound(type, volume) {
    this.init();
    if (this.sounds[type]) this.stopSound(type);

    const gain = this.ctx.createGain();
    gain.gain.value = volume;
    gain.connect(this.masterGain);

    let nodes = [];

    switch (type) {
      case 'whitenoise': {
        const buf = this.createNoiseBuffer(2);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.connect(gain);
        src.start();
        nodes = [src];
        break;
      }
      case 'rain': {
        // Brown noise + bandpass for rain patter
        const buf = this.createBrownNoiseBuffer(4);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 400;
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 8000;
        // Add subtle modulation via LFO
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.frequency.value = 0.15;
        lfoGain.gain.value = 800;
        lfo.connect(lfoGain);
        lfoGain.connect(lp.frequency);
        lfo.start();
        src.connect(hp);
        hp.connect(lp);
        lp.connect(gain);
        nodes = [src, lfo];
        break;
      }
      case 'campfire': {
        // Crackle: filtered noise with sharp modulation
        const buf = this.createNoiseBuffer(3);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1200;
        bp.Q.value = 2;
        // Crackle modulation
        const lfo = this.ctx.createOscillator();
        lfo.type = 'sawtooth';
        lfo.frequency.value = 3;
        const lfoGain = this.ctx.createGain();
        lfoGain.gain.value = 600;
        lfo.connect(lfoGain);
        lfoGain.connect(bp.frequency);
        lfo.start();
        // Low rumble
        const rumbleOsc = this.ctx.createOscillator();
        rumbleOsc.type = 'sine';
        rumbleOsc.frequency.value = 55;
        const rumbleGain = this.ctx.createGain();
        rumbleGain.gain.value = 0.08;
        rumbleOsc.connect(rumbleGain);
        rumbleGain.connect(gain);
        rumbleOsc.start();
        src.connect(bp);
        bp.connect(gain);
        nodes = [src, lfo, rumbleOsc];
        break;
      }
      case 'ocean': {
        // Slow-modulated brown noise for waves
        const buf = this.createBrownNoiseBuffer(4);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 600;
        // Wave rhythm via gain modulation
        const lfo = this.ctx.createOscillator();
        lfo.frequency.value = 0.08; // Slow waves
        const lfoGain = this.ctx.createGain();
        lfoGain.gain.value = 0.3;
        const waveGain = this.ctx.createGain();
        waveGain.gain.value = 0.7;
        lfo.connect(lfoGain);
        lfoGain.connect(waveGain.gain);
        lfo.start();
        src.connect(lp);
        lp.connect(waveGain);
        waveGain.connect(gain);
        nodes = [src, lfo];
        break;
      }
      case 'wind': {
        const buf = this.createBrownNoiseBuffer(4);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 300;
        bp.Q.value = 0.5;
        // Wind gusts via LFO
        const lfo = this.ctx.createOscillator();
        lfo.frequency.value = 0.12;
        const lfoGain = this.ctx.createGain();
        lfoGain.gain.value = 200;
        lfo.connect(lfoGain);
        lfoGain.connect(bp.frequency);
        lfo.start();
        src.connect(bp);
        bp.connect(gain);
        nodes = [src, lfo];
        break;
      }
      case 'cafe': {
        // Pink noise + murmur: bandpass around speech range
        const buf = this.createPinkNoiseBuffer(4);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 800;
        bp.Q.value = 0.3;
        // Add subtle speech-like modulation
        const lfo1 = this.ctx.createOscillator();
        lfo1.frequency.value = 2.5;
        const lfo1Gain = this.ctx.createGain();
        lfo1Gain.gain.value = 0.15;
        const modGain = this.ctx.createGain();
        modGain.gain.value = 0.85;
        lfo1.connect(lfo1Gain);
        lfo1Gain.connect(modGain.gain);
        lfo1.start();
        // Clink sounds via high-freq filtered noise
        const clinkBuf = this.createNoiseBuffer(2);
        const clinkSrc = this.ctx.createBufferSource();
        clinkSrc.buffer = clinkBuf;
        clinkSrc.loop = true;
        const clinkBP = this.ctx.createBiquadFilter();
        clinkBP.type = 'bandpass';
        clinkBP.frequency.value = 4000;
        clinkBP.Q.value = 8;
        const clinkGain = this.ctx.createGain();
        clinkGain.gain.value = 0.03;
        clinkSrc.connect(clinkBP);
        clinkBP.connect(clinkGain);
        clinkGain.connect(gain);
        clinkSrc.start();
        src.connect(bp);
        bp.connect(modGain);
        modGain.connect(gain);
        nodes = [src, lfo1, clinkSrc];
        break;
      }
      case 'thunder': {
        // Deep rumbling
        const buf = this.createBrownNoiseBuffer(4);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 200;
        lp.Q.value = 1;
        // Intermittent rumble via slow LFO
        const lfo = this.ctx.createOscillator();
        lfo.frequency.value = 0.04;
        const lfoGain = this.ctx.createGain();
        lfoGain.gain.value = 0.5;
        const modGain = this.ctx.createGain();
        modGain.gain.value = 0.5;
        lfo.connect(lfoGain);
        lfoGain.connect(modGain.gain);
        lfo.start();
        // Sub-bass
        const subOsc = this.ctx.createOscillator();
        subOsc.type = 'sine';
        subOsc.frequency.value = 30;
        const subGain = this.ctx.createGain();
        subGain.gain.value = 0.15;
        subOsc.connect(subGain);
        subGain.connect(gain);
        subOsc.start();
        src.connect(lp);
        lp.connect(modGain);
        modGain.connect(gain);
        nodes = [src, lfo, subOsc];
        break;
      }
      case 'birds': {
        // Bird chirps: modulated sine tones at high frequencies
        const chirpNodes = [];
        for (let i = 0; i < 3; i++) {
          const osc = this.ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = 2000 + i * 800;
          const chirpGain = this.ctx.createGain();
          chirpGain.gain.value = 0;
          const lfo = this.ctx.createOscillator();
          lfo.frequency.value = 3 + i * 1.7;
          const lfoGain = this.ctx.createGain();
          lfoGain.gain.value = 0.12;
          lfo.connect(lfoGain);
          lfoGain.connect(chirpGain.gain);
          // Frequency vibrato
          const vib = this.ctx.createOscillator();
          vib.frequency.value = 6 + i * 2;
          const vibGain = this.ctx.createGain();
          vibGain.gain.value = 80 + i * 40;
          vib.connect(vibGain);
          vibGain.connect(osc.frequency);
          osc.connect(chirpGain);
          chirpGain.connect(gain);
          osc.start();
          lfo.start();
          vib.start();
          chirpNodes.push(osc, lfo, vib);
        }
        // Background nature hiss
        const bg = this.ctx.createBufferSource();
        bg.buffer = this.createPinkNoiseBuffer(2);
        bg.loop = true;
        const bgGain = this.ctx.createGain();
        bgGain.gain.value = 0.08;
        bg.connect(bgGain);
        bgGain.connect(gain);
        bg.start();
        chirpNodes.push(bg);
        nodes = chirpNodes;
        break;
      }
      case 'creek': {
        // Babbling brook: filtered noise with irregular modulation
        const buf = this.createPinkNoiseBuffer(4);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 2000;
        bp.Q.value = 0.8;
        const lfo1 = this.ctx.createOscillator();
        lfo1.frequency.value = 0.3;
        const lfo1Gain = this.ctx.createGain();
        lfo1Gain.gain.value = 800;
        lfo1.connect(lfo1Gain);
        lfo1Gain.connect(bp.frequency);
        lfo1.start();
        const lfo2 = this.ctx.createOscillator();
        lfo2.frequency.value = 1.7;
        const lfo2Gain = this.ctx.createGain();
        lfo2Gain.gain.value = 0.2;
        const modGain = this.ctx.createGain();
        modGain.gain.value = 0.8;
        lfo2.connect(lfo2Gain);
        lfo2Gain.connect(modGain.gain);
        lfo2.start();
        src.connect(bp);
        bp.connect(modGain);
        modGain.connect(gain);
        nodes = [src, lfo1, lfo2];
        break;
      }
    }

    this.sounds[type] = { gain, nodes };
  }

  stopSound(type) {
    if (!this.sounds[type]) return;
    const { gain, nodes } = this.sounds[type];
    gain.gain.setValueAtTime(gain.gain.value, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.1);
    setTimeout(() => {
      nodes.forEach(n => {
        try { n.stop(); } catch(e) {}
        try { n.disconnect(); } catch(e) {}
      });
      gain.disconnect();
    }, 150);
    delete this.sounds[type];
  }

  setSoundVolume(type, volume) {
    if (this.sounds[type]) {
      this.sounds[type].gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    }
  }

  stopAll() {
    Object.keys(this.sounds).forEach(t => this.stopSound(t));
    this.playing = false;
  }

  setTimer(minutes) {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    if (minutes <= 0) {
      this.timerEnd = null;
      return;
    }
    this.timerEnd = Date.now() + minutes * 60 * 1000;
  }
}

// --- UI Logic ---
const engine = new AmbientSoundEngine();
const soundVolumes = {};

document.addEventListener('DOMContentLoaded', () => {
  // Load saved state
  chrome.storage.local.get('soundscapeUI', (data) => {
    if (data.soundscapeUI) {
      const ui = data.soundscapeUI;
      if (ui.masterVolume !== undefined) {
        document.getElementById('masterVolume').value = ui.masterVolume;
        document.getElementById('masterVolumeVal').textContent = ui.masterVolume + '%';
      }
      if (ui.soundVolumes) {
        Object.entries(ui.soundVolumes).forEach(([type, vol]) => {
          const card = document.querySelector(`[data-sound="${type}"]`);
          if (card) {
            card.querySelector('.sound-volume').value = vol;
            if (vol > 0) card.classList.add('active');
          }
          soundVolumes[type] = vol;
        });
      }
    }
  });

  // Play/Pause button
  const playBtn = document.getElementById('playPause');
  const playIcon = document.getElementById('playIcon');
  const pauseIcon = document.getElementById('pauseIcon');

  playBtn.addEventListener('click', () => {
    engine.init();
    if (engine.playing) {
      engine.stopAll();
      playBtn.classList.remove('active');
      playIcon.style.display = '';
      pauseIcon.style.display = 'none';
      document.querySelectorAll('.sound-card').forEach(c => c.classList.remove('playing'));
    } else {
      engine.playing = true;
      playBtn.classList.add('active');
      playIcon.style.display = 'none';
      pauseIcon.style.display = '';
      // Start all sounds with volume > 0
      document.querySelectorAll('.sound-card').forEach(card => {
        const type = card.dataset.sound;
        const vol = parseInt(card.querySelector('.sound-volume').value);
        if (vol > 0) {
          engine.startSound(type, vol / 100);
          card.classList.add('playing');
        }
      });
      engine.setMasterVolume(parseInt(document.getElementById('masterVolume').value) / 100);
    }
  });

  // Master volume
  const masterSlider = document.getElementById('masterVolume');
  const masterVal = document.getElementById('masterVolumeVal');
  masterSlider.addEventListener('input', (e) => {
    const v = e.target.value;
    masterVal.textContent = v + '%';
    engine.setMasterVolume(v / 100);
    saveState();
  });

  // Sound cards
  document.querySelectorAll('.sound-card').forEach(card => {
    const slider = card.querySelector('.sound-volume');
    const type = card.dataset.sound;

    // Click card to toggle on/off
    card.addEventListener('click', (e) => {
      if (e.target.tagName === 'INPUT') return;
      engine.init();
      const currentVol = parseInt(slider.value);
      if (currentVol > 0) {
        slider.value = 0;
        card.classList.remove('active', 'playing');
        engine.stopSound(type);
        soundVolumes[type] = 0;
      } else {
        slider.value = 60;
        card.classList.add('active');
        soundVolumes[type] = 60;
        if (engine.playing) {
          engine.startSound(type, 0.6);
          card.classList.add('playing');
        }
      }
      saveState();
    });

    slider.addEventListener('input', (e) => {
      e.stopPropagation();
      const vol = parseInt(e.target.value);
      soundVolumes[type] = vol;
      if (vol > 0) {
        card.classList.add('active');
        if (engine.playing) {
          if (!engine.sounds[type]) {
            engine.startSound(type, vol / 100);
            card.classList.add('playing');
          } else {
            engine.setSoundVolume(type, vol / 100);
          }
        }
      } else {
        card.classList.remove('active', 'playing');
        engine.stopSound(type);
      }
      saveState();
    });
  });

  // Timer buttons
  document.querySelectorAll('.timer-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.timer-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const mins = parseInt(btn.dataset.minutes);
      engine.setTimer(mins);
      const timerDisplay = document.getElementById('timerDisplay');
      if (mins > 0) {
        timerDisplay.style.display = '';
        startTimerCountdown();
      } else {
        timerDisplay.style.display = 'none';
      }
    });
  });

  // Presets
  const presets = {
    focus: { whitenoise: 40, cafe: 25, rain: 15 },
    relax: { rain: 50, birds: 30, creek: 25 },
    sleep: { ocean: 50, wind: 20, rain: 30 },
    nature: { birds: 45, creek: 40, wind: 20 }
  };

  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const preset = presets[btn.dataset.preset];
      // Reset all
      document.querySelectorAll('.sound-card').forEach(card => {
        const type = card.dataset.sound;
        const slider = card.querySelector('.sound-volume');
        const val = preset[type] || 0;
        slider.value = val;
        soundVolumes[type] = val;
        if (val > 0) {
          card.classList.add('active');
          if (engine.playing) {
            if (engine.sounds[type]) engine.stopSound(type);
            engine.startSound(type, val / 100);
            card.classList.add('playing');
          }
        } else {
          card.classList.remove('active', 'playing');
          engine.stopSound(type);
        }
      });
      saveState();
    });
  });
});

function startTimerCountdown() {
  if (engine.timerInterval) clearInterval(engine.timerInterval);
  const countdownEl = document.getElementById('timerCountdown');
  engine.timerInterval = setInterval(() => {
    if (!engine.timerEnd) {
      clearInterval(engine.timerInterval);
      return;
    }
    const remaining = Math.max(0, engine.timerEnd - Date.now());
    if (remaining <= 0) {
      engine.stopAll();
      document.getElementById('playPause').classList.remove('active');
      document.getElementById('playIcon').style.display = '';
      document.getElementById('pauseIcon').style.display = 'none';
      document.querySelectorAll('.sound-card').forEach(c => c.classList.remove('playing'));
      document.getElementById('timerDisplay').style.display = 'none';
      clearInterval(engine.timerInterval);
      engine.timerEnd = null;
      return;
    }
    const mins = Math.floor(remaining / 60000);
    const secs = Math.floor((remaining % 60000) / 1000);
    countdownEl.textContent = `${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}`;
  }, 1000);
}

function saveState() {
  const ui = {
    masterVolume: parseInt(document.getElementById('masterVolume').value),
    soundVolumes: { ...soundVolumes }
  };
  chrome.storage.local.set({ soundscapeUI: ui });
}
