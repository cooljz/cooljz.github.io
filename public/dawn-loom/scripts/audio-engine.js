(function (root, factory) {
  let musicDep = null;
  if (typeof module === 'object' && module.exports) {
    musicDep = require('./music-theory.js');
  } else if (root && root.DawnMusic) {
    musicDep = root.DawnMusic;
  }
  const api = factory(musicDep);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.DawnAudio = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (DawnMusic) {
  'use strict';

  function createAudioEngine(options) {
    const opts = options || {};
    const music = opts.music || DawnMusic;
    let ctx = null;
    let masterGain = null;
    let compressor = null;
    let voiceBus = null;
    let reverbNode = null;
    let reverbSend = null;
    let delayL = null;
    let delayR = null;
    let delayFeedbackL = null;
    let delayFeedbackR = null;
    let delayWet = null;
    let noiseBuffer = null;

    let muted = false;
    let volume = 0.72;
    let reverbAmount = 0.36;
    let bpm = 102;
    let padEnabled = false;
    let padNodes = null;
    let currentScaleId = 'pentatonic';
    let lastFrameTime = 0;
    let frameAttacks = 0;
    let activeVoices = 0;
    const MAX_VOICES = 28;
    const MAX_ATTACKS_PER_FRAME = 6;

    function createNoiseBuffer(audioCtx) {
      const len = Math.floor(audioCtx.sampleRate * 0.4);
      const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }
      return buf;
    }

    function createReverbIR(audioCtx, durationSec, decay) {
      const len = Math.floor(audioCtx.sampleRate * durationSec);
      const buf = audioCtx.createBuffer(2, len, audioCtx.sampleRate);
      for (let ch = 0; ch < 2; ch += 1) {
        const data = buf.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < len; i += 1) {
          const t = i / len;
          const white = Math.random() * 2 - 1;
          // Gentle one-pole lowpass softens tail into warm wooden room reverb
          lp = lp * 0.62 + white * 0.38;
          const env = Math.pow(1 - t, decay) * Math.min(1, i / (audioCtx.sampleRate * 0.015));
          data[i] = lp * env;
        }
      }
      return buf;
    }

    function initGraph() {
      if (ctx) return true;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      ctx = new AudioCtx();

      compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.14;

      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : volume;

      voiceBus = ctx.createGain();
      voiceBus.gain.value = 0.85;

      // Dry path
      voiceBus.connect(compressor);

      // Reverb send
      reverbNode = ctx.createConvolver();
      reverbNode.buffer = createReverbIR(ctx, 2.2, 2.4);
      reverbSend = ctx.createGain();
      reverbSend.gain.value = reverbAmount * 0.65;
      voiceBus.connect(reverbSend);
      reverbSend.connect(reverbNode);
      reverbNode.connect(compressor);

      // Tempo-synced stereo ping-pong delay
      const dt = Math.max(0.14, Math.min(0.65, (60 / bpm) * 0.75));
      delayL = ctx.createDelay(1.2);
      delayR = ctx.createDelay(1.2);
      delayL.delayTime.value = dt;
      delayR.delayTime.value = dt * 0.667;

      const delayFilter = ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 2600;

      delayFeedbackL = ctx.createGain();
      delayFeedbackR = ctx.createGain();
      delayFeedbackL.gain.value = 0.28;
      delayFeedbackR.gain.value = 0.24;

      delayWet = ctx.createGain();
      delayWet.gain.value = Math.min(0.32, reverbAmount * 0.45);

      const merger = ctx.createChannelMerger(2);

      voiceBus.connect(delayFilter);
      delayFilter.connect(delayL);
      delayL.connect(delayFeedbackL);
      delayFeedbackL.connect(delayR);
      delayR.connect(delayFeedbackR);
      delayFeedbackR.connect(delayL);

      delayL.connect(merger, 0, 0);
      delayR.connect(merger, 0, 1);
      merger.connect(delayWet);
      delayWet.connect(compressor);

      compressor.connect(masterGain);
      masterGain.connect(ctx.destination);

      noiseBuffer = createNoiseBuffer(ctx);
      return true;
    }

    function unlock() {
      if (!initGraph()) return false;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      if (padEnabled && !padNodes) {
        startPad();
      }
      return ctx.state === 'running';
    }

    function isReady() {
      return Boolean(ctx && ctx.state === 'running');
    }

    function getState() {
      if (!ctx) return 'uninitialized';
      return ctx.state;
    }

    function setMuted(next) {
      muted = Boolean(next);
      if (masterGain && ctx) {
        masterGain.gain.setTargetAtTime(muted ? 0 : volume, ctx.currentTime, 0.025);
      }
    }

    function setVolume(val) {
      volume = Math.max(0, Math.min(1, Number(val) || 0));
      if (masterGain && ctx && !muted) {
        masterGain.gain.setTargetAtTime(volume, ctx.currentTime, 0.025);
      }
    }

    function setReverb(val) {
      reverbAmount = Math.max(0, Math.min(1, Number(val) || 0));
      if (reverbSend && ctx) {
        reverbSend.gain.setTargetAtTime(reverbAmount * 0.65, ctx.currentTime, 0.04);
      }
      if (delayWet && ctx) {
        delayWet.gain.setTargetAtTime(Math.min(0.32, reverbAmount * 0.45), ctx.currentTime, 0.04);
      }
    }

    function setBpm(nextBpm) {
      bpm = Math.max(40, Math.min(220, Number(nextBpm) || 100));
      if (delayL && delayR && ctx) {
        const dt = Math.max(0.14, Math.min(0.65, (60 / bpm) * 0.75));
        delayL.delayTime.setTargetAtTime(dt, ctx.currentTime, 0.08);
        delayR.delayTime.setTargetAtTime(dt * 0.667, ctx.currentTime, 0.08);
      }
    }

    function stopPad() {
      if (!padNodes || !ctx) return;
      const now = ctx.currentTime;
      const old = padNodes;
      padNodes = null;
      old.gain.gain.setTargetAtTime(0.0001, now, 0.35);
      setTimeout(() => {
        try {
          old.osc1.stop();
          old.osc2.stop();
          old.osc3.stop();
          old.lfo.stop();
          old.gain.disconnect();
        } catch {
          // ignore already stopped
        }
      }, 1600);
    }

    function startPad() {
      if (!ctx || !compressor) return;
      stopPad();
      const now = ctx.currentTime;
      const scale = music ? music.getScale(currentScaleId) : { rootMidi: 60 };
      const rootMidi = Math.max(40, Math.min(55, scale.rootMidi - 12));
      const fRoot = music ? music.midiToFreq(rootMidi) : 130.81;
      const fFifth = music ? music.midiToFreq(rootMidi + 7) : 196;
      const fOct = music ? music.midiToFreq(rootMidi + 12) : 261.63;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const osc3 = ctx.createOscillator();
      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc3.type = 'triangle';
      osc1.frequency.value = fRoot;
      osc2.frequency.value = fFifth;
      osc3.frequency.value = fOct * 1.002;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      filter.Q.value = 0.8;

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.09;
      lfoGain.gain.value = 140;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.052, now + 1.4);

      osc1.connect(filter);
      osc2.connect(filter);
      osc3.connect(filter);
      filter.connect(gain);
      gain.connect(compressor);
      if (reverbNode) gain.connect(reverbNode);

      osc1.start(now);
      osc2.start(now);
      osc3.start(now);
      lfo.start(now);

      padNodes = { osc1, osc2, osc3, lfo, gain, filter };
    }

    function setPadEnabled(enabled) {
      padEnabled = Boolean(enabled);
      if (!ctx || ctx.state !== 'running') return;
      if (padEnabled) {
        startPad();
      } else {
        stopPad();
      }
    }

    function setScale(scaleId) {
      if (currentScaleId === scaleId) return;
      currentScaleId = scaleId;
      if (padEnabled && padNodes && ctx && ctx.state === 'running') {
        startPad();
      }
    }

    function canTrigger() {
      if (!ctx || ctx.state !== 'running' || muted) return false;
      const now = ctx.currentTime;
      if (Math.abs(now - lastFrameTime) > 0.012) {
        lastFrameTime = now;
        frameAttacks = 0;
      }
      if (frameAttacks >= MAX_ATTACKS_PER_FRAME || activeVoices >= MAX_VOICES) {
        return false;
      }
      frameAttacks += 1;
      activeVoices += 1;
      return true;
    }

    function releaseVoice(afterMs) {
      setTimeout(() => {
        activeVoices = Math.max(0, activeVoices - 1);
      }, afterMs);
    }

    function createPanner(xNorm) {
      if (typeof ctx.createStereoPanner === 'function') {
        const pan = ctx.createStereoPanner();
        pan.pan.value = Math.max(-0.65, Math.min(0.65, (xNorm - 0.5) * 1.15));
        pan.connect(voiceBus);
        return pan;
      }
      return voiceBus;
    }

    function playChime(midi, velocity, voice, xNorm) {
      if (!canTrigger()) return;
      const now = ctx.currentTime;
      const freq = music ? music.midiToFreq(midi) : 440;
      const vel = Math.max(0.12, Math.min(1, Number(velocity) || 0.6));
      const dest = createPanner(typeof xNorm === 'number' ? xNorm : 0.5);
      const amp = vel * 0.24;

      if (voice === 'bell') {
        // Glassy FM bell with subtle inharmonic overtone
        const carrier = ctx.createOscillator();
        const mod = ctx.createOscillator();
        const modGain = ctx.createGain();
        const env = ctx.createGain();
        carrier.type = 'sine';
        carrier.frequency.setValueAtTime(freq, now);
        mod.type = 'sine';
        mod.frequency.setValueAtTime(freq * 2.756, now);

        modGain.gain.setValueAtTime(freq * 0.65 * vel, now);
        modGain.gain.exponentialRampToValueAtTime(0.01, now + 0.55);

        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(amp * 0.72, now + 0.006);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

        mod.connect(modGain);
        modGain.connect(carrier.frequency);
        carrier.connect(env);
        env.connect(dest);

        carrier.start(now);
        mod.start(now);
        carrier.stop(now + 1.4);
        mod.stop(now + 0.7);
        releaseVoice(1400);
        return;
      }

      if (voice === 'rhodes') {
        // Warm electric piano tine
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const subGain = ctx.createGain();
        const env = ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(freq, now);
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(freq * 2, now);

        subGain.gain.setValueAtTime(0.22 * vel, now);
        subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(amp * 0.9, now + 0.012);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);

        osc1.connect(env);
        osc2.connect(subGain);
        subGain.connect(env);
        env.connect(dest);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 1.0);
        osc2.stop(now + 0.3);
        releaseVoice(1000);
        return;
      }

      if (voice === 'pluck') {
        // Filtered warm plucked string
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const env = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(Math.min(5800, freq * 6.5), now);
        filter.frequency.exponentialRampToValueAtTime(Math.max(220, freq * 1.15), now + 0.42);
        filter.Q.value = 1.6;

        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(amp * 1.05, now + 0.004);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.56);

        osc.connect(filter);
        filter.connect(env);
        env.connect(dest);

        osc.start(now);
        osc.stop(now + 0.6);
        releaseVoice(600);
        return;
      }

      // Default: warm marimba with woody attack transient
      const body = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const hGain = ctx.createGain();
      const env = ctx.createGain();
      body.type = 'sine';
      body.frequency.setValueAtTime(freq, now);
      harmonic.type = 'sine';
      harmonic.frequency.setValueAtTime(freq * 4, now);

      hGain.gain.setValueAtTime(0.28 * vel, now);
      hGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(amp, now + 0.005);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);

      body.connect(env);
      harmonic.connect(hGain);
      hGain.connect(env);
      env.connect(dest);

      body.start(now);
      harmonic.start(now);
      body.stop(now + 0.5);
      harmonic.stop(now + 0.08);
      releaseVoice(500);
    }

    function playBumper(sound, velocity, xNorm) {
      if (!canTrigger()) return;
      const now = ctx.currentTime;
      const vel = Math.max(0.18, Math.min(1, Number(velocity) || 0.6));
      const dest = createPanner(typeof xNorm === 'number' ? xNorm : 0.5);

      if (sound === 'kick') {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(135, now);
        osc.frequency.exponentialRampToValueAtTime(46, now + 0.14);
        env.gain.setValueAtTime(0.26 * vel, now);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
        osc.connect(env);
        env.connect(dest);
        osc.start(now);
        osc.stop(now + 0.25);
        releaseVoice(260);
        return;
      }

      if (sound === 'rim' && noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1850;
        bp.Q.value = 4.2;
        const env = ctx.createGain();
        env.gain.setValueAtTime(0.16 * vel, now);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
        src.connect(bp);
        bp.connect(env);
        env.connect(dest);
        src.start(now);
        src.stop(now + 0.08);
        releaseVoice(90);
        return;
      }

      // Default woodblock
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(760, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.045);
      env.gain.setValueAtTime(0.18 * vel, now);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
      osc.connect(env);
      env.connect(dest);
      osc.start(now);
      osc.stop(now + 0.1);
      releaseVoice(110);
    }

    return {
      unlock,
      isReady,
      getState,
      setMuted,
      setVolume,
      setReverb,
      setBpm,
      setPadEnabled,
      setScale,
      playChime,
      playBumper,
    };
  }

  return { createAudioEngine };
});
