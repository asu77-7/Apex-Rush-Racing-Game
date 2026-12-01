/* =========================================================
   APEX RUSH — versioned local save data
   ========================================================= */
(function (A) {
  "use strict";

  var KEY = "apex-rush-save";
  var SCHEMA = 1;

  function defaults() {
    return {
      version: SCHEMA,
      credits: 600,
      ownedCars: ["comet"],
      selectedCar: "comet",
      bestLaps: {},
      bestRaces: {},
      stats: { races: 0, wins: 0, podiums: 0, distance: 0 },
      settings: {
        sound: true,
        quality: "high",
        difficulty: "normal"
      },
      selectedTrack: "sunset",
      seenHelp: false
    };
  }

  function merge(target, source) {
    if (!source || typeof source !== "object") return target;
    Object.keys(source).forEach(function (key) {
      if (key === "version") return;
      var value = source[key];
      if (value && typeof value === "object" && !Array.isArray(value) &&
          target[key] && typeof target[key] === "object" && !Array.isArray(target[key])) {
        merge(target[key], value);
      } else if (value !== undefined) {
        target[key] = value;
      }
    });
    return target;
  }

  var Save = {
    data: defaults(),

    load: function () {
      this.data = defaults();
      try {
        var raw = window.localStorage.getItem(KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === "object") {
            merge(this.data, parsed);
            this.data.version = SCHEMA;
          }
        }
      } catch (err) {
        /* Corrupt or unavailable storage: fall back to a clean save. */
      }
      this.normalize();
      return this.data;
    },

    normalize: function () {
      var d = this.data;
      if (!Array.isArray(d.ownedCars) || !d.ownedCars.length) d.ownedCars = ["comet"];
      if (d.ownedCars.indexOf("comet") === -1) d.ownedCars.unshift("comet");
      if (d.ownedCars.indexOf(d.selectedCar) === -1) d.selectedCar = "comet";
      if (typeof d.credits !== "number" || !isFinite(d.credits)) d.credits = 0;
      d.credits = Math.max(0, Math.floor(d.credits));
      if (!d.bestLaps || typeof d.bestLaps !== "object") d.bestLaps = {};
      if (!d.bestRaces || typeof d.bestRaces !== "object") d.bestRaces = {};
      if (!d.stats || typeof d.stats !== "object") d.stats = defaults().stats;
      if (!d.settings || typeof d.settings !== "object") d.settings = defaults().settings;
      if (!d.settings.difficulty) d.settings.difficulty = "normal";
      if (!d.settings.quality) d.settings.quality = "high";
      d.settings.sound = d.settings.sound !== false;
    },

    persist: function () {
      try {
        window.localStorage.setItem(KEY, JSON.stringify(this.data));
        return true;
      } catch (err) {
        return false;
      }
    },

    reset: function () {
      this.data = defaults();
      this.persist();
      return this.data;
    },

    owns: function (carId) {
      return this.data.ownedCars.indexOf(carId) !== -1;
    },

    canAfford: function (price) {
      return this.data.credits >= price;
    },

    spend: function (amount) {
      if (!this.canAfford(amount)) return false;
      this.data.credits -= amount;
      this.persist();
      return true;
    },

    addCredits: function (amount) {
      this.data.credits = Math.max(0, Math.floor(this.data.credits + amount));
      this.persist();
    },

    buyCar: function (carId, price) {
      if (this.owns(carId)) return true;
      if (!this.spend(price)) return false;
      this.data.ownedCars.push(carId);
      this.data.selectedCar = carId;
      this.persist();
      return true;
    },

    selectCar: function (carId) {
      if (!this.owns(carId)) return false;
      this.data.selectedCar = carId;
      this.persist();
      return true;
    },

    bestLap: function (trackId) {
      var value = this.data.bestLaps[trackId];
      return typeof value === "number" && value > 0 ? value : null;
    },

    recordRace: function (result) {
      var d = this.data;
      d.stats.races += 1;
      if (result.position === 1) d.stats.wins += 1;
      if (result.position <= 3) d.stats.podiums += 1;
      d.stats.distance += Math.round(result.distance || 0);

      var newBest = false;
      if (result.bestLap && isFinite(result.bestLap)) {
        var previous = d.bestLaps[result.trackId];
        if (!previous || result.bestLap < previous) {
          d.bestLaps[result.trackId] = result.bestLap;
          newBest = true;
        }
      }
      var raceKey = result.trackId + ":" + result.difficulty;
      var previousRace = d.bestRaces[raceKey];
      if (!previousRace || result.raceTime < previousRace) {
        d.bestRaces[raceKey] = result.raceTime;
      }

      d.credits = Math.max(0, Math.floor(d.credits + result.reward));
      this.persist();
      return { newBestLap: newBest };
    }
  };

  A.Save = Save;
}(window.APEX = window.APEX || {}));
