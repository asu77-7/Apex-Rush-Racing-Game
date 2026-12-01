/* =========================================================
   APEX RUSH — race simulation (physics, AI, rules)
   ========================================================= */
(function (A) {
  "use strict";

  var CAR_COLLISION = 38;
  var WALL_MARGIN = 30;

  var DIFFICULTY = {
    easy: { skill: 0.845, variance: 0.022, reward: 0.8, label: "EASY" },
    normal: { skill: 0.918, variance: 0.018, reward: 1, label: "NORMAL" },
    hard: { skill: 0.985, variance: 0.012, reward: 1.4, label: "HARD" }
  };

  var BASE_REWARD = [520, 360, 260, 180, 130];

  function makeRacer(opts) {
    return {
      id: opts.id,
      isPlayer: !!opts.isPlayer,
      name: opts.name,
      model: opts.model,
      color: opts.color,
      accent: opts.accent,
      dark: opts.dark,
      x: opts.x,
      y: opts.y,
      angle: opts.angle,
      vx: 0,
      vy: 0,
      speed: 0,
      longSpeed: 0,
      drift: 0,
      steerVis: 0,
      input: opts.input || { up: false, down: false, left: false, right: false, handbrake: false },
      onGrass: false,
      hint: opts.hint,
      s: opts.s,
      prevS: opts.s,
      raceDistance: opts.s - opts.total,
      lastCompleted: 0,
      startedLap: false,
      lapStart: 0,
      lapTimes: [],
      finished: false,
      finishTime: 0,
      lastWall: -10,
      wallShake: 0,
      aiPhase: Math.random() * Math.PI * 2,
      skill: opts.skill || 0.92,
      lane: opts.lane || 0
    };
  }

  function Race(options) {
    this.track = options.track;
    this.model = options.car;
    this.difficulty = DIFFICULTY[options.difficulty] ? options.difficulty : "normal";
    this.onEvent = options.onEvent || function () {};
    this.laps = this.track.laps;
    this.time = 0;
    this.state = "countdown";
    this.paused = false;
    this.countdown = 3;
    this.goTimer = 0;
    this._lastCount = 4;
    this.results = null;
    this.wrongWay = false;
    this._wrongTimer = 0;
    this.player = null;
    this.racers = [];
    this._build(options.input);
  }

  Race.prototype._build = function (playerInput) {
    var track = this.track;
    var diff = DIFFICULTY[this.difficulty];
    var aiModels = ["viper", "comet", "nomad", "viper"];
    var slotIndex = 0;
    var self = this;

    for (var i = 0; i < 5; i++) {
      var isPlayer = i === 4;
      var slot = track.gridSlots[i];
      var point = track.pointAt(slot.s, slot.lateral);
      var racer;

      if (isPlayer) {
        racer = makeRacer({
          id: "player",
          isPlayer: true,
          name: "YOU",
          model: this.model,
          color: this.model.color,
          accent: this.model.accent,
          dark: this.model.dark,
          x: point.x,
          y: point.y,
          angle: point.heading,
          s: track.normalizeS(slot.s),
          total: track.total,
          hint: point.index,
          input: playerInput
        });
        this.player = racer;
      } else {
        var style = A.AI_STYLES[slotIndex];
        var model = A.getCar(aiModels[slotIndex % aiModels.length]);
        var skill = diff.skill + (Math.random() * 2 - 1) * diff.variance;
        racer = makeRacer({
          id: "ai-" + slotIndex,
          name: style.name,
          model: model,
          color: style.color,
          accent: style.accent,
          dark: style.dark,
          x: point.x,
          y: point.y,
          angle: point.heading,
          s: track.normalizeS(slot.s),
          total: track.total,
          hint: point.index,
          skill: A.clamp(skill, 0.6, 1.02),
          lane: (slotIndex % 2 === 0 ? -22 : 22)
        });
        slotIndex++;
      }
      self.racers.push(racer);
    }
  };

  Race.prototype.start = function () {
    this.countdown = 3;
    this._lastCount = 4;
    this.onEvent("countdown", 3);
  };

  Race.prototype.update = function (dt) {
    if (this.paused) return;

    if (this.state === "countdown") {
      this.countdown -= dt;
      var count = Math.ceil(this.countdown);
      if (count !== this._lastCount && count > 0 && count <= 3) {
        this._lastCount = count;
        this.onEvent("countdown", count);
      }
      if (this.countdown <= 0) {
        this.countdown = 0;
        this.state = "racing";
        this.goTimer = 1.1;
        this.time = 0;
        this.onEvent("go");
      }
      /* Cars hold still on the grid. */
      for (var i = 0; i < this.racers.length; i++) this._physics(this.racers[i], dt, true);
      return;
    }

    if (this.goTimer > 0) this.goTimer -= dt;
    if (this.state === "racing") this.time += dt;

    for (var j = 0; j < this.racers.length; j++) {
      var racer = this.racers[j];
      if (racer.isPlayer) {
        this._physics(racer, dt, false);
      } else {
        if (!racer.finished && this.state === "racing") this._ai(racer, dt);
        else this._coast(racer);
        this._physics(racer, dt, false);
      }
      this._trackConstraints(racer, dt);
    }

    this._carCollisions();
    this._updateWrongWay(dt);

    if (this.player.finished && this.state === "racing") {
      this.state = "finished";
      this._finishRace();
    }
  };

  Race.prototype._physics = function (racer, dt, frozen) {
    var spec = racer.model.spec;
    var input = (frozen || racer.finished)
      ? { up: false, down: false, left: false, right: false, handbrake: false }
      : racer.input;
    var cos = Math.cos(racer.angle);
    var sin = Math.sin(racer.angle);

    var long = racer.vx * cos + racer.vy * sin;
    var lat = -racer.vx * sin + racer.vy * cos;
    var surface = racer.onGrass ? 0.55 : 1;

    if (input.up) long += spec.accel * dt;
    if (input.down) {
      if (long > 8) long -= spec.brake * dt;
      else long -= spec.reverse * dt;
    }

    long *= Math.exp(-(racer.onGrass ? 2.0 : 0.4) * dt);
    if (input.handbrake) long *= Math.exp(-0.62 * dt);
    long = A.clamp(long, -150, spec.maxSpeed * surface);

    var absLong = Math.abs(long);
    var authority = A.clamp(absLong / 120, 0, 1) * (1 - 0.16 * A.clamp(absLong / spec.maxSpeed, 0, 1));
    var steer = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (racer.isPlayer) racer.steerVis = steer;
    var direction = long < -4 ? -1 : 1;
    var turnBoost = input.handbrake ? 1.28 : 1;
    racer.angle += steer * spec.turn * authority * direction * turnBoost * dt;

    var grip = spec.grip * (input.handbrake ? 0.2 : 1) * (racer.onGrass ? 0.42 : 1);
    lat *= Math.exp(-grip * dt);

    racer.vx = cos * long - sin * lat;
    racer.vy = sin * long + cos * lat;
    racer.x += racer.vx * dt;
    racer.y += racer.vy * dt;
    racer.longSpeed = long;
    racer.speed = Math.hypot(racer.vx, racer.vy);
    racer.drift = Math.abs(lat);
  };

  Race.prototype._ai = function (racer, dt) {
    var track = this.track;
    var speed = racer.speed;
    var laneWave = Math.sin(this.time * 0.7 + racer.aiPhase) * 10;
    var lane = A.clamp(racer.lane + laneWave, -track.halfWidth * 0.38, track.halfWidth * 0.38);
    var target = track.pointAt(racer.s + 120 + speed * 0.4, lane);
    var desired = Math.atan2(target.y - racer.y, target.x - racer.x);
    var diff = A.angleDiff(desired, racer.angle);
    var steerTarget = A.clamp(diff * 2.6, -1, 1);
    racer.input.left = false;
    racer.input.right = false;
    if (steerTarget < -0.06) racer.input.left = true;
    else if (steerTarget > 0.06) racer.input.right = true;

    var turnAhead = track.maxTurnAhead(racer.s, 170 + speed * 0.42);
    var cornerFactor = A.clamp(1 - turnAhead * 0.4, 0.4, 1);

    var skill = racer.skill;
    var gap = racer.raceDistance - this.player.raceDistance;
    if (!this.player.finished) {
      if (gap > 750) skill *= 0.965;
      else if (gap < -750) skill *= 1.045;
    }

    var targetSpeed = racer.model.spec.maxSpeed * skill * cornerFactor;
    if (racer.onGrass) targetSpeed *= 0.58;
    racer.input.up = speed < targetSpeed;
    racer.input.down = speed > targetSpeed * 1.12;
    racer.input.handbrake = false;

    /* Avoid crawling along a wall: if barely moving, demand throttle. */
    if (speed < 40 && this.time - racer.lastWall > 0.4) racer.input.up = true;
  };

  Race.prototype._coast = function (racer) {
    racer.input.up = false;
    racer.input.down = racer.speed > 30;
    racer.input.left = false;
    racer.input.right = false;
    racer.input.handbrake = false;
  };

  Race.prototype._trackConstraints = function (racer, dt) {
    var track = this.track;
    var near = track.nearest(racer.x, racer.y, racer.hint);
    racer.hint = near.index;
    racer.s = near.s;
    racer.trackHeading = near.heading;
    racer.onGrass = near.dist > track.halfWidth - 5;

    var wallDist = track.halfWidth + WALL_MARGIN;
    if (near.dist > wallDist) {
      var inv = 1 / (near.dist || 1);
      var nx = (racer.x - near.x) * inv;
      var ny = (racer.y - near.y) * inv;
      racer.x = near.x + nx * wallDist;
      racer.y = near.y + ny * wallDist;

      var vn = racer.vx * nx + racer.vy * ny;
      if (vn > 0) {
        racer.vx -= nx * vn * 1.4;
        racer.vy -= ny * vn * 1.4;
      }
      var impact = A.clamp(Math.abs(vn) / 240, 0, 1);
      var scrub = 1 - 0.38 * impact;
      racer.vx *= scrub;
      racer.vy *= scrub;
      if (impact > 0.16 && this.time - racer.lastWall > 0.4) {
        racer.lastWall = this.time;
        racer.wallShake = Math.max(racer.wallShake, impact);
        if (racer.isPlayer) this.onEvent("wall", impact);
      }
    }

    var delta = near.s - racer.prevS;
    if (delta > track.total * 0.5) delta -= track.total;
    else if (delta < -track.total * 0.5) delta += track.total;
    delta = A.clamp(delta, -240, 240);
    racer.prevS = near.s;
    racer.raceDistance += delta;

    if (!racer.startedLap && racer.raceDistance >= 0) {
      racer.startedLap = true;
      racer.lapStart = this.time;
    }

    var completed = Math.max(0, Math.floor(racer.raceDistance / track.total));
    if (completed > racer.lastCompleted) {
      var lapTime = this.time - (racer.startedLap ? racer.lapStart : 0);
      racer.lapStart = this.time;
      racer.lastCompleted = completed;
      if (lapTime > 0) racer.lapTimes.push(lapTime);
      if (racer.isPlayer) {
        this.onEvent("lap", {
          lap: completed,
          total: this.laps,
          time: lapTime
        });
      }
      if (!racer.finished && completed >= this.laps) {
        racer.finished = true;
        racer.finishTime = this.time;
        if (racer.isPlayer) this.onEvent("playerFinished");
      }
    }
  };

  Race.prototype._carCollisions = function () {
    var list = this.racers;
    for (var i = 0; i < list.length; i++) {
      for (var j = i + 1; j < list.length; j++) {
        var a = list[i];
        var b = list[j];
        if (a.finished || b.finished) continue;
        var dx = b.x - a.x;
        var dy = b.y - a.y;
        var d = Math.hypot(dx, dy);
        if (d >= CAR_COLLISION || d <= 0.001) continue;
        var nx = dx / d;
        var ny = dy / d;
        var push = (CAR_COLLISION - d) * 0.5;
        a.x -= nx * push;
        a.y -= ny * push;
        b.x += nx * push;
        b.y += ny * push;

        var rvx = b.vx - a.vx;
        var rvy = b.vy - a.vy;
        var vn = rvx * nx + rvy * ny;
        if (vn < 0) {
          var impulse = -vn * 0.35;
          a.vx -= nx * impulse;
          a.vy -= ny * impulse;
          b.vx += nx * impulse;
          b.vy += ny * impulse;
        }
      }
    }
  };

  Race.prototype._updateWrongWay = function (dt) {
    var p = this.player;
    if (p.finished || this.state !== "racing") {
      this.wrongWay = false;
      return;
    }
    var headingDot = p.vx * Math.cos(p.angle) + p.vy * Math.sin(p.angle);
    var facing = Math.abs(A.angleDiff(p.angle, p.trackHeading || p.angle));
    if ((headingDot < -45 || facing > 2.15) && p.speed > 55) {
      this._wrongTimer += dt;
      if (this._wrongTimer > 0.7) this.wrongWay = true;
    } else {
      this._wrongTimer = 0;
      this.wrongWay = false;
    }
  };

  Race.prototype._finishRace = function () {
    var positions = this.getPositions();
    var playerPosition = positions.indexOf(this.player) + 1;
    var diff = DIFFICULTY[this.difficulty];
    var base = BASE_REWARD[playerPosition - 1] || 110;
    var bestLap = 0;
    for (var i = 0; i < this.player.lapTimes.length; i++) {
      if (!bestLap || this.player.lapTimes[i] < bestLap) bestLap = this.player.lapTimes[i];
    }
    var reward = Math.round(base * diff.reward) + (bestLap > 0 ? 60 : 0);

    this.results = {
      trackId: this.track.id,
      trackName: this.track.name,
      difficulty: this.difficulty,
      position: playerPosition,
      fieldSize: this.racers.length,
      raceTime: this.player.finishTime || this.time,
      lapTimes: this.player.lapTimes.slice(),
      bestLap: bestLap,
      reward: reward,
      baseReward: Math.round(base * diff.reward),
      distance: Math.max(0, this.player.raceDistance * 0.0004),
      carId: this.model.id
    };
    this.onEvent("finish", this.results);
  };

  Race.prototype.getPositions = function () {
    return this.racers.slice().sort(function (a, b) {
      if (a.finished && b.finished) return a.finishTime - b.finishTime;
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.raceDistance - a.raceDistance;
    });
  };

  Race.prototype.getPlayerPosition = function () {
    return this.getPositions().indexOf(this.player) + 1;
  };

  Race.prototype.getPlayerLap = function () {
    if (this.player.finished) return this.laps;
    var lap = Math.floor(Math.max(0, this.player.raceDistance) / this.track.total) + 1;
    return A.clamp(lap, 1, this.laps);
  };

  Race.prototype.getBestLap = function () {
    var best = 0;
    for (var i = 0; i < this.player.lapTimes.length; i++) {
      if (!best || this.player.lapTimes[i] < best) best = this.player.lapTimes[i];
    }
    return best;
  };

  Race.prototype.respawnPlayer = function () {
    var p = this.player;
    var near = this.track.nearest(p.x, p.y, p.hint);
    p.x = near.x;
    p.y = near.y;
    p.angle = near.heading;
    p.vx = 0;
    p.vy = 0;
    p.hint = near.index;
    p.prevS = near.s;
    p.wallShake = 0;
    this.onEvent("respawn");
  };

  Race.prototype.setPaused = function (paused) {
    this.paused = !!paused;
  };

  Race.prototype.getPositionOf = function (racer) {
    return this.getPositions().indexOf(racer) + 1;
  };

  A.Race = Race;
  A.DIFFICULTY = DIFFICULTY;
}(window.APEX = window.APEX || {}));
