// SoundScape — Side Panel Application
// Procedural ambient sound generator using Web Audio API
// All sounds are generated programmatically — no audio files needed

'use strict';

/* ══════════════════════════════════════════════
   SOUND DEFINITIONS
   ══════════════════════════════════════════════ */

const SOUND_LIBRARY = [
  { id: 'rain',       name: 'Rain',        icon: '🌧️', category: 'nature' },
  { id: 'ocean',      name: 'Ocean Waves', icon: '🌊', category: 'nature' },
  { id: 'wind',       name: 'Wind',        icon: '💨', category: 'nature' },
  { id: 'thunder',    name: 'Thunder',     icon: '⛈️', category: 'nature' },
  { id: 'birds',      name: 'Birds',       icon: '🐦', category: 'nature' },
  { id: 'crickets',   name: 'Crickets',    icon: '🦗', category: 'nature' },
  { id: 'stream',     name: 'Stream',      icon: '🏞️', category: 'nature' },
  { id: 'fireplace',  name: 'Fireplace',   icon: '🔥', category: 'cozy' },
  { id: 'cafe',       name: 'Coffee Shop', icon: '☕', category: 'urban' },
  { id: 'whiteNoise', name: 'White Noise', icon: '📡', category: 'noise' },
  { id: 'pinkNoise',  name: 'Pink Noise',  icon: '🩷', category: 'noise' },
  { id: 'brownNoise', name: 'Brown Noise', icon: '🟤', category: 'noise' },
];

