/* =========================================================
   APEX RUSH — procedural audio (WebAudio, no assets)
   ========================================================= */
(function (A) {
  "use strict";

  var Audio = {
    ctx: null,
    master: null,
    enabled: true,
    _engine: null,
    _skid: null,
    _noiseBuffer: null,

    init: function () {
      if (this.ctx) {
        if (this.ctx.state === "suspended") this.ctx.resume();
        return;
      }
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      try {
        this.ctx = new Ctx();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.enabled ? 0.85 : 0;
        this.master.connect(this.ctx.destination);
        this._buildNoise();
      } catch (err) {
        this.ctx = null;
      }
    },

    _buildNoise: function () {
      var ctx = this.ctx;
      var length = Math.floor(ctx.sampleRate * 1.5);
      var buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      var data = buffer.getChannelData(0);
      for (var i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
      this._noiseBuffer = buffer;
    },

    setEnabled: function (on) {
      this.enabled = !!on;
      if (!this.ctx) return;
      var now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(this.enabled ? 0.85 : 0, now, 0.05);
    },

    beep: function (freq, duration, type, volume) {
      if (!this.ctx || !this.enabled) return;
      var ctx = this.ctx;
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      var now = ctx.currentTime;
      var vol = volume == null ? 0.12 : volume;
      osc.type = type || "square";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (duration || 0.12));
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + (duration || 0.12) + 0.03);
    },

    click: function () { this.beep(620, 0.05, "triangle", 0.05); },

    countdown: function (final) {
      this.beep(final ? 880 : 440, final ? 0.4 : 0.13, "square", final ? 0.16 : 0.1);
    },

    lap: function () { this.beep(760, 0.09, "triangle", 0.09); },

    finish: function () {
      var self = this;
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        setTimeout(function () { self.beep(f, 0.24, "triangle", 0.11); }, i * 110);
      });
    },

    crash: function () {
      if (!this.ctx || !this.enabled) return;
      var ctx = this.ctx;
      var src = ctx.createBufferSource();
      var gain = ctx.createGain();
      var filter = ctx.createBiquadFilter();
      var now = ctx.currentTime;
      src.buffer = this._noiseBuffer;
      filter.type = "lowpass";
      filter.frequency.value = 900;
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      src.start(now);
      src.stop(now + 0.25);
    },

    startEngine: function () {
      this.init();
      if (!this.ctx) return;
      if (this._engine) { this._engine.gain.gain.setTargetAtTime(0.032, this.ctx.currentTime, 0.15); return; }
      var ctx = this.ctx;
      var gain = ctx.createGain();
      var filter = ctx.createBiquadFilter();
      var osc1 = ctx.createOscillator();
      var osc2 = ctx.createOscillator();
      gain.gain.value = 0.0001;
      filter.type = "lowpass";
      filter.frequency.value = 720;
      filter.Q.value = 4;
      osc1.type = "sawtooth";
      osc2.type = "sawtooth";
      osc1.frequency.value = 64;
      osc2.frequency.value = 64;
      osc2.detune.value = 11;
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      osc1.start();
      osc2.start();
      this._engine = { osc1: osc1, osc2: osc2, gain: gain, filter: filter };
      gain.gain.setTargetAtTime(0.032, ctx.currentTime, 0.2);
    },

    setEngine: function (ratio, throttle, active) {
      if (!this.ctx || !this._engine) return;
      var now = this.ctx.currentTime;
      var e = this._engine;
      var safe = A.clamp(ratio || 0, 0, 1);
      var freq = 58 + safe * 128 + (throttle || 0) * 18;
      e.osc1.frequency.setTargetAtTime(freq, now, 0.06);
      e.osc2.frequency.setTargetAtTime(freq, now, 0.06);
      e.filter.frequency.setTargetAtTime(560 + safe * 900 + (throttle || 0) * 200, now, 0.08);
      e.gain.gain.setTargetAtTime(active === false ? 0.0001 : 0.03 + safe * 0.016, now, 0.08);
    },

    stopEngine: function () {
      if (!this.ctx || !this._engine) return;
      this._engine.gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.12);
    },

    startSkid: function () {
      if (!this.ctx || this._skid) return;
      var ctx = this.ctx;
      var src = ctx.createBufferSource();
      var filter = ctx.createBiquadFilter();
      var gain = ctx.createGain();
      src.buffer = this._noiseBuffer;
      src.loop = true;
      filter.type = "bandpass";
      filter.frequency.value = 1500;
      filter.Q.value = 0.7;
      gain.gain.value = 0.0001;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      src.start();
      this._skid = { src: src, filter: filter, gain: gain };
    },

    setSkid: function (level) {
      if (!this.ctx) return;
      if (!this._skid) {
        if (level <= 0.01) return;
        this.startSkid();
        if (!this._skid) return;
      }
      var now = this.ctx.currentTime;
      var target = A.clamp(level || 0, 0, 1) * 0.075;
      this._skid.gain.gain.setTargetAtTime(target <= 0 ? 0.0001 : target, now, 0.06);
      this._skid.filter.frequency.setTargetAtTime(1200 + level * 900, now, 0.08);
    },

    stopAll: function () {
      this.stopEngine();
      this.setSkid(0);
    }
  };

  A.Audio = Audio;
}(window.APEX = window.APEX || {}));
