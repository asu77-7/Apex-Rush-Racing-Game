/* =========================================================
   APEX RUSH — menus, garage, HUD and overlays
   ========================================================= */
(function (A) {
  "use strict";

  var UI = {
    game: null,
    el: {},
    _lastHud: 0,
    _countdownValue: null,
    _msgTimer: null,
    _toastTimer: null,
    _resultsShown: false
  };

  var DIFF_LABEL = { easy: "EASY", normal: "NORMAL", hard: "HARD" };
  var PLACE_TITLES = ["", "VICTORY", "PODIUM FINISH", "PODIUM FINISH", "RACE COMPLETE", "RACE COMPLETE"];

  function $(sel) { return document.querySelector(sel); }
  function $$(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function closest(el, sel) {
    return el && el.closest ? el.closest(sel) : null;
  }

  UI.init = function (game) {
    this.game = game;
    var e = this.el;
    e.screens = $$(".screen");
    e.menuCredits = $("#menu-credits");
    e.menuRaces = $("#menu-races");
    e.menuWins = $("#menu-wins");
    e.tracksCredits = $("#tracks-credits");
    e.garageCredits = $("#garage-credits");
    e.menuArt = $("#menu-art");
    e.trackGrid = $("#track-grid");
    e.carGrid = $("#car-grid");
    e.hudPos = $("#hud-pos");
    e.hudLap = $("#hud-lap");
    e.hudLapsTotal = $("#hud-laps-total");
    e.hudTime = $("#hud-time");
    e.hudBest = $("#hud-best");
    e.hudSpeed = $("#hud-speed");
    e.raceMsg = $("#race-msg");
    e.wrongWay = $("#wrong-way");
    e.countdownOverlay = $("#countdown-overlay");
    e.countdown = $("#countdown");
    e.countdownSub = $("#countdown-sub");
    e.pauseOverlay = $("#pause-overlay");
    e.resultsOverlay = $("#results-overlay");
    e.resultsPanel = $("#results-panel");
    e.modalRoot = $("#modal-root");
    e.toastRoot = $("#toast-root");
    e.toggleSound = $("#toggle-sound");
    e.difficultySeg = $("#difficulty-seg");
    e.qualitySeg = $("#quality-seg");

    this.refreshProfile();
    this.renderTracks();
    this.renderGarage();
    this.syncSettings();
    this._bind();
  };

  UI._bind = function () {
    var self = this;

    document.addEventListener("click", function (event) {
      var target = event.target;
      var actionEl = closest(target, "[data-action]");
      if (actionEl) {
        self._handleAction(actionEl.getAttribute("data-action"), actionEl);
        return;
      }
      var pauseBtn = closest(target, "#btn-pause");
      if (pauseBtn) { self.game.togglePause(); return; }

      if (closest(target, ".modal-backdrop")) { self.closeModal(); return; }
      var dismiss = closest(target, "[data-modal-dismiss]");
      if (dismiss) { self.closeModal(); return; }
      var confirm = closest(target, "[data-modal-confirm]");
      if (confirm) {
        var fn = self._modalConfirm;
        self.closeModal();
        if (fn) fn();
        return;
      }

      var trackBtn = closest(target, "[data-track]");
      if (trackBtn) {
        A.Audio.init();
        A.Audio.click();
        self.game.startRace(trackBtn.getAttribute("data-track"));
        return;
      }
      var selectBtn = closest(target, "[data-select-car]");
      if (selectBtn) {
        A.Audio.click();
        A.Save.selectCar(selectBtn.getAttribute("data-select-car"));
        self.refreshProfile();
        self.renderGarage();
        return;
      }
      var buyBtn = closest(target, "[data-buy-car]");
      if (buyBtn) {
        A.Audio.click();
        self._buyPrompt(buyBtn.getAttribute("data-buy-car"));
        return;
      }
      var diffBtn = closest(target, "[data-difficulty]");
      if (diffBtn) {
        A.Audio.click();
        A.Save.data.settings.difficulty = diffBtn.getAttribute("data-difficulty");
        A.Save.persist();
        self.syncSettings();
        return;
      }
      var qualityBtn = closest(target, "[data-quality]");
      if (qualityBtn) {
        A.Audio.click();
        A.Save.data.settings.quality = qualityBtn.getAttribute("data-quality");
        A.Save.persist();
        self.game.applyQuality();
        self.syncSettings();
        return;
      }
    });

    if (this.el.toggleSound) {
      this.el.toggleSound.addEventListener("click", function () {
        var on = !A.Save.data.settings.sound;
        A.Save.data.settings.sound = on;
        A.Save.persist();
        A.Audio.init();
        A.Audio.setEnabled(on);
        if (on) A.Audio.click();
        self.syncSettings();
      });
    }

    /* Touch driving controls */
    $$("#touch-controls [data-touch]").forEach(function (btn) {
      var key = btn.getAttribute("data-touch");
      var map = { left: "left", right: "right", up: "up", down: "down", handbrake: "handbrake" };
      var prop = map[key];
      if (!prop) return;
      var press = function (event) {
        event.preventDefault();
        A.Audio.init();
        self.game.input[prop] = true;
        btn.classList.add("is-down");
      };
      var release = function () {
        self.game.input[prop] = false;
        btn.classList.remove("is-down");
      };
      btn.addEventListener("pointerdown", press);
      btn.addEventListener("pointerup", release);
      btn.addEventListener("pointercancel", release);
      btn.addEventListener("pointerleave", release);
      btn.addEventListener("contextmenu", function (ev) { ev.preventDefault(); });
    });
  };

  UI._handleAction = function (action) {
    A.Audio.init();
    A.Audio.click();
    var game = this.game;

    switch (action) {
      case "play":
        this.renderTracks();
        this.showScreen("tracks");
        break;
      case "garage":
        this.renderGarage();
        this.showScreen("garage");
        break;
      case "settings":
        this.syncSettings();
        this.showScreen("settings");
        break;
      case "help":
        this.openHelp();
        break;
      case "back-menu":
        this.showScreen("menu");
        this.refreshProfile();
        break;
      case "reset-save":
        this._resetPrompt();
        break;
      case "resume":
        game.resume();
        break;
      case "restart":
        game.restart();
        break;
      case "quit":
        game.quit();
        break;
      case "rematch":
        game.restart();
        break;
      case "results-garage":
        this.hideResults();
        game.quitToGarage();
        break;
      case "results-menu":
        this.hideResults();
        game.quit();
        break;
      default:
        break;
    }
  };

  UI.showScreen = function (name) {
    this.el.screens.forEach(function (screen) {
      screen.classList.toggle("is-active", screen.getAttribute("data-screen") === name);
    });
    if (name !== "race") {
      this.el.pauseOverlay.hidden = true;
      this.el.resultsOverlay.hidden = true;
      this._resultsShown = false;
    }
    document.body.setAttribute("data-screen", name);
  };

  UI.refreshProfile = function () {
    var d = A.Save.data;
    if (this.el.menuCredits) this.el.menuCredits.textContent = A.formatNumber(d.credits);
    if (this.el.menuRaces) this.el.menuRaces.textContent = d.stats.races;
    if (this.el.menuWins) this.el.menuWins.textContent = d.stats.wins;
    if (this.el.tracksCredits) this.el.tracksCredits.textContent = A.formatNumber(d.credits);
    if (this.el.garageCredits) this.el.garageCredits.textContent = A.formatNumber(d.credits);
    if (this.el.menuArt) {
      var car = A.getCar(d.selectedCar);
      if (this.el.menuArt.getAttribute("data-car") !== car.id) {
        this.el.menuArt.innerHTML = A.carSVG(car);
        this.el.menuArt.setAttribute("data-car", car.id);
      }
    }
  };

  UI.renderTracks = function () {
    var self = this;
    var html = A.TRACKS.map(function (track) {
      var best = A.Save.bestLap(track.id);
      var path = miniMapPath(track);
      return '' +
        '<article class="track-card" style="--accent:' + track.theme.accent + '">' +
          '<svg class="track-card__map" viewBox="0 0 120 120" aria-hidden="true">' +
            '<path d="' + path + '" fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="round" opacity="0.85"/>' +
          '</svg>' +
          '<div class="track-card__top">' +
            '<span class="track-badge">' + track.difficulty + '</span>' +
            '<span class="track-len">' + track.lengthKm + ' KM · ' + track.laps + ' LAPS</span>' +
          '</div>' +
          '<h3>' + track.name + '</h3>' +
          '<p>' + track.subtitle + '</p>' +
          '<div class="track-card__foot">' +
            '<div class="track-best"><span>BEST LAP</span><strong>' +
              (best ? A.formatLap(best) : "--:--.--") +
            '</strong></div>' +
            '<button class="btn btn--primary" data-track="' + track.id + '">RACE</button>' +
          '</div>' +
        '</article>';
    }).join("");
    this.el.trackGrid.innerHTML = html;
  };

  UI.renderGarage = function () {
    var d = A.Save.data;
    var html = A.CARS.map(function (car) {
      var owned = A.Save.owns(car.id);
      var selected = d.selectedCar === car.id;
      var canAfford = A.Save.canAfford(car.price);
      var action = "";
      if (selected) {
        action = '<button class="btn btn--ghost" disabled>EQUIPPED</button>';
      } else if (owned) {
        action = '<button class="btn btn--primary" data-select-car="' + car.id + '">SELECT</button>';
      } else {
        action = '<button class="btn ' + (canAfford ? "btn--primary" : "btn--ghost") + '" data-buy-car="' + car.id + '">' +
          (canAfford ? "BUY" : "LOCKED") + ' · <span class="car-price">' + A.formatNumber(car.price) + '</span></button>';
      }
      return '' +
        '<article class="car-card' + (selected ? " is-selected" : "") + (owned ? "" : " is-locked") + '" style="--accent:' + car.accent + '">' +
          '<div class="car-card__head">' +
            '<span class="car-tag">' + car.tag + '</span>' +
            (selected ? '<span class="car-tag">SELECTED</span>' : (owned ? '<span class="car-tag">OWNED</span>' : "")) +
          '</div>' +
          '<div class="car-card__art">' + A.carSVG(car) + '</div>' +
          '<h3>' + car.name + '</h3>' +
          '<p class="car-card__desc">' + car.desc + '</p>' +
          '<div class="car-stats">' +
            statRow("SPEED", car.stats.speed) +
            statRow("ACCEL", car.stats.accel) +
            statRow("GRIP", car.stats.grip) +
          '</div>' +
          '<div class="car-card__foot">' + action + '</div>' +
        '</article>';
    }).join("");
    this.el.carGrid.innerHTML = html;
  };

  function statRow(label, value) {
    return '<div class="car-stat"><span>' + label + '</span><i style="--v:' + value + '%"></i><b>' + value + '</b></div>';
  }

  function miniMapPath(track) {
    var scale = Math.min(96 / track.bounds.w, 96 / track.bounds.h);
    var ox = 60 - (track.bounds.w * scale) / 2 - track.minX * scale;
    var oy = 60 - (track.bounds.h * scale) / 2 - track.minY * scale;
    var d = "";
    for (var i = 0; i < track.samples.length; i += 6) {
      var s = track.samples[i];
      d += (i === 0 ? "M" : "L") + (ox + s.x * scale).toFixed(1) + " " + (oy + s.y * scale).toFixed(1) + " ";
    }
    return d + "Z";
  }

  UI.syncSettings = function () {
    var s = A.Save.data.settings;
    if (this.el.toggleSound) this.el.toggleSound.setAttribute("aria-checked", s.sound ? "true" : "false");
    $$("#difficulty-seg button").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-difficulty") === s.difficulty);
    });
    $$("#quality-seg button").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-quality") === s.quality);
    });
  };

  /* ---------------- HUD ---------------- */

  UI.setRaceInfo = function (track) {
    if (this.el.hudLapsTotal) this.el.hudLapsTotal.textContent = "/" + track.laps;
    if (this.el.hudTime) this.el.hudTime.textContent = "0:00.000";
    if (this.el.hudPos) this.el.hudPos.textContent = "5";
    if (this.el.hudLap) this.el.hudLap.textContent = "1";
    if (this.el.hudSpeed) this.el.hudSpeed.textContent = "0";
    if (this.el.hudBest) {
      var best = A.Save.bestLap(track.id);
      this.el.hudBest.textContent = best ? A.formatLap(best) : "--:--.--";
    }
    this.el.pauseOverlay.hidden = true;
    this.el.resultsOverlay.hidden = true;
    this.el.wrongWay.hidden = true;
    this._resultsShown = false;
    this._lastHud = 0;
    this._countdownValue = null;
    this.el.countdownOverlay.hidden = false;
  };

  UI.updateHUD = function (race, now) {
    if (!race) return;
    var self = this;
    var e = this.el;

    /* Countdown overlay (cheap, driven by state) */
    var countValue = null;
    if (race.state === "countdown") countValue = String(Math.max(1, Math.ceil(race.countdown)));
    else if (race.goTimer > 0) countValue = "GO";

    if (countValue !== this._countdownValue) {
      this._countdownValue = countValue;
      if (countValue === null) {
        e.countdownOverlay.hidden = true;
      } else {
        e.countdownOverlay.hidden = false;
        e.countdown.textContent = countValue;
        e.countdown.classList.toggle("is-go", countValue === "GO");
        e.countdownSub.textContent = countValue === "GO" ? "PEDAL DOWN" : "GET READY";
        e.countdown.style.animation = "none";
        void e.countdown.offsetWidth;
        e.countdown.style.animation = "";
      }
    }

    if (race.paused) return;

    if (now - this._lastHud < 55) return;
    this._lastHud = now;

    var p = race.player;
    e.hudPos.textContent = race.getPlayerPosition();
    e.hudLap.textContent = race.getPlayerLap();
    e.hudTime.textContent = A.formatTime(race.time);
    e.hudSpeed.textContent = Math.round(p.speed * 0.43);

    var best = race.getBestLap() || A.Save.bestLap(race.track.id);
    e.hudBest.textContent = best ? A.formatLap(best) : "--:--.--";
    e.wrongWay.hidden = !race.wrongWay;
  };

  UI.flashMessage = function (html, duration) {
    var el = this.el.raceMsg;
    el.innerHTML = html;
    el.classList.add("is-visible");
    clearTimeout(this._msgTimer);
    this._msgTimer = setTimeout(function () {
      el.classList.remove("is-visible");
    }, duration || 1800);
  };

  UI.clearMessage = function () {
    clearTimeout(this._msgTimer);
    this.el.raceMsg.classList.remove("is-visible");
  };

  /* ---------------- results ---------------- */

  UI.showResults = function (result) {
    var e = this.el;
    var suffix = result.position === 1 ? "ST" : result.position === 2 ? "ND" : result.position === 3 ? "RD" : "TH";
    var title = PLACE_TITLES[result.position] || "RACE COMPLETE";
    var best = result.bestLap;
    var badge = result.newBest ? '<span class="result-badge">NEW BEST LAP</span>' : "";

    e.resultsPanel.innerHTML = '' +
      '<div class="result-head">' +
        '<div>' +
          '<p class="eyebrow">' + result.trackName + ' · ' + DIFF_LABEL[result.difficulty] + '</p>' +
          '<div class="result-place' + (result.position > 1 ? " is-loss" : "") + '">' + result.position +
            '<sup>' + suffix + ' / ' + result.fieldSize + '</sup></div>' +
          '<div class="result-title">' + title + '</div>' +
          badge +
        '</div>' +
        '<div style="text-align:right">' +
          '<p class="eyebrow">RACE TIME</p>' +
          '<div style="font-family:var(--font-display);font-size:22px;letter-spacing:.04em">' + A.formatTime(result.raceTime) + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="result-grid">' +
        '<div class="result-stat"><span>BEST LAP</span><strong>' + (best ? A.formatLap(best) : "--:--.--") + '</strong></div>' +
        '<div class="result-stat"><span>DISTANCE</span><strong>' + result.distance.toFixed(2) + ' KM</strong></div>' +
        '<div class="result-stat"><span>CREDITS</span><strong>' + A.formatNumber(A.Save.data.credits) + '</strong></div>' +
      '</div>' +
      '<div class="result-reward">' +
        '<span>RACE REWARD</span>' +
        '<strong>+' + A.formatNumber(result.reward) + '</strong>' +
      '</div>' +
      '<div class="result-actions">' +
        '<button class="btn btn--primary" data-action="rematch">REMATCH</button>' +
        '<button class="btn btn--ghost" data-action="results-garage">GARAGE</button>' +
        '<button class="btn btn--ghost btn--wide" data-action="results-menu">MAIN MENU</button>' +
      '</div>';

    e.resultsOverlay.hidden = false;
    this._resultsShown = true;
  };

  UI.hideResults = function () {
    this.el.resultsOverlay.hidden = true;
    this._resultsShown = false;
  };

  UI.setPaused = function (paused) {
    this.el.pauseOverlay.hidden = !paused;
    if (paused) this._countdownValue = undefined;
  };

  /* ---------------- modals & toasts ---------------- */

  UI.openModal = function (options) {
    var e = this.el;
    var danger = options.danger ? " btn--danger" : " btn--primary";
    e.modalRoot.innerHTML = '' +
      '<div class="modal-backdrop" style="position:absolute;inset:0"></div>' +
      '<div class="modal" role="dialog" aria-modal="true" aria-label="' + (options.title || "Dialog") + '">' +
        '<h3>' + (options.title || "") + '</h3>' +
        '<div class="modal-body">' + (options.body || "") + '</div>' +
        '<div class="modal-actions">' +
          '<button class="btn btn--ghost" data-modal-dismiss>' + (options.cancelLabel || "CANCEL") + '</button>' +
          '<button class="btn' + danger + '" data-modal-confirm>' + (options.confirmLabel || "CONFIRM") + '</button>' +
        '</div>' +
      '</div>';
    e.modalRoot.classList.add("is-open");
    this._modalConfirm = options.onConfirm || null;
    A.Audio.init();
  };

  UI.closeModal = function () {
    this.el.modalRoot.classList.remove("is-open");
    this.el.modalRoot.innerHTML = "";
    this._modalConfirm = null;
  };

  UI.isModalOpen = function () {
    return this.el.modalRoot.classList.contains("is-open");
  };

  UI.openHelp = function () {
    this.openModal({
      title: "How to play",
      body: '' +
        '<p>You are racing four rivals over three laps. Checkpoints are automatic — just follow the ribbon and cross the line.</p>' +
        '<ul class="modal-list">' +
          '<li><kbd>W</kbd> / <kbd>↑</kbd> accelerate · <kbd>S</kbd> / <kbd>↓</kbd> brake and reverse</li>' +
          '<li><kbd>A</kbd> <kbd>D</kbd> / <kbd>←</kbd> <kbd>→</kbd> steer</li>' +
          '<li><kbd>SPACE</kbd> handbrake — hold it to rotate the car through tight corners</li>' +
          '<li><kbd>R</kbd> put the car back on the racing line</li>' +
          '<li><kbd>ESC</kbd> pause</li>' +
        '</ul>' +
        '<p><strong>Race craft:</strong> brake in a straight line, get back on the throttle at the apex, and avoid the grass — it kills your speed. Drifting looks great but scrubs time.</p>' +
        '<p><strong>Progression:</strong> credits are awarded for finishing position and fastest laps. Spend them in the Garage. Everything saves automatically on this device.</p>',
      confirmLabel: "GOT IT",
      cancelLabel: "CLOSE",
      onConfirm: function () {}
    });
  };

  UI._buyPrompt = function (carId) {
    var car = A.getCar(carId);
    if (!car || car.id !== carId) return;
    if (A.Save.owns(carId)) return;
    if (!A.Save.canAfford(car.price)) {
      this.toast("NEED " + A.formatNumber(car.price - A.Save.data.credits) + " MORE CREDITS");
      return;
    }
    var self = this;
    this.openModal({
      title: "Buy " + car.name + "?",
      body: '<p>' + car.desc + '</p><p>Price: <strong>' + A.formatNumber(car.price) + ' credits</strong><br>Balance after purchase: <strong>' +
        A.formatNumber(A.Save.data.credits - car.price) + ' credits</strong></p>',
      confirmLabel: "BUY CAR",
      onConfirm: function () {
        if (A.Save.buyCar(carId, car.price)) {
          self.refreshProfile();
          self.renderGarage();
          self.syncSettings();
          self.toast(car.name + " ADDED TO GARAGE");
        } else {
          self.toast("NOT ENOUGH CREDITS");
        }
      }
    });
  };

  UI._resetPrompt = function () {
    var self = this;
    this.openModal({
      title: "Reset all progress?",
      body: '<p>This permanently deletes your credits, unlocked cars, best laps and race statistics from this device.</p>',
      confirmLabel: "DELETE PROGRESS",
      danger: true,
      onConfirm: function () {
        A.Save.reset();
        A.Audio.init();
        A.Audio.setEnabled(A.Save.data.settings.sound);
        self.refreshProfile();
        self.renderTracks();
        self.renderGarage();
        self.syncSettings();
        self.game.applyQuality();
        self.toast("PROGRESS RESET");
      }
    });
  };

  UI.toast = function (text) {
    var el = this.el.toastRoot;
    var node = document.createElement("div");
    node.className = "toast";
    node.textContent = text;
    el.appendChild(node);
    while (el.children.length > 3) el.removeChild(el.firstChild);
    setTimeout(function () {
      node.classList.add("is-out");
      setTimeout(function () {
        if (node.parentNode) node.parentNode.removeChild(node);
      }, 260);
    }, 2300);
  };

  A.UI = UI;
}(window.APEX = window.APEX || {}));
