/* =========================================================
   APEX RUSH — shared helpers
   ========================================================= */
(function (A) {
  "use strict";

  var TAU = Math.PI * 2;

  A.TAU = TAU;
  A.clamp = function (v, min, max) {
    return v < min ? min : v > max ? max : v;
  };
  A.lerp = function (a, b, t) { return a + (b - a) * t; };
  A.smoothstep = function (t) { return t * t * (3 - 2 * t); };
  A.sign = function (v) { return v < 0 ? -1 : v > 0 ? 1 : 0; };

  A.wrapAngle = function (a) {
    a = (a + Math.PI) % TAU;
    if (a < 0) a += TAU;
    return a - Math.PI;
  };
  A.angleDiff = function (target, current) {
    return A.wrapAngle(target - current);
  };
  A.dist = function (x1, y1, x2, y2) {
    return Math.hypot(x2 - x1, y2 - y1);
  };

  /* Seeded pseudo-random generator so scenery is stable per track. */
  A.rng = function (seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  };

  A.roundRect = function (ctx, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  };

  /* m:ss.mmm */
  A.formatTime = function (seconds) {
    if (!isFinite(seconds) || seconds < 0) seconds = 0;
    var totalMs = Math.round(seconds * 1000);
    var m = Math.floor(totalMs / 60000);
    var s = Math.floor((totalMs % 60000) / 1000);
    var ms = totalMs % 1000;
    return m + ":" + String(s).padStart(2, "0") + "." + String(ms).padStart(3, "0");
  };

  /* 0:00.00 — compact lap readout */
  A.formatLap = function (seconds) {
    if (!isFinite(seconds) || seconds <= 0) return "--:--.--";
    var total = Math.round(seconds * 100);
    var m = Math.floor(total / 6000);
    var s = Math.floor((total % 6000) / 100);
    var cs = total % 100;
    return m + ":" + String(s).padStart(2, "0") + "." + String(cs).padStart(2, "0");
  };

  A.formatNumber = function (n) {
    return Math.round(n).toLocaleString("en-US");
  };

  A.hexToRgba = function (hex, alpha) {
    var h = hex.replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + alpha + ")";
  };

  A.pointInRect = function (px, py, r) {
    return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
  };
}(window.APEX = window.APEX || {}));
