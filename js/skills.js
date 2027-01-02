/* Learn With Lane: the practice tools on the skill pages.
   1. .try      multiple choice questions that say why each choice is right or wrong
   2. .maker    printable problem makers (data-maker="rounding" or "division")
   No dependencies. Everything runs in the browser and nothing is saved or sent. */
(function () {
  "use strict";

  /* ---------- Questions ---------- */
  document.querySelectorAll(".try fieldset").forEach(function (set) {
    var why = set.querySelector(".try__why");
    set.addEventListener("change", function (e) {
      var input = e.target;
      set.querySelectorAll("label").forEach(function (l) { l.classList.remove("is-right", "is-wrong"); });
      var ok = input.hasAttribute("data-ok");
      input.closest("label").classList.add(ok ? "is-right" : "is-wrong");
      why.textContent = (ok ? "Yes. " : "Not this one. ") + input.getAttribute("data-why");
    });
  });

  /* ---------- Problem makers ---------- */
  function rand(lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); }

  function unique(n, make) {
    var seen = {}, out = [], guard = 0;
    while (out.length < n && guard++ < 5000) {
      var p = make(out.length);
      if (p && !seen[p.id]) { seen[p.id] = 1; out.push(p); }
    }
    return out;
  }

  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }

  // Half up: a number exactly halfway goes to the larger ten or hundred.
  function roundTo(n, unit) { return Math.floor((n + unit / 2) / unit) * unit; }

  function lineSvg(n, unit) {
    var lo = Math.floor(n / unit) * unit, x0 = 34, w = 232, s = "";
    for (var i = 0; i <= 10; i++) {
      var x = x0 + w * i / 10, h = i === 0 || i === 10 ? 11 : i === 5 ? 9 : 5;
      s += '<path d="M' + x + " " + (44 - h) + "V" + (44 + h) + '" stroke="#000" stroke-width="1.6"/>';
    }
    var px = x0 + w * (n - lo) / unit;
    return '<svg viewBox="0 0 300 88" role="img" aria-label="Number line from ' + lo + " to " + (lo + unit) + " with a dot at " + n + '">' +
      '<path d="M12 44H288" stroke="#000" stroke-width="1.8"/><path d="M18 39l-8 5 8 5zM282 39l8 5-8 5z"/>' + s +
      '<circle cx="' + px + '" cy="44" r="5"/><text x="' + px + '" y="24" text-anchor="middle" font-size="17" font-family="Patrick Hand, sans-serif">' + n + "</text>" +
      '<rect x="' + (x0 - 24) + '" y="60" width="48" height="24" rx="4" fill="none" stroke="#000" stroke-width="1.6"/>' +
      '<rect x="' + (x0 + w - 24) + '" y="60" width="48" height="24" rx="4" fill="none" stroke="#000" stroke-width="1.6"/></svg>';
  }

  function rounding(get) {
    var kind = get("kind"), lines = get("lines") === "yes", count = lines ? 8 : 18;
    var list = unique(count, function (i) {
      var unit = kind === "both" ? (i % 2 ? 100 : 10) : kind === "h3" ? 100 : 10;
      var n = kind === "t2" ? rand(11, 99) : rand(101, 989);
      if (i % 6 === 2) n = Math.floor(n / unit) * unit + unit / 2;    // a halfway number now and then
      if (n % unit === 0) return null;                                // already a ten or hundred
      return { id: n + "/" + unit, n: n, unit: unit, ans: roundTo(n, unit) };
    });
    var place = kind === "both" ? "the place it names" : kind === "h3" ? "the nearest hundred" : "the nearest ten";
    return {
      title: kind === "both" ? "Rounding to the Nearest 10 and 100" : "Rounding to the Nearest " + (kind === "h3" ? "100" : "10"),
      how: lines ? "Write the two " + (kind === "both" ? "tens or hundreds" : kind === "h3" ? "hundreds" : "tens") + " in the boxes. Then round the number to the closer one. Exactly halfway? Round up."
                 : "Round each number to " + place + ". Exactly halfway? Round up.",
      cls: lines ? "r2" : "r3", keyCls: "r3",
      items: list.map(function (p) {
        var ask = kind === "both" ? p.n + " to the nearest " + p.unit : p.n;
        return esc(ask) + (kind === "both" ? ":" : " rounds to") + " ______" + (lines ? lineSvg(p.n, p.unit) : "");
      }),
      key: list.map(function (p) {
        var lo = Math.floor(p.n / p.unit) * p.unit;
        return p.n + (kind === "both" ? " (nearest " + p.unit + ")" : "") + ": " + p.ans + (lines ? " (" + lo + " and " + (lo + p.unit) + ")" : "");
      })
    };
  }

  // The same blank grid as the printed template: one digit in each square, divisor in front.
  function gridSvg(p) {
    var d = String(p.a), cols = d.length + 1, rows = 2 + 2 * d.length, q = 26, s = "";
    for (var r = 0; r <= rows; r++) s += '<path d="M0 ' + r * q + "H" + cols * q + '" stroke="#b9a06a"/>';
    for (var c = 0; c <= cols; c++) s += '<path d="M' + c * q + " 0V" + rows * q + '" stroke="#b9a06a"/>';
    s += '<path d="M' + q + " " + 2 * q + "V" + q + "H" + cols * q + '" fill="none" stroke="#000" stroke-width="2.6"/>';
    var t = 'text-anchor="middle" font-size="17" font-family="Patrick Hand, sans-serif"';
    s += '<text x="' + q / 2 + '" y="' + (q + 19) + '" ' + t + ">" + p.b + "</text>";
    for (var i = 0; i < d.length; i++) s += '<text x="' + (q * (i + 1) + q / 2) + '" y="' + (q + 19) + '" ' + t + ">" + d[i] + "</text>";
    s += '<text x="' + (cols * q + 6) + '" y="19" font-size="16" font-family="Patrick Hand, sans-serif">R ___</text>';
    return '<svg viewBox="-2 -2 ' + (cols * q + 54) + " " + (rows * q + 4) + '" style="max-width:' + (cols * q + 54) + 'px" aria-hidden="true">' + s + "</svg>";
  }

  function division(get) {
    var digits = +get("digits"), rem = get("rem"), grid = get("layout") === "grid";
    var count = grid ? 6 : 12, lo = Math.pow(10, digits - 1), hi = Math.pow(10, digits) - 1;
    var list = unique(count, function (i) {
      var b = rand(2, 9), a = rand(lo, hi), want = rem === "mix" ? i % 2 === 1 : rem === "yes";
      if (!want) a -= a % b;
      if (a < lo || a < b * 10 || (want && a % b === 0)) return null;
      return { id: a + "/" + b, a: a, b: b, q: Math.floor(a / b), r: a % b };
    });
    return {
      title: "Long Division: " + digits + " Digits by 1 Digit",
      how: grid ? "Write one digit in each square. Check: multiply the answer by the divisor, then add the remainder."
                : "Work on your own paper or a blank grid. Check: multiply the answer by the divisor, then add the remainder.",
      cls: "r3", keyCls: "r2",
      items: list.map(function (p) { return p.a + " \u00f7 " + p.b + (grid ? gridSvg(p) : " = ________"); }),
      key: list.map(function (p) {
        return p.a + " \u00f7 " + p.b + " = " + p.q + (p.r ? " R" + p.r : "") + ". Check: " + p.q + " \u00d7 " + p.b + (p.r ? " + " + p.r : "") + " = " + p.a;
      })
    };
  }

  var MAKERS = { rounding: rounding, division: division };

  document.querySelectorAll(".maker").forEach(function (box) {
    var sheet = box.querySelector(".sheet"), make = MAKERS[box.getAttribute("data-maker")];

    function ol(cls, items) {
      return '<ol class="' + cls + '">' + items.map(function (h, i) { return "<li><b>" + (i + 1) + ".</b>" + h + "</li>"; }).join("") + "</ol>";
    }

    function draw() {
      var s = make(function (name) { return box.querySelector("[name=" + name + "]").value; });
      sheet.innerHTML = '<div class="sheet__name">Name <span></span> Date <span></span></div><h3>' + s.title + '</h3><p class="sheet__how">' + s.how + "</p>" +
        ol(s.cls, s.items) + '<div class="sheet__key"><h3>Answer key</h3>' + ol(s.keyCls, s.key.map(esc)) + "</div>" +
        '<p class="sheet__foot">Made at learnwithlane.com' + location.pathname.replace(/\.html$/, "") + "</p>";
    }

    box.querySelectorAll("select").forEach(function (el) { el.addEventListener("change", draw); });
    box.querySelector("[data-new]").addEventListener("click", draw);
    box.querySelector("[data-print]").addEventListener("click", function () {
      document.body.classList.add("print-sheet");
      if (window.gtag) gtag("event", "worksheet_made", { maker: box.getAttribute("data-maker") });
      window.print();
    });
    draw();
  });
  window.addEventListener("afterprint", function () { document.body.classList.remove("print-sheet"); });
})();