/* ══════════════════════════════════════════════
   AUDIO ENGINE
   ══════════════════════════════════════════════ */

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.analyser = null;
    this.channels = {};
    this.isPlaying = false;
    this.masterVolume = 0.7;
    this.fadeIn = 2;
    this.fadeOut = 3;
  }

  init() {
    if (this.ctx) return;
    this.ctx = new AudioContext();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.masterVolume;

    // Analyser for visualizer
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.8;

    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
  }

  setMasterVolume(vol) {
    this.masterVolume = vol;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.05);
    }
  }

  /* Create or update a sound channel */
  setChannelVolume(soundId, volume) {
    this.init();
    if (volume <= 0) {
      this.stopChannel(soundId);
      return;
    }
    if (!this.channels[soundId]) {
      this._startChannel(soundId, volume);
    } else {
      const ch = this.channels[soundId];
      ch.gain.gain.setTargetAtTime(volume, this.ctx.currentTime, 0.1);
      ch.volume = volume;
    }
  }

  _startChannel(soundId, volume) {
    const ch = { volume, nodes: [] };
    ch.gain = this.ctx.createGain();
    ch.gain.gain.value = 0;
    ch.gain.connect(this.masterGain);

    // Fade in
    ch.gain.gain.setTargetAtTime(volume, this.ctx.currentTime, this.fadeIn * 0.3);

    // Generate the sound
    switch (soundId) {
      case 'whiteNoise': this._createWhiteNoise(ch); break;
      case 'pinkNoise':  this._createPinkNoise(ch); break;
      case 'brownNoise': this._createBrownNoise(ch); break;
      case 'rain':       this._createRain(ch); break;
      case 'ocean':      this._createOcean(ch); break;
      case 'wind':       this._createWind(ch); break;
      case 'thunder':    this._createThunder(ch); break;
      case 'birds':      this._createBirds(ch); break;
      case 'crickets':   this._createCrickets(ch); break;
      case 'stream':     this._createStream(ch); break;
      case 'fireplace':  this._createFireplace(ch); break;
      case 'cafe':       this._createCafe(ch); break;
      default:           this._createWhiteNoise(ch); break;
    }

    this.channels[soundId] = ch;
  }

  stopChannel(soundId) {
    const ch = this.channels[soundId];
    if (!ch) return;
    const now = this.ctx.currentTime;
    ch.gain.gain.setTargetAtTime(0, now, this.fadeOut * 0.3);
    setTimeout(() => {
      ch.nodes.forEach(n => { try { n.stop?.(); n.disconnect?.(); } catch(e) {} });
      ch.gain.disconnect();
      delete this.channels[soundId];
    }, this.fadeOut * 1000 + 200);
  }

  stopAll() {
    Object.keys(this.channels).forEach(id => this.stopChannel(id));
    this.isPlaying = false;
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  getAnalyserData() {
    if (!this.analyser) return null;
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(data);
    return data;
  }

  /* ── Noise Generators ── */

  _createNoiseBuffer(type = 'white') {
    const bufferSize = 2 * this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    if (type === 'white') {
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    } else if (type === 'pink') {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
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
    } else if (type === 'brown') {
      let last = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (last + 0.02 * white) / 1.02;
        last = data[i];
        data[i] *= 3.5;
      }
    }

    return buffer;
  }

  _createWhiteNoise(ch) {
    const source = this.ctx.createBufferSource();
    source.buffer = this._createNoiseBuffer('white');
    source.loop = true;
    source.connect(ch.gain);
    source.start();
    ch.nodes.push(source);
  }

  _createPinkNoise(ch) {
    const source = this.ctx.createBufferSource();
    source.buffer = this._createNoiseBuffer('pink');
    source.loop = true;
    source.connect(ch.gain);
    source.start();
    ch.nodes.push(source);
  }

  _createBrownNoise(ch) {
    const source = this.ctx.createBufferSource();
    source.buffer = this._createNoiseBuffer('brown');
    source.loop = true;
    source.connect(ch.gain);
    source.start();
    ch.nodes.push(source);
  }

  /* ── Nature Sounds ── */

  _createRain(ch) {
    // Rain = filtered white noise with rhythmic amplitude modulation
    const noise = this.ctx.createBufferSource();
    noise.buffer = this._createNoiseBuffer('white');
    noise.loop = true;

    // Bandpass filter to shape rain sound (2kHz-6kHz range)
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 3500;
    bp.Q.value = 0.8;

    // High shelf for sizzle
    const shelf = this.ctx.createBiquadFilter();
    shelf.type = 'highshelf';
    shelf.frequency.value = 6000;
    shelf.gain.value = -6;

    // Subtle amplitude modulation for "gusting" rain
    const modGain = this.ctx.createGain();
    modGain.gain.value = 0.8;
    const lfo = this.ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.15; // Slow breathing
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.15;
    lfo.connect(lfoGain);
    lfoGain.connect(modGain.gain);
    lfo.start();

    // Heavy rain droplet layer (lower frequency noise)
    const dropNoise = this.ctx.createBufferSource();
    dropNoise.buffer = this._createNoiseBuffer('pink');
    dropNoise.loop = true;
    const dropFilter = this.ctx.createBiquadFilter();
    dropFilter.type = 'bandpass';
    dropFilter.frequency.value = 800;
    dropFilter.Q.value = 1.5;
    const dropGain = this.ctx.createGain();
    dropGain.gain.value = 0.3;

    noise.connect(bp);
    bp.connect(shelf);
    shelf.connect(modGain);
    modGain.connect(ch.gain);

    dropNoise.connect(dropFilter);
    dropFilter.connect(dropGain);
    dropGain.connect(ch.gain);

    noise.start();
    dropNoise.start();
    ch.nodes.push(noise, lfo, dropNoise);
  }

  _createOcean(ch) {
    // Ocean = brown noise with slow sine modulation for waves
    const noise = this.ctx.createBufferSource();
    noise.buffer = this._createNoiseBuffer('brown');
    noise.loop = true;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 800;
    lp.Q.value = 0.5;

    // Wave rhythm — slow amplitude modulation
    const waveGain = this.ctx.createGain();
    waveGain.gain.value = 0.6;
    const waveLfo = this.ctx.createOscillator();
    waveLfo.type = 'sine';
    waveLfo.frequency.value = 0.08; // ~8 second wave cycles
    const waveLfoGain = this.ctx.createGain();
    waveLfoGain.gain.value = 0.35;
    waveLfo.connect(waveLfoGain);
    waveLfoGain.connect(waveGain.gain);
    waveLfo.start();

    // Crash layer — higher frequency component
    const crashNoise = this.ctx.createBufferSource();
    crashNoise.buffer = this._createNoiseBuffer('white');
    crashNoise.loop = true;
    const crashBp = this.ctx.createBiquadFilter();
    crashBp.type = 'bandpass';
    crashBp.frequency.value = 2000;
    crashBp.Q.value = 0.3;
    const crashGain = this.ctx.createGain();
    crashGain.gain.value = 0.12;
    const crashLfo = this.ctx.createOscillator();
    crashLfo.type = 'sine';
    crashLfo.frequency.value = 0.09;
    const crashLfoGain = this.ctx.createGain();
    crashLfoGain.gain.value = 0.1;
    crashLfo.connect(crashLfoGain);
    crashLfoGain.connect(crashGain.gain);
    crashLfo.start();

    noise.connect(lp);
    lp.connect(waveGain);
    waveGain.connect(ch.gain);

    crashNoise.connect(crashBp);
    crashBp.connect(crashGain);
    crashGain.connect(ch.gain);

    noise.start();
    crashNoise.start();
    ch.nodes.push(noise, waveLfo, crashNoise, crashLfo);
  }

  _createWind(ch) {
    // Wind = filtered brown noise with variable modulation
    const noise = this.ctx.createBufferSource();
    noise.buffer = this._createNoiseBuffer('brown');
    noise.loop = true;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 400;
    bp.Q.value = 0.5;

    // Slow sweeping filter
    const sweepLfo = this.ctx.createOscillator();
    sweepLfo.type = 'sine';
    sweepLfo.frequency.value = 0.05;
    const sweepGain = this.ctx.createGain();
    sweepGain.gain.value = 200;
    sweepLfo.connect(sweepGain);
    sweepGain.connect(bp.frequency);
    sweepLfo.start();

    // Amplitude gusting
    const gustGain = this.ctx.createGain();
    gustGain.gain.value = 0.7;
    const gustLfo = this.ctx.createOscillator();
    gustLfo.type = 'sine';
    gustLfo.frequency.value = 0.12;
    const gustLfoGain = this.ctx.createGain();
    gustLfoGain.gain.value = 0.25;
    gustLfo.connect(gustLfoGain);
    gustLfoGain.connect(gustGain.gain);
    gustLfo.start();

    // Whistling layer
    const whistleOsc = this.ctx.createOscillator();
    whistleOsc.type = 'sine';
    whistleOsc.frequency.value = 1200;
    const whistleGain = this.ctx.createGain();
    whistleGain.gain.value = 0.02;
    const whistleLfo = this.ctx.createOscillator();
    whistleLfo.type = 'sine';
    whistleLfo.frequency.value = 0.07;
    const whistleLfoGain = this.ctx.createGain();
    whistleLfoGain.gain.value = 0.015;
    whistleLfo.connect(whistleLfoGain);
    whistleLfoGain.connect(whistleGain.gain);
    whistleLfo.start();

    noise.connect(bp);
    bp.connect(gustGain);
    gustGain.connect(ch.gain);

    whistleOsc.connect(whistleGain);
    whistleGain.connect(ch.gain);
    whistleOsc.start();

    noise.start();
    ch.nodes.push(noise, sweepLfo, gustLfo, whistleOsc, whistleLfo);
  }

  _createThunder(ch) {
    // Thunder = very low frequency rumbles with random cracks
    const noise = this.ctx.createBufferSource();
    noise.buffer = this._createNoiseBuffer('brown');
    noise.loop = true;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 200;
    lp.Q.value = 1;

    // Deep rumble oscillator
    const rumbleOsc = this.ctx.createOscillator();
    rumbleOsc.type = 'sawtooth';
    rumbleOsc.frequency.value = 40;
    const rumbleGain = this.ctx.createGain();
    rumbleGain.gain.value = 0.08;

    // Slow rumble modulation
    const rumbleLfo = this.ctx.createOscillator();
    rumbleLfo.type = 'sine';
    rumbleLfo.frequency.value = 0.03;
    const rumbleLfoGain = this.ctx.createGain();
    rumbleLfoGain.gain.value = 0.06;
    rumbleLfo.connect(rumbleLfoGain);
    rumbleLfoGain.connect(rumbleGain.gain);
    rumbleLfo.start();

    // Overall volume modulation for thunder rolling
    const thunderGain = this.ctx.createGain();
    thunderGain.gain.value = 0.6;
    const thunderLfo = this.ctx.createOscillator();
    thunderLfo.type = 'sine';
    thunderLfo.frequency.value = 0.02;
    const thunderLfoGain = this.ctx.createGain();
    thunderLfoGain.gain.value = 0.4;
    thunderLfo.connect(thunderLfoGain);
    thunderLfoGain.connect(thunderGain.gain);
    thunderLfo.start();

    noise.connect(lp);
    lp.connect(thunderGain);
    thunderGain.connect(ch.gain);

    rumbleOsc.connect(rumbleGain);
    rumbleGain.connect(ch.gain);
    rumbleOsc.start();

    noise.start();
    ch.nodes.push(noise, rumbleOsc, rumbleLfo, thunderLfo);
  }

  _createBirds(ch) {
    // Birds = multiple sine oscillators with chirp-like modulation
    const createBirdVoice = (baseFreq, chirpRate, vol) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = baseFreq;

      // Frequency chirp
      const freqLfo = this.ctx.createOscillator();
      freqLfo.type = 'sine';
      freqLfo.frequency.value = chirpRate;
      const freqGain = this.ctx.createGain();
      freqGain.gain.value = baseFreq * 0.15;
      freqLfo.connect(freqGain);
      freqGain.connect(osc.frequency);
      freqLfo.start();

      // Amplitude envelope (intermittent chirps)
      const ampGain = this.ctx.createGain();
      ampGain.gain.value = vol;
      const ampLfo = this.ctx.createOscillator();
      ampLfo.type = 'square'; // On/off chirps
      ampLfo.frequency.value = chirpRate * 0.3;
      const ampLfoGain = this.ctx.createGain();
      ampLfoGain.gain.value = vol * 0.8;
      ampLfo.connect(ampLfoGain);
      ampLfoGain.connect(ampGain.gain);
      ampLfo.start();

      osc.connect(ampGain);
      ampGain.connect(ch.gain);
      osc.start();

      ch.nodes.push(osc, freqLfo, ampLfo);
    };

    // Multiple bird voices at different frequencies and rhythms
    createBirdVoice(2400, 6, 0.04);
    createBirdVoice(3200, 8, 0.03);
    createBirdVoice(1800, 4, 0.035);
    createBirdVoice(4000, 10, 0.02);
    createBirdVoice(2800, 5, 0.025);

    // Ambient rustling (very quiet white noise layer)
    const rustle = this.ctx.createBufferSource();
    rustle.buffer = this._createNoiseBuffer('pink');
    rustle.loop = true;
    const rustleFilter = this.ctx.createBiquadFilter();
    rustleFilter.type = 'highpass';
    rustleFilter.frequency.value = 3000;
    const rustleGain = this.ctx.createGain();
    rustleGain.gain.value = 0.05;
    rustle.connect(rustleFilter);
    rustleFilter.connect(rustleGain);
    rustleGain.connect(ch.gain);
    rustle.start();
    ch.nodes.push(rustle);
  }

  _createCrickets(ch) {
    // Crickets = high-frequency oscillators with rapid amplitude modulation
    const createCricket = (freq, rate, vol, phase) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;

      // Rapid chirp
      const chirpLfo = this.ctx.createOscillator();
      chirpLfo.type = 'sine';
      chirpLfo.frequency.value = rate;
      const chirpGain = this.ctx.createGain();
      chirpGain.gain.value = vol;
      chirpLfo.connect(chirpGain);
      chirpGain.connect(osc.frequency);
      chirpLfo.start();

      // Pulsing amplitude
      const ampGain = this.ctx.createGain();
      ampGain.gain.value = vol * 0.5;
      const ampLfo = this.ctx.createOscillator();
      ampLfo.type = 'sine';
      ampLfo.frequency.value = rate * 0.5;
      const ampLfoGain = this.ctx.createGain();
      ampLfoGain.gain.value = vol * 0.5;
      ampLfo.connect(ampLfoGain);
      ampLfoGain.connect(ampGain.gain);
      ampLfo.start();

      osc.connect(ampGain);
      ampGain.connect(ch.gain);
      osc.start(this.ctx.currentTime + phase);

      ch.nodes.push(osc, chirpLfo, ampLfo);
    };

    createCricket(4200, 40, 0.03, 0);
    createCricket(4800, 35, 0.025, 0.3);
    createCricket(5200, 45, 0.02, 0.7);
    createCricket(3800, 38, 0.02, 1.0);
  }

  _createStream(ch) {
    // Stream = white noise filtered and modulated to sound like flowing water
    const noise = this.ctx.createBufferSource();
    noise.buffer = this._createNoiseBuffer('white');
    noise.loop = true;

    // Bandpass for water character
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2000;
    bp.Q.value = 0.4;

    // Gentle flow modulation
    const flowGain = this.ctx.createGain();
    flowGain.gain.value = 0.6;
    const flowLfo = this.ctx.createOscillator();
    flowLfo.type = 'sine';
    flowLfo.frequency.value = 0.3;
    const flowLfoGain = this.ctx.createGain();
    flowLfoGain.gain.value = 0.15;
    flowLfo.connect(flowLfoGain);
    flowLfoGain.connect(flowGain.gain);
    flowLfo.start();

    // Babbling/splashing layer
    const babble = this.ctx.createBufferSource();
    babble.buffer = this._createNoiseBuffer('pink');
    babble.loop = true;
    const babbleBp = this.ctx.createBiquadFilter();
    babbleBp.type = 'bandpass';
    babbleBp.frequency.value = 4000;
    babbleBp.Q.value = 1;
    const babbleGain = this.ctx.createGain();
    babbleGain.gain.value = 0.1;
    const babbleLfo = this.ctx.createOscillator();
    babbleLfo.type = 'sine';
    babbleLfo.frequency.value = 1.2;
    const babbleLfoGain = this.ctx.createGain();
    babbleLfoGain.gain.value = 0.08;
    babbleLfo.connect(babbleLfoGain);
    babbleLfoGain.connect(babbleGain.gain);
    babbleLfo.start();

    noise.connect(bp);
    bp.connect(flowGain);
    flowGain.connect(ch.gain);

    babble.connect(babbleBp);
    babbleBp.connect(babbleGain);
    babbleGain.connect(ch.gain);

    noise.start();
    babble.start();
    ch.nodes.push(noise, flowLfo, babble, babbleLfo);
  }

  _createFireplace(ch) {
    // Fireplace = brown noise with crackling high-frequency pops
    const base = this.ctx.createBufferSource();
    base.buffer = this._createNoiseBuffer('brown');
    base.loop = true;

    const baseLp = this.ctx.createBiquadFilter();
    baseLp.type = 'lowpass';
    baseLp.frequency.value = 600;

    const baseGain = this.ctx.createGain();
    baseGain.gain.value = 0.5;
    const baseLfo = this.ctx.createOscillator();
    baseLfo.type = 'sine';
    baseLfo.frequency.value = 0.1;
    const baseLfoGain = this.ctx.createGain();
    baseLfoGain.gain.value = 0.1;
    baseLfo.connect(baseLfoGain);
    baseLfoGain.connect(baseGain.gain);
    baseLfo.start();

    // Crackling layer
    const crackle = this.ctx.createBufferSource();
    crackle.buffer = this._createNoiseBuffer('white');
    crackle.loop = true;
    const crackleBp = this.ctx.createBiquadFilter();
    crackleBp.type = 'highpass';
    crackleBp.frequency.value = 3000;
    const crackleGain = this.ctx.createGain();
    crackleGain.gain.value = 0.06;
    // Random-ish crackling via modulation
    const crackleLfo = this.ctx.createOscillator();
    crackleLfo.type = 'square';
    crackleLfo.frequency.value = 3;
    const crackleLfoGain = this.ctx.createGain();
    crackleLfoGain.gain.value = 0.05;
    crackleLfo.connect(crackleLfoGain);
    crackleLfoGain.connect(crackleGain.gain);
    crackleLfo.start();

    // Pop layer
    const popNoise = this.ctx.createBufferSource();
    popNoise.buffer = this._createNoiseBuffer('white');
    popNoise.loop = true;
    const popBp = this.ctx.createBiquadFilter();
    popBp.type = 'bandpass';
    popBp.frequency.value = 1500;
    popBp.Q.value = 3;
    const popGain = this.ctx.createGain();
    popGain.gain.value = 0.03;
    const popLfo = this.ctx.createOscillator();
    popLfo.type = 'square';
    popLfo.frequency.value = 0.7;
    const popLfoGain = this.ctx.createGain();
    popLfoGain.gain.value = 0.03;
    popLfo.connect(popLfoGain);
    popLfoGain.connect(popGain.gain);
    popLfo.start();

    base.connect(baseLp);
    baseLp.connect(baseGain);
    baseGain.connect(ch.gain);

    crackle.connect(crackleBp);
    crackleBp.connect(crackleGain);
    crackleGain.connect(ch.gain);

    popNoise.connect(popBp);
    popBp.connect(popGain);
    popGain.connect(ch.gain);

    base.start();
    crackle.start();
    popNoise.start();
    ch.nodes.push(base, baseLfo, crackle, crackleLfo, popNoise, popLfo);
  }

  _createCafe(ch) {
    // Coffee shop = layered noise with speech-like modulation
    // Chatter layer (filtered noise modulated like speech)
    const chatter = this.ctx.createBufferSource();
    chatter.buffer = this._createNoiseBuffer('pink');
    chatter.loop = true;

    const chatterBp = this.ctx.createBiquadFilter();
    chatterBp.type = 'bandpass';
    chatterBp.frequency.value = 800;
    chatterBp.Q.value = 0.8;

    const chatterGain = this.ctx.createGain();
    chatterGain.gain.value = 0.3;
    // Speech-like rhythm modulation
    const speechLfo = this.ctx.createOscillator();
    speechLfo.type = 'sine';
    speechLfo.frequency.value = 3;
    const speechLfoGain = this.ctx.createGain();
    speechLfoGain.gain.value = 0.12;
    speechLfo.connect(speechLfoGain);
    speechLfoGain.connect(chatterGain.gain);
    speechLfo.start();

    // Room tone (quiet brown noise base)
    const room = this.ctx.createBufferSource();
    room.buffer = this._createNoiseBuffer('brown');
    room.loop = true;
    const roomLp = this.ctx.createBiquadFilter();
    roomLp.type = 'lowpass';
    roomLp.frequency.value = 500;
    const roomGain = this.ctx.createGain();
    roomGain.gain.value = 0.15;

    // Dish/cup clinks (high-frequency pings)
    const clinks = this.ctx.createBufferSource();
    clinks.buffer = this._createNoiseBuffer('white');
    clinks.loop = true;
    const clinkBp = this.ctx.createBiquadFilter();
    clinkBp.type = 'bandpass';
    clinkBp.frequency.value = 5000;
    clinkBp.Q.value = 5;
    const clinkGain = this.ctx.createGain();
    clinkGain.gain.value = 0.01;
    const clinkLfo = this.ctx.createOscillator();
    clinkLfo.type = 'square';
    clinkLfo.frequency.value = 0.3;
    const clinkLfoGain = this.ctx.createGain();
    clinkLfoGain.gain.value = 0.01;
    clinkLfo.connect(clinkLfoGain);
    clinkLfoGain.connect(clinkGain.gain);
    clinkLfo.start();

    // Espresso machine hiss (occasional)
    const hiss = this.ctx.createBufferSource();
    hiss.buffer = this._createNoiseBuffer('white');
    hiss.loop = true;
    const hissBp = this.ctx.createBiquadFilter();
    hissBp.type = 'highpass';
    hissBp.frequency.value = 4000;
    const hissGain = this.ctx.createGain();
    hissGain.gain.value = 0.015;
    const hissLfo = this.ctx.createOscillator();
    hissLfo.type = 'sine';
    hissLfo.frequency.value = 0.05;
    const hissLfoGain = this.ctx.createGain();
    hissLfoGain.gain.value = 0.015;
    hissLfo.connect(hissLfoGain);
    hissLfoGain.connect(hissGain.gain);
    hissLfo.start();

    chatter.connect(chatterBp);
    chatterBp.connect(chatterGain);
    chatterGain.connect(ch.gain);

    room.connect(roomLp);
    roomLp.connect(roomGain);
    roomGain.connect(ch.gain);

    clinks.connect(clinkBp);
    clinkBp.connect(clinkGain);
    clinkGain.connect(ch.gain);

    hiss.connect(hissBp);
    hissBp.connect(hissGain);
    hissGain.connect(ch.gain);

    chatter.start();
    room.start();
    clinks.start();
    hiss.start();
    ch.nodes.push(chatter, speechLfo, room, clinks, clinkLfo, hiss, hissLfo);
  }
}

