/*
 * 篝火迷雾战术手账 — 工作台界面模块（js/tactics.js）
 * 暴露：window.DBD_TACTICS_UI = { mount(routeName, rootEl), exportData(), importData(obj) }
 * 依赖（运行时读取，缺失时优雅降级）：
 *   window.DBD_TACTICS.killers / survivors / items / perks / synergies / conflicts / mapAffinityMeta / evaluateBuild
 *   window.DBD.maps / realms
 * 零依赖、无 import/export，可直接 file:// 打开。
 */
(function () {
  "use strict";

  var STORAGE_KEY = "dbd-tactics-v1";
  var T = window.DBD_TACTICS = window.DBD_TACTICS || {};

  var SIDE_LABEL = { killer: "屠夫", survivor: "人类" };
  var SIDE_LABEL_FULL = { killer: "屠夫", survivor: "逃生者" };

  var RARITY = {
    "common": { label: "普通", cls: "rar-common" },
    "uncommon": { label: "精良", cls: "rar-uncommon" },
    "rare": { label: "稀有", cls: "rar-rare" },
    "very-rare": { label: "非常稀有", cls: "rar-very-rare" },
    "ultra-rare": { label: "超级稀有", cls: "rar-ultra-rare" }
  };

  var SURVIVOR_TAGS = ["修机", "溜鬼", "疲劳", "信息", "救人", "治疗", "潜行", "检定", "开门战", "反针对", "恩赐", "拆钩/道具"];
  var KILLER_TAGS = ["控场", "信息", "追击", "厄咒", "检定", "潜行", "暴露", "守钩/挂人", "开门战", "抗压"];

  var FALLBACK_AFFINITY_META = {
    indoor: { label: "室内图", desc: "走廊与房间多，绕视野、卡门和短冲刺更有发挥空间。", mapIds: ["the-game", "treatment", "midwich", "rpd-east", "rpd-west", "hawkins"] },
    "high-drop": { label: "高低差地形", desc: "有楼上楼下或可跳落的高处，落地类技能更容易触发。", mapIds: ["ironworks", "coal-tower", "the-game", "midwich"] },
    large: { label: "大地图", desc: "地图大、电机分散，高机动和全图信息更吃香。", mapIds: ["ormond-resort", "azarov", "shelter-woods", "wreckers-yard", "rotten-fields"] },
    open: { label: "开阔室外图", desc: "板窗区之间距离远，远距离追击与视野控制更有效。", mapIds: ["rotten-fields", "fractured-cowshed", "shelter-woods", "wreckers-yard", "blood-lodge"] },
    small: { label: "小地图", desc: "地图紧凑、遭遇战频繁，短冷却与近身缠斗技能更稳定。", mapIds: ["the-game", "treatment", "midwich", "disturbed-ward", "chapel"] }
  };

  /* ---------------- 基础工具 ---------------- */

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function arr(v) {
    return Array.isArray(v) ? v : [];
  }

  function str(v) {
    return v == null ? "" : String(v);
  }

  function rarityOf(r) {
    return RARITY[r] || { label: str(r) || "普通", cls: "rar-common" };
  }

  function normalize(s) {
    return str(s).toLowerCase();
  }

  function matchTokens(hay, query) {
    var tokens = str(query).toLowerCase().split(/\s+/).filter(Boolean);
    for (var i = 0; i < tokens.length; i++) {
      if (hay.indexOf(tokens[i]) === -1) return false;
    }
    return true;
  }

  function isSide(v) {
    return v === "killer" || v === "survivor";
  }

  function shuffle(list) {
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }
    return list;
  }

  function pickDistinct(list, n) {
    var pool = shuffle(list.slice());
    var out = [];
    for (var i = 0; i < pool.length && out.length < n; i++) out.push(pool[i]);
    while (out.length < n) out.push(null);
    return out;
  }

  function cloneData(obj) {
    try { return JSON.parse(JSON.stringify(obj)); } catch (e) { return null; }
  }

  /* ---------------- 数据索引 ---------------- */

  var idx = {
    killer: {}, survivor: {},
    killerList: [], survivorList: [],
    perk: {}, perkList: [],
    items: [],
    mapIdx: {}, realmIdx: {}
  };
  var cache = { k: null, s: null, p: null, i: null, m: null, r: null, kl: -1, sl: -1, pl: -1, il: -1, ml: -1, rl: -1 };

  function rebuildCharSide(side, list, map, outList) {
    for (var k in map) { if (Object.prototype.hasOwnProperty.call(map, k)) delete map[k]; }
    outList.length = 0;
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (!c || typeof c !== "object" || typeof c.id !== "string" || !c.id) continue;
      if (map[c.id]) continue;
      map[c.id] = c;
      outList.push(c);
    }
  }

  function ensureIndex() {
    var TT = window.DBD_TACTICS || {};
    var kl = Array.isArray(TT.killers) ? TT.killers : [];
    var sl = Array.isArray(TT.survivors) ? TT.survivors : [];
    var pl = Array.isArray(TT.perks) ? TT.perks : [];
    var il = Array.isArray(TT.items) ? TT.items : [];

    if (cache.k !== TT.killers || cache.kl !== kl.length) {
      cache.k = TT.killers; cache.kl = kl.length;
      rebuildCharSide("killer", kl, idx.killer, idx.killerList);
    }
    if (cache.s !== TT.survivors || cache.sl !== sl.length) {
      cache.s = TT.survivors; cache.sl = sl.length;
      rebuildCharSide("survivor", sl, idx.survivor, idx.survivorList);
    }
    if (cache.p !== TT.perks || cache.pl !== pl.length) {
      cache.p = TT.perks; cache.pl = pl.length;
      for (var pk in idx.perk) { if (Object.prototype.hasOwnProperty.call(idx.perk, pk)) delete idx.perk[pk]; }
      idx.perkList.length = 0;
      for (var i = 0; i < pl.length; i++) {
        var p = pl[i];
        if (!p || typeof p !== "object" || typeof p.id !== "string" || !p.id) continue;
        if (idx.perk[p.id]) continue;
        if (p.side !== "killer" && p.side !== "survivor") continue;
        idx.perk[p.id] = p;
        idx.perkList.push(p);
      }
    }
    if (cache.i !== TT.items || cache.il !== il.length) {
      cache.i = TT.items; cache.il = il.length;
      idx.items = il.filter(function (it) { return it && typeof it === "object"; });
    }

    var D = window.DBD || {};
    var ml = Array.isArray(D.maps) ? D.maps : [];
    var rl = Array.isArray(D.realms) ? D.realms : [];
    if (cache.m !== D.maps || cache.ml !== ml.length) {
      cache.m = D.maps; cache.ml = ml.length;
      for (var mk in idx.mapIdx) { if (Object.prototype.hasOwnProperty.call(idx.mapIdx, mk)) delete idx.mapIdx[mk]; }
      for (var j = 0; j < ml.length; j++) {
        var m = ml[j];
        if (m && typeof m.id === "string" && m.id && !idx.mapIdx[m.id]) idx.mapIdx[m.id] = m;
      }
    }
    if (cache.r !== D.realms || cache.rl !== rl.length) {
      cache.r = D.realms; cache.rl = rl.length;
      for (var rk in idx.realmIdx) { if (Object.prototype.hasOwnProperty.call(idx.realmIdx, rk)) delete idx.realmIdx[rk]; }
      for (var q = 0; q < rl.length; q++) {
        if (rl[q] && typeof rl[q].id === "string" && rl[q].id) idx.realmIdx[rl[q].id] = rl[q];
      }
    }
  }

  function rosterOf(side) {
    return side === "killer" ? idx.killerList : idx.survivorList;
  }

  function charOf(side, id) {
    if (!id) return null;
    return (side === "killer" ? idx.killer[id] : idx.survivor[id]) || null;
  }

  function perkOf(id) {
    return id ? idx.perk[id] || null : null;
  }

  function ownerChar(perk) {
    if (!perk || !perk.owner || perk.owner === "general") return null;
    return charOf(perk.side, perk.owner);
  }

  function ownerShort(perk) {
    var c = ownerChar(perk);
    if (c) return c.zh || c.en || c.id;
    if (!perk || !perk.owner || perk.owner === "general") return "通用";
    return perk.owner;
  }

  function mapById(id) {
    if (!id) return null;
    return idx.mapIdx[id] || null;
  }

  function liveMaps() {
    var D = window.DBD || {};
    var list = Array.isArray(D.maps) ? D.maps : [];
    var live = list.filter(function (m) { return m && m.id && m.status === "live"; });
    return live.length ? live : list.filter(function (m) { return m && m.id; });
  }

  function offeringOf(map) {
    if (!map) return null;
    if (map.offering && typeof map.offering === "object") return map.offering;
    var realm = idx.realmIdx[map.realm];
    if (realm && realm.offering && typeof realm.offering === "object") return realm.offering;
    return null;
  }

  /* ---------------- 持久化状态 ---------------- */

  function emptyStore() {
    return {
      owned: { killer: {}, survivor: {} },
      loadout: { killer: [null, null, null, null], survivor: [null, null, null, null] },
      savedBuilds: [],
      noRepeatHistory: { killer: [], survivor: [] }
    };
  }

  function sanitizeStore(raw) {
    ensureIndex();
    var out = emptyStore();
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;

    ["killer", "survivor"].forEach(function (side) {
      var src = raw.owned && typeof raw.owned === "object" ? raw.owned[side] : null;
      if (src && typeof src === "object" && !Array.isArray(src)) {
        Object.keys(src).forEach(function (id) {
          if (charOf(side, id) && typeof src[id] === "boolean") out.owned[side][id] = src[id];
        });
      }
    });

    ["killer", "survivor"].forEach(function (side) {
      var src = raw.loadout && typeof raw.loadout === "object" ? raw.loadout[side] : null;
      if (!Array.isArray(src)) return;
      for (var i = 0; i < 4; i++) {
        var p = typeof src[i] === "string" ? perkOf(src[i]) : null;
        if (p && p.side === side && out.loadout[side].indexOf(p.id) === -1) out.loadout[side][i] = p.id;
      }
    });

    var seenIds = {};
    if (Array.isArray(raw.savedBuilds)) {
      raw.savedBuilds.forEach(function (b) {
        if (!b || typeof b !== "object") return;
        var side = isSide(b.side) ? b.side : null;
        if (!side) return;
        var perks = [];
        arr(b.perks).forEach(function (pid) {
          var p = typeof pid === "string" ? perkOf(pid) : null;
          if (p && p.side === side && perks.indexOf(pid) === -1 && perks.length < 4) perks.push(pid);
        });
        if (!perks.length) return;
        var charId = typeof b.charId === "string" && charOf(side, b.charId) ? b.charId : "";
        var name = str(b.name).replace(/\s+/g, " ").trim().slice(0, 40) || "未命名配装";
        var id = typeof b.id === "string" && b.id ? b.id.slice(0, 60) : "";
        if (!id || seenIds[id]) {
          do {
            id = "b-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 1679616).toString(36);
          } while (seenIds[id]);
        }
        seenIds[id] = true;
        out.savedBuilds.push({ id: id, side: side, name: name, charId: charId, perks: perks });
      });
    }

    ["killer", "survivor"].forEach(function (side) {
      var src = raw.noRepeatHistory && typeof raw.noRepeatHistory === "object" ? raw.noRepeatHistory[side] : null;
      if (!Array.isArray(src)) return;
      src.forEach(function (id) {
        if (typeof id === "string" && charOf(side, id) && out.noRepeatHistory[side].indexOf(id) === -1) {
          out.noRepeatHistory[side].push(id);
        }
      });
    });

    return out;
  }

  function loadStore() {
    var raw = null;
    try {
      raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    } catch (e) {
      raw = null;
    }
    return sanitizeStore(raw);
  }

  function saveStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (e) {
      /* 隐私模式或存储已满：内存里继续工作 */
    }
  }

  /* ---------------- 拥有状态 ---------------- */

  function isOwned(side, charId) {
    var ov = store.owned && store.owned[side];
    if (ov && ov[charId] === false) return false;
    return true;
  }

  function isPerkAvailable(perk) {
    if (!perk) return false;
    if (!perk.owner || perk.owner === "general") return true;
    var c = charOf(perk.side, perk.owner);
    if (!c) return true;
    return isOwned(perk.side, c.id);
  }

  /* ---------------- 运行时内存状态 ---------------- */

  var state = {
    route: "roster",
    side: "killer",
    subview: "char",
    query: "",
    tag: "",
    onlyOwned: false,
    qteOnly: false,
    selectedPerkId: null,
    selectedChar: { killer: null, survivor: null },
    buildNameDraft: "",
    saveCharDraft: "",
    trayMsg: "",
    confirmDeleteBuildId: null,
    rouletteInspected: { killer: null, survivor: null },
    rollNotice: "",
    copyToast: ""
  };

  function newResult() {
    return {
      charId: null,
      charLocked: false,
      perks: [
        { id: null, locked: false },
        { id: null, locked: false },
        { id: null, locked: false },
        { id: null, locked: false }
      ],
      addons: [null, null],
      item: null,
      itemAddons: [null, null],
      offering: null
    };
  }

  var roulette = {
    side: "killer",
    opts: { onlyOwned: false, noRepeat: false, addonRarity: "all", withOffering: false },
    results: { killer: newResult(), survivor: newResult() }
  };

  function ensureResult(side) {
    var r = roulette.results[side];
    if (!r || typeof r !== "object") {
      r = newResult();
      roulette.results[side] = r;
    }
    if (!Array.isArray(r.perks) || r.perks.length !== 4) {
      var old = Array.isArray(r.perks) ? r.perks : [];
      r.perks = [];
      for (var i = 0; i < 4; i++) {
        var s = old[i];
        r.perks.push(s && typeof s === "object" ? { id: s.id || null, locked: !!s.locked } : { id: null, locked: false });
      }
    }
    if (!Array.isArray(r.addons) || r.addons.length !== 2) r.addons = [null, null];
    if (!Array.isArray(r.itemAddons) || r.itemAddons.length !== 2) r.itemAddons = [null, null];
    if (!isSide(side)) side = "killer";
    if (r.charId && !charOf(side, r.charId)) { r.charId = null; r.charLocked = false; }
    var out = [];
    for (var j = 0; j < 4; j++) {
      var slot = r.perks[j] || { id: null, locked: false };
      var p = slot.id ? perkOf(slot.id) : null;
      if (p && p.side === side) out.push({ id: p.id, locked: !!slot.locked });
      else out.push({ id: null, locked: false });
    }
    r.perks = out;
    return r;
  }

  var activeRoot = null;
  var boundRoot = null;

  /* ---------------- 评估与诊断 ---------------- */

  function evaluate(side, perkIds) {
    var ids = arr(perkIds).filter(function (id) { return typeof id === "string" && id; });
    var TT = window.DBD_TACTICS || {};
    if (typeof TT.evaluateBuild === "function") {
      try {
        var r = TT.evaluateBuild.call(TT, side, ids.slice());
        if (r && typeof r === "object") return normalizeEval(r, side, ids);
      } catch (e) { /* 降级到本地评估 */ }
    }
    return localEvaluate(side, ids);
  }

  function normalizeEval(r, side, ids) {
    var syn = arr(r.synergies).filter(function (s) { return s && typeof s === "object"; });
    var conf = arr(r.conflicts).filter(function (s) { return s && typeof s === "object"; });
    var counts = r.tagCounts && typeof r.tagCounts === "object" ? r.tagCounts : {};
    if (!r.tagCounts) {
      ids.forEach(function (id) {
        var p = perkOf(id);
        arr(p && p.tags).forEach(function (t) { counts[t] = (counts[t] || 0) + 1; });
      });
    }
    var scoreLabel = str(r.scoreLabel) || (conf.length ? "💀 反向冲突（坐牢预警）" : syn.length ? "⚡ 天胡联动" : "🧭 均衡稳健");
    var archetype = str(r.archetype) || "自由搭配";
    var comment = str(r.comment) || (ids.length < 2 ? "再塞几个技能，就能看出这套的流派成色。" : "中规中矩的一套配装。");
    return { synergies: syn, conflicts: conf, tagCounts: counts, archetype: archetype, comment: comment, scoreLabel: scoreLabel };
  }

  var HEAL_CONFLICT_IDS = ["s-self-care", "s-botany-knowledge", "s-solidarity", "s-circle-of-healing", "s-inner-strength", "s-strength-in-shadows", "s-for-the-people", "s-adrenaline", "s-second-wind", "s-we-will-make-it"];

  function localEvaluate(side, ids) {
    var TT = window.DBD_TACTICS || {};
    var uniq = [];
    ids.forEach(function (id) { if (uniq.indexOf(id) === -1) uniq.push(id); });
    var syn = [];
    arr(TT.synergies).forEach(function (s) {
      if (!s || typeof s !== "object" || !Array.isArray(s.perks)) return;
      if (s.side && s.side !== side) return;
      if (s.perks.length < 2) return;
      var ok = s.perks.every(function (pid) { return uniq.indexOf(pid) !== -1; });
      if (ok) syn.push(s);
    });
    var conf = [];
    var confTitles = {};
    arr(TT.conflicts).forEach(function (c) {
      if (!c || typeof c !== "object" || !Array.isArray(c.perks) || !c.perks.length) return;
      if (c.side && c.side !== side) return;
      var ok = c.perks.every(function (pid) { return uniq.indexOf(pid) !== -1; });
      if (ok) {
        conf.push(c);
        confTitles[str(c.title)] = true;
      }
    });
    function addConf(title, reason, severity) {
      if (confTitles[title]) return;
      confTitles[title] = true;
      conf.push({ perks: uniq.slice(), title: title, reason: reason, severity: severity || "high" });
    }
    var perks = uniq.map(perkOf).filter(Boolean);
    var counts = {};
    perks.forEach(function (p) {
      arr(p.tags).forEach(function (t) { counts[t] = (counts[t] || 0) + 1; });
    });
    if (side === "survivor") {
      var exh = perks.filter(function (p) { return p.exhaustion; });
      if (exh.length >= 2) addConf("双疲劳互卡 CD", "带了 " + exh.length + " 个疲劳技能，共用同一个疲劳冷却，被追时容易两个一起转圈。", "high");
      if (uniq.indexOf("s-no-mither") !== -1) {
        var heals = uniq.filter(function (id) { return HEAL_CONFLICT_IDS.indexOf(id) !== -1; });
        if (heals.length) {
          addConf("不痛不痒不治自愈冲突", "不痛不痒让你无法被治疗、治疗速度大幅下降，再带治疗/自愈类技能基本白给。", "high");
        }
      }
    } else {
      var hexes = perks.filter(function (p) { return arr(p.tags).indexOf("厄咒") !== -1; });
      if (hexes.length >= 3 && uniq.indexOf("k-undying") === -1 && uniq.indexOf("k-pentimento") === -1) {
        addConf("图腾过载预警（开局容易全灭）", "同时带 3 个以上厄咒又没带保图腾手段，开局图腾被拆光就集体白板。", "warn");
      }
    }
    var topTag = "";
    var topN = 0;
    Object.keys(counts).forEach(function (t) { if (counts[t] > topN) { topN = counts[t]; topTag = t; } });
    var archetype = topTag ? topTag + "流" : "自由混搭";
    var scoreLabel = conf.length ? "💀 反向冲突（坐牢预警）" : syn.length >= 2 ? "⚡ 天胡联动" : syn.length === 1 ? "⚡ 黄金联动" : (uniq.length >= 2 ? "🧭 均衡稳健" : "🎲 整活混搭");
    var comment = conf.length ? "这套里有肉眼可见的互相拖后腿，建议先处理冲突再上车。" : syn.length ? "技能之间接上了电，配合打出来很舒服。" : uniq.length >= 2 ? "没有明显冲突，也没有炸裂联动，稳扎稳打。" : "槽位还没塞满，先抽齐或补齐 4 个技能。";
    return { synergies: syn, conflicts: conf, tagCounts: counts, archetype: archetype, comment: comment, scoreLabel: scoreLabel };
  }

  function diagHtml(side, ids, ev) {
    var e = ev || evaluate(side, ids);
    var cls = "diag-banner";
    if (e.conflicts.length) cls += " is-conflict";
    else if (e.synergies.length) cls += " is-synergy";
    var title = esc(e.scoreLabel);
    if (e.archetype) title += ' <span class="meta">· 「' + esc(e.archetype) + '」</span>';
    return '<div class="' + cls + '">' +
      '<div class="diag-title">' + title + '</div>' +
      '<div class="diag-comment">' + esc(e.comment) + '</div>' +
      '</div>';
  }

  function diagDetailHtml(ev, limitSyn) {
    var conflicts = arr(ev.conflicts);
    var syns = arr(ev.synergies);
    if (!conflicts.length && !syns.length) return "";
    var h = '<div class="syn-list" style="margin-top:8px">';
    conflicts.forEach(function (c) {
      var warn = c.severity === "warn";
      h += '<div class="syn-item ' + (warn ? "is-warn" : "is-conflict") + '">' +
        '<div class="syn-title"><span>⚠️ ' + esc(c.title || "机制冲突") + '</span><span class="tac-tag ' + (warn ? "is-warn" : "is-bad") + '">' + (warn ? "注意" : "高危") + '</span></div>' +
        (c.reason ? '<div>' + esc(c.reason) + '</div>' : '') +
        '</div>';
    });
    var lim = typeof limitSyn === "number" ? limitSyn : 3;
    syns.slice(0, lim).forEach(function (s) {
      h += '<div class="syn-item">' +
        '<div class="syn-title"><span>⚡ ' + esc(s.title || "黄金联动") + '</span>' + (s.tag ? '<span class="tac-tag is-ok">' + esc(s.tag) + '</span>' : '') + '</div>' +
        (s.reason ? '<div>' + esc(s.reason) + '</div>' : '') +
        '</div>';
    });
    if (syns.length > lim) h += '<p class="meta">还有 ' + (syns.length - lim) + ' 条联动在完整检查器里。</p>';
    h += '</div>';
    return h;
  }

  /* ---------------- 技能联动查询 ---------------- */

  function synergiesFor(perk) {
    var out = [];
    arr((window.DBD_TACTICS || {}).synergies).forEach(function (s) {
      if (!s || typeof s !== "object" || !Array.isArray(s.perks)) return;
      if (s.side && s.side !== perk.side) return;
      if (s.perks.indexOf(perk.id) !== -1) out.push(s);
      else if (s.perks.some(function (pid) { return pid === perk.id; })) out.push(s);
    });
    return out;
  }

  function conflictsFor(perk) {
    var out = [];
    arr((window.DBD_TACTICS || {}).conflicts).forEach(function (c) {
      if (!c || typeof c !== "object" || !Array.isArray(c.perks)) return;
      if (c.side && c.side !== perk.side) return;
      if (c.perks.indexOf(perk.id) !== -1) out.push(c);
    });
    return out;
  }

  function affinityMeta(key) {
    var TT = window.DBD_TACTICS || {};
    var meta = TT.mapAffinityMeta && typeof TT.mapAffinityMeta === "object" ? TT.mapAffinityMeta[key] : null;
    if (meta && typeof meta === "object") {
      return { label: str(meta.label) || str(key), desc: str(meta.desc), mapIds: arr(meta.mapIds).filter(function (id) { return typeof id === "string" && id; }) };
    }
    if (FALLBACK_AFFINITY_META[key]) return FALLBACK_AFFINITY_META[key];
    return null;
  }

  /* ---------------- 地图跳转按钮 ---------------- */

  function mapJumpBtn(map, label, cls) {
    if (!map) return "";
    return '<button type="button" class="' + (cls || "btn-xs") + '" data-act="go-map" data-map="' + esc(map.id) + '" title="跳到地图报点页：' + esc(map.zh || map.id) + '">' + (label || ("🗺️ " + esc(map.zh || map.id) + " →")) + '</button>';
  }

  function homeMapBtnHtml(id) {
    var m = mapById(id);
    if (!m) return "";
    return mapJumpBtn(m, "🏠 主场地图：" + esc(m.zh || m.id) + " →", "btn-xs");
  }

  /* ---------------- 持久化数据读写（导出/导入） ---------------- */

  function exportData() {
    var copy = cloneData(store);
    return copy || emptyStore();
  }

  function importData(obj) {
    var raw = obj;
    if (typeof raw === "string") {
      try { raw = JSON.parse(raw); } catch (e) { return false; }
    }
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return false;
    ensureIndex();
    store = sanitizeStore(raw);
    saveStore();
    state.trayMsg = "";
    state.buildNameDraft = "";
    state.confirmDeleteBuildId = null;
    if (activeRoot) {
      if (state.route === "roster") { ensureRosterSelection(); paintRoster(); }
      else if (state.route === "roulette") paintRoulette();
    }
    return true;
  }

  ensureIndex();
  var store = loadStore();

  /* ---------------- 角色与技能库（#/roster） ---------------- */

  function rosterScopePerks() {
    if (state.qteOnly) {
      return idx.perkList.filter(function (p) { return !!p.qte; });
    }
    return idx.perkList.filter(function (p) { return p.side === state.side; });
  }

  function ensureRosterSelection() {
    if (!isSide(state.side)) state.side = "killer";
    if (state.subview !== "char" && state.subview !== "perk") state.subview = "char";
    ["killer", "survivor"].forEach(function (side) {
      var id = state.selectedChar[side];
      if (id && !charOf(side, id)) state.selectedChar[side] = null;
    });
    var scope = rosterScopePerks();
    if (!scope.length) {
      state.selectedPerkId = null;
    } else {
      var cur = perkOf(state.selectedPerkId);
      var inScope = cur && scope.indexOf(cur) !== -1;
      if (!inScope) {
        var first = null;
        for (var i = 0; i < scope.length; i++) {
          if (scope[i].side === state.side) { first = scope[i]; break; }
        }
        if (!first) first = scope[0];
        state.selectedPerkId = first.id;
        cur = first;
      }
      if (cur && isSide(cur.side)) state.side = cur.side;
    }
    if (state.tag) {
      var tags = chipsForScope(scope);
      if (tags.indexOf(state.tag) === -1) {
        if (state.qteOnly) state.tag = "";
        else if (tags.indexOf(state.tag) === -1) state.tag = "";
      }
    }
  }

  function chipsForScope(scope) {
    var present = {};
    scope.forEach(function (p) {
      arr(p.tags).forEach(function (t) { if (typeof t === "string" && t) present[t] = true; });
    });
    var order = state.qteOnly ? SURVIVOR_TAGS.concat(KILLER_TAGS) : (state.side === "killer" ? KILLER_TAGS : SURVIVOR_TAGS);
    var out = [];
    order.forEach(function (t) { if (present[t] && out.indexOf(t) === -1) out.push(t); });
    Object.keys(present).sort().forEach(function (t) { if (out.indexOf(t) === -1) out.push(t); });
    return out;
  }

  function charHay(c, side) {
    var parts = [c.id, c.zh, c.en, c.dlc, SIDE_LABEL[side]].concat(arr(c.nick));
    if (side === "killer") parts.push(c.power, c.speed, c.tr);
    arr(c.perks).forEach(function (pid) {
      var p = perkOf(pid);
      if (p) parts.push(p.zh, p.en, arr(p.nick).join(" "), arr(p.tags).join(" "));
      else parts.push(pid);
    });
    return normalize(parts.join(" "));
  }

  function perkHay(p) {
    var owner = ownerChar(p);
    var parts = [p.id, p.zh, p.en, p.desc, SIDE_LABEL[p.side], arr(p.nick).join(" "), arr(p.tags).join(" "), arr(p.mapAffinity).join(" ")];
    if (p.qte) parts.push("qte 检定");
    if (p.exhaustion) parts.push("疲劳");
    if (owner) parts.push(owner.zh, owner.en, owner.dlc, arr(owner.nick).join(" "));
    else if (p.owner && p.owner !== "general") parts.push(p.owner);
    else parts.push("通用");
    return normalize(parts.join(" "));
  }

  function charHasTag(c, tag) {
    var list = arr(c.perks);
    for (var i = 0; i < list.length; i++) {
      var p = perkOf(list[i]);
      if (p && arr(p.tags).indexOf(tag) !== -1) return true;
    }
    return false;
  }

  function filteredChars() {
    var list = rosterOf(state.side);
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (state.onlyOwned && !isOwned(state.side, c.id)) continue;
      if (state.tag && !charHasTag(c, state.tag)) continue;
      if (state.query && !matchTokens(charHay(c, state.side), state.query)) continue;
      out.push(c);
    }
    return out;
  }

  function filteredPerks() {
    var scope = rosterScopePerks();
    var out = [];
    for (var i = 0; i < scope.length; i++) {
      var p = scope[i];
      if (state.onlyOwned && !isPerkAvailable(p)) continue;
      if (state.tag && arr(p.tags).indexOf(state.tag) === -1) continue;
      if (state.query && !matchTokens(perkHay(p), state.query)) continue;
      out.push(p);
    }
    return out;
  }

  function rosterChipsHtml() {
    var scope = rosterScopePerks();
    var tags = chipsForScope(scope);
    var h = '<div class="tac-subtabs" id="tac-chips">';
    h += '<button type="button" class="tac-tag' + (!state.tag ? " is-accent" : "") + '" data-act="set-tag" data-tag="" aria-pressed="' + (!state.tag ? "true" : "false") + '">全部</button>';
    tags.forEach(function (t) {
      var on = state.tag === t;
      h += '<button type="button" class="tac-tag' + (on ? " is-accent" : "") + '" data-act="set-tag" data-tag="' + esc(t) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(t) + '</button>';
    });
    if (state.qteOnly) {
      h += '<button type="button" class="tac-tag is-warn" data-act="clear-qte" aria-pressed="true" title="点击退出「仅看 QTE 检定技能」">⚡ 仅看 QTE 检定技能 ✕</button>';
    }
    if (state.query || state.tag || state.onlyOwned || state.qteOnly) {
      h += '<button type="button" class="tac-tag" data-act="reset-filters" title="清空搜索与筛选">↺ 重置筛选</button>';
    }
    h += '</div>';
    return h;
  }

  function rosterBarHtml() {
    var chars = rosterOf(state.side);
    var ownedN = chars.filter(function (c) { return isOwned(state.side, c.id); }).length;
    var h = '<div class="tac-bar">';
    h += '<div class="tac-group" role="group" aria-label="阵营切换">' +
      '<button type="button" data-act="set-side" data-side="killer" aria-pressed="' + (state.side === "killer" ? "true" : "false") + '">屠夫</button>' +
      '<button type="button" data-act="set-side" data-side="survivor" aria-pressed="' + (state.side === "survivor" ? "true" : "false") + '">人类</button>' +
      '</div>';
    h += '<div class="tac-group" role="group" aria-label="浏览方式">' +
      '<button type="button" data-act="set-subview" data-view="char" aria-pressed="' + (state.subview === "char" && !state.qteOnly ? "true" : "false") + '">按角色</button>' +
      '<button type="button" data-act="set-subview" data-view="perk" aria-pressed="' + (state.subview === "perk" || state.qteOnly ? "true" : "false") + '">按技能</button>' +
      '</div>';
    h += '<input class="tac-input" style="width:auto" type="search" data-role="roster-search" placeholder="搜索名字 / 外号 / DLC / 标签…" aria-label="搜索角色与技能" autocomplete="off" value="' + esc(state.query) + '">';
    h += '<label class="tac-check"><input type="checkbox" data-role="roster-owned"' + (state.onlyOwned ? " checked" : "") + '> 仅看已拥有</label>';
    h += '<div class="tac-group">' +
      '<button type="button" class="btn-xs" data-act="own-all" title="把当前阵营所有角色标为已拥有">全选已拥有</button>' +
      '<button type="button" class="btn-xs" data-act="own-free" title="只保留免费角色，其余标为未拥有">仅免费</button>' +
      '</div>';
    h += '<span class="meta">' + SIDE_LABEL[state.side] + '已拥有 ' + ownedN + ' / ' + chars.length + '</span>';
    h += '</div>';
    return h;
  }

  function charCardHtml(c, side) {
    var owned = isOwned(side, c.id);
    var selected = state.selectedChar[side] === c.id;
    var cls = "char-card" + (selected ? " is-selected" : "") + (owned ? "" : " is-unowned");
    var dlc = c.dlc || (c.free ? "免费" : "未标注");
    var nicks = arr(c.nick).filter(function (n) { return typeof n === "string" && n; });
    var h = '<article class="' + cls + '" data-act="select-char" data-id="' + esc(c.id) + '" title="点击选中角色（保存配装时会默认绑定 ta）">';
    h += '<div class="char-head"><div><div class="char-name">' + esc(c.zh || c.en || c.id) + '</div>' +
      '<div class="char-en">' + esc(c.en || "") + '</div></div>' +
      '<button type="button" class="own-toggle" data-act="toggle-owned" data-id="' + esc(c.id) + '" aria-pressed="' + (owned ? "true" : "false") + '" title="切换是否已拥有">' + (owned ? "✓ 已拥有" : "未拥有") + '</button></div>';
    h += '<div class="meta">DLC：<span class="tac-tag' + (c.free ? " is-ok" : "") + '">' + esc(dlc) + '</span></div>';
    h += '<div class="char-nicks">绰号：' + esc(nicks.length ? nicks.join(" / ") : "—") + '</div>';
    if (side === "killer") {
      h += '<div class="char-power"><strong>能力：</strong>' + esc(c.power || "暂无说明") +
        '<br><span class="meta">移速 ' + esc(c.speed || "—") + ' · 恐惧范围 ' + esc(c.tr || "—") + '</span></div>';
    }
    var perkChips = arr(c.perks).map(function (pid) {
      var p = perkOf(pid);
      var active = state.selectedPerkId === pid;
      return '<button type="button" class="perk-chip' + (active ? " is-active" : "") + '" data-act="inspect-perk" data-perk="' + esc(pid) + '" title="查看该技能的联动与冲突">' + esc(p ? p.zh : pid) + '</button>';
    }).join("");
    h += '<div class="char-perks">' + (perkChips || '<span class="meta">暂无技能数据</span>') + '</div>';
    var jump = homeMapBtnHtml(c.homeMap);
    if (jump) h += '<div class="tac-group" style="margin-top:2px">' + jump + '</div>';
    h += '</article>';
    return h;
  }

  function perkCardHtml(p, showSide) {
    var active = state.selectedPerkId === p.id;
    var owner = ownerChar(p);
    var tags = arr(p.tags);
    var h = '<article class="perk-card' + (active ? " is-active" : "") + '" data-act="inspect-perk" data-perk="' + esc(p.id) + '">';
    h += '<div class="char-head"><div><div class="char-name">' + esc(p.zh || p.en || p.id) + '</div>' +
      '<div class="char-en">' + esc(p.en || "") + '</div></div><div class="tac-group">';
    if (showSide) h += '<span class="tac-tag is-accent">' + SIDE_LABEL[p.side] + '</span>';
    if (p.qte) h += '<span class="tac-tag is-warn">⚡ QTE</span>';
    if (p.exhaustion) h += '<span class="tac-tag">疲劳</span>';
    h += '</div></div>';
    h += '<div class="perk-desc">' + esc(p.desc || "暂无说明。") + '</div>';
    if (tags.length) {
      h += '<div class="tac-group">' + tags.map(function (t) { return '<span class="tac-tag">' + esc(t) + '</span>'; }).join("") + '</div>';
    }
    h += '<div class="perk-foot"><span class="meta">来源：' + esc(owner ? owner.zh : (p.owner && p.owner !== "general" ? p.owner : "通用")) + '</span>' +
      '<span class="tac-group">' +
      '<button type="button" class="btn-xs" data-act="add-loadout" data-perk="' + esc(p.id) + '" title="塞进当前 4 槽配装盘">+ 配装</button>' +
      '<button type="button" class="btn-xs btn-primary" data-act="inspect-perk" data-perk="' + esc(p.id) + '">联动详情</button>' +
      '</span></div>';
    h += '</article>';
    return h;
  }

  function rosterLeftHtml() {
    var h = '<div id="tac-left">';
    if (!(window.DBD_TACTICS || {}).perks || !idx.perkList.length) {
      h += '<div class="tac-panel"><h3>数据还没载入</h3><p class="meta">没有找到技能数据（window.DBD_TACTICS.perks）。请确认 data-perks.js 等数据文件已在本脚本之前加载。</p></div></div>';
      return h;
    }
    if (state.qteOnly) {
      var qlist = filteredPerks();
      h += '<p class="meta" style="margin-bottom:8px">⚡ 仅看检定（QTE）相关技能（屠夫 + 人类）：共 ' + qlist.length + ' 个。点击上方「屠夫 / 人类」或再点一次筛选标签可退出。</p>';
      if (!qlist.length) {
        h += '<div class="tac-panel"><p class="meta">没有符合条件的 QTE 技能。</p><button type="button" class="btn-xs" data-act="reset-filters">↺ 重置筛选</button></div>';
      } else {
        h += '<div class="perk-grid">' + qlist.map(function (p) { return perkCardHtml(p, true); }).join("") + '</div>';
      }
      h += '</div>';
      return h;
    }
    if (state.subview === "perk") {
      var list = filteredPerks();
      var totalP = rosterScopePerks().length;
      h += '<p class="meta" style="margin-bottom:8px">' + SIDE_LABEL[state.side] + '技能：显示 ' + list.length + ' / ' + totalP + ' 个。点击卡片在右侧查看联动与冲突，或直接点「+ 配装」。</p>';
      if (!list.length) {
        h += '<div class="tac-panel"><p class="meta">没有符合条件的技能。</p><button type="button" class="btn-xs" data-act="reset-filters">↺ 重置筛选</button></div>';
      } else {
        h += '<div class="perk-grid">' + list.map(function (p) { return perkCardHtml(p, false); }).join("") + '</div>';
      }
    } else {
      var chars = filteredChars();
      var totalC = rosterOf(state.side).length;
      h += '<p class="meta" style="margin-bottom:8px">显示 ' + chars.length + ' / ' + totalC + ' 个' + SIDE_LABEL[state.side] + '角色。点角色卡选中并绑定配装；点技能标签查看联动；点「已拥有」标记你的 DLC。</p>';
      if (!chars.length) {
        h += '<div class="tac-panel"><p class="meta">没有符合条件的角色。可以清空搜索、换个标签，或检查「仅看已拥有」。</p><button type="button" class="btn-xs" data-act="reset-filters">↺ 重置筛选</button></div>';
      } else {
        h += '<div class="roster-grid">' + chars.map(function (c) { return charCardHtml(c, state.side); }).join("") + '</div>';
      }
    }
    h += '</div>';
    return h;
  }

  function partnerActionsHtml(entry, selfId) {
    var partners = arr(entry.perks).filter(function (pid) { return typeof pid === "string" && pid && pid !== selfId; });
    if (!partners.length) return "";
    var h = '<div class="syn-actions">';
    partners.forEach(function (pid) {
      var pp = perkOf(pid);
      if (pp) {
        h += '<button type="button" class="btn-xs" data-act="inspect-perk" data-perk="' + esc(pid) + '" title="查看 ' + esc(pp.zh) + ' 的联动与冲突">🔍 ' + esc(pp.zh) + '</button>';
        h += '<button type="button" class="btn-xs btn-primary" data-act="add-loadout" data-perk="' + esc(pid) + '" title="把 ' + esc(pp.zh) + ' 塞进当前配装">+ ' + esc(pp.zh) + '</button>';
      } else {
        h += '<span class="tac-tag">未知技能：' + esc(pid) + '</span>';
      }
    });
    h += '</div>';
    return h;
  }

  function affinityButtonsHtml(mapIds) {
    var seen = {};
    var h = "";
    arr(mapIds).forEach(function (id) {
      if (typeof id !== "string" || !id || seen[id]) return;
      seen[id] = true;
      var m = mapById(id);
      if (m) h += mapJumpBtn(m, "🗺️ " + esc(m.zh || m.id) + " →", "btn-xs");
    });
    return h;
  }

  function inspectorHtml() {
    var p = perkOf(state.selectedPerkId);
    if (!p) {
      return '<div class="tac-panel" id="tac-inspector"><h3><span>🔗 技能联动检查器</span></h3>' +
        '<p class="meta">点左侧任意技能卡或角色卡上的技能标签，这里会显示 ⚡ 黄金联动、⚠️ 冲突排雷和 🗺️ 地图相性。</p></div>';
    }
    var owner = ownerChar(p);
    var tags = arr(p.tags).filter(function (t) { return typeof t === "string" && t; });
    var nicks = arr(p.nick).filter(function (n) { return typeof n === "string" && n; });
    var ownerText = owner ? (owner.zh || owner.en || owner.id) + "（" + (owner.en || owner.id) + "）" :
      (p.owner && p.owner !== "general" ? p.owner : "通用技能");

    var h = '<div class="tac-panel" id="tac-inspector">';
    h += '<h3><span>🔗 技能联动检查器</span><span class="tac-group">' +
      '<span class="tac-tag is-accent">' + SIDE_LABEL[p.side] + '</span>' +
      (p.qte ? '<span class="tac-tag is-warn">⚡ QTE</span>' : '') +
      (p.exhaustion ? '<span class="tac-tag is-bad">疲劳</span>' : '') +
      '</span></h3>';
    h += '<div class="char-name">' + esc(p.zh || p.en || p.id) + ' <span class="char-en">' + esc(p.en || "") + '</span></div>';
    h += '<p class="meta">来源：' + esc(ownerText) + (nicks.length ? ' · 绰号：' + esc(nicks.join(" / ")) : '') + '</p>';
    if (tags.length) {
      h += '<div class="tac-group" style="margin:4px 0 6px">' + tags.map(function (t) { return '<span class="tac-tag">' + esc(t) + '</span>'; }).join("") + '</div>';
    }
    h += '<p class="perk-desc">' + esc(p.desc || "暂无说明。") + '</p>';
    h += '<div class="tac-group" style="margin:8px 0 4px">' +
      '<button type="button" class="btn-xs btn-primary" data-act="add-loadout" data-perk="' + esc(p.id) + '">+ 塞进当前配装</button>' +
      (p.qte ? '<button type="button" class="btn-xs" data-act="goto-qte" data-perk="' + esc(p.id) + '" title="带此配置去练习台试手感">⚡ 带此配置试手感</button>' : '') +
      '</div>';

    /* ⚡ 黄金联动 */
    h += '<h4 style="margin:12px 0 6px;font-size:13px">⚡ 黄金联动</h4>';
    var syns = synergiesFor(p);
    if (!syns.length) {
      h += '<p class="meta">暂未收录这条技能的联动，欢迎自己开发邪道组合。</p>';
    } else {
      h += '<div class="syn-list">';
      syns.forEach(function (s) {
        h += '<div class="syn-item"><div class="syn-title"><span>' + esc(s.title || "黄金联动") + '</span>' +
          (s.tag ? '<span class="tac-tag is-ok">' + esc(s.tag) + '</span>' : '') + '</div>' +
          (s.reason ? '<div>' + esc(s.reason) + '</div>' : '') +
          partnerActionsHtml(s, p.id) + '</div>';
      });
      h += '</div>';
    }

    /* ⚠️ 冲突排雷 */
    h += '<h4 style="margin:12px 0 6px;font-size:13px">⚠️ 冲突排雷</h4>';
    var confs = conflictsFor(p);
    if (!confs.length) {
      h += '<p class="meta">暂无已知机制冲突，可以放心塞进配装。</p>';
    } else {
      h += '<div class="syn-list">';
      confs.forEach(function (c) {
        var warn = c.severity === "warn";
        h += '<div class="syn-item ' + (warn ? "is-warn" : "is-conflict") + '">' +
          '<div class="syn-title"><span>' + esc(c.title || "机制冲突") + '</span><span class="tac-tag ' + (warn ? "is-warn" : "is-bad") + '">' + (warn ? "注意" : "高危") + '</span></div>' +
          (c.reason ? '<div>' + esc(c.reason) + '</div>' : '') +
          partnerActionsHtml(c, p.id) + '</div>';
      });
      h += '</div>';
    }

    /* 🗺️ 地图相性 */
    h += '<h4 style="margin:12px 0 6px;font-size:13px">🗺️ 地图相性</h4>';
    var aff = arr(p.mapAffinity).filter(function (k) { return typeof k === "string" && k; });
    if (!aff.length) {
      h += '<p class="meta">不吃地图地形，任意地图都能带。</p>';
    } else {
      var anyAff = false;
      h += '<div class="syn-list">';
      aff.forEach(function (key) {
        var m = mapById(key);
        if (m) {
          anyAff = true;
          h += '<div class="syn-item"><div class="syn-title"><span>🗺️ ' + esc(m.zh || m.id) + '</span></div>' +
            '<div class="syn-actions">' + mapJumpBtn(m, "🗺️ 去" + esc(m.zh || m.id) + "报点页 →", "btn-xs") + '</div></div>';
          return;
        }
        var meta = affinityMeta(key);
        if (!meta) {
          h += '<div class="syn-item"><div class="syn-title"><span>' + esc(key) + '</span></div></div>';
          return;
        }
        anyAff = true;
        var btns = affinityButtonsHtml(meta.mapIds);
        h += '<div class="syn-item"><div class="syn-title"><span>' + esc(meta.label) + '</span><span class="tac-tag">' + esc(key) + '</span></div>' +
          (meta.desc ? '<div>' + esc(meta.desc) + '</div>' : '') +
          (btns ? '<div class="syn-actions">' + btns + '</div>' : '') + '</div>';
      });
      h += '</div>';
      if (!anyAff) h += '<p class="meta">相关地图暂未收录。</p>';
    }
    h += '</div>';
    return h;
  }

  function trayHtml() {
    var side = state.side;
    var slots = store.loadout[side];
    var filled = [];
    var h = '<div class="tac-panel" id="tac-tray">';
    h += '<h3><span>🎒 当前配装盘 · ' + SIDE_LABEL[side] + '</span><span class="meta">' + filledIds(slots).length + ' / 4 槽</span></h3>';
    h += '<div class="loadout-slots">';
    for (var i = 0; i < 4; i++) {
      var p = perkOf(slots[i]);
      if (p && p.side === side) {
        filled.push(p.id);
        h += '<div class="slot-box is-filled"><div class="slot-head"><span>' + esc(p.zh || p.en || p.id) + '</span>' +
          '<button type="button" class="slot-remove" data-act="remove-loadout" data-slot="' + i + '" title="移出配装" aria-label="移出 ' + esc(p.zh || p.id) + '">✕</button></div>' +
          '<div class="meta">' + esc(ownerShort(p)) + (arr(p.tags).length ? ' · ' + esc(arr(p.tags).slice(0, 2).join(" / ")) : '') + '</div></div>';
      } else {
        h += '<div class="slot-box"><span class="meta">空槽位 ' + (i + 1) + '</span><span class="meta">点左侧「+ 配装」或检查器里的按钮塞入</span></div>';
      }
    }
    h += '</div>';

    var ev = evaluate(side, filled);
    h += diagHtml(side, filled, ev);
    h += diagDetailHtml(ev, 3);

    var topTags = Object.keys(ev.tagCounts || {}).filter(function (t) { return ev.tagCounts[t] > 0; })
      .sort(function (a, b) { return ev.tagCounts[b] - ev.tagCounts[a]; }).slice(0, 4);
    if (topTags.length) {
      h += '<div class="tac-group" style="margin-top:6px">' + topTags.map(function (t) {
        return '<span class="tac-tag">' + esc(t) + ' ×' + esc(ev.tagCounts[t]) + '</span>';
      }).join("") + '</div>';
    }

    if (state.trayMsg) {
      h += '<p class="meta" data-role="tray-msg" style="margin-top:8px;color:#f0cca9">' + esc(state.trayMsg) + '</p>';
    }

    var chars = rosterOf(side);
    var selChar = state.saveCharDraft && charOf(side, state.saveCharDraft) ? state.saveCharDraft : "";
    h += '<div class="tac-group" style="margin-top:10px">';
    h += '<input class="tac-input" style="width:auto;min-width:150px" type="text" data-role="build-name" maxlength="40" placeholder="配装名字（留空自动起名）" aria-label="配装名字" value="' + esc(state.buildNameDraft) + '">';
    h += '<select data-role="build-char" style="font:inherit;color:inherit;padding:5px 6px" aria-label="绑定角色（可选）"><option value="">不绑定角色</option>' +
      chars.map(function (c) {
        return '<option value="' + esc(c.id) + '"' + (c.id === selChar ? " selected" : "") + '>' + esc(c.zh || c.en || c.id) + '</option>';
      }).join("") + '</select>';
    h += '</div>';
    h += '<div class="tac-group" style="margin-top:8px">' +
      '<button type="button" class="btn-primary" data-act="save-build">💾 保存这套配装</button>' +
      '<button type="button" data-act="send-roulette">🎰 带这套去轮盘锁槽</button>' +
      '<button type="button" class="btn-xs" data-act="clear-loadout">清空</button>' +
      '</div>';
    h += '<p class="meta" style="margin-top:8px">已保存 ' + store.savedBuilds.length + ' 套配装，可在「配装 & 轮盘」页载入、锁进轮盘或删除。</p>';
    h += '</div>';
    return h;
  }

  function rosterSideHtml() {
    return '<aside class="tac-side" id="tac-side">' + inspectorHtml() + trayHtml() + '</aside>';
  }

  function refreshRosterBody(keepSideScroll) {
    if (!activeRoot) return;
    var body = activeRoot.querySelector("#tac-roster-body");
    if (!body) { paintRoster(); return; }
    var oldSide = body.querySelector(".tac-side");
    var top = keepSideScroll && oldSide ? oldSide.scrollTop : 0;
    body.innerHTML = rosterLeftHtml() + rosterSideHtml();
    if (keepSideScroll) {
      var newSide = body.querySelector(".tac-side");
      if (newSide) newSide.scrollTop = top;
    }
  }

  function paintRoster() {
    if (!activeRoot) return;
    ensureIndex();
    ensureRosterSelection();
    var sideEl = activeRoot.querySelector(".tac-side");
    var sideTop = sideEl ? sideEl.scrollTop : 0;
    activeRoot.innerHTML =
      rosterBarHtml() +
      rosterChipsHtml() +
      '<div class="tac-split" id="tac-roster-body">' + rosterLeftHtml() + rosterSideHtml() + '</div>';
    var newSide = activeRoot.querySelector(".tac-side");
    if (newSide) newSide.scrollTop = sideTop;
  }

  /* ---------------- 配装盘通用逻辑 ---------------- */

  function filledIds(slots) {
    var out = [];
    arr(slots).forEach(function (id) {
      if (typeof id === "string" && id) out.push(id);
    });
    return out;
  }

  function perkIdsOf(res) {
    var out = [];
    if (!res) return out;
    for (var i = 0; i < 4; i++) {
      var s = res.perks && res.perks[i];
      if (s && typeof s.id === "string" && s.id && perkOf(s.id)) out.push(s.id);
    }
    return out;
  }

  function loadoutCount(side) {
    return filledIds(store.loadout[side]).length;
  }

  function addToLoadout(perkId) {
    var p = perkOf(perkId);
    if (!p) return "找不到这个技能。";
    var side = p.side;
    var slots = store.loadout[side];
    if (slots.indexOf(p.id) !== -1) return "「" + (p.zh || p.id) + "」已经在" + SIDE_LABEL[side] + "配装盘里了。";
    for (var i = 0; i < 4; i++) {
      if (!slots[i]) {
        slots[i] = p.id;
        saveStore();
        return "已把「" + (p.zh || p.id) + "」塞进" + SIDE_LABEL[side] + "配装盘（" + loadoutCount(side) + "/4）。";
      }
    }
    return "配装盘已满（4/4），先移除一个技能再塞。";
  }

  function saveDraftFromDom() {
    if (!activeRoot) return;
    var nameEl = activeRoot.querySelector('[data-role="build-name"]');
    if (nameEl) state.buildNameDraft = str(nameEl.value);
    var charEl = activeRoot.querySelector('[data-role="build-char"]');
    if (charEl) state.saveCharDraft = str(charEl.value);
  }

  /* ---------------- 智能轮盘（#/roulette） ---------------- */

  function filterAddonsByRarity(list, mode) {
    var all = arr(list).filter(function (a) { return a && typeof a === "object"; });
    if (mode === "purple-red") {
      var pr = all.filter(function (a) { return a.rarity === "very-rare" || a.rarity === "ultra-rare"; });
      return pr.length >= 2 ? pr : all;
    }
    if (mode === "no-red") {
      var nr = all.filter(function (a) { return a.rarity !== "ultra-rare"; });
      return nr.length >= 2 ? nr : all;
    }
    return all;
  }

  function rollRoulette() {
    ensureIndex();
    var side = roulette.side;
    var res = ensureResult(side);
    var opts = roulette.opts;
    var notes = [];
    var i;

    /* 1) 角色 */
    var charKept = !!(res.charId && res.charLocked && charOf(side, res.charId));
    if (!charKept) {
      res.charLocked = false;
      var allChars = rosterOf(side);
      var pool = allChars.filter(function (c) { return !opts.onlyOwned || isOwned(side, c.id); });
      if (!pool.length && allChars.length) {
        pool = allChars.slice();
        notes.push("当前阵营没有标记为已拥有的角色，本次忽略「仅抽已拥有」。");
      }
      if (!pool.length) {
        res.charId = null;
        notes.push("找不到" + SIDE_LABEL[side] + "角色数据，请检查数据文件是否载入。");
      } else {
        var hist = store.noRepeatHistory[side] || [];
        var pick = null;
        if (opts.noRepeat) {
          var candidates = pool.filter(function (c) { return hist.indexOf(c.id) === -1; });
          if (!candidates.length) {
            store.noRepeatHistory[side] = [];
            hist = store.noRepeatHistory[side];
            candidates = pool;
            notes.push("车队不重复池已抽完，已自动重置" + SIDE_LABEL[side] + "抽签历史，开始新一轮。");
          }
          pick = candidates[Math.floor(Math.random() * candidates.length)] || null;
          if (pick) hist.push(pick.id);
        } else {
          pick = pool[Math.floor(Math.random() * pool.length)] || null;
        }
        res.charId = pick ? pick.id : null;
      }
    }
    if (opts.noRepeat && res.charId) {
      var histNow = store.noRepeatHistory[side] || (store.noRepeatHistory[side] = []);
      if (histNow.indexOf(res.charId) === -1) histNow.push(res.charId);
    }

    /* 2) 四个技能槽：锁定的保留，其余从池里不重复补齐 */
    var sidePerks = idx.perkList.filter(function (p) { return p.side === side; });
    var kept = [];
    var slots = [];
    for (i = 0; i < 4; i++) {
      var cur = res.perks[i];
      var curP = cur && cur.id ? perkOf(cur.id) : null;
      if (cur && cur.locked && curP && curP.side === side) {
        slots[i] = { id: curP.id, locked: true };
        kept.push(curP.id);
      } else {
        slots[i] = { id: null, locked: false };
      }
    }
    var need = 4 - kept.length;
    if (need > 0) {
      var perkPool = sidePerks;
      if (opts.onlyOwned) {
        var ownedPool = sidePerks.filter(isPerkAvailable);
        if (ownedPool.length >= need) perkPool = ownedPool;
      }
      perkPool = perkPool.filter(function (p) { return kept.indexOf(p.id) === -1; });
      shuffle(perkPool);
      var k = 0;
      for (i = 0; i < 4; i++) {
        if (slots[i].locked) continue;
        if (k < perkPool.length) {
          slots[i] = { id: perkPool[k++].id, locked: false };
        } else if (slots[i].id) {
          slots[i] = { id: null, locked: false };
        }
      }
      if (!perkPool.length && !kept.length) notes.push("找不到" + SIDE_LABEL[side] + "技能数据（window.DBD_TACTICS.perks）。");
    }
    res.perks = slots;

    /* 3) 专属配件 / 道具与道具配件 */
    var ch = res.charId ? charOf(side, res.charId) : null;
    if (side === "killer") {
      res.item = null;
      res.itemAddons = [null, null];
      var addonPool = ch && Array.isArray(ch.addons) ? ch.addons.filter(function (a) { return a && typeof a === "object"; }) : [];
      res.addons = pickDistinct(filterAddonsByRarity(addonPool, opts.addonRarity), 2);
    } else {
      res.addons = [null, null];
      var cats = idx.items.filter(function (it) { return it && Array.isArray(it.variants) && it.variants.length; });
      if (cats.length) {
        var cat = cats[Math.floor(Math.random() * cats.length)];
        var variant = cat.variants[Math.floor(Math.random() * cat.variants.length)];
        res.item = {
          type: cat.type || "",
          typeZh: cat.typeZh || "",
          variant: variant,
          addons: pickDistinct(arr(cat.addons).filter(function (a) { return a && typeof a === "object"; }), 2)
        };
        res.itemAddons = res.item.addons;
      } else {
        res.item = null;
        res.itemAddons = [null, null];
      }
    }

    /* 4) 可选地图祭品 */
    if (opts.withOffering) {
      var maps = liveMaps();
      res.offering = maps.length ? maps[Math.floor(Math.random() * maps.length)].id : null;
      if (!maps.length) notes.push("找不到地图数据（window.DBD.maps），无法抽地图祭品。");
    } else {
      res.offering = null;
    }

    /* 5) 默认速查技能：优先保留已选的合法技能 */
    var insp = perkOf(state.rouletteInspected[side]);
    if (!insp || insp.side !== side) {
      var ids = perkIdsOf(res);
      state.rouletteInspected[side] = ids.length ? ids[0] : null;
    }
    state.confirmDeleteBuildId = null;
    clearCopyToast();
    state.rollNotice = notes.join(" ");
    saveStore();
    paintRoulette();
  }

  function setupRouletteFromPerks(side, ids) {
    ensureIndex();
    if (!isSide(side)) return 0;
    roulette.side = side;
    var res = ensureResult(side);
    var clean = [];
    arr(ids).forEach(function (pid) {
      var p = perkOf(pid);
      if (p && p.side === side && clean.indexOf(pid) === -1 && clean.length < 4) clean.push(pid);
    });
    res.charId = null;
    res.charLocked = false;
    res.addons = [null, null];
    res.item = null;
    res.itemAddons = [null, null];
    res.offering = null;
    res.perks = [];
    for (var i = 0; i < 4; i++) {
      if (i < clean.length) res.perks.push({ id: clean[i], locked: true });
      else res.perks.push({ id: null, locked: false });
    }
    state.rouletteInspected[side] = clean.length ? clean[0] : null;
    state.confirmDeleteBuildId = null;
    clearCopyToast();
    state.rollNotice = clean.length
      ? "已把 " + clean.length + " 个技能锁进" + SIDE_LABEL[side] + "轮盘：点「🎲 开始抽签」补齐角色、剩余技能和" + (side === "killer" ? "配件" : "道具") + "。"
      : "";
    return clean.length;
  }

  function buildRouletteFromBuild(buildId) {
    var b = null;
    store.savedBuilds.forEach(function (x) { if (x.id === buildId) b = x; });
    if (!b) return;
    var n = setupRouletteFromPerks(b.side, b.perks);
    var res = ensureResult(b.side);
    var c = b.charId ? charOf(b.side, b.charId) : null;
    if (c) {
      res.charId = c.id;
      res.charLocked = true;
    }
    state.rollNotice = "已把「" + b.name + "」锁进" + SIDE_LABEL[b.side] + "轮盘（" + n + " 个技能" + (c ? " + 角色" + c.zh : "") +
      "）：点「🎲 开始抽签」补齐剩下的槽位。";
    paintRoulette();
  }

  function savedPanelHtml() {
    var builds = store.savedBuilds;
    var h = '<div class="tac-panel" id="tac-saved"><h3><span>💾 已保存配装</span><span class="meta">' + builds.length + ' 套</span></h3>';
    if (!builds.length) {
      h += '<p class="meta">还没有保存的配装。去「角色与技能库」配好技能、点「💾 保存这套配装」，就能在这里一键载入 4 槽或锁进轮盘。</p>' +
        '<button type="button" class="btn-xs" data-act="goto-roster">← 去角色与技能库</button></div>';
      return h;
    }
    h += '<div class="saved-list">';
    builds.forEach(function (b) {
      var sideLabel = SIDE_LABEL[b.side] || b.side;
      var c = b.charId ? charOf(b.side, b.charId) : null;
      var deleting = state.confirmDeleteBuildId === b.id;
      h += '<div class="saved-item">';
      h += '<div class="tac-group" style="justify-content:space-between"><strong>' + esc(b.name) + '</strong>' +
        '<span class="tac-tag is-accent">' + esc(sideLabel) + (c ? ' · ' + esc(c.zh || c.en || c.id) : '') + '</span></div>';
      h += '<div class="tac-group">' + arr(b.perks).map(function (pid) {
        var p = perkOf(pid);
        return '<span class="tac-tag">' + esc(p ? (p.zh || p.id) : pid) + '</span>';
      }).join("") + '</div>';
      h += '<div class="syn-actions">' +
        '<button type="button" class="btn-xs" data-act="build-load" data-id="' + esc(b.id) + '" title="载入到对应阵营的 4 槽配装盘">📥 载入4槽</button>' +
        '<button type="button" class="btn-xs btn-primary" data-act="build-roulette" data-id="' + esc(b.id) + '" title="把这些技能锁进轮盘，只抽剩余槽位">🔒 锁定进轮盘</button>' +
        '<button type="button" class="btn-xs' + (deleting ? " danger-confirm" : "") + '" data-act="build-delete" data-id="' + esc(b.id) + '">' + (deleting ? "再点一次确认删除" : "删除") + '</button>' +
        '</div>';
      h += '</div>';
    });
    h += '</div></div>';
    return h;
  }

  function quickPerk(side) {
    var res = ensureResult(side);
    var pid = state.rouletteInspected[side];
    var p = perkOf(pid);
    if (p && p.side === side) return p;
    var ids = perkIdsOf(res);
    for (var i = 0; i < ids.length; i++) {
      var q = perkOf(ids[i]);
      if (q && q.side === side) return q;
    }
    return null;
  }

  function quickPartnerButtons(entry, selfId, side) {
    var partners = arr(entry.perks).filter(function (pid) { return typeof pid === "string" && pid && pid !== selfId; });
    if (!partners.length) return "";
    var h = '<div class="syn-actions">';
    partners.forEach(function (pid) {
      var pp = perkOf(pid);
      if (pp && pp.side === side) {
        h += '<button type="button" class="btn-xs" data-act="roll-inspect-perk" data-perk="' + esc(pid) + '" title="速查 ' + esc(pp.zh) + '">🔍 ' + esc(pp.zh) + '</button>';
      } else if (pp) {
        h += '<span class="tac-tag">' + esc(pp.zh) + '</span>';
      }
    });
    h += '</div>';
    return h;
  }

  function quickInspectorHtml() {
    var side = roulette.side;
    var p = quickPerk(side);
    var h = '<div class="tac-panel" id="tac-quick"><h3><span>🔍 技能速查</span>' +
      (p ? '<button type="button" class="btn-xs" data-act="goto-roster-perk" data-perk="' + esc(p.id) + '" title="在角色与技能库中打开完整联动检查器">完整检查器 →</button>' : '') +
      '</h3>';
    if (!p) {
      h += '<p class="meta">抽到技能后，点任意技能卡，就能在这里快速看说明、联动、冲突和地图相性。</p></div>';
      return h;
    }
    var owner = ownerChar(p);
    var tags = arr(p.tags).filter(function (t) { return typeof t === "string" && t; });
    var nicks = arr(p.nick).filter(function (n) { return typeof n === "string" && n; });
    h += '<div class="char-name">' + esc(p.zh || p.en || p.id) + ' <span class="char-en">' + esc(p.en || "") + '</span></div>';
    h += '<p class="meta">' + SIDE_LABEL[p.side] + ' · 来源：' + esc(owner ? (owner.zh || owner.en || owner.id) : (p.owner && p.owner !== "general" ? p.owner : "通用")) +
      (nicks.length ? ' · ' + esc(nicks.join(" / ")) : '') + '</p>';
    if (tags.length || p.qte) {
      h += '<div class="tac-group" style="margin:4px 0">' +
        (p.qte ? '<span class="tac-tag is-warn">⚡ QTE</span>' : '') +
        tags.map(function (t) { return '<span class="tac-tag">' + esc(t) + '</span>'; }).join("") + '</div>';
    }
    h += '<p class="perk-desc">' + esc(p.desc || "暂无说明。") + '</p>';
    h += '<div class="tac-group" style="margin:6px 0 4px">' +
      '<button type="button" class="btn-xs btn-primary" data-act="add-loadout" data-perk="' + esc(p.id) + '">+ 塞进配装盘</button>' +
      (p.qte ? '<button type="button" class="btn-xs" data-act="goto-qte" data-perk="' + esc(p.id) + '">⚡ 带此配置试手感</button>' : '') +
      '</div>';

    var syns = synergiesFor(p);
    var confs = conflictsFor(p);
    h += '<h4 style="margin:10px 0 5px;font-size:13px">⚡ 黄金联动</h4>';
    if (!syns.length) h += '<p class="meta">暂未收录联动。</p>';
    else {
      h += '<div class="syn-list">';
      syns.slice(0, 4).forEach(function (s) {
        h += '<div class="syn-item"><div class="syn-title"><span>' + esc(s.title || "黄金联动") + '</span>' +
          (s.tag ? '<span class="tac-tag is-ok">' + esc(s.tag) + '</span>' : '') + '</div>' +
          (s.reason ? '<div>' + esc(s.reason) + '</div>' : '') +
          quickPartnerButtons(s, p.id, side) + '</div>';
      });
      h += '</div>';
      if (syns.length > 4) h += '<p class="meta">还有 ' + (syns.length - 4) + ' 条联动，点「完整检查器」查看。</p>';
    }
    h += '<h4 style="margin:10px 0 5px;font-size:13px">⚠️ 冲突排雷</h4>';
    if (!confs.length) h += '<p class="meta">暂无已知机制冲突。</p>';
    else {
      h += '<div class="syn-list">';
      confs.forEach(function (c) {
        var warn = c.severity === "warn";
        h += '<div class="syn-item ' + (warn ? "is-warn" : "is-conflict") + '"><div class="syn-title"><span>' + esc(c.title || "机制冲突") + '</span>' +
          '<span class="tac-tag ' + (warn ? "is-warn" : "is-bad") + '">' + (warn ? "注意" : "高危") + '</span></div>' +
          (c.reason ? '<div>' + esc(c.reason) + '</div>' : '') +
          quickPartnerButtons(c, p.id, side) + '</div>';
      });
      h += '</div>';
    }

    var affHtml = "";
    arr(p.mapAffinity).forEach(function (key) {
      if (typeof key !== "string" || !key) return;
      var m = mapById(key);
      if (m) { affHtml += mapJumpBtn(m, "🗺️ " + esc(m.zh || m.id) + " →", "btn-xs"); return; }
      var meta = affinityMeta(key);
      if (meta) affHtml += affinityButtonsHtml(meta.mapIds);
    });
    if (affHtml) {
      h += '<h4 style="margin:10px 0 5px;font-size:13px">🗺️ 地图相性</h4><div class="syn-actions">' + affHtml + '</div>';
    }
    h += '</div>';
    return h;
  }

  function heroHtml(side, res) {
    var c = res.charId ? charOf(side, res.charId) : null;
    if (!c) {
      return '<div class="roll-hero"><div><div class="meta">本局' + SIDE_LABEL_FULL[side] + '</div>' +
        '<div class="char-name">还没抽角色</div>' +
        '<div class="perk-desc">点上面的「🎲 开始抽签」。想玩指定角色？先抽一次，再点角色卡上的 🔒 锁定，之后连抽都不会换人。</div></div></div>';
    }
    var locked = !!res.charLocked;
    var dlc = c.dlc || (c.free ? "免费" : "");
    var nicks = arr(c.nick).filter(function (n) { return typeof n === "string" && n; });
    var h = '<div class="roll-hero' + (locked ? " is-locked" : "") + '">';
    h += '<div style="min-width:0">';
    h += '<div class="meta">本局' + SIDE_LABEL_FULL[side] + (locked ? " · 🔒 已锁定（再抽不换人）" : "") + '</div>';
    h += '<div class="char-name">' + esc(c.zh || c.en || c.id) +
      (dlc ? ' <span class="tac-tag' + (c.free ? " is-ok" : "") + '">' + esc(dlc) + '</span>' : '') + '</div>';
    h += '<div class="char-en">' + esc(c.en || "") + '</div>';
    if (nicks.length) h += '<div class="char-nicks">绰号：' + esc(nicks.join(" / ")) + '</div>';
    if (side === "killer") {
      h += '<div class="char-power" style="margin-top:4px"><strong>能力：</strong>' + esc(c.power || "—") +
        '<br><span class="meta">移速 ' + esc(c.speed || "—") + ' · 恐惧范围 ' + esc(c.tr || "—") + '</span></div>';
    }
    h += '<div class="tac-group" style="margin-top:8px">';
    h += '<button type="button" class="lock-btn" data-act="roll-lock-char" aria-pressed="' + (locked ? "true" : "false") + '" title="锁定角色后再次抽签不会换人">' +
      (locked ? "🔒 已锁定（点击解锁）" : "🔒 锁定角色") + '</button>';
    h += homeMapBtnHtml(c.homeMap);
    h += '</div></div></div>';
    return h;
  }

  function rollPerksHtml(side, res) {
    var h = '<div class="roll-perks">';
    for (var i = 0; i < 4; i++) {
      var slot = res.perks[i] || { id: null, locked: false };
      var p = slot.id ? perkOf(slot.id) : null;
      if (p && p.side !== side) p = null;
      var locked = !!(p && slot.locked);
      var viewing = !!(p && state.rouletteInspected[side] === p.id);
      h += '<div class="roll-card' + (locked ? " is-locked" : "") + '"' +
        (p ? ' data-act="roll-inspect-perk" data-perk="' + esc(p.id) + '" style="cursor:pointer" title="点击在右侧速查这个技能"' : '') + '>';
      h += '<div class="roll-card-top"><span class="meta">技能 ' + (i + 1) + ' / 4' + (viewing ? " · 👁 速查中" : "") + '</span>';
      if (p) {
        h += '<button type="button" class="lock-btn" data-act="roll-lock-perk" data-slot="' + i + '" aria-pressed="' + (locked ? "true" : "false") + '" title="锁定后再次抽签不会换掉这个技能">' +
          (locked ? "🔒 已锁" : "🔒 锁定") + '</button>';
      }
      h += '</div>';
      if (p) {
        h += '<div class="char-name" style="font-size:15px">' + esc(p.zh || p.en || p.id) + '</div>';
        h += '<div class="char-en">' + esc(p.en || "") + ' · ' + esc(ownerShort(p)) + '</div>';
        var tags = arr(p.tags).filter(function (t) { return typeof t === "string" && t; });
        h += '<div class="tac-group">' + tags.slice(0, 3).map(function (t) { return '<span class="tac-tag">' + esc(t) + '</span>'; }).join("") +
          (p.qte ? '<span class="tac-tag is-warn">⚡ QTE</span>' : '') + '</div>';
      } else {
        h += '<div class="meta" style="padding:10px 0">空槽位 · 点「🎲 开始抽签」随机补齐，或先去配装盘锁好技能再带过来。</div>';
      }
      h += '</div>';
    }
    h += '</div>';
    return h;
  }

  function addonBoxHtml(addon, label) {
    if (!addon || typeof addon !== "object") {
      return '<div class="addon-box"><div class="roll-card-top"><span class="meta">' + esc(label) + '</span></div>' +
        '<div class="char-name" style="font-size:14px">待抽取</div>' +
        '<div class="perk-desc">抽到角色后，从 ta 的专属配件池里随机抽 2 个。</div></div>';
    }
    var r = rarityOf(addon.rarity);
    return '<div class="addon-box ' + r.cls + '"><div class="roll-card-top"><span class="meta">' + esc(label) + '</span>' +
      '<span class="tac-tag">' + esc(r.label) + '</span></div>' +
      '<div class="char-name" style="font-size:14px">' + esc(addon.zh || "未命名配件") + '</div>' +
      '<div class="perk-desc">' + esc(addon.brief || "") + '</div></div>';
  }

  function itemBoxHtml(item) {
    if (!item || !item.variant) {
      return '<div class="addon-box"><div class="roll-card-top"><span class="meta">手持道具</span></div>' +
        '<div class="char-name" style="font-size:14px">待抽取</div>' +
        '<div class="perk-desc">点「🎲 开始抽签」随机抽 1 件道具（工具箱 / 医疗箱 / 手电筒 / 地图 / 钥匙）和 2 个专属配件。</div></div>';
    }
    var v = item.variant;
    var r = rarityOf(v.rarity);
    return '<div class="addon-box ' + r.cls + '"><div class="roll-card-top">' +
      '<span class="meta">手持道具 · ' + esc(item.typeZh || item.type || "") + '</span>' +
      '<span class="tac-tag">' + esc(r.label) + '</span></div>' +
      '<div class="char-name" style="font-size:15px">' + esc(v.zh || "未命名道具") + '</div>' +
      '<div class="perk-desc">' + esc(v.brief || "") + '</div></div>';
  }

  function offeringHtml(mapId) {
    var m = mapId ? mapById(mapId) : null;
    if (!m) {
      return '<div class="roll-hero" style="align-items:center"><div><div class="meta">🗺️ 地图祭品</div>' +
        '<div class="char-name">待抽取</div>' +
        '<div class="perk-desc">下次点「🎲 开始抽签」时顺便抽一张地图祭品，抽到后可以直接跳去这张图的报点页。</div></div></div>';
    }
    var off = offeringOf(m);
    var offLine = off && off.zh ? "祭品：" + off.zh + (off.en ? "（" + off.en + "）" : "") : "按这张图的祭品进图";
    return '<div class="roll-hero" style="align-items:center"><div style="min-width:0"><div class="meta">🗺️ 本局地图祭品</div>' +
      '<div class="char-name">' + esc(m.zh || m.id) + ' <span class="char-en">' + esc(m.en || "") + '</span></div>' +
      '<div class="char-nicks">' + esc(offLine) + '</div></div>' +
      '<button type="button" class="btn-primary" data-act="go-map" data-map="' + esc(m.id) + '">🗺️ 查看地图报点 →</button></div>';
  }

  function extrasHtml(side, res) {
    var h = "";
    if (side === "killer") {
      h += '<div class="addon-pair">' + addonBoxHtml(res.addons[0], "配件 1") + addonBoxHtml(res.addons[1], "配件 2") + '</div>';
    } else {
      h += itemBoxHtml(res.item);
      h += '<div class="addon-pair">' + addonBoxHtml(res.itemAddons[0], "道具配件 1") + addonBoxHtml(res.itemAddons[1], "道具配件 2") + '</div>';
    }
    if (roulette.opts.withOffering) h += offeringHtml(res.offering);
    return h;
  }

  function rouletteBarHtml() {
    var side = roulette.side;
    var opts = roulette.opts;
    var hist = store.noRepeatHistory[side] || [];
    var h = '<div class="tac-bar">';
    h += '<div class="tac-group" role="group" aria-label="轮盘阵营">' +
      '<button type="button" data-act="roll-side" data-side="killer" aria-pressed="' + (side === "killer" ? "true" : "false") + '">屠夫轮盘</button>' +
      '<button type="button" data-act="roll-side" data-side="survivor" aria-pressed="' + (side === "survivor" ? "true" : "false") + '">人类轮盘</button>' +
      '</div>';
    h += '<label class="tac-check" title="只从标记为「已拥有」的角色和技能里抽"><input type="checkbox" data-role="roll-owned"' + (opts.onlyOwned ? " checked" : "") + '> 仅抽已拥有</label>';
    h += '<label class="tac-check" title="车队连抽时，抽过的角色在抽完整个池子前不会重复出现"><input type="checkbox" data-role="roll-norepeat"' + (opts.noRepeat ? " checked" : "") + '> 车队连抽不重复</label>';
    h += '<button type="button" class="btn-xs" data-act="reset-history" title="清空当前阵营的不重复抽签历史">重置历史' + (hist.length ? "（" + hist.length + "）" : "") + '</button>';
    if (side === "killer") {
      h += '<label class="tac-check">配件池 <select data-role="roll-rarity" style="padding:3px 6px" aria-label="屠夫配件稀有度池">' +
        '<option value="all"' + (opts.addonRarity === "all" ? " selected" : "") + '>全随机</option>' +
        '<option value="purple-red"' + (opts.addonRarity === "purple-red" ? " selected" : "") + '>仅紫红</option>' +
        '<option value="no-red"' + (opts.addonRarity === "no-red" ? " selected" : "") + '>禁红配</option>' +
        '</select></label>';
    }
    h += '<label class="tac-check"><input type="checkbox" data-role="roll-offering"' + (opts.withOffering ? " checked" : "") + '> 顺便抽地图祭品</label>';
    h += '<button type="button" class="btn-primary" data-act="roll-go" style="font-size:16px;font-weight:600;padding:9px 22px">🎲 开始抽签</button>';
    h += '<button type="button" data-act="roll-unlock-all" title="解锁角色和所有技能槽">🔓 全部解锁</button>';
    h += '</div>';
    if (state.rollNotice) {
      h += '<p class="meta" data-role="roll-notice" style="margin:-4px 0 10px;color:#f0cca9">' + esc(state.rollNotice) + '</p>';
    }
    return h;
  }

  function rouletteHtml() {
    var side = roulette.side;
    var res = ensureResult(side);
    var ids = perkIdsOf(res);
    var h = rouletteBarHtml();
    h += '<div class="roulette-grid">';
    h += '<div class="roll-stage">';
    h += heroHtml(side, res);
    h += rollPerksHtml(side, res);
    if (ids.length) {
      var ev = evaluate(side, ids);
      h += '<div>' + diagHtml(side, ids, ev) + diagDetailHtml(ev, 3) + '</div>';
    } else {
      h += '<div class="diag-banner"><div class="diag-title">🧭 等待抽签</div>' +
        '<div class="diag-comment">抽出技能后，这里会实时给出 ⚡ 天胡联动 / 💀 反向冲突 / 流派称号 和吐槽评语。</div></div>';
    }
    h += extrasHtml(side, res);
    h += '<div class="tac-group">' +
      '<button type="button" data-act="copy-report">📋 复制群聊战报</button>' +
      '<span class="copy-toast" data-role="copy-toast">' + esc(state.copyToast) + '</span>' +
      '</div>';
    h += '</div>';
    h += '<aside class="tac-side">' + savedPanelHtml() + quickInspectorHtml() + '</aside>';
    h += '</div>';
    return h;
  }

  function paintRoulette() {
    if (!activeRoot) return;
    ensureIndex();
    if (!isSide(roulette.side)) roulette.side = "killer";
    ensureResult("killer");
    ensureResult("survivor");
    var sideEl = activeRoot.querySelector(".tac-side");
    var top = sideEl ? sideEl.scrollTop : 0;
    activeRoot.innerHTML = rouletteHtml();
    var newSide = activeRoot.querySelector(".tac-side");
    if (newSide) newSide.scrollTop = top;
  }

  /* ---------------- 群聊战报与剪贴板 ---------------- */

  function buildReport(side, res) {
    ensureIndex();
    var c = res.charId ? charOf(side, res.charId) : null;
    var perkNames = [];
    for (var i = 0; i < 4; i++) {
      var s = res.perks[i];
      var p = s && s.id ? perkOf(s.id) : null;
      if (p) perkNames.push(p.zh || p.en || p.id);
    }
    if (!c && !perkNames.length) return "";
    var lines = [];
    lines.push("【DBD 迷雾战术手账 · " + SIDE_LABEL_FULL[side] + "轮盘】");
    if (c) lines.push("角色：" + (c.zh || c.en || c.id) + (c.en ? "（" + c.en + "）" : ""));
    if (perkNames.length) lines.push("技能：" + perkNames.join(" ｜ "));
    if (side === "killer") {
      var addonNames = arr(res.addons).filter(Boolean).map(function (a) {
        return (a.zh || "未命名配件") + "[" + rarityOf(a.rarity).label + "]";
      });
      if (addonNames.length) lines.push("配件：" + addonNames.join(" + "));
    } else {
      if (res.item && res.item.variant) {
        var v = res.item.variant;
        lines.push("道具：" + (res.item.typeZh || res.item.type || "道具") + " · " + (v.zh || "未命名道具") + "[" + rarityOf(v.rarity).label + "]");
        if (v.brief) lines.push("道具效果：" + v.brief);
      }
      var itemAddonNames = arr(res.itemAddons).filter(Boolean).map(function (a) {
        return (a.zh || "未命名配件") + "[" + rarityOf(a.rarity).label + "]";
      });
      if (itemAddonNames.length) lines.push("道具配件：" + itemAddonNames.join(" + "));
    }
    var ids = perkIdsOf(res);
    if (ids.length) {
      var ev = evaluate(side, ids);
      var diagLine = [ev.scoreLabel, ev.archetype ? "「" + ev.archetype + "」" : ""].filter(Boolean).join(" ");
      if (diagLine) lines.push("诊断：" + diagLine + (ev.comment ? " —— " + ev.comment : ""));
      var synTitles = arr(ev.synergies).map(function (x) { return x.title; }).filter(Boolean);
      if (synTitles.length) lines.push("联动：" + synTitles.join("；"));
      var confTitles = arr(ev.conflicts).map(function (x) { return x.title; }).filter(Boolean);
      if (confTitles.length) lines.push("冲突：" + confTitles.join("；"));
    }
    if (roulette.opts.withOffering && res.offering) {
      var m = mapById(res.offering);
      if (m) {
        var off = offeringOf(m);
        lines.push("地图祭品：" + (m.zh || m.id) + (m.en ? "（" + m.en + "）" : "") + (off && off.zh ? " · " + off.zh : ""));
      }
    }
    return lines.join("\n");
  }

  var copyToastTimer = 0;

  function clearCopyToast() {
    state.copyToast = "";
    if (copyToastTimer) {
      clearTimeout(copyToastTimer);
      copyToastTimer = 0;
    }
    if (activeRoot) {
      var el = activeRoot.querySelector('[data-role="copy-toast"]');
      if (el) el.textContent = "";
    }
  }

  function showCopyToast(text) {
    state.copyToast = text;
    if (copyToastTimer) {
      clearTimeout(copyToastTimer);
      copyToastTimer = 0;
    }
    if (activeRoot) {
      var el = activeRoot.querySelector('[data-role="copy-toast"]');
      if (el) el.textContent = text;
    }
    copyToastTimer = setTimeout(function () {
      copyToastTimer = 0;
      state.copyToast = "";
      if (activeRoot) {
        var box = activeRoot.querySelector('[data-role="copy-toast"]');
        if (box) box.textContent = "";
      }
    }, 2600);
  }

  function copyText(text, done) {
    function fallback() {
      var ok = false;
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        ta.style.top = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        ok = !!document.execCommand("copy");
        document.body.removeChild(ta);
      } catch (e) { ok = false; }
      done(ok);
    }
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { fallback(); });
        return;
      }
    } catch (e) { /* 走降级 */ }
    fallback();
  }

  /* ---------------- QTE 二期预告（#/qte） ---------------- */

  var QTE_MODIFIERS = [
    {
      zh: "聚精会神", en: "Hyperfocus", who: "逃生者", kind: "检定 · 叠层 1~6", cls: "rar-rare",
      desc: "连续命中精良（Great）检定叠 1 层，最高 6 层；层数越高检定速度越快、奖励越多，一旦打空或失败全部清零。"
    },
    {
      zh: "恐慌降临", en: "Unnerving Presence", who: "杀手", kind: "检定 · 缩圈", cls: "rar-very-rare",
      desc: "恐惧范围内的逃生者检定触发概率提高，成功区域缩小。"
    },
    {
      zh: "小丑恐惧症", en: "Coulrophobia", who: "杀手", kind: "检定 · 治疗", cls: "rar-very-rare",
      desc: "恐惧范围内治疗速度降低，治疗时检定触发概率提高、成功区域缩小。"
    },
    {
      zh: "女猎手摇篮曲", en: "Hex: Huntress Lullaby", who: "杀手 · 厄咒", kind: "检定 · 叠层 0~5", cls: "rar-ultra-rare",
      desc: "每挂上一名逃生者叠 1 层（0~5 层）：检定警告音逐步提前消失，成功区域越来越小。"
    },
    {
      zh: "医生疯狂", en: "Doctor's Madness", who: "杀手", kind: "检定 · 疯狂", cls: "rar-rare",
      desc: "疯狂值越高，检定出现越频繁、位置越刁钻，还会混入反向检定（要往反方向判定）。"
    },
    {
      zh: "无情风暴", en: "Merciless Storm", who: "杀手", kind: "检定 · 连发", cls: "rar-very-rare",
      desc: "电机修到 90% 后连续弹出检定；漏掉或打空立刻炸机，并封锁电机数秒。"
    },
    {
      zh: "超载 / 果断打击", en: "Overcharge / Decisive Strike", who: "杀手 / 逃生者", kind: "检定 · 特殊", cls: "rar-ultra-rare",
      desc: "超载：踢过的电机下一次检定提前出现，命中后进度回退；果断打击：下钩后命中检定直接挣脱。二期会作为可叠加词条一起放进练习台。"
    }
  ];

  function qteHtml() {
    var qteCount = 0;
    var perks = (window.DBD_TACTICS || {}).perks;
    if (Array.isArray(perks)) {
      qteCount = perks.filter(function (p) { return p && p.qte; }).length;
    }
    var h = '<section class="qte-preview">';
    h += '<h2>⚡ QTE 检定练习台 <span class="tac-tag is-warn" style="vertical-align:middle">Phase 2 预告</span></h2>';
    h += '<p class="meta">高刷精准表盘（60 / 120 / 180Hz 逐帧判定）、Web Audio 合成音效、延迟校准、手机大触控区，以及下面这些可以自由叠加的词条，都会在二期上线。</p>';
    h += '<div class="qte-mod-grid">';
    QTE_MODIFIERS.forEach(function (m) {
      h += '<div class="qte-mod-card ' + m.cls + '">' +
        '<div class="roll-card-top"><span class="tac-tag is-accent">' + esc(m.who) + '</span><span class="tac-tag">' + esc(m.kind) + '</span></div>' +
        '<div class="char-name" style="font-size:15px;margin-top:6px">' + esc(m.zh) + '</div>' +
        '<div class="char-en">' + esc(m.en) + '</div>' +
        '<div class="perk-desc" style="margin-top:4px">' + esc(m.desc) + '</div>' +
        '</div>';
    });
    h += '</div>';
    h += '<p class="meta">目前技能库已收录 ' + qteCount + ' 个检定（QTE）相关技能。点下面的按钮，会带着「仅看 QTE 检定技能」筛选跳到角色与技能库，可以顺便把对应技能塞进配装盘。</p>';
    h += '<div class="tac-group" style="margin-top:10px">' +
      '<button type="button" class="btn-primary" data-act="qte-to-roster">🔍 查看 QTE 相关技能（去 #/roster）</button>' +
      '<button type="button" data-act="goto-roster">← 返回角色与技能库</button>' +
      '</div>';
    h += '</section>';
    return h;
  }

  function qtePerkFromHash() {
    var hash = location.hash || "";
    var q = hash.split("?")[1] || "";
    var m = /(?:^|&)perk=([^&]+)/.exec(q);
    return m ? decodeURIComponent(m[1]) : "";
  }

  function paintQte() {
    if (!activeRoot) return;
    ensureIndex();
    if (window.DBD_QTE && typeof window.DBD_QTE.mount === "function") {
      window.DBD_QTE.mount(activeRoot, qtePerkFromHash());
      return;
    }
    activeRoot.innerHTML = qteHtml();
  }

  /* ---------------- 导航 ---------------- */

  function navigate(hash) {
    if (location.hash === hash) {
      if (!activeRoot) return;
      if (hash === "#/roulette") paintRoulette();
      else if (hash === "#/qte") paintQte();
      else paintRoster();
    } else {
      location.hash = hash;
    }
  }

  function findBuild(id) {
    var list = store.savedBuilds;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  /* ---------------- 事件分发 ---------------- */

  function handleAction(act, el) {
    ensureIndex();
    function val(name) { return el.getAttribute(name) || ""; }
    switch (act) {
      /* ===== 角色与技能库 ===== */
      case "set-side": {
        var side = val("data-side");
        if (!isSide(side)) break;
        state.side = side;
        state.qteOnly = false;
        if (state.subview !== "char" && state.subview !== "perk") state.subview = "perk";
        state.trayMsg = "";
        state.buildNameDraft = "";
        state.saveCharDraft = state.selectedChar[side] || "";
        ensureRosterSelection();
        paintRoster();
        break;
      }
      case "set-subview": {
        var view = val("data-view");
        if (view === "char") {
          state.subview = "char";
          state.qteOnly = false;
        } else if (view === "perk") {
          state.subview = "perk";
        }
        state.trayMsg = "";
        ensureRosterSelection();
        paintRoster();
        break;
      }
      case "set-tag": {
        var tag = val("data-tag");
        state.tag = state.tag === tag ? "" : tag;
        ensureRosterSelection();
        paintRoster();
        break;
      }
      case "clear-qte": {
        state.qteOnly = false;
        state.tag = "";
        state.subview = "perk";
        ensureRosterSelection();
        paintRoster();
        break;
      }
      case "reset-filters": {
        var wasQte = state.qteOnly;
        state.query = "";
        state.tag = "";
        state.onlyOwned = false;
        state.qteOnly = false;
        if (wasQte) state.subview = "perk";
        ensureRosterSelection();
        paintRoster();
        break;
      }
      case "toggle-owned": {
        var cid = val("data-id");
        var cSide = state.side;
        var c = charOf(cSide, cid);
        if (!c) break;
        store.owned[cSide][cid] = !isOwned(cSide, cid);
        saveStore();
        state.trayMsg = "";
        paintRoster();
        break;
      }
      case "own-all": {
        store.owned[state.side] = {};
        saveStore();
        state.trayMsg = "已把当前阵营全部标为已拥有。";
        paintRoster();
        break;
      }
      case "own-free": {
        var sideF = state.side;
        var mapF = {};
        rosterOf(sideF).forEach(function (c) { mapF[c.id] = !!c.free; });
        store.owned[sideF] = mapF;
        saveStore();
        state.trayMsg = "已切换为「仅免费」：只保留免费角色，其余标为未拥有。";
        paintRoster();
        break;
      }
      case "select-char": {
        var scid = val("data-id");
        var sSide = state.side;
        var sc = charOf(sSide, scid);
        if (!sc) break;
        state.selectedChar[sSide] = state.selectedChar[sSide] === scid ? null : scid;
        state.saveCharDraft = state.selectedChar[sSide] || "";
        refreshRosterBody(true);
        break;
      }
      case "inspect-perk": {
        var ip = perkOf(val("data-perk"));
        if (!ip) break;
        state.selectedPerkId = ip.id;
        if (state.route === "roster") {
          if (isSide(ip.side)) state.side = ip.side;
          refreshRosterBody(true);
        } else if (state.route === "roulette") {
          if (isSide(ip.side)) state.rouletteInspected[ip.side] = ip.id;
          paintRoulette();
        }
        break;
      }
      case "add-loadout": {
        var ap = perkOf(val("data-perk"));
        if (!ap) break;
        var msg = addToLoadout(ap.id);
        if (state.route === "roster") {
          if (isSide(ap.side)) state.side = ap.side;
          if (state.qteOnly) state.selectedPerkId = ap.id;
          state.trayMsg = msg;
          refreshRosterBody(true);
        } else if (state.route === "roulette") {
          if (isSide(ap.side)) state.rouletteInspected[ap.side] = ap.id;
          state.rollNotice = msg;
          paintRoulette();
        }
        break;
      }
      case "remove-loadout": {
        var slotIdx = parseInt(val("data-slot"), 10);
        if (isNaN(slotIdx) || slotIdx < 0 || slotIdx > 3) break;
        var sideRm = state.side;
        var oldId = store.loadout[sideRm][slotIdx];
        store.loadout[sideRm][slotIdx] = null;
        if (oldId) {
          saveStore();
          var op = perkOf(oldId);
          state.trayMsg = "已从" + SIDE_LABEL[sideRm] + "配装盘移除「" + (op ? (op.zh || op.id) : oldId) + "」。";
        }
        refreshRosterBody(true);
        break;
      }
      case "clear-loadout": {
        var had = loadoutCount(state.side);
        store.loadout[state.side] = [null, null, null, null];
        saveStore();
        state.trayMsg = had ? "已清空" + SIDE_LABEL[state.side] + "配装盘。" : "配装盘本来就是空的。";
        refreshRosterBody(true);
        break;
      }
      case "save-build": {
        saveDraftFromDom();
        var sSide2 = state.side;
        var ids = filledIds(store.loadout[sSide2]);
        if (!ids.length) {
          state.trayMsg = "配装盘还是空的：先点技能上的「+ 配装」或检查器里的「+ 塞进当前配装」再保存。";
          refreshRosterBody(true);
          break;
        }
        var cid2 = state.saveCharDraft && charOf(sSide2, state.saveCharDraft) ? state.saveCharDraft : "";
        var ch2 = cid2 ? charOf(sSide2, cid2) : null;
        var name = str(state.buildNameDraft).replace(/\s+/g, " ").trim().slice(0, 40);
        if (!name) name = (ch2 ? (ch2.zh || ch2.en || ch2.id) + " · " : SIDE_LABEL[sSide2]) + "配装 " + (store.savedBuilds.length + 1);
        var bid;
        do {
          bid = "b-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 1679616).toString(36);
        } while (findBuild(bid));
        store.savedBuilds.push({ id: bid, side: sSide2, name: name, charId: cid2, perks: ids.slice(0, 4) });
        saveStore();
        state.buildNameDraft = "";
        state.trayMsg = "已保存配装「" + name + "」（" + ids.length + " 个技能）。到「配装 & 轮盘」页可载入 4 槽或锁进轮盘。";
        refreshRosterBody(true);
        break;
      }
      case "send-roulette": {
        var sideR = state.side;
        var idsR = filledIds(store.loadout[sideR]);
        if (!idsR.length) {
          state.trayMsg = "配装盘是空的：先塞几个技能，再带去轮盘锁槽。";
          refreshRosterBody(true);
          break;
        }
        state.trayMsg = "";
        setupRouletteFromPerks(sideR, idsR);
        navigate("#/roulette");
        break;
      }

      /* ===== 智能轮盘 ===== */
      case "roll-side": {
        var rs = val("data-side");
        if (!isSide(rs)) break;
        roulette.side = rs;
        state.rollNotice = "";
        state.confirmDeleteBuildId = null;
        clearCopyToast();
        paintRoulette();
        break;
      }
      case "roll-go": {
        rollRoulette();
        break;
      }
      case "roll-unlock-all": {
        var resU = ensureResult(roulette.side);
        var any = !!resU.charLocked || resU.perks.some(function (s) { return s.locked; });
        resU.charLocked = false;
        resU.perks.forEach(function (s) { s.locked = false; });
        state.rollNotice = any ? "已全部解锁：下次抽签会重抽角色和 4 个技能。" : "当前没有锁定的槽位。";
        paintRoulette();
        break;
      }
      case "reset-history": {
        store.noRepeatHistory[roulette.side] = [];
        saveStore();
        state.rollNotice = "已清空" + SIDE_LABEL[roulette.side] + "「车队连抽不重复」历史。";
        paintRoulette();
        break;
      }
      case "roll-lock-char": {
        var resC = ensureResult(roulette.side);
        var chC = resC.charId ? charOf(roulette.side, resC.charId) : null;
        if (!chC) {
          state.rollNotice = "还没抽到角色，先点「🎲 开始抽签」再锁定。";
          paintRoulette();
          break;
        }
        resC.charLocked = !resC.charLocked;
        state.rollNotice = resC.charLocked
          ? "已锁定角色「" + (chC.zh || chC.en || chC.id) + "」：再抽签不会换人。"
          : "已解锁角色「" + (chC.zh || chC.en || chC.id) + "」：下次抽签会重新抽角色。";
        paintRoulette();
        break;
      }
      case "roll-lock-perk": {
        var slotI = parseInt(val("data-slot"), 10);
        var resP = ensureResult(roulette.side);
        var slot = slotI >= 0 && slotI <= 3 ? resP.perks[slotI] : null;
        var pP = slot && slot.id ? perkOf(slot.id) : null;
        if (!pP) break;
        slot.locked = !slot.locked;
        state.rollNotice = slot.locked
          ? "已锁定「" + (pP.zh || pP.id) + "」：下次只重抽没锁的槽位（锁1抽3 / 锁2抽2）。"
          : "已解锁「" + (pP.zh || pP.id) + "」：下次抽签会被换掉。";
        paintRoulette();
        break;
      }
      case "roll-inspect-perk": {
        var rp = perkOf(val("data-perk"));
        if (!rp) break;
        var rSide = roulette.side;
        if (rp.side !== rSide) break;
        state.rouletteInspected[rSide] = rp.id;
        paintRoulette();
        break;
      }
      case "copy-report": {
        var sideCp = roulette.side;
        var resCp = ensureResult(sideCp);
        var text = buildReport(sideCp, resCp);
        if (!text) {
          showCopyToast("还没抽签：先点「🎲 开始抽签」再复制战报。");
          break;
        }
        copyText(text, function (ok) {
          showCopyToast(ok ? "✓ 已复制群聊战报，去群里喊人上车吧！" : "复制失败：浏览器不让写剪贴板，请手动截图或长按选择文本。");
        });
        break;
      }
      case "goto-roster-perk": {
        var gp = perkOf(val("data-perk"));
        if (!gp) break;
        state.side = gp.side;
        state.subview = "perk";
        state.qteOnly = false;
        state.tag = "";
        state.query = "";
        state.onlyOwned = false;
        state.selectedPerkId = gp.id;
        state.trayMsg = "";
        state.buildNameDraft = "";
        state.saveCharDraft = state.selectedChar[gp.side] || "";
        navigate("#/roster");
        break;
      }
      case "goto-roster": {
        var grSide = isSide(roulette.side) ? roulette.side : state.side;
        state.side = grSide;
        state.subview = "char";
        state.qteOnly = false;
        state.tag = "";
        state.query = "";
        state.onlyOwned = false;
        state.trayMsg = "";
        state.buildNameDraft = "";
        state.saveCharDraft = state.selectedChar[grSide] || "";
        navigate("#/roster");
        break;
      }
      case "goto-qte": {
        var perkId = val("data-perk");
        navigate(perkId ? ("#/qte?perk=" + encodeURIComponent(perkId)) : "#/qte");
        break;
      }
      case "qte-to-roster": {
        state.side = isSide(state.side) ? state.side : "killer";
        state.subview = "perk";
        state.qteOnly = true;
        state.tag = "";
        state.query = "";
        state.onlyOwned = false;
        state.trayMsg = "";
        ensureRosterSelection();
        navigate("#/roster");
        break;
      }

      /* ===== 已保存配装 ===== */
      case "build-load": {
        var bl = findBuild(val("data-id"));
        if (!bl) break;
        var lb = [null, null, null, null];
        var nL = 0;
        arr(bl.perks).forEach(function (pid) {
          var pL = perkOf(pid);
          if (pL && pL.side === bl.side && nL < 4) lb[nL++] = pL.id;
        });
        store.loadout[bl.side] = lb;
        saveStore();
        state.confirmDeleteBuildId = null;
        state.rollNotice = "已把「" + bl.name + "」载入" + SIDE_LABEL[bl.side] + " 4 槽配装盘；去「角色与技能库」就能看到。";
        paintRoulette();
        break;
      }
      case "build-roulette": {
        state.confirmDeleteBuildId = null;
        buildRouletteFromBuild(val("data-id"));
        break;
      }
      case "build-delete": {
        var did = val("data-id");
        var db = findBuild(did);
        if (!db) break;
        if (state.confirmDeleteBuildId !== did) {
          state.confirmDeleteBuildId = did;
          paintRoulette();
        } else {
          store.savedBuilds = store.savedBuilds.filter(function (b) { return b.id !== did; });
          saveStore();
          state.confirmDeleteBuildId = null;
          state.rollNotice = "已删除配装「" + db.name + "」。";
          paintRoulette();
        }
        break;
      }

      /* ===== 通用 ===== */
      case "go-map": {
        var mid = val("data-map");
        if (!mid || !/^[a-z0-9-]+$/i.test(mid)) break;
        if (!mapById(mid) && !(window.DBD && Array.isArray(window.DBD.maps) && window.DBD.maps.length === 0)) break;
        var target = "#/map/" + encodeURIComponent(mid);
        if (location.hash !== target) location.hash = target;
        break;
      }
      default:
        break;
    }
  }

  function onRootClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var el = t.closest("[data-act]");
    if (!el) return;
    if (boundRoot && !boundRoot.contains(el)) return;
    handleAction(el.getAttribute("data-act") || "", el, e);
  }

  function onRootInput(e) {
    var t = e.target;
    if (!t || !t.getAttribute) return;
    var role = t.getAttribute("data-role");
    if (role === "roster-search") {
      state.query = str(t.value);
      var chips = activeRoot ? activeRoot.querySelector("#tac-chips") : null;
      if (chips) chips.outerHTML = rosterChipsHtml();
      refreshRosterBody(true);
    } else if (role === "build-name") {
      state.buildNameDraft = str(t.value);
    }
  }

  function onRootChange(e) {
    var t = e.target;
    if (!t || !t.getAttribute) return;
    var role = t.getAttribute("data-role");
    ensureIndex();
    if (role === "roster-owned") {
      state.onlyOwned = !!t.checked;
      state.trayMsg = "";
      ensureRosterSelection();
      paintRoster();
    } else if (role === "build-char") {
      state.saveCharDraft = str(t.value);
      if (state.saveCharDraft && charOf(state.side, state.saveCharDraft)) state.selectedChar[state.side] = state.saveCharDraft;
      else state.selectedChar[state.side] = null;
      refreshRosterBody(true);
    } else if (role === "roll-owned") {
      roulette.opts.onlyOwned = !!t.checked;
      state.rollNotice = roulette.opts.onlyOwned ? "已开启「仅抽已拥有」：只从已拥有的角色和技能里抽。" : "";
      paintRoulette();
    } else if (role === "roll-norepeat") {
      roulette.opts.noRepeat = !!t.checked;
      var hLen = (store.noRepeatHistory[roulette.side] || []).length;
      state.rollNotice = roulette.opts.noRepeat ? "已开启车队连抽不重复（当前阵营已记录 " + hLen + " 人）。" : "已关闭车队连抽不重复。";
      paintRoulette();
    } else if (role === "roll-rarity") {
      var v = str(t.value);
      roulette.opts.addonRarity = (v === "purple-red" || v === "no-red") ? v : "all";
      state.rollNotice = "配件池已切换为「" + (roulette.opts.addonRarity === "purple-red" ? "仅紫红" : roulette.opts.addonRarity === "no-red" ? "禁红配" : "全随机") + "」，下次抽签生效。";
      paintRoulette();
    } else if (role === "roll-offering") {
      roulette.opts.withOffering = !!t.checked;
      if (!roulette.opts.withOffering) {
        ensureResult("killer").offering = null;
        ensureResult("survivor").offering = null;
      }
      state.rollNotice = roulette.opts.withOffering ? "已开启地图祭品：下次抽签顺便抽一张，可直接跳地图报点页。" : "";
      paintRoulette();
    }
  }

  function onRootKeydown(e) {
    var t = e.target;
    if (!t || !t.getAttribute) return;
    if (e.key === "Enter" && t.getAttribute("data-role") === "build-name") {
      e.preventDefault();
      handleAction("save-build", t);
    }
  }

  function bindRoot(root) {
    if (boundRoot === root) return;
    if (boundRoot) {
      boundRoot.removeEventListener("click", onRootClick);
      boundRoot.removeEventListener("input", onRootInput);
      boundRoot.removeEventListener("change", onRootChange);
      boundRoot.removeEventListener("keydown", onRootKeydown);
    }
    boundRoot = root;
    root.addEventListener("click", onRootClick);
    root.addEventListener("input", onRootInput);
    root.addEventListener("change", onRootChange);
    root.addEventListener("keydown", onRootKeydown);
  }

  /* ---------------- 对外入口 ---------------- */

  function normalizeRoute(routeName) {
    var r = str(routeName).replace(/^#/, "").replace(/^\/+/, "").split("?")[0].split("/")[0].toLowerCase();
    if (r === "roulette" || r === "spin" || r === "wheel") return "roulette";
    if (r === "qte") return "qte";
    return "roster";
  }

  function mount(routeName, rootEl) {
    ensureIndex();
    var root = rootEl || document.getElementById("tactics-root");
    if (!root) return false;
    var name = normalizeRoute(routeName);
    if (state.route === "qte" && name !== "qte" && window.DBD_QTE && typeof window.DBD_QTE.unmount === "function") {
      window.DBD_QTE.unmount();
    }
    activeRoot = root;
    bindRoot(root);
    state.route = name;
    if (name === "roulette") {
      paintRoulette();
    } else if (name === "qte") {
      paintQte();
    } else {
      ensureRosterSelection();
      paintRoster();
    }
    return true;
  }

  window.DBD_TACTICS_UI = {
    mount: mount,
    exportData: exportData,
    importData: importData
  };
})();
