/*
 * Dead by Daylight 逃生者与道具数据（data-survivors.js）
 * 全局命名空间：window.DBD_TACTICS.survivors / window.DBD_TACTICS.items
 * 说明：
 * - 覆盖全部 55 名在线逃生者（德怀特·费菲尔德 → 西耶娜·肖，含 2025/2026 新章节）。
 * - zh 为官方简体中文名，nick 为国内常用绰号，homeMap 仅使用 data.js 中的合法地图 id 或 ""。
 * - 每名逃生者恰好 3 个 "s-*" 技能 id；道具为 5 大类（工具箱/医疗箱/手电筒/地图/钥匙），
 *   每类含具体品质的变体与至少 6 个专属附加品。
 */
window.DBD_TACTICS = window.DBD_TACTICS || {};

window.DBD_TACTICS.survivors = [
  {
    id: "dwight-fairfield",
    zh: "德怀特·费菲尔德",
    en: "Dwight Fairfield",
    nick: ["德怀特", "小德", "领袖"],
    dlc: "免费",
    free: true,
    homeMap: "hartshorne",
    perks: ["s-bond", "s-leader", "s-prove-thyself"]
  },
  {
    id: "meg-thomas",
    zh: "梅格·托马斯",
    en: "Meg Thomas",
    nick: ["梅格", "跑妹", "马拉松"],
    dlc: "免费",
    free: true,
    homeMap: "",
    perks: ["s-quick-and-quiet", "s-sprint-burst", "s-adrenaline"]
  },
  {
    id: "claudette-morel",
    zh: "克劳黛特·莫莱",
    en: "Claudette Morel",
    nick: ["克劳黛特", "黑妹", "植物学家"],
    dlc: "免费",
    free: true,
    homeMap: "",
    perks: ["s-empathy", "s-botany-knowledge", "s-self-care"]
  },
  {
    id: "jake-park",
    zh: "朴·杰克",
    en: "Jake Park",
    nick: ["杰克", "朴杰克", "破坏手"],
    dlc: "免费",
    free: true,
    homeMap: "",
    perks: ["s-iron-will", "s-calm-spirit", "s-saboteur"]
  },
  {
    id: "nea-karlsson",
    zh: "妮娅·卡尔森",
    en: "Nea Karlsson",
    nick: ["妮娅", "尼亚", "滑板妹"],
    dlc: "免费",
    free: true,
    homeMap: "ormond-resort",
    perks: ["s-urban-evasion", "s-balanced-landing", "s-streetwise"]
  },
  {
    id: "laurie-strode",
    zh: "劳丽·斯特罗德",
    en: "Laurie Strode",
    nick: ["劳丽", "劳莉", "万圣节妹"],
    dlc: "万圣节",
    free: false,
    homeMap: "",
    perks: ["s-decisive-strike", "s-object-of-obsession", "s-sole-survivor"]
  },
  {
    id: "ace-visconti",
    zh: "埃斯·维斯孔蒂",
    en: "Ace Visconti",
    nick: ["埃斯", "老千", "赌徒"],
    dlc: "血肉与泥浆",
    free: false,
    homeMap: "pale-rose",
    perks: ["s-ace-in-the-hole", "s-open-handed", "s-up-the-ante"]
  },
  {
    id: "bill-overbeck",
    zh: "比尔·奥弗贝克",
    en: "Bill Overbeck",
    nick: ["比尔", "老兵", "老头"],
    dlc: "免费",
    free: true,
    homeMap: "",
    perks: ["s-borrowed-time", "s-unbreakable", "s-left-behind"]
  },
  {
    id: "feng-min",
    zh: "凤敏",
    en: "Feng Min",
    nick: ["兔敏", "凤妹", "电竞赛博妹"],
    dlc: "疯狂火花",
    free: false,
    homeMap: "treatment",
    perks: ["s-technician", "s-lithe", "s-alert"]
  },
  {
    id: "david-king",
    zh: "大卫·金",
    en: "David King",
    nick: ["大卫", "大卫金", "拳击哥"],
    dlc: "免费",
    free: true,
    homeMap: "",
    perks: ["s-dead-hard", "s-were-gonna-live-forever", "s-no-mither"]
  },
  {
    id: "quentin-smith",
    zh: "昆汀·史密斯",
    en: "Quentin Smith",
    nick: ["昆汀", "失眠男", "猛鬼街男"],
    dlc: "猛鬼街",
    free: false,
    homeMap: "badham",
    perks: ["s-pharmacy", "s-vigil", "s-wake-up"]
  },
  {
    id: "david-tapp",
    zh: "大卫·泰普",
    en: "David Tapp",
    nick: ["泰普", "警探", "锯叔"],
    dlc: "电锯惊魂",
    free: false,
    homeMap: "the-game",
    perks: ["s-detectives-hunch", "s-stake-out", "s-tenacity"]
  },
  {
    id: "kate-denson",
    zh: "凯特·登森",
    en: "Kate Denson",
    nick: ["凯特", "歌手", "乡村妹"],
    dlc: "帷幕落下",
    free: false,
    homeMap: "chapel",
    perks: ["s-boil-over", "s-dance-with-me", "s-windows-of-opportunity"]
  },
  {
    id: "adam-francis",
    zh: "亚当·弗朗西斯",
    en: "Adam Francis",
    nick: ["亚当", "老师", "自学成才"],
    dlc: "破碎之血",
    free: false,
    homeMap: "family-residence",
    perks: ["s-autodidact", "s-deliverance", "s-diversion"]
  },
  {
    id: "jeff-johansen",
    zh: "杰夫·约翰森",
    en: "Jeff Johansen",
    nick: ["杰夫", "画家", "摇滚叔"],
    dlc: "黑暗渗透",
    free: false,
    homeMap: "ormond-resort",
    perks: ["s-aftercare", "s-breakdown", "s-distortion"]
  },
  {
    id: "jane-romero",
    zh: "简·罗梅罗",
    en: "Jane Romero",
    nick: ["简", "罗梅罗", "主持人"],
    dlc: "信仰的消亡",
    free: false,
    homeMap: "temple",
    perks: ["s-head-on", "s-poised", "s-solidarity"]
  },
  {
    id: "ash-williams",
    zh: "阿什利·威廉姆斯",
    en: "Ash Williams",
    nick: ["阿什", "Ash", "鬼玩人"],
    dlc: "鬼玩人",
    free: false,
    homeMap: "",
    perks: ["s-buckle-up", "s-flip-flop", "s-mettle-of-man"]
  },
  {
    id: "nancy-wheeler",
    zh: "南茜·惠勒",
    en: "Nancy Wheeler",
    nick: ["南茜", "南希", "怪奇物语"],
    dlc: "怪奇物语",
    free: false,
    homeMap: "hawkins",
    perks: ["s-better-together", "s-fixated", "s-inner-strength"]
  },
  {
    id: "steve-harrington",
    zh: "史蒂夫·哈林顿",
    en: "Steve Harrington",
    nick: ["史蒂夫", "Steve", "发型哥"],
    dlc: "怪奇物语",
    free: false,
    homeMap: "hawkins",
    perks: ["s-babysitter", "s-camaraderie", "s-second-wind"]
  },
  {
    id: "yui-kimura",
    zh: "木村唯",
    en: "Yui Kimura",
    nick: ["木村唯", "唯", "机车妹"],
    dlc: "被诅咒的遗产",
    free: false,
    homeMap: "sanctum",
    perks: ["s-any-means-necessary", "s-breakout", "s-lucky-break"]
  },
  {
    id: "zarina-kassir",
    zh: "萨丽娜·卡希尔",
    en: "Zarina Kassir",
    nick: ["萨丽娜", "摄影妹", "导演"],
    dlc: "仇恨之链",
    free: false,
    homeMap: "dead-dawg",
    perks: ["s-for-the-people", "s-off-the-record", "s-red-herring"]
  },
  {
    id: "cheryl-mason",
    zh: "谢丽尔·梅森",
    en: "Cheryl Mason",
    nick: ["谢丽尔", "雪莉", "寂静岭"],
    dlc: "寂静岭",
    free: false,
    homeMap: "midwich",
    perks: ["s-blood-pact", "s-repressed-alliance", "s-soul-guard"]
  },
  {
    id: "felix-richter",
    zh: "菲利克斯·里奇特",
    en: "Felix Richter",
    nick: ["菲利克斯", "建筑师", "贵族"],
    dlc: "超越降临",
    free: false,
    homeMap: "",
    perks: ["s-built-to-last", "s-desperate-measures", "s-visionary"]
  },
  {
    id: "elodie-rakoto",
    zh: "伊洛迪·拉科托",
    en: "Élodie Rakoto",
    nick: ["伊洛迪", "艾洛迪", "黑妹2"],
    dlc: "血脉相连",
    free: false,
    homeMap: "",
    perks: ["s-appraisal", "s-deception", "s-power-struggle"]
  },
  {
    id: "yun-jin-lee",
    zh: "李允珍",
    en: "Yun-Jin Lee",
    nick: ["允珍", "李允珍", "经纪人"],
    dlc: "大屠杀",
    free: false,
    homeMap: "trickster",
    perks: ["s-fast-track", "s-self-preservation", "s-smash-hit"]
  },
  {
    id: "jill-valentine",
    zh: "吉尔·瓦伦丁",
    en: "Jill Valentine",
    nick: ["吉尔", "吉儿", "女警"],
    dlc: "生化危机",
    free: false,
    homeMap: "rpd-west",
    perks: ["s-blast-mine", "s-counterforce", "s-resurgence"]
  },
  {
    id: "leon-s-kennedy",
    zh: "里昂·S·肯尼迪",
    en: "Leon S. Kennedy",
    nick: ["里昂", "分头", "李三光"],
    dlc: "生化危机",
    free: false,
    homeMap: "rpd-east",
    perks: ["s-bite-the-bullet", "s-flashbang", "s-rookie-spirit"]
  },
  {
    id: "mikaela-reid",
    zh: "米凯拉·里德",
    en: "Mikaela Reid",
    nick: ["米凯拉", "女巫", "法师"],
    dlc: "女巫时刻",
    free: false,
    homeMap: "",
    perks: ["s-circle-of-healing", "s-shadow-step", "s-clairvoyance"]
  },
  {
    id: "jonah-vasquez",
    zh: "约拿·瓦斯克斯",
    en: "Jonah Vasquez",
    nick: ["约拿", "数学家", "IT男"],
    dlc: "谋杀肖像",
    free: false,
    homeMap: "eyrie",
    perks: ["s-exponential", "s-corrective-action", "s-overcome"]
  },
  {
    id: "yoichi-asakawa",
    zh: "浅川阳一",
    en: "Yoichi Asakawa",
    nick: ["阳一", "浅川", "午夜凶铃"],
    dlc: "午夜凶铃",
    free: false,
    homeMap: "",
    perks: ["s-dark-theory", "s-empathic-connection", "s-parental-guidance"]
  },
  {
    id: "haddie-kaur",
    zh: "海蒂·考尔",
    en: "Haddie Kaur",
    nick: ["海蒂", "播客", "印度妹"],
    dlc: "恐惧之根",
    free: false,
    homeMap: "garden-of-joy",
    perks: ["s-inner-focus", "s-overzealous", "s-residual-manifest"]
  },
  {
    id: "ada-wong",
    zh: "艾达·王",
    en: "Ada Wong",
    nick: ["艾达", "王阿姨", "艾达王"],
    dlc: "生化危机：W计划",
    free: false,
    homeMap: "rpd-west",
    perks: ["s-low-profile", "s-reactive-healing", "s-wiretap"]
  },
  {
    id: "rebecca-chambers",
    zh: "蕾贝卡·钱伯斯",
    en: "Rebecca Chambers",
    nick: ["蕾贝卡", "瑞贝卡", "护士妹"],
    dlc: "生化危机：W计划",
    free: false,
    homeMap: "rpd-east",
    perks: ["s-better-than-new", "s-hyperfocus", "s-reassurance"]
  },
  {
    id: "vittorio-toscano",
    zh: "维托里奥·托斯卡诺",
    en: "Vittorio Toscano",
    nick: ["维托里奥", "学者", "但丁"],
    dlc: "恐惧熔炉",
    free: false,
    homeMap: "shattered-square",
    perks: ["s-fogwise", "s-potential-energy", "s-quick-gambit"]
  },
  {
    id: "thalita-lyra",
    zh: "塔丽塔·利拉",
    en: "Thalita Lyra",
    nick: ["塔丽塔", "姐姐", "风筝姐"],
    dlc: "折磨工具",
    free: false,
    homeMap: "",
    perks: ["s-cut-loose", "s-friendly-competition", "s-power-of-two"]
  },
  {
    id: "renato-lyra",
    zh: "雷纳托·利拉",
    en: "Renato Lyra",
    nick: ["雷纳托", "弟弟", "风筝弟"],
    dlc: "折磨工具",
    free: false,
    homeMap: "",
    perks: ["s-background-player", "s-blood-rush", "s-collective-stealth"]
  },
  {
    id: "gabriel-soma",
    zh: "加布里埃尔·索玛",
    en: "Gabriel Soma",
    nick: ["加布里埃尔", "Gabriel", "宇航员"],
    dlc: "终末传输",
    free: false,
    homeMap: "toba",
    perks: ["s-made-for-this", "s-scavenger", "s-troubleshooter"]
  },
  {
    id: "nicolas-cage",
    zh: "尼古拉斯·凯奇",
    en: "Nicolas Cage",
    nick: ["凯奇", "影帝", "尼古拉斯"],
    dlc: "尼古拉斯·凯奇",
    free: false,
    homeMap: "",
    perks: ["s-dramaturgy", "s-plot-twist", "s-scene-partner"]
  },
  {
    id: "ellen-ripley",
    zh: "艾伦·雷普莉",
    en: "Ellen Ripley",
    nick: ["雷普莉", "蕾普莉", "异形女"],
    dlc: "异形",
    free: false,
    homeMap: "nostromo",
    perks: ["s-chemical-trap", "s-light-footed", "s-lucky-star"]
  },
  {
    id: "alan-wake",
    zh: "艾伦·韦克",
    en: "Alan Wake",
    nick: ["艾伦", "作家", "阿兰"],
    dlc: "心灵杀手",
    free: false,
    homeMap: "greenville",
    perks: ["s-illumination", "s-champion-of-light", "s-deadline"]
  },
  {
    id: "sable-ward",
    zh: "塞布尔·沃德",
    en: "Sable Ward",
    nick: ["塞布尔", "Sable", "黑魔女"],
    dlc: "万物邪恶",
    free: false,
    homeMap: "",
    perks: ["s-weaving-spiders", "s-strength-in-shadows", "s-wicked"]
  },
  {
    id: "the-troupe",
    zh: "爱丝特里·亚扎尔 & 巴马尔·乌拉兹",
    en: "The Troupe (Aestri Yazar & Baermar Uraz)",
    nick: ["剧团", "双人组", "爱丝特里", "诗人"],
    dlc: "龙与地下城",
    free: false,
    homeMap: "forgotten-ruins",
    perks: ["s-bardic-inspiration", "s-mirrored-illusion", "s-still-sight"]
  },
  {
    id: "lara-croft",
    zh: "劳拉·克罗夫特",
    en: "Lara Croft",
    nick: ["劳拉", "女爵", "古墓丽影"],
    dlc: "古墓丽影",
    free: false,
    homeMap: "",
    perks: ["s-finesse", "s-hardened", "s-specialist"]
  },
  {
    id: "trevor-belmont",
    zh: "拉尔夫·C·贝尔蒙特",
    en: "Trevor Belmont",
    nick: ["特雷弗", "贝尔蒙特", "鞭子哥"],
    dlc: "恶魔城",
    free: false,
    homeMap: "",
    perks: ["s-exultation", "s-eyes-of-belmont", "s-moment-of-glory"]
  },
  {
    id: "taurie-cain",
    zh: "托莉·凯恩",
    en: "Taurie Cain",
    nick: ["托莉", "Taurie", "黑爪"],
    dlc: "厄运课程",
    free: false,
    homeMap: "",
    perks: ["s-clean-break", "s-treacherous-crows", "s-shoulder-the-burden"]
  },
  {
    id: "orela-rose",
    zh: "奥蕾拉·罗斯",
    en: "Orela Rose",
    nick: ["奥蕾拉", "Orela", "急救员"],
    dlc: "平稳脉搏",
    free: false,
    homeMap: "",
    perks: ["s-do-no-harm", "s-duty-of-care", "s-rapid-response"]
  },
  {
    id: "rick-grimes",
    zh: "瑞克·格莱姆斯",
    en: "Rick Grimes",
    nick: ["瑞克", "Rick", "警长"],
    dlc: "行尸走肉",
    free: false,
    homeMap: "fallen-refuge",
    perks: ["s-apocalyptic-ingenuity", "s-come-and-get-me", "s-toughen-up"]
  },
  {
    id: "michonne-grimes",
    zh: "米琼恩·格莱姆斯",
    en: "Michonne Grimes",
    nick: ["米琼恩", "Michonne", "刀女"],
    dlc: "行尸走肉",
    free: false,
    homeMap: "fallen-refuge",
    perks: ["s-conviction", "s-last-stand", "s-throw-down"]
  },
  {
    id: "vee-boonyasak",
    zh: "维伊·邦雅淑",
    en: "Vee Boonyasak",
    nick: ["维伊", "Vee", "鼓手"],
    dlc: "邪恶恩典",
    free: false,
    homeMap: "",
    perks: ["s-ghost-notes", "s-one-two-three-four", "s-road-life"]
  },
  {
    id: "dustin-henderson",
    zh: "达斯汀·亨德森",
    en: "Dustin Henderson",
    nick: ["达斯汀", "Dustin", "牙套"],
    dlc: "怪奇物语第二章",
    free: false,
    homeMap: "hawkins",
    perks: ["s-bada-bada-boom", "s-change-of-plan", "s-full-circuit"]
  },
  {
    id: "eleven",
    zh: "十一",
    en: "Eleven",
    nick: ["十一", "Eleven", "小十一"],
    dlc: "怪奇物语第二章",
    free: false,
    homeMap: "hawkins",
    perks: ["s-extrasensory-perception", "s-soft-spoken", "s-we-see-you"]
  },
  {
    id: "kwon-tae-young",
    zh: "权泰英",
    en: "Kwon Tae-young",
    nick: ["权泰英", "Kwon", "泰英"],
    dlc: "大屠杀：回归",
    free: false,
    homeMap: "trickster",
    perks: ["s-a-place-for-us", "s-five-moves-ahead", "s-flow-state"]
  },
  {
    id: "shane-wiigwaas",
    zh: "肖恩·维格瓦斯",
    en: "Shane Wiigwaas",
    nick: ["肖恩", "Shane", "律师"],
    dlc: "人生之路",
    free: false,
    homeMap: "",
    perks: ["s-cross-examination", "s-lend-a-hand", "s-wide-open-throttle"]
  },
  {
    id: "aurora-stardotter",
    zh: "奥罗拉·斯塔多特",
    en: "Aurora Stardotter",
    nick: ["奥罗拉", "Aurora", "星女"],
    dlc: "罪恶合唱",
    free: false,
    homeMap: "",
    perks: ["s-steadfast", "s-fruits-of-your-labor", "s-salvations-cry"]
  },
  {
    id: "sienna-shaw",
    zh: "西耶娜·肖",
    en: "Sienna Shaw",
    nick: ["西耶娜", "Sienna", "断魂小丑"],
    dlc: "断魂小丑",
    free: false,
    homeMap: "",
    perks: ["s-best-gift-ever", "s-shared-trauma", "s-valkyries-rage"]
  }
];