/* ══════════════════════════════════════════════
   VISUALIZER
   ══════════════════════════════════════════════ */

class Visualizer {
  constructor(canvas, engine) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.engine = engine;
    this.animId = null;
    this.enabled = true;
  }

  start() {
    if (!this.enabled) return;
    this._resize();
    this._draw();
  }

  stop() {
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
    this._drawIdle();
  }

  toggle(enabled) {
    this.enabled = enabled;
    if (!enabled) {
      this.stop();
    }
  }

  _resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = rect.width * devicePixelRatio;
    this.canvas.height = rect.height * devicePixelRatio;
    this.ctx.scale(devicePixelRatio, devicePixelRatio);
  }

  _draw() {
    const data = this.engine.getAnalyserData();
    const w = this.canvas.width / devicePixelRatio;
    const h = this.canvas.height / devicePixelRatio;

    this.ctx.clearRect(0, 0, w, h);

    if (!data) {
      this._drawIdle();
      this.animId = requestAnimationFrame(() => this._draw());
      return;
    }

    const barCount = Math.min(64, data.length);
    const barWidth = w / barCount;
    const maxHeight = h * 0.85;

    // Get computed style colors
    const style = getComputedStyle(document.documentElement);
    const c1 = style.getPropertyValue('--viz-color-1').trim() || '#6366f1';
    const c2 = style.getPropertyValue('--viz-color-2').trim() || '#8b5cf6';

    for (let i = 0; i < barCount; i++) {
      const val = data[i] / 255;
      const barH = Math.max(2, val * maxHeight);
      const x = i * barWidth + barWidth * 0.15;
      const bw = barWidth * 0.7;

      // Gradient per bar
      const grad = this.ctx.createLinearGradient(0, h, 0, h - barH);
      grad.addColorStop(0, c1);
      grad.addColorStop(1, c2);
      this.ctx.fillStyle = grad;
      this.ctx.globalAlpha = 0.5 + val * 0.5;

      // Rounded top
      const radius = Math.min(bw / 2, 3);
      this.ctx.beginPath();
      this.ctx.moveTo(x, h);
      this.ctx.lineTo(x, h - barH + radius);
      this.ctx.arcTo(x, h - barH, x + radius, h - barH, radius);
      this.ctx.arcTo(x + bw, h - barH, x + bw, h - barH + radius, radius);
      this.ctx.lineTo(x + bw, h);
      this.ctx.fill();
    }

    this.ctx.globalAlpha = 1;
    this.animId = requestAnimationFrame(() => this._draw());
  }

  _drawIdle() {
    const w = this.canvas.width / devicePixelRatio;
    const h = this.canvas.height / devicePixelRatio;
    this.ctx.clearRect(0, 0, w, h);

    // Draw flat bars at minimum height
    const barCount = 64;
    const barWidth = w / barCount;
    const style = getComputedStyle(document.documentElement);
    const c1 = style.getPropertyValue('--viz-color-1').trim() || '#6366f1';

    this.ctx.fillStyle = c1;
    this.ctx.globalAlpha = 0.15;

    for (let i = 0; i < barCount; i++) {
      const x = i * barWidth + barWidth * 0.15;
      const bw = barWidth * 0.7;
      this.ctx.fillRect(x, h - 3, bw, 3);
    }
    this.ctx.globalAlpha = 1;
  }
}

