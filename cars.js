/* =========================================================
   APEX RUSH — car roster
   ========================================================= */
(function (A) {
  "use strict";

  A.CARS = [
    {
      id: "comet",
      name: "COMET GT",
      tag: "ALL-ROUNDER",
      price: 0,
      color: "#8ff0c6",
      accent: "#2ad59a",
      dark: "#1f6b53",
      desc: "Forgiving on the brakes and quick to rotate. The car that teaches you the line.",
      stats: { speed: 71, accel: 74, grip: 78 },
      spec: {
        maxSpeed: 530,
        accel: 430,
        brake: 940,
        reverse: 230,
        grip: 5.9,
        turn: 2.62
      }
    },
    {
      id: "viper",
      name: "VIPER RS",
      tag: "TOP SPEED",
      price: 1600,
      color: "#ff6b8b",
      accent: "#ff2e5e",
      dark: "#7a1e36",
      desc: "A missile with a number plate. Rewards late braking and punishes clumsy exits.",
      stats: { speed: 93, accel: 88, grip: 60 },
      spec: {
        maxSpeed: 592,
        accel: 482,
        brake: 900,
        reverse: 220,
        grip: 4.9,
        turn: 2.42
      }
    },
    {
      id: "nomad",
      name: "NOMAD R4",
      tag: "GRIP MONSTER",
      price: 2800,
      color: "#ffd166",
      accent: "#f0a800",
      dark: "#7d5800",
      desc: "Plant it, point it, trust it. Loses the drag race, wins the corner.",
      stats: { speed: 63, accel: 81, grip: 95 },
      spec: {
        maxSpeed: 508,
        accel: 462,
        brake: 990,
        reverse: 245,
        grip: 7.3,
        turn: 2.86
      }
    }
  ];

  A.getCar = function (id) {
    for (var i = 0; i < A.CARS.length; i++) {
      if (A.CARS[i].id === id) return A.CARS[i];
    }
    return A.CARS[0];
  };

  A.AI_STYLES = [
    { name: "VEGA", color: "#57c7ff", accent: "#1b8fd6", dark: "#1a4d69" },
    { name: "KIRA", color: "#c79bff", accent: "#9b5cff", dark: "#4d2a80" },
    { name: "DUSK", color: "#ff9d5c", accent: "#f06d1b", dark: "#7a3a0f" },
    { name: "ONYX", color: "#a8b6c4", accent: "#6f8296", dark: "#39434e" }
  ];

  /* Inline top-down car artwork for the garage cards. */
  A.carSVG = function (car) {
    var gid = "grad-" + car.id;
    return '' +
      '<svg viewBox="0 0 320 180" role="img" aria-label="' + car.name + '">' +
      '<defs>' +
        '<linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="' + car.color + '"/>' +
          '<stop offset="0.55" stop-color="' + car.accent + '"/>' +
          '<stop offset="1" stop-color="' + car.dark + '"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<ellipse cx="162" cy="154" rx="122" ry="13" fill="rgba(0,0,0,0.5)"/>' +
      '<rect x="62" y="42" width="34" height="18" rx="6" fill="#11151a"/>' +
      '<rect x="62" y="121" width="34" height="18" rx="6" fill="#11151a"/>' +
      '<rect x="222" y="40" width="34" height="20" rx="6" fill="#11151a"/>' +
      '<rect x="222" y="120" width="34" height="20" rx="6" fill="#11151a"/>' +
      '<path d="M34 91 C40 66 65 54 98 52 L226 52 C256 55 278 69 289 87 C294 95 291 105 282 111 L98 128 C64 126 40 112 34 91 Z" ' +
        'fill="url(#' + gid + ')" stroke="rgba(0,0,0,0.45)" stroke-width="2"/>' +
      '<path d="M188 58 L236 61 L266 84 L192 84 Z" fill="rgba(10,20,26,0.78)"/>' +
      '<path d="M122 62 L184 62 L184 104 L122 104 Z" fill="rgba(10,20,26,0.82)" rx="8"/>' +
      '<rect x="112" y="60" width="14" height="48" rx="6" fill="rgba(0,0,0,0.35)"/>' +
      '<rect x="252" y="82" width="20" height="7" rx="3" fill="#f4fbff" opacity="0.9"/>' +
      '<rect x="252" y="99" width="20" height="7" rx="3" fill="#f4fbff" opacity="0.9"/>' +
      '<rect x="38" y="82" width="16" height="7" rx="3" fill="#ff4f4f"/>' +
      '<rect x="38" y="99" width="16" height="7" rx="3" fill="#ff4f4f"/>' +
      '<rect x="44" y="60" width="10" height="57" rx="4" fill="rgba(0,0,0,0.35)"/>' +
      '<path d="M120 89 L212 89" stroke="rgba(255,255,255,0.28)" stroke-width="3" stroke-linecap="round"/>' +
      '</svg>';
  };
}(window.APEX = window.APEX || {}));