window.DBD_TACTICS.items = [
  {
    type: "toolbox",
    typeZh: "工具箱",
    variants: [
      { id: "it-tb-worn", zh: "破旧工具", rarity: "common", brief: "16耐久，修机+50%，检定成功区域-10%，可拆钩" },
      { id: "it-tb-normal", zh: "工具箱", rarity: "uncommon", brief: "20耐久，修机+50%，可拆钩" },
      { id: "it-tb-mechanic", zh: "机械师工具箱", rarity: "rare", brief: "16耐久，修机+75%" },
      { id: "it-tb-commodious", zh: "宽敞工具箱", rarity: "rare", brief: "32耐久，修机+50%" },
      { id: "it-tb-engineer", zh: "工程师工具箱", rarity: "very-rare", brief: "16耐久，修机+100%" },
      { id: "it-tb-alex", zh: "亚历克斯的工具箱", rarity: "very-rare", brief: "24耐久，拆钩+50%" }
    ],
    addons: [
      { zh: "全新零件", rarity: "ultra-rare", brief: "触发一次高难检定，永久减少该电机10点所需进度" },
      { zh: "线轴", rarity: "rare", brief: "工具箱耐久+12" },
      { zh: "套筒扳手", rarity: "rare", brief: "修机速度额外+30%" },
      { zh: "管钳", rarity: "rare", brief: "被工具箱拆掉的钩子自动恢复时间额外+20秒" },
      { zh: "钢锯", rarity: "uncommon", brief: "拆钩速度+20%" },
      { zh: "保护性手套", rarity: "uncommon", brief: "用工具箱拆钩时不会发出巨响提示" },
      { zh: "弹簧夹", rarity: "uncommon", brief: "修机相关噪音的可听距离-8米" },
      { zh: "清洁布", rarity: "common", brief: "修机速度额外+20%" },
      { zh: "使用说明", rarity: "common", brief: "使用工具箱修机时不触发普通检定" },
      { zh: "废旧零件", rarity: "common", brief: "工具箱耐久+8" }
    ]
  },
  {
    type: "medkit",
    typeZh: "医疗箱",
    variants: [
      { id: "it-mk-camping", zh: "野营急救箱", rarity: "common", brief: "24耐久，治疗他人+35%，可自疗（自疗效率-33%）" },
      { id: "it-mk-first-aid", zh: "急救箱", rarity: "uncommon", brief: "24耐久，治疗他人+40%，可自疗（自疗效率-33%）" },
      { id: "it-mk-emergency", zh: "应急医疗箱", rarity: "rare", brief: "24耐久，治疗他人+45%，可自疗（自疗效率-33%）" },
      { id: "it-mk-ranger", zh: "护林员医疗箱", rarity: "very-rare", brief: "24耐久，治疗他人+50%，可自疗（自疗效率-33%）" }
    ],
    addons: [
      { zh: "凝胶创口贴", rarity: "ultra-rare", brief: "医疗箱耐久+16" },
      { zh: "抗疲劳注射器", rarity: "ultra-rare", brief: "治疗时按下次要动作键可移除逃生者的疲劳状态，随后消耗医疗箱" },
      { zh: "腹部创口贴", rarity: "very-rare", brief: "治疗速度+15%" },
      { zh: "止血剂", rarity: "very-rare", brief: "使用医疗箱治疗自己时效率+15%" },
      { zh: "纱布卷", rarity: "rare", brief: "医疗箱耐久+10" },
      { zh: "外科用缝合工具", rarity: "rare", brief: "检定触发几率+15%，完美检定进度奖励+10%" },
      { zh: "海绵", rarity: "uncommon", brief: "完美检定区域+20%" },
      { zh: "自粘型绷带", rarity: "uncommon", brief: "医疗箱耐久+8，治疗速度+5%" },
      { zh: "缝合用针线", rarity: "uncommon", brief: "检定触发几率+10%，完美检定进度奖励+5%" },
      { zh: "医用剪刀", rarity: "uncommon", brief: "治疗速度+10%" },
      { zh: "橡胶手套", rarity: "common", brief: "完美检定区域+10%" },
      { zh: "蝴蝶胶带", rarity: "common", brief: "治疗速度+5%" },
      { zh: "绷带", rarity: "common", brief: "医疗箱耐久+8" }
    ]
  },
  {
    type: "flashlight",
    typeZh: "手电筒",
    variants: [
      { id: "it-fl-standard", zh: "手电筒", rarity: "uncommon", brief: "8秒电量，照射杀手可致盲；对背负逃生者的杀手致盲可使其掉落" },
      { id: "it-fl-sport", zh: "运动手电筒", rarity: "rare", brief: "8秒电量，瞄准精准度+20%，电量消耗-11%" },
      { id: "it-fl-utility", zh: "多功能手电筒", rarity: "very-rare", brief: "12秒电量，光束强度+30%，致盲时间+15%，瞄准精准度-20%" }
    ],
    addons: [
      { zh: "怪异灯泡", rarity: "ultra-rare", brief: "光束强度+50%，致盲时间+25%，电量消耗+14%" },
      { zh: "高端蓝水晶透镜", rarity: "very-rare", brief: "照射距离+25%，光束强度+30%，致盲时间+15%，光锥宽度-25%" },
      { zh: "长效使用电池", rarity: "rare", brief: "手电筒电量+6秒" },
      { zh: "高强度卤素灯泡", rarity: "rare", brief: "光束强度+40%，致盲时间+20%" },
      { zh: "全内反射灯杯", rarity: "uncommon", brief: "光束强度+30%，致盲时间+15%" },
      { zh: "橡胶电筒套", rarity: "uncommon", brief: "瞄准精准度+40%" },
      { zh: "低耗能灯丝", rarity: "uncommon", brief: "电量消耗速度-24%" },
      { zh: "高效能电池", rarity: "uncommon", brief: "手电筒电量+4秒" },
      { zh: "聚焦镜", rarity: "uncommon", brief: "照射距离+25%，光束强度+20%，致盲时间+10%，光锥宽度-15%" },
      { zh: "电池", rarity: "common", brief: "手电筒电量+2秒" },
      { zh: "皮电筒套", rarity: "common", brief: "瞄准精准度+20%" },
      { zh: "灯泡", rarity: "common", brief: "光束强度+20%，致盲时间+10%" },
      { zh: "光束放大镜", rarity: "common", brief: "光锥宽度+25%，照射距离-25%" }
    ]
  },
  {
    type: "map",
    typeZh: "地图",
    variants: [
      { id: "it-mp-cryptic", zh: "模糊地图", rarity: "common", brief: "4耐久，显示24米内木板与可翻越点气场10秒；可放置光束揭示发电机" },
      { id: "it-mp-scribbled", zh: "潦草地图", rarity: "uncommon", brief: "5耐久，显示32米内木板与可翻越点气场12秒；可放置光束揭示发电机" },
      { id: "it-mp-annotated", zh: "详注地图", rarity: "rare", brief: "6耐久，显示40米内木板与可翻越点气场14秒；可放置光束揭示发电机" }
    ],
    addons: [
      { zh: "水晶球", rarity: "very-rare", brief: "启动地图时，所有逃生者都能看到地图生成的气场" },
      { zh: "奇怪的印记", rarity: "rare", brief: "地图追踪范围大幅增加" },
      { zh: "黑色丝线绳", rarity: "rare", brief: "解锁追踪地道的能力" },
      { zh: "舒缓凝胶", rarity: "uncommon", brief: "地图的消耗速度适度降低" },
      { zh: "黄色电线", rarity: "uncommon", brief: "解锁追踪出口大门的能力" },
      { zh: "不寻常的印记", rarity: "uncommon", brief: "地图追踪范围中幅增加" },
      { zh: "红色麻绳", rarity: "uncommon", brief: "解锁追踪杀手物品的能力" },
      { zh: "玻璃珠", rarity: "uncommon", brief: "解锁标记能力，可放置所有逃生者都能看见的标记" },
      { zh: "地图补遗", rarity: "common", brief: "地图使用时间+5秒" }
    ]
  },
  {
    type: "key",
    typeZh: "钥匙",
    variants: [
      { id: "it-key-broken", zh: "破损钥匙", rarity: "common", brief: "6耐久，按住使用键显示48米内逃生者气场8秒；无法开箱或打开地道" },
      { id: "it-key-dull", zh: "晦暗钥匙", rarity: "uncommon", brief: "5耐久，显示56米内逃生者气场9秒；可快速开箱并打开已关闭的地道" },
      { id: "it-key-skeleton", zh: "万能钥匙", rarity: "rare", brief: "6耐久，显示64米内逃生者气场10秒；可快速开箱并打开已关闭的地道" }
    ],
    addons: [
      { zh: "血琥珀", rarity: "ultra-rare", brief: "使用钥匙时你与杀手可看到彼此气场，气场显示时间-6秒，耐久-2" },
      { zh: "独特的婚戒", rarity: "very-rare", brief: "血祭品与你始终可以看到彼此气场，并降低你成为血祭品的几率" },
      { zh: "手编钥匙环", rarity: "very-rare", brief: "死亡时不会丢失钥匙，但会消耗此附加品" },
      { zh: "编织绳结", rarity: "rare", brief: "钥匙显示气场持续时间+2秒" },
      { zh: "金币", rarity: "rare", brief: "在48米范围内显示逃生者气场" },
      { zh: "尖利口哨", rarity: "uncommon", brief: "使用钥匙所需时间-35%" },
      { zh: "残破硬币", rarity: "uncommon", brief: "在24米范围内显示逃生者气场" },
      { zh: "友谊挂坠", rarity: "common", brief: "钥匙耐久+1" }
    ]
  }
];
