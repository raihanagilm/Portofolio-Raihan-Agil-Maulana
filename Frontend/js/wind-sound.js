// Synthesized wind gust sound (Web Audio API, no audio files).
// Browsers only allow audio after a user gesture, so the context is
// created on the first pointerdown/keydown and gusts stay silent before that.
(function () {
  'use strict';

  var ctx = null;

  function getContext() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) {
      try {
        ctx = new AC();
      } catch (err) {
        console.warn('[WindSound] AudioContext unavailable:', err);
        return null;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function (err) {
        console.debug('[WindSound] Resume blocked until user gesture:', err);
      });
    }
    return ctx;
  }

  function unlock() {
    getContext();
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('keydown', unlock);
  }

  window.addEventListener('pointerdown', unlock);
  window.addEventListener('keydown', unlock);

  function makeNoise(c, seconds, brown) {
    var length = Math.floor(c.sampleRate * seconds);
    var buffer = c.createBuffer(1, length, c.sampleRate);
    var data = buffer.getChannelData(0);
    var last = 0;
    for (var i = 0; i < length; i++) {
      var white = Math.random() * 2 - 1;
      if (brown) {
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.5;
      } else {
        data[i] = white;
      }
    }
    return buffer;
  }

  function airLayer(c, out, t, dur, cfg) {
    var src = c.createBufferSource();
    src.buffer = makeNoise(c, dur, cfg.brown);
    var filter = c.createBiquadFilter();
    filter.type = cfg.type;
    filter.Q.value = cfg.q;
    filter.frequency.setValueAtTime(cfg.f0, t);
    filter.frequency.exponentialRampToValueAtTime(cfg.f1, t + dur * 0.45);
    filter.frequency.exponentialRampToValueAtTime(cfg.f2, t + dur);
    var gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(cfg.peak, t + dur * 0.3);
    gain.gain.exponentialRampToValueAtTime(cfg.peak * 0.55, t + dur * 0.6);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    src.start(t);
    src.stop(t + dur + 0.05);
  }

  function leafRustle(c, out, t, dur, strength) {
    var src = c.createBufferSource();
    src.buffer = makeNoise(c, dur, false);
    var hp = c.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 3200;
    var gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    var steps = 14;
    for (var i = 1; i <= steps; i++) {
      var level = (i % 2 ? 0.05 : 0.008) * strength * Math.random() + 0.002;
      gain.gain.linearRampToValueAtTime(level, t + (dur * i) / steps);
    }
    gain.gain.linearRampToValueAtTime(0.0001, t + dur + 0.05);
    src.connect(hp);
    hp.connect(gain);
    gain.connect(out);
    src.start(t);
    src.stop(t + dur + 0.1);
  }

  function playGust(options) {
    var fromUser = !!(options && options.userGesture);
    var c = fromUser ? getContext() : ctx;
    if (!c || c.state === 'closed' || (!fromUser && c.state !== 'running')) return;
    var strength = Math.max(0.2, Math.min(1, (options && options.strength) || 1));
    var dur = (options && options.duration) || 2.8;
    var t = c.currentTime + 0.02;

    var out = c.createGain();
    out.gain.value = 0.9;
    if (c.createStereoPanner) {
      var pan = c.createStereoPanner();
      pan.pan.setValueAtTime(0.75, t);
      pan.pan.linearRampToValueAtTime(-0.75, t + dur);
      out.connect(pan);
      pan.connect(c.destination);
    } else {
      out.connect(c.destination);
    }

    airLayer(c, out, t, dur, { brown: true, type: 'bandpass', q: 0.7, f0: 260, f1: 950, f2: 300, peak: 0.32 * strength });
    airLayer(c, out, t + 0.15, dur * 0.85, { brown: false, type: 'bandpass', q: 1.4, f0: 1800, f1: 3400, f2: 1600, peak: 0.035 * strength });
    leafRustle(c, out, t + dur * 0.25, dur * 0.5, strength);
  }

  window.WindSound = { playGust: playGust };
})();
