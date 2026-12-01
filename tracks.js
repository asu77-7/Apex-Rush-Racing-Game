/* =========================================================
   APEX RUSH — track definitions and spline geometry
   ========================================================= */
(function (A) {
  "use strict";

  var SAMPLES_PER_SEGMENT = 46;

  function catmullRom(points, perSegment) {
    var out = [];
    var n = points.length;
    for (var i = 0; i < n; i++) {
      var p0 = points[(i - 1 + n) % n];
      var p1 = points[i];
      var p2 = points[(i + 1) % n];
      var p3 = points[(i + 2) % n];
      for (var j = 0; j < perSegment; j++) {
        var t = j / perSegment;
        var t2 = t * t;
        var t3 = t2 * t;
        out.push({
          x: 0.5 * ((2 * p1[0]) +
            (-p0[0] + p2[0]) * t +
            (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
            (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          y: 0.5 * ((2 * p1[1]) +
            (-p0[1] + p2[1]) * t +
            (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
            (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
        });
      }
    }
    return out;
  }

  function buildTrack(config) {
    var raw = catmullRom(config.points, SAMPLES_PER_SEGMENT);
    var n = raw.length;
    var total = 0;
    var i, dx, dy;

    var samples = new Array(n);
    for (i = 0; i < n; i++) {
      var a = raw[i];
      var b = raw[(i + 1) % n];
      var c = raw[(i - 1 + n) % n];
      dx = a.x - c.x;
      dy = a.y - c.y;
      samples[i] = {
        x: a.x,
        y: a.y,
        s: total,
        heading: Math.atan2(dy, dx)
      };
      total += Math.hypot(b.x - a.x, b.y - a.y);
    }

    /* Optionally re-base the lap so the grid and finish line sit on a
       calmer part of the circuit rather than the spline seam. */
    if (config.startFraction) {
      var shift = Math.round(config.startFraction * n) % n;
      samples = samples.slice(shift).concat(samples.slice(0, shift));
      var acc = 0;
      for (i = 0; i < n; i++) {
        samples[i].s = acc;
        var nextPoint = samples[(i + 1) % n];
        acc += Math.hypot(nextPoint.x - samples[i].x, nextPoint.y - samples[i].y);
      }
      total = acc;
    }

    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (i = 0; i < n; i++) {
      minX = Math.min(minX, raw[i].x);
      minY = Math.min(minY, raw[i].y);
      maxX = Math.max(maxX, raw[i].x);
      maxY = Math.max(maxY, raw[i].y);
    }

    var half = config.width / 2;
    var track = {
      id: config.id,
      name: config.name,
      subtitle: config.subtitle,
      difficulty: config.difficulty,
      laps: config.laps || 3,
      width: config.width,
      halfWidth: half,
      theme: config.theme,
      samples: samples,
      total: total,
      lengthKm: (total * 0.0004).toFixed(2),
      bounds: { x: minX, y: minY, w: maxX - minX, h: maxY - minY },
      gridSlots: [],
      minX: minX,
      minY: minY,
      maxX: maxX,
      maxY: maxY
    };

    track.normalizeS = function (s) {
      s = s % total;
      if (s < 0) s += total;
      return s;
    };

    track.indexAtS = function (s) {
      s = track.normalizeS(s);
      var lo = 0, hi = n - 1;
      while (lo < hi) {
        var mid = (lo + hi + 1) >> 1;
        if (samples[mid].s <= s) lo = mid;
        else hi = mid - 1;
      }
      return lo;
    };

    track.pointAt = function (s, lateral) {
      s = track.normalizeS(s);
      var idx = track.indexAtS(s);
      var p = samples[idx];
      var lat = lateral || 0;
      return {
        x: p.x - Math.sin(p.heading) * lat,
        y: p.y + Math.cos(p.heading) * lat,
        heading: p.heading,
        index: idx
      };
    };

    track.nearest = function (x, y, hint) {
      var best = 0;
      var bestD = Infinity;
      var scan = function (from, to) {
        for (var k = from; k <= to; k++) {
          var idx = ((k % n) + n) % n;
          var px = samples[idx].x - x;
          var py = samples[idx].y - y;
          var d = px * px + py * py;
          if (d < bestD) { bestD = d; best = idx; }
        }
      };

      if (hint == null) scan(0, n - 1);
      else scan(hint - 34, hint + 34);

      if (bestD > 130 * 130) scan(0, n - 1);

      var p = samples[best];
      var q = samples[(best + 1) % n];
      var abx = q.x - p.x;
      var aby = q.y - p.y;
      var len2 = abx * abx + aby * aby;
      var t = 0;
      if (len2 > 0) t = ((x - p.x) * abx + (y - p.y) * aby) / len2;
      t = A.clamp(t, 0, 1);
      var cx = p.x + abx * t;
      var cy = p.y + aby * t;
      var dist = Math.hypot(x - cx, y - cy);
      return {
        index: best,
        dist: dist,
        s: p.s + Math.sqrt(len2) * t,
        x: cx,
        y: cy,
        heading: p.heading
      };
    };

    /* Largest absolute heading change within `range` px ahead. */
    track.maxTurnAhead = function (s, range) {
      var base = track.pointAt(s, 0).heading;
      var worst = 0;
      for (var d = 24; d <= range; d += 24) {
        var h = track.pointAt(s + d, 0).heading;
        var diff = Math.abs(A.wrapAngle(h - base));
        if (diff > worst) worst = diff;
      }
      return worst;
    };

    track.gridSlots = [];
    for (i = 0; i < 5; i++) {
      var row = Math.floor(i / 2);
      var col = i % 2;
      track.gridSlots.push({
        s: total - 120 - row * 82,
        lateral: col === 0 ? -54 : 54
      });
    }

    return track;
  }

  var TRACK_CONFIGS = [
    {
      id: "sunset",
      name: "SUNSET LOOP",
      subtitle: "Wide sweepers and long straights. Learn to carry speed.",
      difficulty: "ROOKIE",
      laps: 3,
      width: 236,
      startFraction: 0.125,
      points: [
        [-760, -430], [-150, -548], [520, -470], [900, -180],
        [880, 240], [560, 500], [-20, 560], [-560, 470],
        [-920, 140], [-960, -220]
      ],
      theme: {
        ground: "#413d31",
        ground2: "#4d4839",
        asphalt: "#26272d",
        asphaltDark: "#1c1d22",
        line: "rgba(244, 238, 224, 0.55)",
        curbA: "#c94a3f",
        curbB: "#efe6d8",
        accent: "#ffb347",
        decor: "#2c3628",
        decor2: "#3d4a33",
        dust: "#b7a377",
        skyTint: "rgba(255, 160, 70, 0.06)"
      }
    },
    {
      id: "harbor",
      name: "HARBOR SPRINT",
      subtitle: "Tight corners between the containers. Brake early.",
      difficulty: "TECHNICAL",
      laps: 3,
      width: 220,
      startFraction: 0.125,
      points: [
        [-820, -380], [-200, -540], [400, -500], [840, -240],
        [920, 150], [640, 430], [240, 330], [-60, 470],
        [-560, 500], [-940, 220], [-980, -140]
      ],
      theme: {
        ground: "#2e3a41",
        ground2: "#37444c",
        asphalt: "#22272c",
        asphaltDark: "#191d21",
        line: "rgba(210, 238, 248, 0.55)",
        curbA: "#2f6f8f",
        curbB: "#e8f4f8",
        accent: "#5ad8ff",
        decor: "#3d4b54",
        decor2: "#4c5e69",
        dust: "#8fa5b0",
        skyTint: "rgba(90, 190, 255, 0.05)"
      }
    },
    {
      id: "alpine",
      name: "ALPINE RIDGE",
      subtitle: "Narrow, heavy and merciless. Smooth hands win here.",
      difficulty: "EXPERT",
      laps: 3,
      width: 202,
      startFraction: 0.15,
      points: [
        [-900, -460], [-300, -620], [340, -560], [860, -300],
        [980, 80], [760, 420], [300, 520], [-120, 360],
        [-520, 500], [-960, 260], [-1040, -120]
      ],
      theme: {
        ground: "#2b3534",
        ground2: "#344140",
        asphalt: "#23252a",
        asphaltDark: "#1a1c21",
        line: "rgba(226, 234, 244, 0.55)",
        curbA: "#7a3fa8",
        curbB: "#e9e2f2",
        accent: "#c76bff",
        decor: "#1d2a28",
        decor2: "#2a3a37",
        dust: "#b9c6cf",
        skyTint: "rgba(160, 120, 255, 0.06)"
      }
    }
  ];

  A.TRACKS = TRACK_CONFIGS.map(buildTrack);

  A.getTrack = function (id) {
    for (var i = 0; i < A.TRACKS.length; i++) {
      if (A.TRACKS[i].id === id) return A.TRACKS[i];
    }
    return A.TRACKS[0];
  };
}(window.APEX = window.APEX || {}));
