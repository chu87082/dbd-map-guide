(function () {
  var storeKey = "dbd-map-guide";
  var filter = "all";
  var query = "";
  var current = null;
  var viewIndex = 0;
  var scale = 1;
  var panX = 0;
  var panY = 0;
  var pointers = new Map();
  var drag = null;
  var pinch = null;
  var gesture = null;
  var viewDirty = false;
  var lastSW = 0;
  var lastSH = 0;
  var rafId = 0;
  var suggestIndex = -1;
  var pinMode = false;
  var pinCat = "pallet";
  var selectedPin = "";
  var role = "all";
  var layerOn = {};
  var listScrollY = 0;
  var clearConfirmTimer = 0;

  var CATS = [
    { id: "gen", label: "发电机" },
    { id: "pallet", label: "板区" },
    { id: "window", label: "窗" },
    { id: "hatch", label: "地窖" },
    { id: "totem", label: "图腾" },
    { id: "hook", label: "钩子" },
    { id: "basement", label: "地下室" },
    { id: "gate", label: "大门" },
    { id: "landmark", label: "地标" }
  ];
  var ROLE_ON = {
    survivor: { gen: 1, pallet: 1, window: 1, hatch: 1, totem: 1, gate: 1, landmark: 1, basement: 1, hook: 0 },
    killer: { gen: 1, pallet: 1, window: 1, hook: 1, basement: 1, gate: 1, landmark: 1, totem: 1, hatch: 0 }
  };
  var FOCUS = {
    survivor: { gen: 1, pallet: 1, window: 1, hatch: 1 },
    killer: { hook: 1, basement: 1, gen: 1, pallet: 1 }
  };
  var EXTRA = {
    freddy: { gen: "舞台前那台电机修好，店里的动画会动一下。" },
    nostromo: { gen: "餐厅里有一台比较固定的电机。" },
    "fallen-refuge": { gen: "塔楼里有一台电机。" },
    trickster: {
      gen: "夜店看台边有一台固定电机，市场里也有一台。",
      gate: "社区细图把大门标在 12 点和 8 点。标准报点图以画面上中为 12 点，进图后再对一次。"
    },
    "the-game": { landmark: "上层是 Floor 0，下层是 Floor -1。中间楼梯每局会换位置。" },
    "lampkin-lane": { landmark: "2026-01-19 起已下架，排位和自定义都进不去。" },
    badham: { landmark: "排位只有学前班 I。II 到 V 不在这里。" },
    hartshorne: { landmark: "健身房、施工区和楼上落点有变体。下层手绘没有把每间店画完。" },
    "forgotten-ruins": { landmark: "地面板区每局变。地牢内部比地面固定，入口是楼梯。" },
    treatment: { gen: "同一层角落容易刷到靠得很近的几台电机。" },
    midwich: { gen: "同一层连续几间教室如果都有电机，先推开一台。" },
    "suffocation-pit": { gen: "坑底那台最容易被守，听到脚步就离开坑底。" }
  };
  var REALM_WORDS = {
    macmillan: "麦克米伦 麦克米仑 矿场",
    autohaven: "废车场 废车 汽车坟场",
    coldwind: "冷风 农场",
    crotus: "疯人院 精神病院 医院",
    haddonfield: "哈登菲尔德 南瓜 郊区",
    swamp: "沼泽",
    lery: "疗养院 医院 莱利 莱里",
    redforest: "红森林",
    springwood: "春木 幼儿园 弗莱迪",
    gideon: "肉厂 肉联厂 电锯",
    yamaoka: "山冈 日式",
    ormond: "雪地 滑雪",
    hawkins: "实验室 怪形 霍金斯",
    glenvale: "西部 酒馆",
    silent: "寂静岭 小学",
    raccoon: "警察局 警局 浣熊 RPD",
    boneyard: "沙漠 鸦巢",
    withered: "枯萎 鬼屋",
    borgo: "村子 博尔戈",
    dvarka: "外星 飞船 丛林",
    sleepless: "夜店 无眠",
    subdivisions: "商场 阈限 购物中心"
  };
  var MAP_WORDS = {
    "rotten-fields": "玉米 玉米地",
    "pale-rose": "大船 蒸汽船",
    "the-game": "肉厂",
    treatment: "疗养院",
    "wreckers-yard": "废车场",
    "ormond-resort": "雪地",
    "ormond-mine": "雪地矿",
    midwich: "小学",
    badham: "幼儿园 小学",
    "rpd-east": "警察局 东翼",
    "rpd-west": "警察局 西翼",
    "rpd-full": "双翼 2v8",
    "lampkin-lane": "下架 已下架",
    freddy: "披萨 玩具熊",
    nostromo: "异形 飞船",
    toba: "外星",
    trickster: "夜店",
    hartshorne: "商场"
  };
  var ALIAS = {
    "麦克米伦": ["麦克米兰"],
    "麦克米仑": ["麦克米兰"],
    "疗养院": ["莱里", "疗程"],
    "莱利": ["莱里"],
    "肉厂": ["吉迪恩", "肉联"],
    "肉联厂": ["吉迪恩"],
    "废车场": ["奥托黑文", "废车"],
    "警察局": ["浣熊"],
    "警局": ["浣熊"],
    "小学": ["米德维奇", "巴德姆"],
    "医院": ["莱里", "疗程"],
    "雪地": ["奥蒙德"],
    "大船": ["苍白玫瑰"],
    "玉米": ["腐臭"],
    "冷风": ["冷风农场"]
  };

  var browser = document.getElementById("browser");
  var tacticsRoot = document.getElementById("tactics-root");
  var basics = document.getElementById("basics");
  var q = document.getElementById("q");
  var lanbox = document.getElementById("lanbox");
  var databox = document.getElementById("databox");
  var suggest = document.getElementById("suggest");

  function loadStore() {
    try {
      var raw = JSON.parse(localStorage.getItem(storeKey) || "{}");
      return {
        v: 2,
        fav: raw.fav || {},
        mark: raw.mark || {},
        notes: raw.notes || {}
      };
    } catch (e) {
      return { v: 2, fav: {}, mark: {}, notes: {} };
    }
  }
  var store = loadStore();
  try { role = localStorage.getItem("dbd-role") || "all"; } catch (e) { role = "all"; }
  if (!ROLE_ON[role] && role !== "all") role = "all";
  CATS.forEach(function (cat) { layerOn[cat.id] = true; });

  var standardNotes = {
    midwich: "这张标题是 Bottom，对应 1 层钟楼。标准图没有 2 层，2 层在等距图和官方平面里。",
    "the-game": "标准图是整栋的时钟外框，没有拆上下层。上下层房间在等距图里。",
    "rpd-east": "东翼一张俯视。要分 1 层和 2 层，用等距对照或本翼平面。",
    "rpd-west": "西翼一张俯视。要分 1 层和 2 层，用等距对照或本翼平面。",
    hartshorne: "一张总图，12 点在上中。商场有两层，分层在「分层手绘」。",
    trickster: "12 点在上中，M 是主楼，S 在 8 点。店名更细的版本在「社区细图」。",
    "forgotten-ruins": "标准图是一张。地面和地牢的分层在等距图里。"
  };
  function attachStandard() {
    DBD.maps.forEach(function (map) {
      map.views.forEach(function (v) {
        if (v.credit === "steam") v.set = "iso";
        else if (v.credit === "wiki" || v.credit === "hawkins") v.set = "plan";
        else v.set = "extra";
        if (v.credit === "trick") v.g = "社区细图";
        if (v.credit === "mall") v.g = "分层手绘";
      });
      if (DBD.standard.indexOf(map.id) === -1) return;
      map.views.unshift({
        set: "standard",
        g: "标准报点",
        t: "整图",
        src: "assets/maps/standard/" + map.id + ".webp",
        credit: "hens",
        note: standardNotes[map.id] || "12 点在画面上中。M 是主楼，S 是小白房。板区每局仍会变。"
      });
    });
  }
  function attachVariants() {
    var roman = { ii: "II", iii: "III" };
    var maps = {
      "coal-tower": ["ii"],
      ironworks: ["ii"],
      "groaning-storehouse": ["ii"],
      "suffocation-pit": ["ii"],
      "shelter-woods": ["ii"],
      "family-residence": ["ii"],
      sanctum: ["ii"],
      "ormond-resort": ["ii", "iii"]
    };
    Object.keys(maps).forEach(function (id) {
      var map = null;
      for (var i = 0; i < DBD.maps.length; i++) if (DBD.maps[i].id === id) map = DBD.maps[i];
      if (!map) return;
      map.views.forEach(function (v) {
        if ((v.set === "standard" || v.set === "iso") && !v.variant) v.variant = "I";
      });
      maps[id].forEach(function (key) {
        var label = roman[key];
        var note = "变种 " + label + " 的主楼和小白房位置与变种 I 不同。进图后对一下再报点。";
        map.views.push({
          set: "standard",
          g: "标准报点",
          t: "整图",
          variant: label,
          src: "assets/maps/standard/" + id + "-" + key + ".webp",
          credit: "hens",
          note: note
        });
        map.views.push({
          set: "iso",
          g: "等距图",
          t: "整图",
          variant: label,
          src: "assets/maps/" + id + "/callout-" + key + ".jpg",
          credit: "steam",
          note: note
        });
      });
    });
  }
  attachStandard();
  attachVariants();

  function saveStore() {
    store.v = 2;
    localStorage.setItem(storeKey, JSON.stringify(store));
  }
  function mapById(id) {
    for (var i = 0; i < DBD.maps.length; i++) if (DBD.maps[i].id === id) return DBD.maps[i];
    return null;
  }
  function catById(id) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i];
    return CATS[CATS.length - 1];
  }
  function catLabel(id) {
    return catById(id).label;
  }
  function knownCat(id) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return true;
    return false;
  }
  function clamp01(n) {
    return Math.min(1, Math.max(0, n));
  }
  function viewKey(v) {
    return [v.set || "", v.g || "", v.variant || "", v.t || "", v.src || ""].join("|");
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function norm(s) {
    return String(s).toLowerCase().replace(/[\s.'’]/g, "");
  }
  function realmOf(map) {
    for (var i = 0; i < DBD.realms.length; i++) {
      if (DBD.realms[i].id === map.realm) return DBD.realms[i];
    }
    return { zh: "", en: "", offering: {} };
  }
  var hayCache = {};
  function haystack(map) {
    if (hayCache[map.id]) return hayCache[map.id];
    var realm = realmOf(map);
    var offer = map.offering || realm.offering || {};
    var extra = (REALM_WORDS[map.realm] || "") + " " + (MAP_WORDS[map.id] || "");
    var text = [map.zh, map.en, map.nick.join(" "), realm.zh, realm.en, offer.zh || "", offer.en || "", extra].join(" ");
    hayCache[map.id] = norm(text);
    return hayCache[map.id];
  }
  function formsOf(token) {
    var n = norm(token);
    var forms = [n];
    Object.keys(ALIAS).forEach(function (key) {
      var k = norm(key);
      if (k && n.indexOf(k) !== -1) {
        ALIAS[key].forEach(function (alt) { forms.push(norm(alt)); });
      }
    });
    return forms;
  }
  function best(text, forms) {
    for (var i = 0; i < forms.length; i++) if (text.indexOf(forms[i]) !== -1) return true;
    return false;
  }
  function oneSub(a, b) {
    if (a.length !== b.length) return false;
    var diff = 0;
    for (var i = 0; i < a.length; i++) {
      if (a.charAt(i) !== b.charAt(i) && ++diff > 1) return false;
    }
    return diff === 1;
  }
  function fuzzyIn(hay, token) {
    if (token.length < 3) return false;
    if (/^[\x00-\x7f]+$/.test(token) && token.length < 5) return false;
    var n = token.length;
    for (var i = 0; i <= hay.length - n; i++) {
      if (hay.charAt(i) !== token.charAt(0)) continue;
      if (oneSub(hay.substr(i, n), token)) return true;
    }
    return false;
  }
  function tokenHit(map, token) {
    var hay = haystack(map);
    var forms = formsOf(token);
    if (best(hay, forms)) return true;
    for (var i = 0; i < forms.length; i++) if (fuzzyIn(hay, forms[i])) return true;
    return false;
  }
  function matches(map, tokens) {
    for (var i = 0; i < tokens.length; i++) if (!tokenHit(map, tokens[i])) return false;
    return true;
  }
  function scoreMap(map, tokens) {
    var s = 0;
    var zh = norm(map.zh);
    var en = norm(map.en);
    var rz = norm(realmOf(map).zh);
    var hay = haystack(map);
    tokens.forEach(function (token) {
      var forms = formsOf(token);
      if (best(zh, forms)) s += 50;
      else if (best(en, forms)) s += 40;
      else if (map.nick.some(function (nick) { return best(norm(nick), forms); })) s += 30;
      else if (best(rz, forms)) s += 20;
      else if (best(hay, forms)) s += 12;
      else s += 8;
    });
    if (store.fav[map.id]) s += 3;
    if (map.status === "removed") s -= 5;
    return s;
  }
  function tokensOf(text) {
    return String(text || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  }
  function ranked(tokens) {
    return DBD.maps.filter(function (map) { return matches(map, tokens); }).sort(function (a, b) {
      return scoreMap(b, tokens) - scoreMap(a, tokens);
    });
  }
  function mapsInRealm(id) {
    var n = 0;
    for (var i = 0; i < DBD.maps.length; i++) if (DBD.maps[i].realm === id) n++;
    return n;
  }
  function offeringLine(map) {
    var realm = realmOf(map);
    var o = map.offering || realm.offering;
    if (!o) return "";
    if (o.retired) return o.zh + "（" + o.en + "）已经退役，不能再烧。";
    var single = mapsInRealm(map.realm) === 1;
    var where = o.scope || (single ? "这个系列只有这一张图，烧了就是它。" : "烧了是进这个系列，具体哪一张仍然随机。");
    var secret = o.secret ? " 现在是秘密祭品，读条时别人看不到名字。" : "";
    return o.zh + "（" + o.en + "）。大约两成机会进指定地点。" + where + secret;
  }
  function statusText(map) {
    if (map.status === "removed") return "已下架";
    if (map.status === "2v8") return "仅 2v8";
    return map.kind === "indoor" ? "室内" : "室外";
  }
  function sortFav(list) {
    return list.slice().sort(function (a, b) {
      var fa = store.fav[a.id] ? 0 : 1;
      var fb = store.fav[b.id] ? 0 : 1;
      if (fa !== fb) return fa - fb;
      if (filter === "all" && !query.trim()) {
        var ia = a.kind === "indoor" ? 0 : 1;
        var ib = b.kind === "indoor" ? 0 : 1;
        if (ia !== ib) return ia - ib;
      }
      return 0;
    });
  }
  function visibleMaps() {
    var tokens = tokensOf(query);
    if (tokens.length) return ranked(tokens);
    var list = DBD.maps.slice();
    if (filter === "indoor") list = list.filter(function (m) { return m.kind === "indoor" && m.status !== "removed"; });
    else if (filter === "outdoor") list = list.filter(function (m) { return m.kind === "outdoor" && m.status !== "removed"; });
    else if (filter === "removed") list = list.filter(function (m) { return m.status === "removed"; });
    else if (filter === "fav") list = list.filter(function (m) { return store.fav[m.id]; });
    else if (filter === "lost") list = list.filter(function (m) { return store.mark[m.id] === "lost"; });
    else list = list.filter(function (m) { return m.status !== "removed"; });
    return sortFav(list);
  }
  function emptyText() {
    if (query.trim()) return "没有对上的图。可以试麦克米伦、废车场、疗养院、玉米、RPD。";
    if (filter === "fav") return "还没有收藏。在卡片上点「收藏」。";
    if (filter === "lost") return "还没有标成易迷路的图。";
    return "没有对上的图。";
  }
  function card(map) {
    var realm = realmOf(map);
    var mark = store.mark[map.id];
    var thumb = map.views[0].src;
    var markLabel = mark === "ok" ? "已认熟" : mark === "lost" ? "易迷路" : "";
    var markClass = mark === "ok" ? " is-ok" : mark === "lost" ? " is-lost" : "";
    return (
      '<article class="card' + markClass + '" data-id="' + esc(map.id) + '">' +
      '<img src="' + esc(thumb) + '" alt="' + esc(map.zh) + '" loading="lazy">' +
      '<p class="card-name">' + esc(map.zh) + "</p>" +
      '<p class="meta">' + esc(map.en) + "</p>" +
      '<p class="meta">' + esc(realm.zh) + "</p>" +
      '<div class="badges"><span>' + esc(statusText(map)) + "</span>" +
      (store.fav[map.id] ? "<span>收藏</span>" : "") +
      (markLabel ? "<span>" + markLabel + "</span>" : "") +
      "</div>" +
      '<div class="card-actions">' +
      '<button type="button" data-act="fav">' + (store.fav[map.id] ? "取消收藏" : "收藏") + "</button>" +
      '<button type="button" data-act="ok"' + (mark === "ok" ? ' aria-pressed="true"' : "") + ">已认熟</button>" +
      '<button type="button" data-act="lost"' + (mark === "lost" ? ' aria-pressed="true"' : "") + ">易迷路</button>" +
      "</div></article>"
    );
  }
  function bindCards(root) {
    var cards = root.querySelectorAll(".card");
    for (var i = 0; i < cards.length; i++) cards[i].addEventListener("click", onCardClick);
  }
  function onCardClick(e) {
    var cardEl = e.currentTarget;
    var id = cardEl.getAttribute("data-id");
    var actEl = e.target.closest ? e.target.closest("[data-act]") : null;
    var act = actEl ? actEl.getAttribute("data-act") : "";
    if (act) {
      e.stopPropagation();
      if (act === "fav") {
        if (store.fav[id]) delete store.fav[id];
        else store.fav[id] = true;
      } else if (act === "ok" || act === "lost") {
        store.mark[id] = store.mark[id] === act ? "" : act;
        if (!store.mark[id]) delete store.mark[id];
      }
      saveStore();
      renderList();
      return;
    }
    listScrollY = window.scrollY || 0;
    location.hash = "#/map/" + encodeURIComponent(id);
  }
  function setPageMode(mode) {
    document.body.classList.remove("is-list", "is-detail", "is-basics", "is-focus", "is-tactics");
    document.body.classList.add("is-" + mode);
  }
  function closePopovers() {
    var changed = false;
    if (!lanbox.hidden) {
      lanbox.hidden = true;
      document.getElementById("lan-btn").setAttribute("aria-expanded", "false");
      changed = true;
    }
    if (!databox.hidden) {
      databox.hidden = true;
      document.getElementById("data-btn").setAttribute("aria-expanded", "false");
      changed = true;
    }
    if (changed) syncHead();
    return changed;
  }
  function updateFilterCounts() {
    var favCount = 0;
    var lostCount = 0;
    DBD.maps.forEach(function (m) {
      if (store.fav[m.id]) favCount++;
      if (store.mark[m.id] === "lost") lostCount++;
    });
    var favBtn = document.querySelector('[data-filter="fav"]');
    var lostBtn = document.querySelector('[data-filter="lost"]');
    if (favBtn) favBtn.textContent = favCount ? "收藏 " + favCount : "收藏";
    if (lostBtn) lostBtn.textContent = lostCount ? "易迷路 " + lostCount : "易迷路";
  }
  function updateProgress() {
    var el = document.getElementById("progressline");
    if (!el) return;
    var rankedMaps = DBD.maps.filter(function (m) { return m.status === "live"; });
    var okCount = 0;
    var lostCount = 0;
    rankedMaps.forEach(function (m) {
      if (store.mark[m.id] === "ok") okCount++;
      else if (store.mark[m.id] === "lost") lostCount++;
    });
    if (!okCount && !lostCount) {
      el.textContent = "";
      return;
    }
    el.textContent = "排位认图进度：已认熟 " + okCount + " / " + rankedMaps.length + (lostCount ? " · 易迷路 " + lostCount : "");
  }
  function finishListRender(restoreScroll) {
    bindCards(browser);
    if (restoreScroll && listScrollY > 0) {
      requestAnimationFrame(function () { window.scrollTo(0, listScrollY); });
    }
  }
  function renderList(restoreScroll) {
    current = null;
    pinMode = false;
    clearGesture();
    setPageMode("list");
    if (tacticsRoot) tacticsRoot.hidden = true;
    basics.hidden = true;
    browser.hidden = false;
    setNav("maps");
    updateFilterCounts();
    updateProgress();
    var list = visibleMaps();
    if (!list.length) {
      browser.innerHTML = '<p class="block">' + esc(emptyText()) + "</p>";
      return;
    }
    if (query.trim() || filter !== "all" && filter !== "realm") {
      browser.innerHTML = '<section class="block"><h2>' + list.length + ' 张</h2><div class="grid">' + list.map(card).join("") + "</div></section>";
      finishListRender(restoreScroll);
      return;
    }
    if (filter === "realm") {
      var html = "";
      DBD.realms.forEach(function (realm) {
        var maps = list.filter(function (m) { return m.realm === realm.id; });
        if (!maps.length) return;
        html += '<section class="block"><h2>' + esc(realm.zh) + '</h2><p class="meta">' + esc(realm.en) + " · " + esc(realm.offering.zh) + "</p><div class=\"grid\">" + maps.map(card).join("") + "</div></section>";
      });
      browser.innerHTML = html;
      finishListRender(restoreScroll);
      return;
    }
    var indoor = list.filter(function (m) { return m.kind === "indoor"; });
    var htmlAll = '<section class="block"><h2>室内固定图</h2><p class="meta">先认这些。走廊多。双翼警察局只在 2v8，排位是东翼或西翼。</p><div class="grid">' + indoor.map(card).join("") + "</div></section>";
    DBD.realms.forEach(function (realm) {
      var maps = list.filter(function (m) { return m.realm === realm.id && m.kind !== "indoor"; });
      if (!maps.length) return;
      htmlAll += '<section class="block"><h2>' + esc(realm.zh) + '</h2><p class="meta">' + esc(realm.offering.zh) + " · " + esc(realm.offering.en) + '</p><div class="grid">' + maps.map(card).join("") + "</div></section>";
    });
    browser.innerHTML = htmlAll;
    finishListRender(restoreScroll);
  }

  function hideSuggest() {
    suggest.hidden = true;
    suggest.innerHTML = "";
    suggestIndex = -1;
    q.setAttribute("aria-expanded", "false");
  }
  function renderSuggest() {
    var tokens = tokensOf(query);
    if (!tokens.length) {
      hideSuggest();
      return;
    }
    var list = ranked(tokens).slice(0, 8);
    if (!list.length) {
      hideSuggest();
      return;
    }
    if (suggestIndex >= list.length) suggestIndex = list.length - 1;
    suggest.hidden = false;
    q.setAttribute("aria-expanded", "true");
    suggest.innerHTML = list.map(function (map, i) {
      return '<button type="button" role="option" data-id="' + esc(map.id) + '"' + (i === suggestIndex ? ' aria-selected="true"' : "") + ">" + esc(map.zh) + " · " + esc(map.en) + "</button>";
    }).join("");
  }
  function openSuggest(index) {
    var buttons = suggest.querySelectorAll("button");
    if (!buttons.length) return;
    var idx = index >= 0 ? index : 0;
    if (!buttons[idx]) idx = 0;
    location.hash = "#/map/" + encodeURIComponent(buttons[idx].getAttribute("data-id"));
    hideSuggest();
  }

  function sentences(line) {
    var bits = String(line).split("。");
    var out = [];
    for (var i = 0; i < bits.length; i++) {
      var s = bits[i].trim();
      if (s) out.push(s + "。");
    }
    return out;
  }
  function bucket(line) {
    if (line.indexOf("电机") !== -1) return "gen";
    if (line.indexOf("地下室") !== -1) return "basement";
    if (line.indexOf("地窖") !== -1) return "hatch";
    if (line.indexOf("图腾") !== -1) return "totem";
    if (line.indexOf("钩") !== -1) return "hook";
    if (line.indexOf("大门") !== -1 || line.indexOf("出口") !== -1) return "gate";
    if (line.indexOf("窗") !== -1) return "window";
    if (line.indexOf("板") !== -1) return "pallet";
    return "landmark";
  }
  function defaultLine(map, cat) {
    var indoor = map.kind === "indoor";
    if (cat === "gen") {
      var lead = map.status === "2v8" ? "这张只在 2v8，电机数量和排位不一样。" : "";
      return lead + (indoor
        ? "电机在房间里，每局仍会换。同一层角落如果挤着好几台，先做完一台或换远的。"
        : "除了写明固定的那几台，电机每局换地方。靠近能听到嗡嗡声，有人修时灯会亮。");
    }
    if (cat === "pallet") return indoor
      ? "板在走廊和房间门口，比室外固定，但仍有变体。要记某一局的安全板，用打标点在图上。"
      : "主楼和小白房之间的板区每局重拼。长墙、短墙、LT 墙、四合院见认路速成。";
    if (cat === "window") return indoor
      ? "进单门房间前先看有没有窗。没有窗的小房间就是死胡同。"
      : "窗在墙的缺口上。追之前看这面墙有没有窗。";
    if (cat === "hatch") return indoor
      ? "室内图不要按室外小白房去找地窖。这页没写死的位置，就别猜一个点。"
      : "地窖是地上的金属翻盖。优先翻主楼、小白房和墙边。被追时不要专门去找。";
    if (cat === "totem") return "五根图腾每局换位置。亮着的才有效果。";
    if (cat === "hook") return indoor
      ? "钩子在走廊和房间外。室内没有室外那种小白房钩组，除非下面写了地下室。"
      : "钩子散在全图。要把人挂进地下室，比挂在外面难救。";
    if (cat === "basement") return indoor
      ? "这张是室内图。数据里没写地下室入口，就不要按主楼或小白房去找。"
      : "地下室入口多半在主楼或小白房，不是每局都在同一栋。";
    if (cat === "gate") return indoor
      ? "出口在建筑边缘，通电后找发亮的开关，样子不是室外铁门。"
      : "两扇大门在外圈，通常隔得比较开。通电后开关会亮。";
    return indoor
      ? "用房间名字认路，不要只记左转右转。"
      : "先认主楼和小白房，再用时钟数字跟队友对方向。标准报点图的 12 点在画面上中。";
  }
  function guideHTML(map) {
    var groups = {};
    CATS.forEach(function (cat) { groups[cat.id] = []; });
    (map.pins || []).forEach(function (line) {
      sentences(line).forEach(function (bit) { groups[bucket(bit)].push(bit); });
    });
    var hasVariant = map.views.some(function (v) { return v.variant && v.variant !== "I"; });
    return CATS.map(function (cat) {
      var lines = groups[cat.id];
      var parts = [];
      var extra = EXTRA[map.id] && EXTRA[map.id][cat.id];
      if (extra && lines.join("").indexOf(extra.slice(0, 4)) === -1) parts.push(extra);
      parts.push(defaultLine(map, cat.id));
      lines.forEach(function (line) { parts.push(line); });
      if (cat.id === "landmark" && hasVariant) parts.push("这张图有变种，主楼和小白房位置不一样。用上面的变种切换对过再报点。");
      var body = parts.map(function (part) { return "<p>" + esc(part) + "</p>"; }).join("");
      return '<article class="layer-card" data-cat="' + cat.id + '"><h3><i class="swatch" data-cat="' + cat.id + '"></i>' + esc(cat.label) + "</h3>" + body + "</article>";
    }).join("");
  }

  function notesForMap(id) {
    var list = store.notes[id];
    return Array.isArray(list) ? list : [];
  }
  function notesForView() {
    if (!current) return [];
    var key = viewKey(current.views[viewIndex]);
    return notesForMap(current.id).filter(function (note) { return note.key === key; });
  }
  function findNote(id) {
    var list = current ? notesForMap(current.id) : [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function countAllNotes() {
    var n = 0;
    Object.keys(store.notes).forEach(function (id) {
      if (Array.isArray(store.notes[id])) n += store.notes[id].length;
    });
    return n;
  }
  function sanitizeStore(raw) {
    var next = { v: 2, fav: {}, mark: {}, notes: {} };
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("bad");
    if (raw.fav && typeof raw.fav === "object") {
      Object.keys(raw.fav).forEach(function (id) {
        if (mapById(id) && raw.fav[id]) next.fav[id] = true;
      });
    }
    if (raw.mark && typeof raw.mark === "object") {
      Object.keys(raw.mark).forEach(function (id) {
        if (!mapById(id)) return;
        if (raw.mark[id] === "ok" || raw.mark[id] === "lost") next.mark[id] = raw.mark[id];
      });
    }
    if (raw.notes && typeof raw.notes === "object") {
      Object.keys(raw.notes).forEach(function (id) {
        if (!mapById(id) || !Array.isArray(raw.notes[id])) return;
        next.notes[id] = raw.notes[id].slice(0, 400).map(function (note) {
          if (!note || typeof note !== "object") return null;
          var x = Number(note.x);
          var y = Number(note.y);
          if (!isFinite(x) || !isFinite(y)) return null;
          if (x > 1 && x <= 100) x = x / 100;
          if (y > 1 && y <= 100) y = y / 100;
          if (x < 0 || y < 0 || x > 1 || y > 1) return null;
          if (!knownCat(note.cat)) return null;
          var key = String(note.key || "");
          var nid = String(note.id || "");
          if (!key || key.length > 400 || !nid || nid.length > 40) return null;
          return {
            id: nid,
            key: key,
            x: Math.round(x * 10000) / 10000,
            y: Math.round(y * 10000) / 10000,
            cat: note.cat,
            text: String(note.text || "").slice(0, 200)
          };
        }).filter(Boolean);
      });
    }
    return next;
  }

  function writeTransform() {
    var world = document.getElementById("world");
    if (!world) return;
    world.style.transform = "translate3d(" + panX + "px," + panY + "px,0) scale(" + scale + ")";
    world.style.setProperty("--inv", String(scale ? 1 / scale : 1));
    updateMini();
  }
  function applyTransform() {
    if (rafId) return;
    rafId = requestAnimationFrame(function () {
      rafId = 0;
      writeTransform();
    });
  }
  function fit() {
    var stage = document.getElementById("stage");
    var img = document.getElementById("shot");
    var world = document.getElementById("world");
    if (!stage || !img || !world || !img.naturalWidth) return;
    world.style.width = img.naturalWidth + "px";
    world.style.height = img.naturalHeight + "px";
    var sw = stage.clientWidth;
    var sh = stage.clientHeight;
    scale = Math.min(sw / img.naturalWidth, sh / img.naturalHeight);
    panX = (sw - img.naturalWidth * scale) / 2;
    panY = (sh - img.naturalHeight * scale) / 2;
    viewDirty = false;
    lastSW = sw;
    lastSH = sh;
    world.style.visibility = "visible";
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    writeTransform();
  }
  function zoomAt(mx, my, next) {
    next = Math.min(8, Math.max(0.2, next));
    var k = next / scale;
    panX = mx - k * (mx - panX);
    panY = my - k * (my - panY);
    scale = next;
    viewDirty = true;
    applyTransform();
  }
  function resizeViewer() {
    var stage = document.getElementById("stage");
    var img = document.getElementById("shot");
    if (!stage || !img || !img.naturalWidth) return;
    if (!viewDirty || !lastSW || !lastSH) {
      fit();
      return;
    }
    var cx = (lastSW / 2 - panX) / scale;
    var cy = (lastSH / 2 - panY) / scale;
    panX = stage.clientWidth / 2 - cx * scale;
    panY = stage.clientHeight / 2 - cy * scale;
    lastSW = stage.clientWidth;
    lastSH = stage.clientHeight;
    applyTransform();
  }
  function updateMini() {
    var box = document.getElementById("mini-box");
    var mini = document.getElementById("mini");
    var img = document.getElementById("shot");
    var stage = document.getElementById("stage");
    if (!box || !mini || !img || !stage || !img.naturalWidth || !scale) return;
    var mw = mini.clientWidth;
    var mh = mini.clientHeight;
    var ms = Math.min(mw / img.naturalWidth, mh / img.naturalHeight);
    var ox = (mw - img.naturalWidth * ms) / 2;
    var oy = (mh - img.naturalHeight * ms) / 2;
    var x0 = Math.max(0, (0 - panX) / scale);
    var y0 = Math.max(0, (0 - panY) / scale);
    var x1 = Math.min(img.naturalWidth, (stage.clientWidth - panX) / scale);
    var y1 = Math.min(img.naturalHeight, (stage.clientHeight - panY) / scale);
    box.style.left = (ox + x0 * ms) + "px";
    box.style.top = (oy + y0 * ms) + "px";
    box.style.width = Math.max(8, (x1 - x0) * ms) + "px";
    box.style.height = Math.max(8, (y1 - y0) * ms) + "px";
  }
  function miniPan(clientX, clientY) {
    var mini = document.getElementById("mini");
    var img = document.getElementById("shot");
    var stage = document.getElementById("stage");
    if (!mini || !img || !img.naturalWidth || !stage) return;
    var rect = mini.getBoundingClientRect();
    var mw = mini.clientWidth;
    var mh = mini.clientHeight;
    var ms = Math.min(mw / img.naturalWidth, mh / img.naturalHeight);
    var ox = (mw - img.naturalWidth * ms) / 2;
    var oy = (mh - img.naturalHeight * ms) / 2;
    var ix = (clientX - rect.left - ox) / ms;
    var iy = (clientY - rect.top - oy) / ms;
    panX = stage.clientWidth / 2 - ix * scale;
    panY = stage.clientHeight / 2 - iy * scale;
    viewDirty = true;
    lastSW = stage.clientWidth;
    lastSH = stage.clientHeight;
    applyTransform();
  }
  function eventToFrac(e) {
    var world = document.getElementById("world");
    if (!world) return null;
    var rect = world.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    var x = (e.clientX - rect.left) / rect.width;
    var y = (e.clientY - rect.top) / rect.height;
    if (x < 0 || y < 0 || x > 1 || y > 1) return null;
    return { x: x, y: y };
  }
  function pinchDistance() {
    var pts = Array.from(pointers.values());
    var dx = pts[0].x - pts[1].x;
    var dy = pts[0].y - pts[1].y;
    return Math.sqrt(dx * dx + dy * dy) || 1;
  }
  function clearGesture() {
    pointers.clear();
    drag = null;
    pinch = null;
    gesture = null;
  }

  function modeOf(v) {
    if (v.set === "standard") return "standard";
    if (v.set === "iso") return "iso";
    return "g:" + v.g;
  }
  function viewModes(views) {
    var modes = [];
    function add(id, label) {
      if (!modes.some(function (m) { return m.id === id; }) && views.some(function (v) { return modeOf(v) === id; })) {
        modes.push({ id: id, label: label });
      }
    }
    add("standard", "2026 标准报点图（12点钟通用标准）");
    add("iso", "等距立体图（SamoelColt 直观认建筑）");
    views.forEach(function (v) {
      if (v.set === "standard" || v.set === "iso") return;
      add(modeOf(v), v.g);
    });
    return modes;
  }
  function sourceLine(v) {
    var variantBit = v.variant && v.variant !== "I" ? "变种 " + v.variant + "。" : (v.variant ? "变种 I。" : "");
    if (v.set === "standard") return "当前显示：2026 标准报点图 · hens333.com/callouts · 2026-12-13。" + variantBit;
    if (v.set === "iso") return "当前显示：等距立体图 · SamoelColt · 2025-09-27。" + variantBit;
    if (v.set === "plan") return "当前显示：" + v.g + " · 官方 Wiki。";
    return "当前显示：" + v.g + "。";
  }
  function initialIndex(map) {
    var pref = "standard";
    try { pref = localStorage.getItem("dbd-view-mode") || "standard"; } catch (e) { pref = "standard"; }
    var idx = -1;
    for (var i = 0; i < map.views.length; i++) {
      if (map.views[i].set === pref) { idx = i; break; }
    }
    if (idx < 0) {
      for (var j = 0; j < map.views.length; j++) {
        if (map.views[j].set === "standard" || map.views[j].set === "iso") { idx = j; break; }
      }
    }
    return idx < 0 ? 0 : idx;
  }
  function paintCompass(v) {
    var compass = document.getElementById("compass");
    var btn = document.getElementById("compass-btn");
    if (!compass || !btn) return;
    var standard = v.set === "standard";
    btn.hidden = !standard;
    var stored = "0";
    try { stored = localStorage.getItem("dbd-compass") || "0"; } catch (e) { stored = "0"; }
    var on = standard && stored === "1";
    compass.hidden = !on;
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  }
  function syncLayers() {
    var focus = role === "all" ? null : FOCUS[role];
    var counts = {};
    notesForView().forEach(function (note) { counts[note.cat] = (counts[note.cat] || 0) + 1; });
    document.querySelectorAll("#layers button").forEach(function (btn) {
      var cat = btn.getAttribute("data-layer");
      btn.setAttribute("aria-pressed", layerOn[cat] ? "true" : "false");
      btn.innerHTML = '<i class="swatch" data-cat="' + cat + '"></i>' + esc(catLabel(cat)) + (counts[cat] ? " " + counts[cat] : "");
    });
    document.querySelectorAll("#roles button").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-role") === role ? "true" : "false");
    });
    document.querySelectorAll(".layer-card").forEach(function (card) {
      var cat = card.getAttribute("data-cat");
      card.hidden = !layerOn[cat];
      card.classList.toggle("hot", !!(focus && focus[cat] && layerOn[cat]));
    });
    document.querySelectorAll(".pin").forEach(function (pin) {
      var cat = pin.getAttribute("data-cat");
      pin.hidden = !layerOn[cat];
      pin.classList.toggle("hot", !!(focus && focus[cat] && layerOn[cat]));
    });
  }
  function applyRole(name) {
    if (name !== "all" && !ROLE_ON[name]) name = "all";
    role = name;
    try { localStorage.setItem("dbd-role", role); } catch (e) {}
    CATS.forEach(function (cat) {
      layerOn[cat.id] = role === "all" ? true : !!ROLE_ON[role][cat.id];
    });
    syncLayers();
  }
  function safeFocus(el) {
    if (!el) return;
    try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
  }
  function resetClearConfirm() {
    if (clearConfirmTimer) {
      clearTimeout(clearConfirmTimer);
      clearConfirmTimer = 0;
    }
    var btn = document.getElementById("clear-pins");
    if (btn) {
      btn.classList.remove("danger-confirm");
      btn.removeAttribute("data-confirm");
      btn.textContent = "清空此视图标记";
    }
  }
  function refreshPins(focusSelected) {
    var box = document.getElementById("pins");
    var list = document.getElementById("pin-list");
    var clearBtn = document.getElementById("clear-pins");
    if (!box || !list || !current) return;
    resetClearConfirm();
    var notes = notesForView();
    if (selectedPin && !notes.some(function (note) { return note.id === selectedPin; })) selectedPin = "";
    box.innerHTML = "";
    notes.forEach(function (note) {
      if (!layerOn[note.cat]) return;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pin" + (note.id === selectedPin ? " on" : "");
      btn.setAttribute("data-cat", note.cat);
      btn.setAttribute("data-id", note.id);
      btn.style.left = (note.x * 100) + "%";
      btn.style.top = (note.y * 100) + "%";
      btn.setAttribute("aria-label", catLabel(note.cat) + (note.text ? " " + note.text : ""));
      var tag = document.createElement("span");
      tag.textContent = note.text || catLabel(note.cat);
      btn.appendChild(tag);
      box.appendChild(btn);
    });
    if (clearBtn) clearBtn.hidden = !notes.length;
    if (!notes.length) {
      list.innerHTML = '<p class="meta">这张视图还没有标记。点地图下方「打标」后在图上点击即可添加。</p>';
    } else {
      list.innerHTML = notes.map(function (note) {
        return '<div class="pin-row' + (note.id === selectedPin ? " on" : "") + '" data-row="' + esc(note.id) + '">' +
          '<i class="swatch" data-cat="' + esc(note.cat) + '"></i>' +
          '<input type="text" maxlength="200" data-note="' + esc(note.id) + '" value="' + esc(note.text) + '" placeholder="' + esc(catLabel(note.cat)) + '（可填备注）" aria-label="' + esc(catLabel(note.cat)) + '标记">' +
          '<button type="button" data-del="' + esc(note.id) + '">删除</button></div>';
      }).join("");
      list.querySelectorAll("input").forEach(function (input) {
        input.addEventListener("focus", function () {
          selectPin(input.getAttribute("data-note"));
        });
        input.addEventListener("input", function () {
          var note = findNote(input.getAttribute("data-note"));
          if (!note) return;
          note.text = input.value.slice(0, 200);
          saveStore();
          var span = document.querySelector('.pin[data-id="' + note.id + '"] span');
          var pin = document.querySelector('.pin[data-id="' + note.id + '"]');
          if (span) span.textContent = note.text || catLabel(note.cat);
          if (pin) pin.setAttribute("aria-label", catLabel(note.cat) + (note.text ? " " + note.text : ""));
        });
      });
      list.querySelectorAll("[data-del]").forEach(function (btn) {
        btn.addEventListener("click", function () { deletePin(btn.getAttribute("data-del")); });
      });
    }
    syncLayers();
    if (focusSelected && selectedPin) {
      var selected = list.querySelector('[data-note="' + selectedPin + '"]');
      if (selected) safeFocus(selected);
    }
  }
  function selectPin(id) {
    selectedPin = id;
    document.querySelectorAll(".pin").forEach(function (pin) {
      pin.classList.toggle("on", pin.getAttribute("data-id") === id);
    });
    document.querySelectorAll(".pin-row").forEach(function (row) {
      row.classList.toggle("on", row.getAttribute("data-row") === id);
    });
  }
  function deletePin(id) {
    if (!current) return;
    store.notes[current.id] = notesForMap(current.id).filter(function (note) { return note.id !== id; });
    if (!store.notes[current.id].length) delete store.notes[current.id];
    if (selectedPin === id) selectedPin = "";
    saveStore();
    refreshPins(false);
  }
  function syncPinCatButtons() {
    var box = document.getElementById("pin-cats");
    if (!box) return;
    box.querySelectorAll("button").forEach(function (btn) {
      var on = btn.getAttribute("data-pin-cat") === pinCat;
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  function setPinCat(cat) {
    if (!knownCat(cat)) cat = "pallet";
    pinCat = cat;
    syncPinCatButtons();
    updatePinHint();
  }
  function addPin(point) {
    if (!current || !point) return;
    var cat = knownCat(pinCat) ? pinCat : "pallet";
    var note = {
      id: Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36),
      key: viewKey(current.views[viewIndex]),
      x: Math.round(point.x * 10000) / 10000,
      y: Math.round(point.y * 10000) / 10000,
      cat: cat,
      text: ""
    };
    if (!store.notes[current.id]) store.notes[current.id] = [];
    store.notes[current.id].push(note);
    layerOn[cat] = true;
    selectedPin = note.id;
    saveStore();
    refreshPins(false);
  }
  function updatePinHint() {
    var hint = document.getElementById("pin-hint");
    var tools = document.getElementById("pin-tools");
    if (tools) tools.hidden = false;
    if (!hint) return;
    if (!pinMode) {
      hint.textContent = "当前要标的类型是「" + catLabel(pinCat) + "」。点「打标」后再点地图。换类型点下面彩色按钮，不要点上面那排显示开关。";
      hint.hidden = false;
      return;
    }
    hint.textContent = "打标中：点地图放置「" + catLabel(pinCat) + "」。想换发电机/窗/钩子等，先点下面类型按钮。拖动可微调，Delete 删除，Esc 退出。";
    hint.hidden = false;
  }
  function setPinMode(on) {
    pinMode = on;
    var stage = document.getElementById("stage");
    var btn = document.getElementById("pin-mode");
    if (stage) stage.classList.toggle("marking", on);
    if (btn) {
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.textContent = on ? "退出打标" : "打标";
    }
    syncPinCatButtons();
    updatePinHint();
  }
  function toggleFocusMode(force) {
    var next = typeof force === "boolean" ? force : !document.body.classList.contains("is-focus");
    document.body.classList.toggle("is-focus", next);
    var btn = document.getElementById("focus-btn");
    if (btn) {
      btn.setAttribute("aria-pressed", next ? "true" : "false");
      btn.textContent = next ? "退出专注" : "专注看图";
    }
    syncHead();
    resizeViewer();
  }

  function showView() {
    var views = current.views;
    var v = views[viewIndex];
    var img = document.getElementById("shot");
    var note = document.getElementById("imgnote");
    var credit = document.getElementById("credit");
    var miniShot = document.getElementById("mini-shot");
    img.alt = current.zh + " " + v.t;
    note.textContent = v.note || "";
    credit.textContent = sourceLine(v) + (DBD.credits[v.credit] ? " " + DBD.credits[v.credit] : "");
    if (miniShot) {
      miniShot.alt = "";
      if (miniShot.getAttribute("src") !== v.src) miniShot.src = v.src;
    }
    var mini = document.getElementById("mini");
    if (mini) mini.hidden = false;
    if (img.getAttribute("data-src") !== v.src) {
      img.setAttribute("data-src", v.src);
      img.src = v.src;
      if (img.complete && img.naturalWidth) fit();
    } else fit();
    var modes = viewModes(views);
    var active = modeOf(v);
    var gHtml = "";
    modes.forEach(function (mode) {
      var on = mode.id === active;
      gHtml += '<button type="button" data-mode="' + esc(mode.id) + '"' + (on ? ' aria-pressed="true"' : "") + ">" + esc(mode.label) + "</button>";
    });
    document.getElementById("groups").innerHTML = gHtml;
    var variant = v.variant || "I";
    var variantNames = [];
    views.forEach(function (item) {
      if (modeOf(item) !== active) return;
      var name = item.variant || "I";
      if (variantNames.indexOf(name) === -1) variantNames.push(name);
    });
    variantNames.sort(function (a, b) {
      return ["I", "II", "III"].indexOf(a) - ["I", "II", "III"].indexOf(b);
    });
    var vHtml = "";
    if (variantNames.length > 1) {
      variantNames.forEach(function (name) {
        vHtml += '<button type="button" data-variant="' + esc(name) + '"' + (name === variant ? ' aria-pressed="true"' : "") + ">变种 " + esc(name) + "</button>";
      });
    }
    document.getElementById("variants").innerHTML = vHtml;
    var floors = views.filter(function (item) {
      return modeOf(item) === active && (item.variant || "I") === variant;
    });
    var fHtml = "";
    if (floors.length > 1) {
      floors.forEach(function (item) {
        var idx = views.indexOf(item);
        fHtml += '<button type="button" data-view="' + idx + '"' + (idx === viewIndex ? ' aria-pressed="true"' : "") + ">" + esc(item.t) + "</button>";
      });
    }
    document.getElementById("floors").innerHTML = fHtml;
    document.getElementById("groups").querySelectorAll("button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-mode");
        if (id === "standard" || id === "iso") {
          try { localStorage.setItem("dbd-view-mode", id); } catch (e) {}
        }
        var keep = v.variant || "I";
        if (id === active && (v.variant || "I") === keep) return;
        var fallback = -1;
        for (var i = 0; i < views.length; i++) {
          if (modeOf(views[i]) !== id) continue;
          if (fallback < 0) fallback = i;
          if ((views[i].variant || "I") === keep) { viewIndex = i; showView(); return; }
        }
        if (fallback >= 0) { viewIndex = fallback; showView(); }
      });
    });
    document.getElementById("variants").querySelectorAll("button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var name = btn.getAttribute("data-variant");
        if (name === (v.variant || "I")) return;
        var floorName = v.t;
        var fallback = -1;
        for (var i = 0; i < views.length; i++) {
          if (modeOf(views[i]) !== active || (views[i].variant || "I") !== name) continue;
          if (fallback < 0) fallback = i;
          if (views[i].t === floorName) { viewIndex = i; showView(); return; }
        }
        if (fallback >= 0) { viewIndex = fallback; showView(); }
      });
    });
    document.getElementById("floors").querySelectorAll("button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var next = Number(btn.getAttribute("data-view"));
        if (next === viewIndex) return;
        viewIndex = next;
        showView();
      });
    });
    paintCompass(v);
    refreshPins();
  }

  function showDetail(map) {
    current = map;
    viewIndex = initialIndex(map);
    selectedPin = "";
    pinMode = false;
    clearGesture();
    closePopovers();
    setPageMode("detail");
    viewDirty = false;
    if (tacticsRoot) tacticsRoot.hidden = true;
    basics.hidden = true;
    browser.hidden = false;
    setNav("maps");
    hideSuggest();
    window.scrollTo(0, 0);
    var realm = realmOf(map);
    var from = map.zhFrom === "wiki" ? "中文来自 Wiki" : "中文是玩家常用叫法";
    var roleHtml = '<button type="button" data-role="all">全部</button><button type="button" data-role="survivor">逃生者视角</button><button type="button" data-role="killer">杀手视角</button>';
    var layerHtml = CATS.map(function (cat) {
      return '<button type="button" data-layer="' + cat.id + '" data-cat="' + cat.id + '"><i class="swatch" data-cat="' + cat.id + '"></i>' + esc(cat.label) + "</button>";
    }).join("");
    var pinCatHtml = CATS.map(function (cat) {
      return '<button type="button" data-pin-cat="' + cat.id + '" data-cat="' + cat.id + '"><i class="swatch" data-cat="' + cat.id + '"></i>' + esc(cat.label) + "</button>";
    }).join("");
    browser.innerHTML =
      '<div class="detail"><div class="viewer">' +
      '<div class="tabs" id="groups"></div><div class="tabs" id="variants"></div><div class="tabs" id="floors"></div>' +
      '<div class="roles" id="roles">' + roleHtml + '</div>' +
      '<div class="layers" id="layers">' + layerHtml + "</div>" +
      '<p class="meta">上面那一排是显示/隐藏。自己打点：先选下面的类型，再点「打标」，最后点地图。</p>' +
      '<p class="pin-hint" id="pin-hint"></p>' +
      '<div class="pin-tools" id="pin-tools"><p class="meta">标记类型（不是上面的显示开关）</p><div class="layers" id="pin-cats">' + pinCatHtml + "</div></div>" +
      '<div class="stage" id="stage"><div id="world">' +
      '<img id="shot" alt="" draggable="false">' +
      '<div id="pins"></div>' +
      '<div id="compass" hidden>' +
      '<span class="compass-tick" style="left:50%;top:3%">12</span>' +
      '<span class="compass-tick" style="left:97%;top:50%">3</span>' +
      '<span class="compass-tick" style="left:50%;top:97%">6</span>' +
      '<span class="compass-tick" style="left:3%;top:50%">9</span>' +
      "</div></div>" +
      '<div class="mini" id="mini"><img id="mini-shot" alt="" draggable="false"><div id="mini-box"></div></div></div>' +
      '<div class="viewer-bar"><button type="button" id="zin">放大</button><button type="button" id="zout">缩小</button><button type="button" id="zreset">复位</button>' +
      '<button type="button" id="focus-btn" aria-pressed="false" title="快捷键 F">专注看图</button>' +
      '<button type="button" id="pin-mode" aria-pressed="false">打标</button>' +
      '<button type="button" id="compass-btn">12点刻度</button></div>' +
      '<p id="imgnote"></p><p class="meta" id="credit"></p></div>' +
      '<div class="side"><p><button type="button" id="back">返回</button></p>' +
      '<p class="meta">' + esc(realm.zh) + " · " + esc(statusText(map)) + " · " + from + "</p>" +
      "<h2>" + esc(map.zh) + '</h2><p class="meta">' + esc(map.en) + "</p>" +
      '<div class="card-actions" id="detail-acts"></div>' +
      "<section><h2>分层</h2><div id=\"layer-cards\">" + guideHTML(map) + "</div></section>" +
      '<section><h2>我的标记</h2><div id="pin-list"></div><p><button type="button" id="clear-pins" hidden>清空此视图标记</button></p></section>' +
      "<section><h2>3 秒认图</h2><ul>" + map.spot.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul></section>" +
      "<section><h2>必知</h2><ul>" + map.warn.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul></section>" +
      "<section><h2>祭品</h2><p>" + esc(offeringLine(map)) + "</p></section></div></div>";
    paintDetailActs();
    applyRole(role);
    setPinMode(false);
    document.getElementById("back").addEventListener("click", function () { location.hash = "#/"; });
    document.getElementById("roles").addEventListener("click", function (e) {
      var btn = e.target.closest("button");
      if (!btn) return;
      applyRole(btn.getAttribute("data-role"));
    });
    document.getElementById("layers").addEventListener("click", function (e) {
      var btn = e.target.closest("button");
      if (!btn) return;
      var cat = btn.getAttribute("data-layer");
      layerOn[cat] = !layerOn[cat];
      refreshPins(false);
    });
    document.getElementById("pin-cats").addEventListener("click", function (e) {
      var btn = e.target.closest("button");
      if (!btn) return;
      setPinCat(btn.getAttribute("data-pin-cat"));
    });
    document.getElementById("zin").addEventListener("click", function () {
      var stage = document.getElementById("stage");
      zoomAt(stage.clientWidth / 2, stage.clientHeight / 2, scale * 1.25);
    });
    document.getElementById("zout").addEventListener("click", function () {
      var stage = document.getElementById("stage");
      zoomAt(stage.clientWidth / 2, stage.clientHeight / 2, scale / 1.25);
    });
    document.getElementById("zreset").addEventListener("click", fit);
    document.getElementById("focus-btn").addEventListener("click", function () { toggleFocusMode(); });
    document.getElementById("pin-mode").addEventListener("click", function () { setPinMode(!pinMode); });
    document.getElementById("compass-btn").addEventListener("click", function () {
      var on = document.getElementById("compass-btn").getAttribute("aria-pressed") !== "true";
      try { localStorage.setItem("dbd-compass", on ? "1" : "0"); } catch (e) {}
      paintCompass(current.views[viewIndex]);
    });
    document.getElementById("clear-pins").addEventListener("click", function () {
      var btn = document.getElementById("clear-pins");
      if (btn.getAttribute("data-confirm") !== "1") {
        btn.setAttribute("data-confirm", "1");
        btn.classList.add("danger-confirm");
        btn.textContent = "再点一次确认清空";
        clearConfirmTimer = setTimeout(resetClearConfirm, 3000);
        return;
      }
      resetClearConfirm();
      var key = viewKey(current.views[viewIndex]);
      var left = notesForMap(current.id).filter(function (note) { return note.key !== key; });
      if (left.length) store.notes[current.id] = left;
      else delete store.notes[current.id];
      selectedPin = "";
      saveStore();
      refreshPins(false);
    });
    var stage = document.getElementById("stage");
    var img = document.getElementById("shot");
    var pins = document.getElementById("pins");
    img.addEventListener("load", fit);
    img.addEventListener("error", function () {
      document.getElementById("imgnote").textContent = "这张图没有加载出来。确认 assets 文件夹还在，并且页面和图片在同一个目录里。";
      var mini = document.getElementById("mini");
      if (mini) mini.hidden = true;
    });
    stage.addEventListener("wheel", function (e) {
      e.preventDefault();
      var rect = stage.getBoundingClientRect();
      if (!e.ctrlKey && Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        panX -= e.deltaX;
        panY -= e.deltaY;
        viewDirty = true;
        lastSW = stage.clientWidth;
        lastSH = stage.clientHeight;
        applyTransform();
        return;
      }
      var dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 16;
      else if (e.deltaMode === 2) dy *= rect.height;
      var factor = Math.exp(-dy * 0.0016);
      factor = Math.min(1.25, Math.max(0.8, factor));
      zoomAt(e.clientX - rect.left, e.clientY - rect.top, scale * factor);
    }, { passive: false });
    stage.addEventListener("dblclick", function (e) {
      if (e.target.closest(".pin") || e.target.closest(".mini")) return;
      fit();
    });
    stage.addEventListener("pointerdown", function (e) {
      if (e.target.closest(".pin") || e.target.closest(".mini")) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      gesture = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: pointers.size > 1 };
      if (pointers.size === 1) {
        drag = { x: e.clientX, y: e.clientY, panX: panX, panY: panY };
        stage.classList.add("is-drag");
      }
      if (pointers.size === 2) {
        pinch = { dist: pinchDistance(), scale: scale };
        gesture.moved = true;
      }
    });
    stage.addEventListener("pointermove", function (e) {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (gesture && gesture.id === e.pointerId) {
        if (Math.abs(e.clientX - gesture.x) + Math.abs(e.clientY - gesture.y) > 6) gesture.moved = true;
      }
      if (pointers.size === 2 && pinch) {
        var dist = pinchDistance();
        var rect = stage.getBoundingClientRect();
        var pts = Array.from(pointers.values());
        var mx = ((pts[0].x + pts[1].x) / 2) - rect.left;
        var my = ((pts[0].y + pts[1].y) / 2) - rect.top;
        zoomAt(mx, my, pinch.scale * (dist / pinch.dist));
      } else if (pointers.size === 1 && drag) {
        panX = drag.panX + (e.clientX - drag.x);
        panY = drag.panY + (e.clientY - drag.y);
        viewDirty = true;
        lastSW = stage.clientWidth;
        lastSH = stage.clientHeight;
        applyTransform();
      }
    });
    stage.addEventListener("pointerup", endPointer);
    stage.addEventListener("pointercancel", endPointer);
    pins.addEventListener("pointerdown", function (e) {
      var btn = e.target.closest(".pin");
      if (!btn) return;
      e.stopPropagation();
      e.preventDefault();
      var id = btn.getAttribute("data-id");
      var note = findNote(id);
      if (!note) return;
      selectPin(id);
      var start = eventToFrac(e);
      if (!start) return;
      var origX = note.x;
      var origY = note.y;
      var moved = false;
      function move(ev) {
        if (ev.pointerId !== e.pointerId) return;
        var point = eventToFrac(ev);
        if (!point) return;
        var nx = clamp01(origX + (point.x - start.x));
        var ny = clamp01(origY + (point.y - start.y));
        if (Math.abs(nx - origX) + Math.abs(ny - origY) > 0.002) moved = true;
        note.x = nx;
        note.y = ny;
        btn.style.left = (nx * 100) + "%";
        btn.style.top = (ny * 100) + "%";
      }
      function up(ev) {
        if (ev.pointerId !== e.pointerId) return;
        document.removeEventListener("pointermove", move);
        document.removeEventListener("pointerup", up);
        document.removeEventListener("pointercancel", up);
        if (moved) {
          note.x = Math.round(note.x * 10000) / 10000;
          note.y = Math.round(note.y * 10000) / 10000;
          saveStore();
        }
      }
      try { btn.setPointerCapture(e.pointerId); } catch (err) {}
      document.addEventListener("pointermove", move);
      document.addEventListener("pointerup", up);
      document.addEventListener("pointercancel", up);
    });
    var mini = document.getElementById("mini");
    mini.addEventListener("pointerdown", function (e) {
      e.stopPropagation();
      e.preventDefault();
      miniPan(e.clientX, e.clientY);
      function move(ev) {
        if (ev.pointerId !== e.pointerId) return;
        miniPan(ev.clientX, ev.clientY);
      }
      function up(ev) {
        if (ev.pointerId !== e.pointerId) return;
        mini.removeEventListener("pointermove", move);
        mini.removeEventListener("pointerup", up);
        mini.removeEventListener("pointercancel", up);
      }
      try { mini.setPointerCapture(e.pointerId); } catch (err) {}
      mini.addEventListener("pointermove", move);
      mini.addEventListener("pointerup", up);
      mini.addEventListener("pointercancel", up);
    });
    showView();
    syncHead();
  }
  function endPointer(e) {
    var g = gesture;
    var wasClick = g && g.id === e.pointerId && !g.moved;
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
    if (pointers.size === 0) {
      drag = null;
      var stage = document.getElementById("stage");
      if (stage) stage.classList.remove("is-drag");
    } else if (pointers.size === 1) {
      var p = Array.from(pointers.values())[0];
      drag = { x: p.x, y: p.y, panX: panX, panY: panY };
    }
    if (wasClick && pinMode && pointers.size === 0) addPin(eventToFrac(e));
    if (g && g.id === e.pointerId) gesture = null;
  }

  function paintDetailActs() {
    var box = document.getElementById("detail-acts");
    if (!box || !current) return;
    var mark = store.mark[current.id];
    box.innerHTML =
      '<button type="button" data-act="fav">' + (store.fav[current.id] ? "取消收藏" : "收藏") + "</button>" +
      '<button type="button" data-act="ok"' + (mark === "ok" ? ' aria-pressed="true"' : "") + ">已认熟</button>" +
      '<button type="button" data-act="lost"' + (mark === "lost" ? ' aria-pressed="true"' : "") + ">易迷路</button>";
    box.querySelectorAll("button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var act = btn.getAttribute("data-act");
        var id = current.id;
        if (act === "fav") {
          if (store.fav[id]) delete store.fav[id];
          else store.fav[id] = true;
        } else {
          store.mark[id] = store.mark[id] === act ? "" : act;
          if (!store.mark[id]) delete store.mark[id];
        }
        saveStore();
        paintDetailActs();
        updateFilterCounts();
        updateProgress();
      });
    });
  }
  function refreshAfterStore() {
    var h = location.hash || "#/";
    if (current && document.getElementById("pin-list")) {
      paintDetailActs();
      refreshPins();
    } else if (h.indexOf("#/roster") === 0 || h.indexOf("#/roulette") === 0 || h.indexOf("#/qte") === 0) {
      route();
    } else if (h.indexOf("#/basics") !== 0) {
      renderList();
    }
  }
  function paintData() {
    databox.innerHTML =
      "<p>收藏、认熟、地图标记、已拥有 DLC 与自建配装都在这台浏览器里。导入会覆盖当前浏览器里的数据。</p>" +
      '<p><button type="button" id="export-btn">导出备份</button> <button type="button" id="import-btn">导入备份</button></p>' +
      '<input id="import-file" type="file" accept="application/json,.json" hidden>' +
      '<p class="meta" id="data-status"></p>';
    document.getElementById("export-btn").addEventListener("click", function () {
      var payload = { v: store.v, fav: store.fav, mark: store.mark, notes: store.notes };
      if (window.DBD_TACTICS_UI && typeof window.DBD_TACTICS_UI.exportData === "function") {
        payload.tactics = window.DBD_TACTICS_UI.exportData();
      }
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "dbd-map-guide-backup.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      document.getElementById("data-status").textContent = "已导出。收藏 " + Object.keys(store.fav).length + " 张，标记 " + countAllNotes() + " 条。";
    });
    document.getElementById("import-btn").addEventListener("click", function () {
      document.getElementById("import-file").click();
    });
    document.getElementById("import-file").addEventListener("change", function () {
      var file = document.getElementById("import-file").files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var status = document.getElementById("data-status");
        try {
          var parsed = JSON.parse(String(reader.result || ""));
          store = sanitizeStore(parsed);
          saveStore();
          if (parsed && parsed.tactics && window.DBD_TACTICS_UI && typeof window.DBD_TACTICS_UI.importData === "function") {
            window.DBD_TACTICS_UI.importData(parsed.tactics);
          }
          if (status) status.textContent = "已导入。收藏 " + Object.keys(store.fav).length + " 张，标记 " + countAllNotes() + " 条。";
          refreshAfterStore();
        } catch (err) {
          if (status) status.textContent = "这个文件读不了。";
        }
        var input = document.getElementById("import-file");
        if (input) input.value = "";
      };
      reader.readAsText(file);
    });
  }

  function showBasics() {
    current = null;
    pinMode = false;
    clearGesture();
    closePopovers();
    setPageMode("basics");
    browser.hidden = true;
    if (tacticsRoot) tacticsRoot.hidden = true;
    basics.hidden = false;
    setNav("basics");
    hideSuggest();
    window.scrollTo(0, 0);
  }
  function showTactics(which) {
    current = null;
    pinMode = false;
    clearGesture();
    closePopovers();
    setPageMode("tactics");
    browser.hidden = true;
    basics.hidden = true;
    if (tacticsRoot) {
      tacticsRoot.hidden = false;
      if (window.DBD_TACTICS_UI && typeof window.DBD_TACTICS_UI.mount === "function") {
        window.DBD_TACTICS_UI.mount(which, tacticsRoot);
      } else {
        tacticsRoot.innerHTML = '<div class="tac-panel"><p>战术模块未加载。</p></div>';
      }
    }
    setNav(which);
    hideSuggest();
    window.scrollTo(0, 0);
  }
  function setNav(which) {
    var navMap = {
      maps: "goto-maps",
      roster: "goto-roster",
      roulette: "goto-roulette",
      qte: "goto-qte",
      basics: "goto-basics"
    };
    Object.keys(navMap).forEach(function (k) {
      var el = document.getElementById(navMap[k]);
      if (el) el.setAttribute("aria-pressed", which === k ? "true" : "false");
    });
  }
  function syncHead() {
    var header = document.querySelector("header");
    document.documentElement.style.setProperty("--head", header.offsetHeight + "px");
  }
  function route() {
    var fromDetail = !!current;
    var h = location.hash || "#/";
    if (h.indexOf("#/roster") === 0) showTactics("roster");
    else if (h.indexOf("#/roulette") === 0) showTactics("roulette");
    else if (h.indexOf("#/qte") === 0) showTactics("qte");
    else if (h.indexOf("#/basics") === 0) showBasics();
    else if (h.indexOf("#/map/") === 0) {
      var id = decodeURIComponent(h.slice(6));
      var map = mapById(id);
      if (map) showDetail(map);
      else renderList(fromDetail);
    } else renderList(fromDetail);
    syncHead();
  }

  q.addEventListener("input", function () {
    query = q.value;
    suggestIndex = -1;
    renderSuggest();
    var onList = location.hash.indexOf("#/map/") !== 0 && location.hash.indexOf("#/basics") !== 0;
    if (onList) renderList();
  });
  q.addEventListener("keydown", function (e) {
    var buttons = suggest.querySelectorAll("button");
    if (e.key === "ArrowDown" && buttons.length) {
      e.preventDefault();
      suggestIndex = Math.min(buttons.length - 1, suggestIndex + 1);
      renderSuggest();
    } else if (e.key === "ArrowUp" && buttons.length) {
      e.preventDefault();
      suggestIndex = Math.max(0, suggestIndex - 1);
      renderSuggest();
    } else if (e.key === "Enter") {
      if (!buttons.length) return;
      e.preventDefault();
      openSuggest(suggestIndex);
    } else if (e.key === "Escape") hideSuggest();
  });
  suggest.addEventListener("click", function (e) {
    var btn = e.target.closest("button");
    if (!btn) return;
    location.hash = "#/map/" + encodeURIComponent(btn.getAttribute("data-id"));
    hideSuggest();
  });
  document.addEventListener("pointerdown", function (e) {
    if (e.target.closest && e.target.closest(".search")) return;
    if (!suggest.hidden) hideSuggest();
  });
  document.getElementById("filters").addEventListener("click", function (e) {
    var btn = e.target.closest("button");
    if (!btn) return;
    filter = btn.getAttribute("data-filter");
    document.querySelectorAll("[data-filter]").forEach(function (b) {
      b.setAttribute("aria-pressed", b === btn ? "true" : "false");
    });
    if (location.hash.indexOf("#/map/") === 0 || location.hash.indexOf("#/basics") === 0) location.hash = "#/";
    else renderList();
  });
  document.getElementById("goto-maps").addEventListener("click", function () { location.hash = "#/"; });
  document.getElementById("goto-roster").addEventListener("click", function () { location.hash = "#/roster"; });
  document.getElementById("goto-roulette").addEventListener("click", function () { location.hash = "#/roulette"; });
  document.getElementById("goto-qte").addEventListener("click", function () { location.hash = "#/qte"; });
  document.getElementById("goto-basics").addEventListener("click", function () { location.hash = "#/basics"; });
  function renderLanBox(title, urls) {
    var html = "<p>" + esc(title) + "</p>";
    urls.forEach(function (url, idx) {
      html += '<div class="lan-row"><span class="lan-url">' + esc(url) + '</span>' +
        '<button type="button" data-copy="' + idx + '">复制地址</button></div>';
    });
    html += '<div id="qr"></div>';
    lanbox.innerHTML = html;
    lanbox.querySelectorAll("[data-copy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var text = urls[Number(btn.getAttribute("data-copy"))] || urls[0];
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            btn.textContent = "已复制";
            setTimeout(function () { btn.textContent = "复制地址"; }, 1800);
          }).catch(function () {});
        }
      });
    });
    if (typeof qrcode === "function" && urls[0]) {
      var qr = qrcode(0, "M");
      qr.addData(urls[0]);
      qr.make();
      document.getElementById("qr").innerHTML = qr.createSvgTag({ cellSize: 3, margin: 8, scalable: true });
    }
    syncHead();
  }
  document.getElementById("lan-btn").addEventListener("click", function () {
    var btn = document.getElementById("lan-btn");
    if (!lanbox.hidden) {
      lanbox.hidden = true;
      btn.setAttribute("aria-expanded", "false");
      syncHead();
      return;
    }
    databox.hidden = true;
    document.getElementById("data-btn").setAttribute("aria-expanded", "false");
    lanbox.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    if (location.protocol === "file:") {
      lanbox.innerHTML = "<p>这台电脑双击 index.html 就能用。手机或平板要看，先双击 start_lan_server.bat，手机连同一个 Wi-Fi，再打开电脑窗口里印出来的地址。</p>";
      syncHead();
      return;
    }
    fetch("/__lan").then(function (r) {
      if (!r.ok) throw new Error("no-lan");
      return r.json();
    }).then(function (data) {
      var port = location.port || data.port;
      var urls = (data.ips && data.ips.length) ? data.ips.map(function (ip) { return "http://" + ip + ":" + port + "/"; }) : [location.href.split("#")[0]];
      renderLanBox("手机连同一个 Wi-Fi，扫码或打开：", urls);
    }).catch(function () {
      var shareUrl = location.href.split("#")[0];
      renderLanBox("手机扫码直接打开当前网址：", [shareUrl]);
    });
  });
  document.getElementById("data-btn").addEventListener("click", function () {
    var btn = document.getElementById("data-btn");
    if (!databox.hidden) {
      databox.hidden = true;
      btn.setAttribute("aria-expanded", "false");
      syncHead();
      return;
    }
    lanbox.hidden = true;
    document.getElementById("lan-btn").setAttribute("aria-expanded", "false");
    databox.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    paintData();
    syncHead();
  });
  document.addEventListener("keydown", function (e) {
    if (e.target && e.target.closest && e.target.closest("input, textarea, select")) return;
    if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      q.focus();
      q.select();
      return;
    }
    if (e.key === "Escape") {
      if (closePopovers()) return;
      if (pinMode) { setPinMode(false); return; }
      if (document.body.classList.contains("is-focus")) { toggleFocusMode(false); return; }
    }
    if (!document.getElementById("stage")) return;
    var stage = document.getElementById("stage");
    if (e.key === "+" || e.key === "=") zoomAt(stage.clientWidth / 2, stage.clientHeight / 2, scale * 1.25);
    else if (e.key === "-" || e.key === "_") zoomAt(stage.clientWidth / 2, stage.clientHeight / 2, scale / 1.25);
    else if (e.key === "0") fit();
    else if ((e.key === "f" || e.key === "F") && !e.ctrlKey && !e.metaKey && !e.altKey) toggleFocusMode();
    else if (e.key === "Delete" && selectedPin) deletePin(selectedPin);
  });
  window.addEventListener("hashchange", route);
  window.addEventListener("resize", function () {
    syncHead();
    resizeViewer();
  });
  window.addEventListener("pageshow", function () {
    if (q.value !== query) {
      query = q.value;
      if (location.hash.indexOf("#/map/") !== 0 && location.hash.indexOf("#/basics") !== 0) renderList();
    }
  });

  function allUrls() {
    var seen = {};
    var list = [
      "index.html", "css/app.css", "css/tactics.css",
      "js/app.js", "js/data.js", "js/data-killers.js", "js/data-survivors.js",
      "js/data-perks.js", "js/data-synergy.js", "js/tactics.js", "js/qrcode.js",
      "manifest.webmanifest", "assets/icon-192.png", "assets/icon-512.png"
    ];
    DBD.maps.forEach(function (map) {
      map.views.forEach(function (view) {
        if (view.src && !seen[view.src]) {
          seen[view.src] = true;
          list.push(view.src);
        }
      });
    });
    return list;
  }
  function setupOffline() {
    var line = document.getElementById("cacheline");
    if (location.protocol === "file:") {
      line.textContent = "本机文件打开，图片都在这个文件夹里。";
      return;
    }
    if (!navigator.serviceWorker) {
      line.textContent = "这台浏览器不支持离线缓存。用局域网时需要保持服务开着。";
      return;
    }
    navigator.serviceWorker.addEventListener("message", function (e) {
      var data = e.data || {};
      if (data.type === "cache-progress") line.textContent = "正在缓存图片 " + data.done + " / " + data.total;
      if (data.type === "cache-done") {
        line.textContent = data.failed
          ? "已缓存 " + (data.total - data.failed) + " 个文件，" + data.failed + " 个失败。联网时再打开一次。"
          : "已缓存 " + data.total + " 个文件，断网后可以打开。";
      }
    });
    navigator.serviceWorker.register("sw.js").then(function () {
      return navigator.serviceWorker.ready;
    }).then(function (reg) {
      var worker = reg.active;
      if (!worker) return;
      var urls = allUrls();
      line.textContent = "正在缓存图片 0 / " + urls.length;
      worker.postMessage({ type: "cache-all", urls: urls });
    }).catch(function () {
      line.textContent = "离线缓存没有装上。页面本身仍可从本机文件夹打开。";
    });
  }

  route();
  setupOffline();
})();
