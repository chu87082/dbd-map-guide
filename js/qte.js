/*
 * QTE 检定练习台。由 tactics.js 在 #/qte 挂载。
 * 判定用 requestAnimationFrame，音效用 Web Audio，战绩存在 localStorage。
 */
(function () {
  "use strict";

  var STORE = "dbd-qte-v1";
  var root = null;
  var raf = 0;
  var loopId = 0;
  var audio = null;
  var running = false;
  var phase = "idle";
  var needle = 0;
  var zoneStart = 0;
  var zoneSize = 0.12;
  var greatSize = 0.028;
  var dir = 1;
  var speed = 1.05;
  var warnUntil = 0;
  var spinStart = 0;
  var lastTs = 0;
  var resultUntil = 0;
  var stormLeft = 0;
  var hyper = 0;
  var latency = 0;
  var calib = null;
  var presetNote = "";

  var opts = {
    hyperfocus: false,
    unnerving: false,
    coulro: false,
    lullaby: 0,
    madness: 0,
    storm: false,
    overcharge: false,
    ds: false,
    heal: false
  };

  function load() {
    try { return JSON.parse(localStorage.getItem(STORE) || "{}") || {}; } catch (e) { return {}; }
  }
  function save(data) {
    try { localStorage.setItem(STORE, JSON.stringify(data)); } catch (e) {}
  }
  function stats() {
    var raw = load();
    return {
      attempts: raw.attempts || 0,
      great: raw.great || 0,
      good: raw.good || 0,
      miss: raw.miss || 0,
      streak: raw.streak || 0,
      best: raw.best || 0,
      errSum: raw.errSum || 0,
      errN: raw.errN || 0,
      latency: raw.latency || 0
    };
  }
  function writeStats(s) {
    s.latency = latency;
    save(s);
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function ensureAudio() {
    if (audio) return audio;
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audio = new Ctx();
    return audio;
  }
  function beep(freq, dur, type, gain) {
    var ctx = ensureAudio();
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume();
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.value = freq;
    g.gain.value = gain || 0.05;
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.stop(ctx.currentTime + dur);
  }

  function zoneScale() {
    var scale = 1;
    if (opts.unnerving) scale *= 0.4;
    if (opts.lullaby) scale *= Math.max(0.35, 1 - opts.lullaby * 0.12);
    if (opts.overcharge) scale *= 0.72;
    if (opts.coulro || opts.heal) scale *= 0.9;
    if (opts.madness >= 2) scale *= 0.85;
    return scale;
  }
  function spinSpeed() {
    var s = 1.05;
    if (opts.hyperfocus) s *= 1 + hyper * 0.08;
    if (opts.overcharge) s *= 1.18;
    if (opts.madness) s *= 1 + opts.madness * 0.06;
    if (opts.storm) s *= 1.08;
    return s;
  }
  function warnMs() {
    if (opts.lullaby >= 5) return 0;
    var ms = 620 - opts.lullaby * 110;
    if (opts.madness) ms -= opts.madness * 40;
    return Math.max(0, ms);
  }

  function prepareCheck() {
    zoneSize = 0.13 * zoneScale();
    greatSize = Math.min(0.03, zoneSize * 0.28);
    zoneStart = Math.random();
    dir = (opts.madness >= 2 && Math.random() < 0.45) ? -1 : 1;
    speed = spinSpeed();
    needle = dir > 0 ? 0 : 1;
  }

  function startRound() {
    ensureAudio();
    running = true;
    prepareCheck();
    var wait = warnMs();
    phase = wait ? "warn" : "spin";
    warnUntil = performance.now() + wait;
    spinStart = 0;
    if (wait) beep(740, 0.08, "square", 0.04);
    setResult(wait ? (dir < 0 ? "反向检定，准备" : "检定来了") : "开始", "");
    if (!raf) startLoop();
  }

  function setResult(text, cls) {
    var el = root && root.querySelector("#qte-result");
    if (!el) return;
    el.textContent = text;
    el.className = "qte-result" + (cls ? " " + cls : "");
  }

  function record(kind, errMs) {
    var s = stats();
    s.attempts += 1;
    if (kind === "great") {
      s.great += 1;
      s.streak += 1;
      if (opts.hyperfocus) hyper = Math.min(6, hyper + 1);
    } else if (kind === "good") {
      s.good += 1;
      s.streak = 0;
      hyper = 0;
    } else {
      s.miss += 1;
      s.streak = 0;
      hyper = 0;
    }
    if (s.streak > s.best) s.best = s.streak;
    if (kind !== "miss" && isFinite(errMs)) {
      s.errSum += Math.abs(errMs);
      s.errN += 1;
    }
    writeStats(s);
    paintStats();
    paintHyper();
  }

  function judge() {
    if (phase !== "spin" && phase !== "warn") return;
    if (phase === "warn") {
      phase = "result";
      resultUntil = performance.now() + 700;
      record("miss", NaN);
      beep(140, 0.18, "sawtooth", 0.05);
      setResult("太早了，炸了", "is-miss");
      if (opts.storm) stormLeft = 0;
      return;
    }
    var judged = needle;
    var adjusted = judged - dir * speed * (latency / 1000);
    adjusted = ((adjusted % 1) + 1) % 1;
    var rel = (adjusted - zoneStart + 1) % 1;
    var greatStart = zoneSize - greatSize;
    var kind = "miss";
    if (rel <= zoneSize) kind = rel >= greatStart ? "great" : "good";
    var center = (zoneStart + zoneSize - greatSize / 2) % 1;
    var delta = Math.abs(adjusted - center);
    if (delta > 0.5) delta = 1 - delta;
    var errMs = (delta / speed) * 1000;
    phase = "result";
    resultUntil = performance.now() + (opts.storm && kind !== "miss" ? 280 : 720);
    record(kind, errMs);
    if (kind === "great") {
      beep(980, 0.12, "triangle", 0.06);
      setResult("精良  " + Math.round(errMs) + " ms", "is-great");
    } else if (kind === "good") {
      beep(620, 0.1, "triangle", 0.05);
      setResult("成功  " + Math.round(errMs) + " ms", "is-good");
    } else {
      beep(150, 0.2, "sawtooth", 0.05);
      setResult("失败", "is-miss");
      stormLeft = 0;
    }
    if (opts.ds) running = false;
  }

  function startLoop() {
    loopId += 1;
    lastTs = 0;
    loop(loopId);
  }

  function loop(id, ts) {
    if (id !== loopId) return;
    raf = requestAnimationFrame(function (nextTs) { loop(id, nextTs); });
    if (!root) return;
    var now = ts || performance.now();
    var dt = lastTs ? Math.min(0.05, (now - lastTs) / 1000) : 0;
    lastTs = now;
    if (calib) drawCalib(now);
    else {
      if (phase === "warn" && now >= warnUntil) {
        phase = "spin";
        spinStart = now;
        needle = dir > 0 ? 0 : 1;
      } else if (phase === "spin") {
        var prev = needle;
        needle += dir * speed * dt;
        var missed = (dir > 0 && prev < 1 && needle >= 1) || (dir < 0 && prev > 0 && needle <= 0);
        if (missed) {
          phase = "result";
          resultUntil = now + 700;
          record("miss", NaN);
          beep(150, 0.2, "sawtooth", 0.05);
          setResult("没按到", "is-miss");
          stormLeft = 0;
          if (opts.ds) running = false;
        } else {
          needle = ((needle % 1) + 1) % 1;
        }
      } else if (phase === "result" && now >= resultUntil) {
        if (!running) phase = "idle";
        else if (opts.storm && stormLeft > 0) {
          stormLeft -= 1;
          prepareCheck();
          phase = warnMs() ? "warn" : "spin";
          warnUntil = now + warnMs();
          setResult("连续检定，还剩 " + stormLeft, "");
        } else if (opts.storm && stormLeft === 0 && root.getAttribute("data-storm") === "1") {
          running = false;
          phase = "idle";
          setResult("这一轮连续检定结束", "is-good");
          root.removeAttribute("data-storm");
        } else {
          prepareCheck();
          var wait = warnMs();
          phase = wait ? "warn" : "spin";
          warnUntil = now + wait;
          if (wait) beep(740, 0.07, "square", 0.035);
        }
      }
      draw();
    }
  }

  function draw() {
    var canvas = root && root.querySelector("#qte-canvas");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    var w = canvas.width;
    var h = canvas.height;
    var cx = w / 2;
    var cy = h / 2;
    var r = w * 0.38;
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 16;
    ctx.strokeStyle = "#3a332f";
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    function arc(from, size, color, width) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.arc(cx, cy, r, from * Math.PI * 2 - Math.PI / 2, (from + size) * Math.PI * 2 - Math.PI / 2);
      ctx.stroke();
    }
    if (phase === "spin" || phase === "warn" || phase === "result") {
      arc(zoneStart, zoneSize, "#f3ece7", 16);
      arc((zoneStart + zoneSize - greatSize + 1) % 1, greatSize, "#e2b340", 16);
    }
    var ang = needle * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = phase === "warn" ? "#c8bbb2" : "#8c3333";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ang) * (r + 8), cy + Math.sin(ang) * (r + 8));
    ctx.stroke();
    ctx.fillStyle = "#f3ece7";
    ctx.font = "600 18px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(opts.heal || opts.coulro ? "治疗" : opts.ds ? "挣脱" : "修理", cx, cy + 6);
  }

  function drawCalib(now) {
    var canvas = root.querySelector("#qte-canvas");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    var w = canvas.width;
    ctx.clearRect(0, 0, w, canvas.height);
    var t = ((now - calib.start) % 1000) / 1000;
    ctx.fillStyle = "#3a332f";
    ctx.fillRect(24, canvas.height / 2 - 8, w - 48, 16);
    ctx.fillStyle = "#8c3333";
    ctx.fillRect(24 + t * (w - 48) - 3, canvas.height / 2 - 28, 6, 56);
    ctx.fillStyle = "#f3ece7";
    ctx.fillRect(w / 2 - 1, canvas.height / 2 - 36, 2, 72);
  }

  function paintStats() {
    var box = root && root.querySelector("#qte-stats");
    if (!box) return;
    var s = stats();
    var avg = s.errN ? Math.round(s.errSum / s.errN) : 0;
    var fail = s.attempts ? Math.round((s.miss / s.attempts) * 100) : 0;
    box.innerHTML =
      '<div class="qte-stat"><span class="meta">次数</span><b>' + s.attempts + "</b></div>" +
      '<div class="qte-stat"><span class="meta">精良</span><b>' + s.great + "</b></div>" +
      '<div class="qte-stat"><span class="meta">成功</span><b>' + s.good + "</b></div>" +
      '<div class="qte-stat"><span class="meta">失败</span><b>' + s.miss + "</b></div>" +
      '<div class="qte-stat"><span class="meta">最长连续精良</span><b>' + s.best + "</b></div>" +
      '<div class="qte-stat"><span class="meta">平均误差</span><b>' + avg + " ms</b></div>" +
      '<div class="qte-stat"><span class="meta">失败率</span><b>' + fail + "%</b></div>" +
      '<div class="qte-stat"><span class="meta">延迟补偿</span><b>' + Math.round(latency) + " ms</b></div>";
  }
  function paintHyper() {
    var el = root && root.querySelector("#qte-hyper");
    if (el) el.textContent = opts.hyperfocus ? ("超聚焦 " + hyper + " / 6 层") : "超聚焦未开启";
  }

  function modRow(id, title, desc, control) {
    return '<label class="qte-mod"><input type="checkbox" data-qte="' + id + '"' + (opts[id] ? " checked" : "") + ">" +
      "<span><b>" + esc(title) + "</b><small>" + esc(desc) + "</small></span>" + control + "</label>";
  }

  function html() {
    return '<section class="qte-preview">' +
      "<h2>QTE 检定练习台</h2>" +
      '<p class="meta">指针转到白色成功区时按空格、点表盘或点下面的大按钮。金色小段是精良。判定按屏幕刷新逐帧走，可用延迟校准抵消按键滞后。</p>' +
      (presetNote ? '<p class="pin-hint">' + esc(presetNote) + "</p>" : "") +
      '<div class="qte-layout"><div class="qte-dial-wrap">' +
      '<canvas id="qte-canvas" width="320" height="320" aria-label="检定表盘"></canvas>' +
      '<button type="button" class="qte-hit" id="qte-hit">开始 / 判定</button>' +
      '<p class="qte-result" id="qte-result">点开始，等指针进区再按。</p>' +
      '<p class="meta" id="qte-hyper"></p>' +
      "</div><div>" +
      '<div class="qte-mods">' +
      modRow("hyperfocus", "超聚焦", "连续精良叠层，指针加快。失败清零。", "") +
      modRow("unnerving", "令人胆寒", "成功区缩小 60%。", "") +
      modRow("coulro", "小丑恐惧症", "按治疗检定练习，成功区略缩小。", "") +
      '<label class="qte-mod"><input type="checkbox" data-qte="lullaby-on"' + (opts.lullaby ? " checked" : "") + ">" +
      "<span><b>厄咒：女猎手摇篮曲</b><small>层数越高，预警越短，成功区越小。5 层无预警。</small></span>" +
      '<select data-qte-num="lullaby">' + [0, 1, 2, 3, 4, 5].map(function (n) {
        return '<option value="' + n + '"' + (opts.lullaby === n ? " selected" : "") + ">" + n + " 层</option>";
      }).join("") + "</select></label>" +
      '<label class="qte-mod"><input type="checkbox" data-qte="madness-on"' + (opts.madness ? " checked" : "") + ">" +
      "<span><b>医生疯狂</b><small>检定更快。2 层起可能反向转。</small></span>" +
      '<select data-qte-num="madness">' + [0, 1, 2, 3].map(function (n) {
        return '<option value="' + n + '"' + (opts.madness === n ? " selected" : "") + ">" + n + " 层</option>";
      }).join("") + "</select></label>" +
      modRow("storm", "无情风暴", "连续 6 次检定，失败即停。", "") +
      modRow("overcharge", "超载", "下一次检定更快、成功区更小。", "") +
      modRow("ds", "决定性打击", "只打一次挣脱检定。", "") +
      modRow("heal", "治疗检定", "按治疗节奏练习。", "") +
      "</div>" +
      '<div class="tac-group" style="margin-top:10px">' +
      '<button type="button" class="btn-primary" id="qte-start">开始练习</button>' +
      '<button type="button" id="qte-stop">停止</button>' +
      '<button type="button" id="qte-calib">延迟校准</button>' +
      '<button type="button" id="qte-reset">清空战绩</button>' +
      "</div>" +
      '<div class="qte-stats" id="qte-stats"></div>' +
      '<p class="meta" style="margin-top:8px">这些是练习用的近似参数，用来练手感，不是游戏内逐帧复刻。</p>' +
      "</div></div></section>";
  }

  function readControls() {
    if (!root) return;
    root.querySelectorAll("[data-qte]").forEach(function (input) {
      var id = input.getAttribute("data-qte");
      if (id === "lullaby-on") {
        if (!input.checked) opts.lullaby = 0;
        else if (!opts.lullaby) opts.lullaby = 1;
      } else if (id === "madness-on") {
        if (!input.checked) opts.madness = 0;
        else if (!opts.madness) opts.madness = 1;
      } else if (id in opts) opts[id] = !!input.checked;
    });
    root.querySelectorAll("[data-qte-num]").forEach(function (sel) {
      var id = sel.getAttribute("data-qte-num");
      var n = Number(sel.value) || 0;
      if (id === "lullaby" && root.querySelector('[data-qte="lullaby-on"]').checked) opts.lullaby = n;
      if (id === "madness" && root.querySelector('[data-qte="madness-on"]').checked) opts.madness = n;
    });
    if (opts.coulro) opts.heal = true;
  }

  function onClick(e) {
    var t = e.target;
    if (!root || !root.contains(t)) return;
    if (t.id === "qte-start" || t.id === "qte-hit" || t.id === "qte-canvas") {
      if (calib) {
        calib.taps.push(performance.now());
        beep(520, 0.05, "square", 0.04);
        if (calib.taps.length >= 5) finishCalib();
        else setResult("校准 " + calib.taps.length + " / 5：红线经过白线时按下", "");
        return;
      }
      if (!running) {
        readControls();
        stormLeft = opts.storm ? 5 : 0;
        if (opts.storm) root.setAttribute("data-storm", "1");
        hyper = 0;
        startRound();
      } else judge();
      return;
    }
    if (t.id === "qte-stop") {
      running = false;
      phase = "idle";
      calib = null;
      setResult("已停止", "");
      return;
    }
    if (t.id === "qte-calib") {
      running = false;
      phase = "idle";
      calib = { start: performance.now(), taps: [] };
      setResult("校准：红线经过中间白线时按 5 次", "");
      if (!raf) startLoop();
      return;
    }
    if (t.id === "qte-reset") {
      save({ latency: latency });
      paintStats();
    }
  }
  function finishCalib() {
    var delays = calib.taps.map(function (tap) {
      var phaseMs = (tap - calib.start) % 1000;
      var target = 500;
      return phaseMs - target;
    });
    delays.sort(function (a, b) { return a - b; });
    latency = Math.max(0, Math.min(250, delays[Math.floor(delays.length / 2)]));
    calib = null;
    var s = stats();
    writeStats(s);
    paintStats();
    setResult("延迟补偿已设为 " + Math.round(latency) + " ms", "is-good");
  }
  function onChange() { readControls(); paintHyper(); }
  function onKey(e) {
    if (!root) return;
    if (e.code !== "Space" && e.key !== " ") return;
    if (e.target && e.target.closest && e.target.closest("input, select, textarea")) return;
    e.preventDefault();
    var hit = root.querySelector("#qte-hit");
    if (hit) hit.click();
  }

  function applyPreset(perkId) {
    presetNote = "";
    if (!perkId) return;
    var map = {
      "s-hyperfocus": function () { opts.hyperfocus = true; presetNote = "已带上超聚焦。连续打出精良会叠层加速。"; },
      "k-unnerving-presence": function () { opts.unnerving = true; presetNote = "已带上令人胆寒，成功区已缩小。"; },
      "k-coulrophobia": function () { opts.coulro = true; opts.heal = true; presetNote = "已带上小丑恐惧症，按治疗检定练习。"; },
      "k-hex-huntress-lullaby": function () { opts.lullaby = 3; presetNote = "已带上摇篮曲 3 层，可再改层数。"; },
      "k-merciless-storm": function () { opts.storm = true; presetNote = "已带上无情风暴，开始后会连续出检定。"; },
      "k-overcharge": function () { opts.overcharge = true; presetNote = "已带上超载。"; },
      "s-decisive-strike": function () { opts.ds = true; presetNote = "已带上决定性打击，只打一次挣脱检定。"; }
    };
    if (map[perkId]) map[perkId]();
  }

  function resetOpts() {
    opts.hyperfocus = false;
    opts.unnerving = false;
    opts.coulro = false;
    opts.lullaby = 0;
    opts.madness = 0;
    opts.storm = false;
    opts.overcharge = false;
    opts.ds = false;
    opts.heal = false;
    presetNote = "";
    hyper = 0;
  }

  function mount(el, perkId) {
    unmount();
    root = el;
    latency = stats().latency || 0;
    resetOpts();
    applyPreset(perkId || "");
    root.innerHTML = html();
    root.addEventListener("click", onClick);
    root.addEventListener("change", onChange);
    document.addEventListener("keydown", onKey);
    paintStats();
    paintHyper();
    draw();
    if (!raf) startLoop();
  }
  function unmount() {
    running = false;
    phase = "idle";
    calib = null;
    loopId += 1;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    lastTs = 0;
    document.removeEventListener("keydown", onKey);
    if (root) {
      root.removeEventListener("click", onClick);
      root.removeEventListener("change", onChange);
    }
    root = null;
  }

  window.DBD_QTE = { mount: mount, unmount: unmount };
})();