/* ══════════════════════════════════════════════
   APPLICATION CONTROLLER
   ══════════════════════════════════════════════ */

class SoundScapeApp {
  constructor() {
    this.engine = new AudioEngine();
    this.visualizer = null;
    this.isPlaying = false;
    this.activePreset = null;
    this.mixerState = {}; // { soundId: volume }
    this.presets = [];
    this.settings = {};
    this.timerInterval = null;

    this._bindDOM();
    this._loadState();
    this._initVisualizer();
    this._listenMessages();
  }

  /* ── DOM Binding ── */
  _bindDOM() {
    // Master play
    this.$playBtn = document.getElementById('masterPlayBtn');
    this.$playIcon = document.getElementById('playIcon');
    this.$pauseIcon = document.getElementById('pauseIcon');
    this.$playBtn.addEventListener('click', () => this.togglePlayback());

    // Master volume
    this.$masterVolume = document.getElementById('masterVolume');
    this.$masterVolumeValue = document.getElementById('masterVolumeValue');
    this.$masterVolume.addEventListener('input', (e) => {
      const vol = parseInt(e.target.value) / 100;
      this.engine.setMasterVolume(vol);
      this.$masterVolumeValue.textContent = `${e.target.value}%`;
      this._saveSettings({ masterVolume: vol });
    });

    // Presets
    this.$presetGrid = document.getElementById('presetGrid');
    this.$savePresetBtn = document.getElementById('savePresetBtn');
    this.$savePresetBtn.addEventListener('click', () => this._showSavePresetModal());

    // Mixer
    this.$soundMixer = document.getElementById('soundMixer');
    this.$resetMixerBtn = document.getElementById('resetMixerBtn');
    this.$resetMixerBtn.addEventListener('click', () => this.resetMixer());

    // Timer
    this.$timerDisplay = document.getElementById('timerDisplay');
    this.$timerCancelBtn = document.getElementById('timerCancelBtn');
    document.querySelectorAll('.timer-btn[data-minutes]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const mins = parseInt(e.target.dataset.minutes);
        if (mins > 0) {
          this.setTimer(mins);
        } else {
          this.clearTimer();
        }
      });
    });

    // Modals
    this.$statsModal = document.getElementById('statsModal');
    this.$settingsModal = document.getElementById('settingsModal');
    this.$savePresetModal = document.getElementById('savePresetModal');

    document.getElementById('statsBtn').addEventListener('click', () => this._showStats());
    document.getElementById('settingsBtn').addEventListener('click', () => this._showSettings());

    document.querySelectorAll('.modal-close').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.target.closest('.modal').classList.add('hidden');
      });
    });

    // Click outside modal to close
    document.querySelectorAll('.modal').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.add('hidden');
      });
    });

    // Settings controls
    document.getElementById('fadeInSetting').addEventListener('change', (e) => {
      const val = Math.max(0, Math.min(30, parseInt(e.target.value) || 0));
      this.engine.fadeIn = val;
      this._saveSettings({ fadeInSeconds: val });
    });

    document.getElementById('fadeOutSetting').addEventListener('change', (e) => {
      const val = Math.max(0, Math.min(30, parseInt(e.target.value) || 0));
      this.engine.fadeOut = val;
      this._saveSettings({ fadeOutSeconds: val });
    });

    document.getElementById('visualizerToggle').addEventListener('change', (e) => {
      const show = e.target.checked;
      this.visualizer?.toggle(show);
      document.getElementById('visualizerContainer').style.display = show ? '' : 'none';
      this._saveSettings({ showVisualizer: show });
    });

    document.getElementById('themeSetting').addEventListener('change', (e) => {
      this._applyTheme(e.target.value);
      this._saveSettings({ theme: e.target.value });
    });

    // Save preset modal
    document.getElementById('savePresetConfirmBtn').addEventListener('click', () => this._saveCustomPreset());

    // Review dismiss
    document.getElementById('dismissReview')?.addEventListener('click', () => {
      document.getElementById('reviewBanner').classList.add('hidden');
      chrome.storage.local.get('stats', (data) => {
        const stats = data.stats || {};
        stats.review_dismissed_until = Date.now() + 7 * 86400000; // 7 days
        chrome.storage.local.set({ stats });
      });
    });
  }

  /* ── State Management ── */
  async _loadState() {
    const data = await chrome.storage.local.get([
      'presets', 'settings', 'mixerState', 'isPlaying', 'activePreset', 'timerEnd'
    ]);

    this.presets = data.presets || [];
    this.settings = data.settings || {};
    this.mixerState = data.mixerState || {};

    // Apply settings
    const vol = this.settings.masterVolume ?? 0.7;
    this.$masterVolume.value = Math.round(vol * 100);
    this.$masterVolumeValue.textContent = `${Math.round(vol * 100)}%`;
    this.engine.masterVolume = vol;
    this.engine.fadeIn = this.settings.fadeInSeconds ?? 2;
    this.engine.fadeOut = this.settings.fadeOutSeconds ?? 3;

    document.getElementById('fadeInSetting').value = this.settings.fadeInSeconds ?? 2;
    document.getElementById('fadeOutSetting').value = this.settings.fadeOutSeconds ?? 3;
    document.getElementById('visualizerToggle').checked = this.settings.showVisualizer !== false;
    document.getElementById('themeSetting').value = this.settings.theme || 'auto';

    if (this.settings.showVisualizer === false) {
      document.getElementById('visualizerContainer').style.display = 'none';
      this.visualizer?.toggle(false);
    }

    this._applyTheme(this.settings.theme || 'auto');
    this._renderPresets();
    this._renderMixer();

    // Restore timer display
    if (data.timerEnd && data.timerEnd > Date.now()) {
      this._startTimerDisplay(data.timerEnd);
    }
  }

  async _saveSettings(partial) {
    this.settings = { ...this.settings, ...partial };
    await chrome.storage.local.set({ settings: this.settings });
  }

  async _saveMixerState() {
    await chrome.storage.local.set({ mixerState: this.mixerState });
    chrome.runtime.sendMessage({
      type: 'UPDATE_STATE',
      isPlaying: this.isPlaying,
      mixerState: this.mixerState,
      activePreset: this.activePreset
    }).catch(() => {});
  }

  /* ── Theme ── */
  _applyTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else if (theme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }

  /* ── Playback ── */
  togglePlayback() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  play() {
    this.engine.init();
    this.engine.resume();

    // If no sounds active, load first preset
    const activeSounds = Object.entries(this.mixerState).filter(([_, v]) => v > 0);
    if (activeSounds.length === 0 && this.presets.length > 0) {
      this._loadPreset(this.presets[0]);
      return; // _loadPreset calls play
    }

    // Start all active sounds
    activeSounds.forEach(([id, vol]) => {
      this.engine.setChannelVolume(id, vol);
    });

    this.isPlaying = true;
    this._updatePlayButton();
    this.visualizer?.start();
    this._saveMixerState();

    chrome.runtime.sendMessage({ type: 'INCREMENT_SESSION' }).catch(() => {});
    EngagementTracker?.trackEvent('play', { sounds: Object.keys(this.mixerState).filter(k => this.mixerState[k] > 0) });

    document.getElementById('visualizerContainer').classList.add('playing');
  }

  pause() {
    this.engine.stopAll();
    this.isPlaying = false;
    this._updatePlayButton();
    this.visualizer?.stop();
    this._saveMixerState();

    EngagementTracker?.trackEvent('pause');
    document.getElementById('visualizerContainer').classList.remove('playing');
  }

  _updatePlayButton() {
    if (this.isPlaying) {
      this.$playIcon.classList.add('hidden');
      this.$pauseIcon.classList.remove('hidden');
      this.$playBtn.setAttribute('aria-label', 'Pause playback');
    } else {
      this.$playIcon.classList.remove('hidden');
      this.$pauseIcon.classList.add('hidden');
      this.$playBtn.setAttribute('aria-label', 'Start playback');
    }
  }

  /* ── Presets ── */
  _renderPresets() {
    this.$presetGrid.innerHTML = '';
    this.presets.forEach(preset => {
      const card = document.createElement('div');
      card.className = `preset-card${preset.id === this.activePreset ? ' active' : ''}${preset.custom ? ' custom' : ''}`;
      card.setAttribute('role', 'radio');
      card.setAttribute('aria-checked', preset.id === this.activePreset ? 'true' : 'false');
      card.setAttribute('aria-label', preset.name);
      card.setAttribute('tabindex', '0');

      card.innerHTML = `
        <span class="preset-icon">${preset.icon}</span>
        <span class="preset-name">${preset.name}</span>
        <span class="preset-desc">${preset.description || ''}</span>
        ${preset.custom ? '<button class="delete-preset" title="Delete preset" aria-label="Delete preset">&times;</button>' : ''}
      `;

      card.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-preset')) {
          this._deletePreset(preset.id);
          return;
        }
        this._loadPreset(preset);
      });

      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this._loadPreset(preset);
        }
      });

      this.$presetGrid.appendChild(card);
    });
  }

  _loadPreset(preset) {
    // Stop current sounds
    if (this.isPlaying) {
      Object.keys(this.mixerState).forEach(id => {
        if (this.mixerState[id] > 0) {
          this.engine.stopChannel(id);
        }
      });
    }

    // Set new mixer state
    this.mixerState = {};
    SOUND_LIBRARY.forEach(s => { this.mixerState[s.id] = 0; });
    Object.entries(preset.sounds).forEach(([id, vol]) => {
      this.mixerState[id] = vol;
    });

    this.activePreset = preset.id;
    this._renderMixer();
    this._renderPresets();

    // Start playing
    this.engine.init();
    this.engine.resume();
    Object.entries(this.mixerState).forEach(([id, vol]) => {
      if (vol > 0) this.engine.setChannelVolume(id, vol);
    });

    this.isPlaying = true;
    this._updatePlayButton();
    this.visualizer?.start();
    this._saveMixerState();

    chrome.runtime.sendMessage({ type: 'INCREMENT_SESSION' }).catch(() => {});
    EngagementTracker?.trackEvent('preset_load', { preset: preset.id });
    document.getElementById('visualizerContainer').classList.add('playing');
  }

  async _deletePreset(presetId) {
    this.presets = this.presets.filter(p => p.id !== presetId);
    await chrome.storage.local.set({ presets: this.presets });
    chrome.runtime.sendMessage({ type: 'DELETE_CUSTOM_PRESET', presetId }).catch(() => {});
    this._renderPresets();
    EngagementTracker?.trackEvent('preset_delete', { presetId });
  }

  _showSavePresetModal() {
    const activeSounds = Object.entries(this.mixerState).filter(([_, v]) => v > 0);
    if (activeSounds.length === 0) {
      // Flash the mixer section
      this.$soundMixer.style.outline = '2px solid var(--color-warning)';
      setTimeout(() => { this.$soundMixer.style.outline = ''; }, 1500);
      return;
    }
    document.getElementById('presetNameInput').value = '';
    document.getElementById('presetIconInput').value = '🎶';
    this.$savePresetModal.classList.remove('hidden');
    document.getElementById('presetNameInput').focus();
  }

  async _saveCustomPreset() {
    const name = document.getElementById('presetNameInput').value.trim();
    const icon = document.getElementById('presetIconInput').value.trim() || '🎶';
    if (!name) return;

    const activeSounds = {};
    Object.entries(this.mixerState).forEach(([id, vol]) => {
      if (vol > 0) activeSounds[id] = vol;
    });

    const preset = {
      id: `custom_${Date.now()}`,
      name,
      icon,
      sounds: activeSounds,
      description: `Custom: ${Object.keys(activeSounds).join(', ')}`,
      custom: true
    };

    this.presets.push(preset);
    await chrome.storage.local.set({ presets: this.presets });
    chrome.runtime.sendMessage({ type: 'SAVE_CUSTOM_PRESET', preset }).catch(() => {});
    this.$savePresetModal.classList.add('hidden');
    this._renderPresets();
    EngagementTracker?.trackEvent('preset_save', { name });
  }

  /* ── Mixer ── */
  _renderMixer() {
    this.$soundMixer.innerHTML = '';

    SOUND_LIBRARY.forEach(sound => {
      const vol = this.mixerState[sound.id] || 0;
      const pct = Math.round(vol * 100);
      const isActive = vol > 0;

      const channel = document.createElement('div');
      channel.className = `sound-channel${isActive ? ' active' : ''}`;

      channel.innerHTML = `
        <span class="channel-icon">${sound.icon}</span>
        <div class="channel-info">
          <span class="channel-name">${sound.name}</span>
          <input type="range" class="channel-slider" min="0" max="100" value="${pct}"
                 data-sound="${sound.id}" aria-label="${sound.name} volume">
        </div>
        <span class="channel-value">${pct > 0 ? pct + '%' : 'Off'}</span>
      `;

      const slider = channel.querySelector('.channel-slider');
      const valueDisplay = channel.querySelector('.channel-value');

      slider.addEventListener('input', (e) => {
        const newVol = parseInt(e.target.value) / 100;
        this.mixerState[sound.id] = newVol;
        valueDisplay.textContent = newVol > 0 ? `${e.target.value}%` : 'Off';
        channel.classList.toggle('active', newVol > 0);

        if (this.isPlaying) {
          this.engine.setChannelVolume(sound.id, newVol);
        }

        this.activePreset = null;
        this._renderPresets();
        this._saveMixerState();
      });

      this.$soundMixer.appendChild(channel);
    });
  }

  resetMixer() {
    // Stop all sounds
    if (this.isPlaying) {
      this.pause();
    }
    this.mixerState = {};
    SOUND_LIBRARY.forEach(s => { this.mixerState[s.id] = 0; });
    this.activePreset = null;
    this._renderMixer();
    this._renderPresets();
    this._saveMixerState();
    EngagementTracker?.trackEvent('mixer_reset');
  }

  /* ── Timer ── */
  setTimer(minutes) {
    chrome.runtime.sendMessage({ type: 'SET_TIMER', minutes });
    const end = Date.now() + minutes * 60 * 1000;
    this._startTimerDisplay(end);

    // Highlight active timer button
    document.querySelectorAll('.timer-btn').forEach(btn => {
      btn.classList.toggle('active', parseInt(btn.dataset.minutes) === minutes);
    });
    this.$timerCancelBtn.classList.remove('hidden');

    EngagementTracker?.trackEvent('timer_set', { minutes });
  }

  clearTimer() {
    chrome.runtime.sendMessage({ type: 'CLEAR_TIMER' });
    this._stopTimerDisplay();
    document.querySelectorAll('.timer-btn').forEach(btn => btn.classList.remove('active'));
    this.$timerCancelBtn.classList.add('hidden');
    this.$timerDisplay.textContent = '';
    EngagementTracker?.trackEvent('timer_clear');
  }

  _startTimerDisplay(endTime) {
    this._stopTimerDisplay();
    const update = () => {
      const remaining = Math.max(0, endTime - Date.now());
      if (remaining <= 0) {
        this.$timerDisplay.textContent = '';
        this.$timerCancelBtn.classList.add('hidden');
        document.querySelectorAll('.timer-btn').forEach(btn => btn.classList.remove('active'));
        this._stopTimerDisplay();
        return;
      }
      const mins = Math.floor(remaining / 60000);
      const secs = Math.floor((remaining % 60000) / 1000);
      this.$timerDisplay.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    };
    update();
    this.timerInterval = setInterval(update, 1000);
    this.$timerCancelBtn.classList.remove('hidden');
  }

  _stopTimerDisplay() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  /* ── Stats Modal ── */
  async _showStats() {
    chrome.runtime.sendMessage({ type: 'GET_STATS' }, (resp) => {
      if (!resp) return;
      document.getElementById('statMinutes').textContent = resp.totalMinutes.toLocaleString();
      document.getElementById('statSessions').textContent = resp.sessions.toLocaleString();
      document.getElementById('statDays').textContent = resp.daysSinceInstall;
      const avg = resp.sessions > 0 ? Math.round(resp.totalMinutes / resp.sessions) : 0;
      document.getElementById('statAvg').textContent = avg;
    });
    this.$statsModal.classList.remove('hidden');
    EngagementTracker?.trackEvent('view_stats');
  }

  /* ── Settings Modal ── */
  _showSettings() {
    this.$settingsModal.classList.remove('hidden');
    EngagementTracker?.trackEvent('view_settings');
  }

  /* ── Visualizer ── */
  _initVisualizer() {
    const canvas = document.getElementById('visualizerCanvas');
    this.visualizer = new Visualizer(canvas, this.engine);
    this.visualizer._resize();
    this.visualizer._drawIdle();

    // Resize handler
    window.addEventListener('resize', () => {
      this.visualizer._resize();
      if (this.isPlaying) {
        // Continues animating
      } else {
        this.visualizer._drawIdle();
      }
    });
  }

  /* ── Message Listener ── */
  _listenMessages() {
    chrome.runtime.onMessage.addListener((msg) => {
      switch (msg.type) {
        case 'TOGGLE_PLAYBACK':
          this.togglePlayback();
          break;
        case 'NEXT_PRESET': {
          const currentIdx = this.presets.findIndex(p => p.id === this.activePreset);
          const nextIdx = (currentIdx + 1) % this.presets.length;
          if (this.presets[nextIdx]) {
            this._loadPreset(this.presets[nextIdx]);
          }
          break;
        }
        case 'TIMER_EXPIRED':
          this.pause();
          this._stopTimerDisplay();
          this.$timerDisplay.textContent = 'Done!';
          document.querySelectorAll('.timer-btn').forEach(btn => btn.classList.remove('active'));
          setTimeout(() => { this.$timerDisplay.textContent = ''; }, 3000);
          break;
      }
    });
  }
}

/* ══════════════════════════════════════════════
   INIT
   ══════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  window.app = new SoundScapeApp();
});
