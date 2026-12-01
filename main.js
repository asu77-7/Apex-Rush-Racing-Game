/* =========================================================
   APEX RUSH — bootstrap, game loop and input
   ========================================================= */
(function (A) {
  "use strict";

  var input = { up: false, down: false, left: false, right: false, handbrake: false };
  var KEY_MAP = {
    KeyW: "up", ArrowUp: "up",
    KeyS: "down", ArrowDown: "down",
    KeyA: "left", ArrowLeft: "left",
    KeyD: "right", ArrowRight: "right",
    Space: "handbrake"
  };

  var Game = {
    race: null,
    renderer: null,
    input: input,
    currentTrackId: null,
    _lastTime: 0,
    _acc: 0,
    _pendingResults: null,

    init: function () {
      A.Save.load();
      A.Audio.setEnabled(A.Save.data.settings.sound);

      this.renderer = new A.Renderer(
        document.getElementById("game-canvas"),
        document.getElementById("minimap"),
        document.getElementById("gauge")
      );
      this.renderer.setQuality(A.Save.data.settings.quality);

      A.UI.init(this);
      A.UI.showScreen("menu");
      A.UI.refreshProfile();

      this._bindGlobal();
      this._lastTime = performance.now();
      var self = this;
      (function frame(now) {
        self._tick(now);
        requestAnimationFrame(frame);
      })(this._lastTime);
    },

    startRace: function (trackId) {
      var track = A.getTrack(trackId);
      var car = A.getCar(A.Save.data.selectedCar);
      var difficulty = A.Save.data.settings.difficulty;

      this.currentTrackId = track.id;
      A.Save.data.selectedTrack = track.id;
      A.Save.persist();

      if (this._pendingResults) {
        clearTimeout(this._pendingResults);
        this._pendingResults = null;
      }

      this.race = null;
      A.UI.showScreen("race");
      this.renderer.setQuality(A.Save.data.settings.quality);
      this.renderer.resize();
      this.renderer.setTrack(track);
      A.UI.setRaceInfo(track);

      this.resetInput();
      this._acc = 0;
      this._lastTime = performance.now();

      this.race = new A.Race({
        track: track,
        car: car,
        difficulty: difficulty,
        input: this.input,
        onEvent: this._onRaceEvent.bind(this)
      });
      this.race.start();

      A.Audio.init();
      A.Audio.setEnabled(A.Save.data.settings.sound);
      A.Audio.stopAll();
      A.Audio.startEngine();
      A.Audio.startSkid();
      A.Audio.setEngine(0, 0, true);
    },

    restart: function () {
      var trackId = this.race ? this.race.track.id : this.currentTrackId;
      if (trackId) this.startRace(trackId);
    },

    resume: function () {
      if (!this.race) return;
      this.race.setPaused(false);
      A.UI.setPaused(false);
      this._lastTime = performance.now();
      this._acc = 0;
      this.resetInput();
    },

    togglePause: function () {
      var race = this.race;
      if (!race || race.state === "finished") return;
      if (race.paused) {
        this.resume();
      } else {
        race.setPaused(true);
        A.UI.setPaused(true);
        A.Audio.setSkid(0);
        A.Audio.setEngine(0, 0, false);
        this.resetInput();
      }
    },

    quit: function () {
      this._cleanupRace();
      A.UI.showScreen("menu");
      A.UI.refreshProfile();
    },

    quitToGarage: function () {
      this._cleanupRace();
      A.UI.renderGarage();
      A.UI.showScreen("garage");
      A.UI.refreshProfile();
    },

    _cleanupRace: function () {
      if (this._pendingResults) {
        clearTimeout(this._pendingResults);
        this._pendingResults = null;
      }
      this.race = null;
      this.resetInput();
      A.Audio.stopAll();
      A.UI.clearMessage();
      A.UI.hideResults();
      A.UI.setPaused(false);
      A.UI.el.countdownOverlay.hidden = true;
    },

    resetInput: function () {
      input.up = false;
      input.down = false;
      input.left = false;
      input.right = false;
      input.handbrake = false;
    },

    applyQuality: function () {
      if (!this.renderer) return;
      this.renderer.setQuality(A.Save.data.settings.quality);
      if (this.race) {
        this.renderer.resize();
        this.renderer.setTrack(this.race.track);
      }
    },

    _onRaceEvent: function (type, data) {
      switch (type) {
        case "countdown":
          A.Audio.countdown(false);
          break;
        case "go":
          A.Audio.countdown(true);
          break;
        case "lap":
          A.Audio.lap();
          if (data.lap === this.race.laps - 1) {
            A.UI.flashMessage("<em>FINAL LAP</em> · " + A.formatLap(data.time), 1700);
          } else if (data.lap < this.race.laps) {
            A.UI.flashMessage("LAP " + data.lap + " · " + A.formatLap(data.time), 1500);
          }
          break;
        case "wall":
          A.Audio.crash();
          break;
        case "respawn":
          A.UI.toast("BACK ON THE RACING LINE");
          break;
        case "finish":
          this._finishRace(data);
          break;
        default:
          break;
      }
    },

    _finishRace: function (result) {
      var priorBest = A.Save.bestLap(result.trackId);
      var record = A.Save.recordRace(result);
      result.newBest = record.newBestLap && priorBest
        ? result.bestLap < priorBest
        : record.newBestLap;

      if (result.newBest) {
        A.Save.addCredits(100);
        result.reward += 100;
      }

      A.UI.refreshProfile();
      A.UI.renderTracks();
      A.UI.renderGarage();
      A.UI.flashMessage("FINISH", 1200);
      A.Audio.finish();
      A.Audio.stopAll();

      var self = this;
      this._pendingResults = setTimeout(function () {
        A.UI.clearMessage();
        A.UI.showResults(result);
        self._pendingResults = null;
      }, 1250);
    },

    _tick: function (now) {
      var dt = (now - this._lastTime) / 1000;
      this._lastTime = now;
      if (!this.race) return;
      if (dt > 0.12) dt = 0.12;

      var race = this.race;

      if (!race.paused) {
        this._acc += dt;
        var step = 1 / 120;
        var guard = 0;
        while (this._acc >= step && guard < 8) {
          race.update(step);
          this._acc -= step;
          guard++;
        }
        if (guard >= 8) this._acc = 0;
      }

      this.renderer.draw(race, race.paused ? 0 : dt);
      A.UI.updateHUD(race, now);
      this._updateAudio(race);
    },

    _updateAudio: function (race) {
      var p = race.player;
      if (race.paused) {
        A.Audio.setEngine(0, 0, false);
        A.Audio.setSkid(0);
        return;
      }
      var ratio = A.clamp(p.speed / p.model.spec.maxSpeed, 0, 1);
      var throttle = p.input.up ? 1 : 0;
      A.Audio.setEngine(ratio, throttle, race.state !== "finished");
      var skid = 0;
      if (p.speed > 90) {
        if (p.onGrass) skid = 0.12;
        else if (p.drift > 24) skid = A.clamp((p.drift - 18) / 70, 0, 1);
      }
      A.Audio.setSkid(skid);
    },

    _bindGlobal: function () {
      var self = this;

      window.addEventListener("keydown", function (event) {
        if (event.code === "Escape") {
          event.preventDefault();
          if (A.UI.isModalOpen()) {
            A.UI.closeModal();
            return;
          }
          if (!A.Game.race) return;
          if (A.Game.race.state !== "finished") {
            A.Game.togglePause();
          }
          return;
        }
        if (!A.Game.race) return;
        var prop = KEY_MAP[event.code];
        if (prop) {
          event.preventDefault();
          input[prop] = true;
        }
        if (event.code === "KeyR" && !event.repeat && A.Game.race &&
            A.Game.race.state === "racing" && !A.Game.race.paused) {
          A.Game.race.respawnPlayer();
        }
      });

      window.addEventListener("keyup", function (event) {
        var prop = KEY_MAP[event.code];
        if (prop) {
          event.preventDefault();
          input[prop] = false;
        }
      });

      window.addEventListener("blur", function () {
        self.resetInput();
        if (self.race && !self.race.paused && self.race.state === "racing") {
          self.togglePause();
        }
      });

      document.addEventListener("visibilitychange", function () {
        if (document.hidden && self.race && !self.race.paused && self.race.state === "racing") {
          self.togglePause();
        }
      });

      window.addEventListener("resize", function () {
        if (A.Game.race) A.Game.renderer.resize();
      });

      window.addEventListener("pointerdown", function () {
        A.Audio.init();
      }, { once: true });
    }
  };

  A.Game = Game;

  function boot() {
    Game.init();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
}(window.APEX = window.APEX || {}));
