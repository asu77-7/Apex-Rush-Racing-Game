/* =========================================================
   APEX RUSH — canvas renderer (track, cars, effects, HUD)
   ========================================================= */
(function (A) {
  "use strict";

  var MAX_SKIDS = 420;
  var MAX_PARTICLES = 220;

  function Renderer(canvas, minimap, gauge) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.minimap = minimap;
    this.mctx = minimap ? minimap.getContext("2d") : null;
    this.gauge = gauge;
    this.gctx = gauge ? gauge.getContext("2d") : null;
    this.track = null;
    this.tex = null;
    this.texCache = {};
    this.skids = [];
    this.particles = [];
    this.cam = { x: 0, y: 0, zoom: 1 };
    this.baseZoom = 0.94;
    this.shake = 0;
    this.quality = "high";
    this.dpr = 1;
    this.cssW = 0;
    this.cssH = 0;
    this._skidTimer = 0;
    this._smokeTimer = 0;
    this._time = 0;
    this._muzzle = 0;
    this.resize();
  }

  Renderer.prototype.resize = function () {
    var rect = this.canvas.getBoundingClientRect();
    var w = Math.max(320, rect.width || window.innerWidth);
    var h = Math.max(240, rect.height || window.innerHeight);
    var dpr = Math.min(window.devicePixelRatio || 1, this.quality === "low" ? 1.25 : 2);
    this.dpr = dpr;
    this.cssW = w;
    this.cssH = h;
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.canvas.style.width = w + "px";
    this.canvas.style.height = h + "px";

    if (this.minimap) {
      var mw = 190, mh = 150;
      this.minimap.width = Math.floor(mw * dpr);
      this.minimap.height = Math.floor(mh * dpr);
    }
    if (this.gauge) {
      var size = this.gauge.clientWidth || 240;
      this.gauge.width = Math.floor(size * dpr);
      this.gauge.height = Math.floor(size * dpr);
    }
  };

  Renderer.prototype.setQuality = function (quality) {
    this.quality = quality === "low" ? "low" : "high";
    this.skids.length = 0;
    this.particles.length = 0;
    this.resize();
  };

  Renderer.prototype.setTrack = function (track) {
    this.track = track;
    this.skids.length = 0;
    this.particles.length = 0;
    this.tex = this._getTexture(track);
    var p = track.pointAt(0, 0);
    this.cam.x = p.x;
    this.cam.y = p.y;
    this.cam.zoom = this.baseZoom;
    this.shake = 0;
  };

  Renderer.prototype._getTexture = function (track) {
    var key = track.id + ":" + this.quality;
    if (this.texCache[key]) return this.texCache[key];
    var tex = this._buildTexture(track);
    this.texCache[key] = tex;
    return tex;
  };

  Renderer.prototype._buildTexture = function (track) {
    var theme = track.theme;
    var scale = this.quality === "low" ? 0.62 : 0.9;
    var margin = 520;
    var originX = track.minX - margin;
    var originY = track.minY - margin;
    var worldW = track.bounds.w + margin * 2;
    var worldH = track.bounds.h + margin * 2;

    var c = document.createElement("canvas");
    c.width = Math.max(2, Math.ceil(worldW * scale));
    c.height = Math.max(2, Math.ceil(worldH * scale));
    var g = c.getContext("2d");
    g.scale(scale, scale);
    g.translate(-originX, -originY);
    g.lineJoin = "round";
    g.lineCap = "round";

    var rng = A.rng(track.id.length * 7919 + track.samples.length * 131 + 17);
    var half = track.halfWidth;
    var width = track.width;

    /* ---- ground ---- */
    g.fillStyle = theme.ground;
    g.fillRect(originX, originY, worldW, worldH);

    for (var i = 0; i < 90; i++) {
      var gx = originX + rng() * worldW;
      var gy = originY + rng() * worldH;
      var gr = 50 + rng() * 190;
      var grad = g.createRadialGradient(gx, gy, 0, gx, gy, gr);
      grad.addColorStop(0, A.hexToRgba(theme.ground2, 0.4));
      grad.addColorStop(1, A.hexToRgba(theme.ground2, 0));
      g.fillStyle = grad;
      g.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
    }

    /* ---- scenery (outside the ribbon) ---- */
    var props = this.quality === "low" ? 46 : 96;
    var attempts = props * 6;
    while (props > 0 && attempts-- > 0) {
      var px = track.minX - margin * 0.55 + rng() * (track.bounds.w + margin * 1.1);
      var py = track.minY - margin * 0.55 + rng() * (track.bounds.h + margin * 1.1);
      var near = track.nearest(px, py, null);
      if (near.dist < half + 105) continue;
      this._drawProp(g, theme, track, px, py, rng);
      props--;
    }

    /* ---- tyre stacks just outside quick corners ---- */
    var stacks = 0;
    for (var si = 20; si < track.samples.length - 20 && stacks < 26; si += 9) {
      var a1 = track.samples[si - 6].heading;
      var a2 = track.samples[(si + 6) % track.samples.length].heading;
      var turn = A.wrapAngle(a2 - a1);
      if (Math.abs(turn) < 0.16) continue;
      var side = turn > 0 ? -1 : 1;
      var sp = track.samples[si];
      var off = half + 58;
      var sx = sp.x - Math.sin(sp.heading) * off * side;
      var sy = sp.y + Math.cos(sp.heading) * off * side;
      for (var t = 0; t < 3; t++) {
        g.beginPath();
        g.arc(sx + t * 13, sy - t * 9, 7, 0, A.TAU);
        g.fillStyle = "rgba(12,13,15,0.88)";
        g.fill();
        g.lineWidth = 2;
        g.strokeStyle = "rgba(230,232,236,0.25)";
        g.stroke();
      }
      stacks++;
    }

    /* ---- track surface ---- */
    var path = new Path2D();
    for (var i2 = 0; i2 < track.samples.length; i2++) {
      var s = track.samples[i2];
      if (i2 === 0) path.moveTo(s.x, s.y);
      else path.lineTo(s.x, s.y);
    }
    path.closePath();

    g.strokeStyle = theme.asphaltDark;
    g.lineWidth = width + 54;
    g.stroke(path);

    g.strokeStyle = theme.asphalt;
    g.lineWidth = width;
    g.stroke(path);

    /* asphalt grain */
    g.save();
    g.globalAlpha = 0.05;
    for (var k = 0; k < (this.quality === "low" ? 900 : 2600); k++) {
      var distS = rng() * track.total;
      var lat = (rng() * 2 - 1) * (half - 6);
      var pt = track.pointAt(distS, lat);
      g.fillStyle = rng() > 0.5 ? "#ffffff" : "#000000";
      g.fillRect(pt.x, pt.y, 2.4, 2.4);
    }
    g.restore();

    /* edge lines */
    this._strokeOffset(g, track, half - 6, theme.line, 4);
    this._strokeOffset(g, track, -(half - 6), theme.line, 4);

    /* curbs */
    this._drawCurbs(g, track, theme);

    /* start line */
    this._drawStartLine(g, track, theme);

    /* direction chevrons */
    [0.28, 0.52, 0.76].forEach(function (f) {
      var cp = track.pointAt(track.total * f, 0);
      g.save();
      g.translate(cp.x, cp.y);
      g.rotate(cp.heading);
      g.strokeStyle = "rgba(255,255,255,0.16)";
      g.lineWidth = 9;
      g.lineCap = "butt";
      for (var n = 0; n < 3; n++) {
        g.beginPath();
        g.moveTo(n * 26 - 16, -34);
        g.lineTo(n * 26 + 4, 0);
        g.lineTo(n * 26 - 16, 34);
        g.stroke();
      }
      g.restore();
    });

    /* painted branding near the line */
    var bp = track.pointAt(track.total * 0.42, 0);
    g.save();
    g.translate(bp.x, bp.y);
    g.rotate(bp.heading);
    g.fillStyle = "rgba(255,255,255,0.10)";
    g.font = "700 76px Orbitron, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("APEX", 0, 0);
    g.restore();

    return {
      canvas: c,
      scale: scale,
      originX: originX,
      originY: originY,
      worldW: worldW,
      worldH: worldH
    };
  };

  Renderer.prototype._drawProp = function (g, theme, track, x, y, rng) {
    var kind = track.id;
    if (kind === "sunset") {
      if (rng() > 0.42) {
        var r = 8 + rng() * 13;
        g.fillStyle = "rgba(0,0,0,0.18)";
        g.beginPath();
        g.ellipse(x + 4, y + 5, r + 4, r * 0.7, 0, 0, A.TAU);
        g.fill();
        g.fillStyle = theme.decor;
        g.beginPath();
        g.arc(x, y, r, 0, A.TAU);
        g.fill();
        g.fillStyle = A.hexToRgba(theme.decor2, 0.85);
        g.beginPath();
        g.arc(x - r * 0.24, y - r * 0.28, r * 0.55, 0, A.TAU);
        g.fill();
      } else {
        g.fillStyle = "rgba(0,0,0,0.2)";
        g.beginPath();
        g.ellipse(x + 3, y + 4, 12 + rng() * 8, 8, 0, 0, A.TAU);
        g.fill();
        g.fillStyle = "#6f675a";
        g.beginPath();
        g.ellipse(x, y, 10 + rng() * 7, 7 + rng() * 5, rng() * 3, 0, A.TAU);
        g.fill();
      }
    } else if (kind === "harbor") {
      var w = 42 + rng() * 40;
      var h = 18 + rng() * 10;
      g.save();
      g.translate(x, y);
      g.rotate(rng() * 0.6 - 0.3);
      g.fillStyle = "rgba(0,0,0,0.25)";
      g.fillRect(-w / 2 + 4, -h / 2 + 5, w, h);
      g.fillStyle = rng() > 0.5 ? theme.decor : theme.decor2;
      g.fillRect(-w / 2, -h / 2, w, h);
      g.fillStyle = "rgba(255,255,255,0.10)";
      g.fillRect(-w / 2 + 3, -h / 2 + 3, w - 6, 3);
      g.strokeStyle = "rgba(0,0,0,0.25)";
      g.lineWidth = 1.5;
      g.strokeRect(-w / 2, -h / 2, w, h);
      g.restore();
    } else {
      var size = 12 + rng() * 11;
      g.fillStyle = "rgba(0,0,0,0.3)";
      g.beginPath();
      g.ellipse(x + 4, y + 6, size, size * 0.55, 0, 0, A.TAU);
      g.fill();
      g.fillStyle = theme.decor;
      g.beginPath();
      g.moveTo(x, y - size * 1.5);
      g.lineTo(x + size * 0.7, y + size * 0.6);
      g.lineTo(x - size * 0.7, y + size * 0.6);
      g.closePath();
      g.fill();
      g.fillStyle = "rgba(230,240,246,0.72)";
      g.beginPath();
      g.moveTo(x, y - size * 1.5);
      g.lineTo(x + size * 0.3, y - size * 0.55);
      g.lineTo(x - size * 0.3, y - size * 0.55);
      g.closePath();
      g.fill();
    }
  };

  Renderer.prototype._strokeOffset = function (g, track, lateral, color, lineWidth) {
    g.beginPath();
    for (var i = 0; i < track.samples.length; i++) {
      var s = track.samples[i];
      var x = s.x - Math.sin(s.heading) * lateral;
      var y = s.y + Math.cos(s.heading) * lateral;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
    g.strokeStyle = color;
    g.lineWidth = lineWidth;
    g.stroke();
  };

  Renderer.prototype._drawCurbs = function (g, track, theme) {
    var n = track.samples.length;
    var half = track.halfWidth;
    var step = 6;
    g.lineWidth = 15;
    g.lineCap = "butt";

    for (var i = 0; i < n; i += step) {
      var s = track.samples[i];
      if (s.s < 300 || s.s > track.total - 300) continue;
      var ahead = track.samples[(i + 8) % n];
      var turn = Math.abs(A.wrapAngle(ahead.heading - s.heading));
      if (turn < 0.055) continue;

      var color = (Math.floor(i / step) % 2 === 0) ? theme.curbA : theme.curbB;
      var next = track.samples[Math.min(i + step, n - 1)];
      for (var side = -1; side <= 1; side += 2) {
        var off = (half + 6) * side;
        var x1 = s.x - Math.sin(s.heading) * off;
        var y1 = s.y + Math.cos(s.heading) * off;
        var x2 = next.x - Math.sin(next.heading) * off;
        var y2 = next.y + Math.cos(next.heading) * off;
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.strokeStyle = color;
        g.stroke();
      }
    }
  };

  Renderer.prototype._drawStartLine = function (g, track, theme) {
    var p = track.pointAt(0, 0);
    var half = track.halfWidth;
    var cells = 10;
    var cell = (half * 2) / cells;
    g.save();
    g.translate(p.x, p.y);
    g.rotate(p.heading);
    for (var row = 0; row < 2; row++) {
      for (var col = 0; col < cells; col++) {
        g.fillStyle = (row + col) % 2 === 0 ? "rgba(245,247,250,0.92)" : "rgba(24,26,30,0.95)";
        g.fillRect(-14 + row * 14, -half + col * cell, 14, cell);
      }
    }
    g.fillStyle = A.hexToRgba(theme.accent, 0.9);
    g.fillRect(-18, -half - 10, 4, half * 2 + 20);
    g.fillRect(18, -half - 10, 4, half * 2 + 20);
    g.restore();
  };

  /* ---------------- frame draw ---------------- */

  Renderer.prototype.draw = function (race, dt) {
    if (!this.track || this.track !== race.track) this.setTrack(race.track);
    var ctx = this.ctx;
    var dpr = this.dpr;
    var w = this.cssW;
    var h = this.cssH;
    var theme = race.track.theme;
    var player = race.player;

    var time = this._time += dt;
    if (dt <= 0) dt = 0.0001;

    var speedRatio = A.clamp(player.speed / player.model.spec.maxSpeed, 0, 1);
    var zoomTarget = this.baseZoom * (1 - 0.17 * speedRatio);
    var followX = player.x + player.vx * 0.33;
    var followY = player.y + player.vy * 0.33;
    var k = 1 - Math.exp(-dt * 5.5);
    this.cam.x = A.lerp(this.cam.x, followX, k);
    this.cam.y = A.lerp(this.cam.y, followY, k);
    this.cam.zoom = A.lerp(this.cam.zoom, zoomTarget, 1 - Math.exp(-dt * 2.4));

    if (player.wallShake > 0) {
      this.shake = Math.max(this.shake, player.wallShake);
      player.wallShake *= Math.exp(-dt * 7);
      if (player.wallShake < 0.01) player.wallShake = 0;
    }
    this.shake *= Math.exp(-dt * 3.4);

    var shakeX = 0, shakeY = 0;
    if (this.quality !== "low" && this.shake > 0.01) {
      shakeX = (Math.random() * 2 - 1) * this.shake * 14;
      shakeY = (Math.random() * 2 - 1) * this.shake * 14;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = theme.ground;
    ctx.fillRect(0, 0, w, h);

    var zoom = this.cam.zoom;

    ctx.save();
    ctx.translate(w / 2 + shakeX, h / 2 + shakeY);
    ctx.scale(zoom, zoom);
    ctx.translate(-this.cam.x, -this.cam.y);

    /* background beyond the texture */
    ctx.fillStyle = theme.ground;
    var viewW = w / zoom;
    var viewH = h / zoom;
    ctx.fillRect(this.cam.x - viewW / 2 - 80, this.cam.y - viewH / 2 - 80, viewW + 160, viewH + 160);

    if (this.tex) {
      var tex = this.tex;
      ctx.drawImage(tex.canvas, tex.originX, tex.originY, tex.worldW, tex.worldH);
      /* warm/cool light tint over the ground */
      ctx.fillStyle = theme.skyTint;
      ctx.fillRect(tex.originX, tex.originY, tex.worldW, tex.worldH);
    }

    this._spawnEffects(race, dt, time);
    this._drawSkids(ctx);
    this._drawParticles(ctx);

    var order = race.racers.slice().sort(function (a, b) {
      if (a.isPlayer) return 1;
      if (b.isPlayer) return -1;
      return a.y - b.y;
    });
    for (var i = 0; i < order.length; i++) this._drawCar(ctx, order[i], race);

    ctx.restore();

    this._drawScreenEffects(ctx, w, h, race, speedRatio);
    if (this.mctx && race.track) this.drawMinimap(race);
    if (this.gctx && race.track) this.drawGauge(race);
  };

  Renderer.prototype._spawnEffects = function (race, dt, time) {
    var p = race.player;
    var high = this.quality !== "low";

    /* tyre marks */
    if (high && p.speed > 95 && !p.onGrass && (p.drift > 30 || (p.input.handbrake && p.speed > 130))) {
      this._skidTimer -= dt;
      if (this._skidTimer <= 0) {
        this._skidTimer = 0.03;
        var cos = Math.cos(p.angle), sin = Math.sin(p.angle);
        for (var side = -1; side <= 1; side += 2) {
          var ox = p.x - cos * 13 - sin * 10 * side;
          var oy = p.y - sin * 13 + cos * 10 * side;
          this.skids.push({
            x1: ox, y1: oy,
            x2: ox - cos * 5, y2: oy - sin * 5,
            alpha: 0.34
          });
        }
        if (this.skids.length > MAX_SKIDS) this.skids.splice(0, this.skids.length - MAX_SKIDS);
      }
    }

    /* smoke / dust */
    var smoking = (p.drift > 45 && p.speed > 110) || (p.input.handbrake && p.speed > 120) || p.onGrass;
    if (smoking) {
      this._smokeTimer -= dt;
      var interval = p.onGrass ? 0.035 : 0.06;
      if (this._smokeTimer <= 0) {
        this._smokeTimer = interval;
        var count = high ? 2 : 1;
        for (var c = 0; c < count; c++) {
          var back = p.angle + Math.PI;
          var spread = (Math.random() - 0.5) * 1.6;
          var color = p.onGrass ? race.track.theme.dust : "#cfd4d8";
          this.particles.push({
            x: p.x + Math.cos(back) * (12 + Math.random() * 8) + (Math.random() - 0.5) * 8,
            y: p.y + Math.sin(back) * (12 + Math.random() * 8) + (Math.random() - 0.5) * 8,
            vx: Math.cos(back + spread) * (18 + Math.random() * 34) + p.vx * 0.12,
            vy: Math.sin(back + spread) * (18 + Math.random() * 34) + p.vy * 0.12,
            life: 0.7 + Math.random() * 0.5,
            max: 1.2,
            size: (p.onGrass ? 5 : 3) + Math.random() * 6,
            grow: 16 + Math.random() * 18,
            color: color
          });
        }
        if (this.particles.length > MAX_PARTICLES) {
          this.particles.splice(0, this.particles.length - MAX_PARTICLES);
        }
      }
    }

    /* dust from AI cars on grass */
    if (high) {
      for (var i = 0; i < race.racers.length; i++) {
        var r = race.racers[i];
        if (r.isPlayer || !r.onGrass || r.speed < 90) continue;
        if (Math.random() > 0.14) continue;
        this.particles.push({
          x: r.x - Math.cos(r.angle) * 14,
          y: r.y - Math.sin(r.angle) * 14,
          vx: (Math.random() - 0.5) * 30,
          vy: (Math.random() - 0.5) * 30,
          life: 0.6,
          max: 0.8,
          size: 4,
          grow: 14,
          color: race.track.theme.dust
        });
      }
    }

    for (var j = this.particles.length - 1; j >= 0; j--) {
      var pt = this.particles[j];
      pt.life -= dt;
      if (pt.life <= 0) { this.particles.splice(j, 1); continue; }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.size += pt.grow * dt;
      pt.vx *= Math.exp(-dt * 1.2);
      pt.vy *= Math.exp(-dt * 1.2);
    }
  };

  Renderer.prototype._drawSkids = function (ctx) {
    if (!this.skids.length) return;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineWidth = 3.2;
    for (var i = 0; i < this.skids.length; i++) {
      var s = this.skids[i];
      s.alpha -= 0.0016;
      if (s.alpha <= 0) { this.skids.splice(i, 1); i--; continue; }
      ctx.strokeStyle = "rgba(14,15,17," + s.alpha.toFixed(3) + ")";
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.lineTo(s.x2, s.y2);
      ctx.stroke();
    }
    ctx.restore();
  };

  Renderer.prototype._drawParticles = function (ctx) {
    for (var i = 0; i < this.particles.length; i++) {
      var p = this.particles[i];
      var alpha = A.clamp(p.life / p.max, 0, 1) * 0.34;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, A.TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  Renderer.prototype._drawCar = function (ctx, racer, race) {
    var color = racer.color;
    var accent = racer.accent;
    var finishedAlpha = racer.finished ? 0.72 : 1;

    ctx.save();
    ctx.globalAlpha = finishedAlpha;
    ctx.translate(racer.x, racer.y);
    ctx.rotate(racer.angle);

    /* floor shadow */
    ctx.fillStyle = "rgba(0,0,0,0.32)";
    ctx.beginPath();
    ctx.ellipse(-1, 4, 23, 14, 0, 0, A.TAU);
    ctx.fill();

    if (racer.isPlayer) {
      ctx.fillStyle = "rgba(200,255,61,0.12)";
      ctx.beginPath();
      ctx.ellipse(0, 0, 30, 20, 0, 0, A.TAU);
      ctx.fill();
    }

    /* wheels */
    ctx.fillStyle = "#0d1013";
    A.roundRect(ctx, -15, -15.5, 11, 6, 2); ctx.fill();
    A.roundRect(ctx, -15, 9.5, 11, 6, 2); ctx.fill();
    A.roundRect(ctx, 8, -15, 11, 6, 2); ctx.fill();
    A.roundRect(ctx, 8, 9, 11, 6, 2); ctx.fill();

    /* body */
    var grad = ctx.createLinearGradient(0, -12, 0, 12);
    grad.addColorStop(0, color);
    grad.addColorStop(0.62, accent);
    grad.addColorStop(1, racer.dark || accent);
    ctx.fillStyle = grad;
    A.roundRect(ctx, -22, -11.5, 44, 23, 7);
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.45)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    /* cockpit + rear glass */
    ctx.fillStyle = "rgba(9,18,24,0.86)";
    A.roundRect(ctx, -4, -8, 13, 16, 4);
    ctx.fill();
    ctx.fillStyle = "rgba(9,18,24,0.55)";
    A.roundRect(ctx, -13, -7, 7, 14, 3);
    ctx.fill();

    /* centre stripe */
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.fillRect(-19, -1.2, 8, 2.4);
    ctx.fillRect(11, -1.2, 8, 2.4);

    /* headlights */
    ctx.fillStyle = "rgba(250,255,240,0.92)";
    A.roundRect(ctx, 18, -8.5, 4, 5, 1.6); ctx.fill();
    A.roundRect(ctx, 18, 3.5, 4, 5, 1.6); ctx.fill();

    /* brake lights */
    var braking = racer.input.down && !racer.isPlayer ? true : (racer.isPlayer && racer.input.down);
    ctx.fillStyle = braking ? "#ff3b3b" : "rgba(120,30,30,0.75)";
    A.roundRect(ctx, -22, -8.5, 3.4, 5, 1.4); ctx.fill();
    A.roundRect(ctx, -22, 3.5, 3.4, 5, 1.4); ctx.fill();

    /* rear wing */
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    A.roundRect(ctx, -25, -10, 4, 20, 1.5);
    ctx.fill();

    ctx.restore();
    ctx.globalAlpha = 1;
  };

  Renderer.prototype._drawScreenEffects = function (ctx, w, h, race, speedRatio) {
    /* vignette */
    var grad = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.72);
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(1, "rgba(0,0,0,0.42)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    /* speed streaks */
    if (this.quality !== "low" && speedRatio > 0.62) {
      var intensity = (speedRatio - 0.62) / 0.38;
      ctx.save();
      ctx.strokeStyle = "rgba(255,255,255," + (0.05 + intensity * 0.11).toFixed(3) + ")";
      ctx.lineWidth = 1.5;
      for (var i = 0; i < 14; i++) {
        var ang = Math.random() * Math.PI * 2;
        var r1 = Math.min(w, h) * (0.55 + Math.random() * 0.2);
        var len = 40 + Math.random() * 130 * intensity;
        ctx.beginPath();
        ctx.moveTo(w / 2 + Math.cos(ang) * r1, h / 2 + Math.sin(ang) * r1);
        ctx.lineTo(w / 2 + Math.cos(ang) * (r1 + len), h / 2 + Math.sin(ang) * (r1 + len));
        ctx.stroke();
      }
      ctx.restore();
    }

    /* countdown colour bloom */
    if (race.state === "countdown") {
      ctx.fillStyle = "rgba(200,255,61,0.035)";
      ctx.fillRect(0, 0, w, h);
    }
  };

  /* ---------------- minimap ---------------- */

  Renderer.prototype.drawMinimap = function (race) {
    var g = this.mctx;
    var c = this.minimap;
    var dpr = this.dpr;
    var W = c.width, H = c.height;
    var track = race.track;

    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, H);

    var pad = 14 * dpr;
    var scale = Math.min((W - pad * 2) / track.bounds.w, (H - pad * 2) / track.bounds.h);
    var ox = (W - track.bounds.w * scale) / 2 - track.minX * scale;
    var oy = (H - track.bounds.h * scale) / 2 - track.minY * scale;

    g.beginPath();
    for (var i = 0; i < track.samples.length; i++) {
      var s = track.samples[i];
      var x = ox + s.x * scale;
      var y = oy + s.y * scale;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
    g.strokeStyle = "rgba(255,255,255,0.16)";
    g.lineWidth = Math.max(3, track.width * scale * 0.55);
    g.lineJoin = "round";
    g.stroke();

    g.strokeStyle = A.hexToRgba(track.theme.accent, 0.32);
    g.lineWidth = 1 * dpr;
    g.stroke();

    var start = track.pointAt(0, 0);
    g.fillStyle = "rgba(255,255,255,0.85)";
    g.fillRect(ox + start.x * scale - 1.5 * dpr, oy + start.y * scale - 1.5 * dpr, 3 * dpr, 3 * dpr);

    var order = race.getPositions().slice().reverse();
    for (var j = 0; j < order.length; j++) {
      var r = order[j];
      var px = ox + r.x * scale;
      var py = oy + r.y * scale;
      var rad = (r.isPlayer ? 4 : 2.6) * dpr;
      if (r.isPlayer) {
        g.beginPath();
        g.arc(px, py, rad + 3 * dpr, 0, A.TAU);
        g.fillStyle = "rgba(200,255,61,0.18)";
        g.fill();
      }
      g.beginPath();
      g.arc(px, py, rad, 0, A.TAU);
      g.fillStyle = r.isPlayer ? "#c8ff3d" : r.color;
      g.fill();
      g.strokeStyle = "rgba(0,0,0,0.5)";
      g.lineWidth = 1 * dpr;
      g.stroke();
    }
  };

  /* ---------------- speedometer ---------------- */

  Renderer.prototype.drawGauge = function (race) {
    var g = this.gctx;
    var c = this.gauge;
    var dpr = this.dpr;
    var W = c.width, H = c.height;
    var cx = W / 2, cy = H / 2;
    var radius = Math.min(W, H) * 0.44;
    var start = Math.PI * 0.75;
    var sweep = Math.PI * 1.5;
    var speed = race.player.speed;
    var kmh = speed * 0.43;
    var ratio = A.clamp(kmh / 260, 0, 1);

    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, H);

    g.lineWidth = 9 * dpr;
    g.lineCap = "round";
    g.beginPath();
    g.arc(cx, cy, radius, start, start + sweep);
    g.strokeStyle = "rgba(255,255,255,0.09)";
    g.stroke();

    /* redline */
    g.beginPath();
    g.arc(cx, cy, radius, start + sweep * 0.85, start + sweep);
    g.strokeStyle = "rgba(255,61,127,0.35)";
    g.stroke();

    if (ratio > 0.002) {
      var active = start + sweep * ratio;
      var grad = g.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, "#c8ff3d");
      grad.addColorStop(1, ratio > 0.82 ? "#ff3d7f" : "#c8ff3d");
      g.beginPath();
      g.arc(cx, cy, radius, start, active);
      g.strokeStyle = grad;
      g.stroke();
    }

    /* ticks */
    for (var i = 0; i <= 20; i++) {
      var a = start + sweep * (i / 20);
      var inner = radius - 16 * dpr;
      var outer = radius - (i % 5 === 0 ? 25 : 21) * dpr;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      g.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
      g.strokeStyle = i % 5 === 0 ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.18)";
      g.lineWidth = (i % 5 === 0 ? 2 : 1) * dpr;
      g.stroke();
    }

    /* needle */
    var needleAngle = start + sweep * ratio;
    g.save();
    g.translate(cx, cy);
    g.rotate(needleAngle);
    g.beginPath();
    g.moveTo(-6 * dpr, -3 * dpr);
    g.lineTo(radius - 30 * dpr, 0);
    g.lineTo(-6 * dpr, 3 * dpr);
    g.closePath();
    g.fillStyle = "#c8ff3d";
    g.fill();
    g.restore();

    g.beginPath();
    g.arc(cx, cy, 7 * dpr, 0, A.TAU);
    g.fillStyle = "#0d1013";
    g.fill();
    g.strokeStyle = "rgba(200,255,61,0.75)";
    g.lineWidth = 2 * dpr;
    g.stroke();
  };

  A.Renderer = Renderer;
}(window.APEX = window.APEX || {}));
