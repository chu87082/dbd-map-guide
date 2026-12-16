/* 篝火迷雾战术手账 — 原创技能联动 & 冲突图谱引擎 */
(function () {
  var T = (window.DBD_TACTICS = window.DBD_TACTICS || {});

  T.mapAffinityMeta = {
    indoor: {
      label: "室内近战 / 潜行图",
      desc: "视野隔断多、心跳难以判断方向，利好隐匿/气场穿透/窄道控场流派。",
      mapIds: ["treatment", "the-game", "hawkins", "midwich", "rpd-east", "rpd-west", "hartshorne"]
    },
    "high-drop": {
      label: "高低差落点图",
      desc: "存在二层阳台、楼梯或矿洞落差，极易触发平衡着陆等高空机动技能。",
      mapIds: ["the-game", "midwich", "rpd-east", "rpd-west", "ironworks", "coal-tower", "dead-dawg", "eyrie", "hartshorne"]
    },
    large: {
      label: "大地图 / 跨区机动",
      desc: "电机间距远、拉点空间大，利好长距离转点或高机动/全图信息流派。",
      mapIds: ["mothers-dwelling", "temple", "ormond-resort", "pale-rose", "grim-pantry", "eyrie", "garden-of-joy", "toba", "nostromo"]
    },
    open: {
      label: "开阔视野图",
      desc: "遮挡偏少或直线视野长，利好远程射击/远距气场侦测与提前拉点。",
      mapIds: ["rotten-fields", "fractured-cowshed", "thompson-house", "blood-lodge", "azarov", "dead-sands", "eyrie"]
    },
    small: {
      label: "紧凑小图 / 心跳压制",
      desc: "地图紧凑、恐怖范围覆盖率极高，利好恐慌降临/小丑恐惧症/三连控场。",
      mapIds: ["dead-dawg", "midwich", "wreckers-yard", "coal-tower", "the-game", "badham"]
    }
  };

  T.synergies = [
    /* ===================== 逃生者 黄金联动 ===================== */
    { id: "syn-s-hyper-stake", side: "survivor", perks: ["s-hyperfocus", "s-stake-out"], title: "聚精叠层速修机", tag: "修机", reason: "蓄势待发把普通检定强制转为精良检定，零失误直接喂满聚精会神 6 层，单人修机速度拉满。" },
    { id: "syn-s-hyper-fast", side: "survivor", perks: ["s-hyperfocus", "s-fast-track"], title: "卖队友换核弹检定", tag: "检定", reason: "队友上钩积攒的快速通道代币配合聚精会神高倍精良检定，一发直接灌爆电机进度。" },
    { id: "syn-s-hyper-deadline", side: "survivor", perks: ["s-hyperfocus", "s-deadline"], title: "残血高频检定流", tag: "检定", reason: "最后期限在受伤时大幅提高检定触发率，快速滚起聚精会神层数并减半炸机惩罚。" },
    { id: "syn-s-lithe-dance-qq", side: "survivor", perks: ["s-lithe", "s-dance-with-me", "s-quick-and-quiet"], title: "静默无痕翻窗消失术", tag: "溜鬼", reason: "巧手静音快翻 + 轻盈敏捷 150% 冲刺 + 与我共舞 3 秒无划痕，转角一翻直接原地人间蒸发。" },
    { id: "syn-s-lithe-dance", side: "survivor", perks: ["s-lithe", "s-dance-with-me"], title: "无痕翻窗拉点", tag: "溜鬼", reason: "快翻触发加速的同时隐藏 3 秒划痕，室内图和遮挡多的版区极易甩脱追击。" },
    { id: "syn-s-qq-headon", side: "survivor", perks: ["s-quick-and-quiet", "s-head-on"], title: "静音进柜撞晕套", tag: "溜鬼", reason: "巧手无声快进柜子不爆点，3 秒蓄满后正面撞晕路过杀手，配合队友救人极具节目效果。" },
    { id: "syn-s-headon-flashbang", side: "survivor", perks: ["s-head-on", "s-flashbang"], title: "柜子二连闪光弹", tag: "溜鬼", reason: "正面撞晕杀手后立刻原地丢闪光弹接盲，拉出超大距离或打断抱人。" },
    { id: "syn-s-headon-vigil", side: "survivor", perks: ["s-head-on", "s-vigil"], title: "高频柜霸", tag: "溜鬼", reason: "守夜人加快疲劳恢复，让正面撞击在一场追击或多次拉扯中反复就绪。" },
    { id: "syn-s-sb-vigil", side: "survivor", perks: ["s-sprint-burst", "s-vigil"], title: "短 CD 弹射起步", tag: "溜鬼", reason: "守夜人显著缩短 40 秒疲劳冷却，让弹射起步在修机与转点间循环更快。" },
    { id: "syn-s-sb-fixated", side: "survivor", perks: ["s-sprint-burst", "s-fixated"], title: "疾走控弹射", tag: "溜鬼", reason: "执着（原自我意识）加快走路速度，平时走路控住 99 弹射不再龟速挪动。" },
    { id: "syn-s-dh-resil", side: "survivor", perks: ["s-dead-hard", "s-resilience"], title: "残血九速大心脏", tag: "溜鬼", reason: "受伤状态常驻 9% 翻窗/修机提速，手握钢铁意志或钢筋铁骨敢压残血把板区收益拉满。" },
    { id: "syn-s-resil-deja", side: "survivor", perks: ["s-resilience", "s-deja-vu"], title: "破三连稳健速修", tag: "修机", reason: "似曾相识锁定三连机 +6% 修机，叠加百折不挠残血 +9%，专治杀手守三连。" },
    { id: "syn-s-prove-deja", side: "survivor", perks: ["s-prove-thyself", "s-deja-vu"], title: "双人合修破三连", tag: "修机", reason: "似曾相识直接高亮最危险的三台邻近电机，拉上队友合修享受证明自己加成快速拆局。" },
    { id: "syn-s-otr-ds", side: "survivor", perks: ["s-off-the-record", "s-decisive-strike"], title: "双保险反针对铁壁", tag: "反针对", reason: "下钩先吃非正式调查 80 秒忍耐，杀手若强行追杀再吃 60 秒果断打击，彻底劝退硬针对。" },
    { id: "syn-s-ub-ds", side: "survivor", perks: ["s-unbreakable", "s-decisive-strike"], title: "趴地反杀双神技", tag: "反针对", reason: "杀手怕吃果断打击选择放血？坚不可摧直接自己爬起来；敢立刻抱起就吃一刀。" },
    { id: "syn-s-ub-tenacity", side: "survivor", perks: ["s-unbreakable", "s-tenacity"], title: "边爬边奶反放血", tag: "反针对", reason: "不屈不挠允许边爬行边恢复进度并隐藏痛苦呻吟，配合坚不可摧让放血流杀手彻底头疼。" },
    { id: "syn-s-flip-power", side: "survivor", perks: ["s-flip-flop", "s-power-struggle"], title: "板下自救绝活套", tag: "反针对", reason: "倒在板下被放一会儿时，摇摆不定把倒地恢复转成挣扎进度，杀手一抱直接触发强力挣扎拍板逃生。" },
    { id: "syn-s-flip-power-ub", side: "survivor", perks: ["s-flip-flop", "s-power-struggle", "s-unbreakable"], title: "板下三件套", tag: "反针对", reason: "坚不可摧加速倒地恢复，摇摆不定转挣扎进度，强力挣扎直接拍板，放血流克星。" },
    { id: "syn-s-bg-flashbang", side: "survivor", perks: ["s-background-player", "s-flashbang"], title: "百米冲刺闪光救", tag: "救人", reason: "杀手抱起队友瞬间触发背景玩家超高速冲刺，跨越半张地图精准送达闪光弹或手电筒救人。" },
    { id: "syn-s-bg-sabo", side: "survivor", perks: ["s-background-player", "s-saboteur"], title: "瞬移拆钩车队套", tag: "拆钩/道具", reason: "看清钩子气场后借背景玩家高速抢先一步冲到目标钩子前拆钩，让杀手原地空手。" },
    { id: "syn-s-sabo-breakout", side: "survivor", perks: ["s-saboteur", "s-breakout"], title: "贴身干扰拆钩流", tag: "救人", reason: "破坏手提前拆掉最近钩子，突围贴身加速队友挣扎进度，两人配合轻松救下肩膀上的队友。" },
    { id: "syn-s-wwmi-botany", side: "survivor", perks: ["s-we-will-make-it", "s-botany-knowledge"], title: "钩下瞬抬战地医生", tag: "治疗", reason: "救人后 +100% 治疗叠加精研百草 +50%，钩下几秒直接奶满，完全不给杀手回头换挂的机会。" },
    { id: "syn-s-empathy-botany", side: "survivor", perks: ["s-empathy", "s-botany-knowledge"], title: "全图奔赴奶妈", tag: "治疗", reason: "心灵共鸣全图锁定受伤队友，精研百草保证快速补状态，单排稳健保节奏。" },
    { id: "syn-s-wglf-mft", side: "survivor", perks: ["s-were-gonna-live-forever", "s-made-for-this"], title: "倒地拉起双忍耐", tag: "救人", reason: "生死与共高速拉起倒地队友并赋予忍耐，同时触发为我而生让自己在深度伤口期间常驻加速。" },
    { id: "syn-s-deliv-otr", side: "survivor", perks: ["s-deliverance", "s-off-the-record"], title: "自拔静音铁人", tag: "反针对", reason: "善有善报安全救人后可一挂自拔，落地自带非正式调查 80 秒忍耐和无声，容错极高。" },
    { id: "syn-s-windows-lithe", side: "survivor", perks: ["s-windows-of-opportunity", "s-lithe"], title: "新手溜鬼黄金搭档", tag: "溜鬼", reason: "机遇之窗提前看清周边所有窗户与木板，稳稳规划路线触发轻盈敏捷安全转点。" },
    { id: "syn-s-windows-any", side: "survivor", perks: ["s-windows-of-opportunity", "s-any-means-necessary"], title: "全局板区回收师", tag: "溜鬼", reason: "全图看见被放倒的木板位置，顺路用不惜一切扶起来二次利用，顺便监控杀手追击路线。" },
    { id: "syn-s-lucky-overcome", side: "survivor", perks: ["s-lucky-break", "s-overcome"], title: "吃刀无痕瞬间失踪", tag: "溜鬼", reason: "吃第一刀时克服困难延长受击加速，同时幸运星（破镜重圆/幸运脱身）隐藏血迹和划痕，直接蒸发在杀手视野里。" },
    { id: "syn-s-lucky-bite", side: "survivor", perks: ["s-lucky-break", "s-bite-the-bullet"], title: "静音盲奶脱战流", tag: "潜行", reason: "借幸运脱身隐匿划痕转角停下，咬紧牙关完全静音自摸回血，杀手擦肩而过都听不见。" },
    { id: "syn-s-hope-adren", side: "survivor", perks: ["s-hope", "s-adrenaline"], title: "通电超跑开门战", tag: "开门战", reason: "最后一台机亮灯瞬间满血加速，紧接着希望常驻 +7% 移速，4.4m/s 走地杀手根本追不上。" },
    { id: "syn-s-hope-mft", side: "survivor", perks: ["s-hope", "s-made-for-this"], title: "开门战极速飞人", tag: "开门战", reason: "希望 7% 移速叠加深度伤口下的为我而生 3% 移速，开门战直接化身人类超跑。" },
    { id: "syn-s-wiretap-blast", side: "survivor", perks: ["s-wiretap", "s-blast-mine"], title: "电机监控+闪光陷阱", tag: "信息", reason: "一台电机同时装窃听器和爆破地雷：全队白嫖杀手透视，杀手来踹机还要先吃一发致盲硬直。" },
    { id: "syn-s-blast-repressed", side: "survivor", perks: ["s-blast-mine", "s-repressed-alliance"], title: "踹机吃雷再封机", tag: "修机", reason: "先用爆破地雷炸瞎杀手，等他缓过来想再踹时直接压抑同盟封锁电机 30 秒，气势拉满。" },
    { id: "syn-s-coh-shadow", side: "survivor", perks: ["s-circle-of-healing", "s-shadow-step"], title: "双恩赐安全屋", tag: "恩赐", reason: "一次祝福同时点亮治疗环与暗影步，区域内既能快速互奶又能屏蔽划痕和气场，室内图神技。" },
    { id: "syn-s-plot-unbreak", side: "survivor", perks: ["s-plot-twist", "s-unbreakable"], title: "战略装死满血起", tag: "治疗", reason: "受伤时主动剧情反转倒地隐藏血迹呻吟，配合坚不可摧加速自摸，爬起来直接满血还送移速。" },
    { id: "syn-s-built-street", side: "survivor", perks: ["s-built-to-last", "s-streetwise"], title: "无限耐久工具箱", tag: "拆钩/道具", reason: "街头霸王降低道具消耗，经久耐用进柜多次翻新耐久，一把高配工具箱或医疗箱用到天荒地老。" },
    { id: "syn-s-kindred-open", side: "survivor", perks: ["s-kindred", "s-open-handed"], title: "半图透视监控钩", tag: "信息", reason: "手无寸铁把血族的杀手气场侦测半径从 16 米直接扩大到 32 米，防守尸效果翻倍。" },
    { id: "syn-s-bond-open", side: "survivor", perks: ["s-bond", "s-open-handed"], title: "52米超级雷达", tag: "信息", reason: "携手合作 36 米加手无寸铁 16 米，半张地图的队友走位与溜鬼方向一览无余。" },
    { id: "syn-s-champion-fixated", side: "survivor", perks: ["s-champion-of-light", "s-fixated"], title: "极速照手电拉扯", tag: "溜鬼", reason: "光明勇士照手电时大幅提高移速且致盲附带减速，叠合执着走路加速，板区照手电手感丝滑。" },
    { id: "syn-s-babel-iron", side: "survivor", perks: ["s-iron-will", "s-resilience"], title: "静音残血修机遛鬼", tag: "溜鬼", reason: "受伤时钢铁意志静音防听声辨位，同时常驻百折不挠 9% 全交互加速，经典老牌强搭。" },

    /* ===================== 杀手 黄金联动 ===================== */
    { id: "syn-k-painres-dms", side: "killer", perks: ["k-scourge-hook-pain-resonance", "k-dead-mans-switch"], title: "痛共死人双锁电机", tag: "控场", reason: "挂天灾钩引爆最高进度电机并逼逃生者尖叫松手，立刻触发死人开关直接封锁那台最关键的电机。" },
    { id: "syn-k-painres-grim", side: "killer", perks: ["k-scourge-hook-pain-resonance", "k-grim-embrace"], title: "挂人全图节奏封锁", tag: "控场", reason: "首次挂不同逃生者既触发痛苦共鸣炸掉最高进度机，离开钩子又触发冷酷之拥锁住所有电机。" },
    { id: "syn-k-painres-floods", side: "killer", perks: ["k-scourge-hook-pain-resonance", "k-scourge-hook-floods-of-rage"], title: "双天灾钩信息控场", tag: "控场", reason: "共享 4 个白色天灾钩：挂人炸机，被救瞬间全图透视其余逃生者气场，节奏无缝衔接。" },
    { id: "syn-k-painres-jagged", side: "killer", perks: ["k-scourge-hook-pain-resonance", "k-scourge-hook-jagged-compass"], title: "普通钩转天灾钩", tag: "控场", reason: "锯齿罗盘把逃生者被救下的普通钩永久转为天灾钩并高亮最高进度电机，彻底缓解刷钩偏僻的痛点。" },
    { id: "syn-k-lethal-bbq", side: "killer", perks: ["k-lethal-pursuer", "k-barbecue-and-chili"], title: "超长气场挂人追击", tag: "信息", reason: "致命追踪者不仅开局秒找人，还给所有气场技能延长 2 秒，让 BBQ 挂人后透视足足 6 秒，高机动杀手最爱。" },
    { id: "syn-k-lethal-nth", side: "killer", perks: ["k-lethal-pursuer", "k-nowhere-to-hide"], title: "踹机 7 秒防藏猫猫", tag: "信息", reason: "致命追踪者给无处可藏的气场透视 +2 秒，踹一脚电机周围 24 米藏草丛的逃生者无所遁形。" },
    { id: "syn-k-lethal-floods", side: "killer", perks: ["k-lethal-pursuer", "k-scourge-hook-floods-of-rage"], title: "9秒全图雷达", tag: "信息", reason: "天灾钩救人后触发 7 秒气场 + 致命追踪者延长 2 秒，9 秒全图视野精准锁定下一目标。" },
    { id: "syn-k-pop-nth", side: "killer", perks: ["k-pop-goes-the-weasel", "k-nowhere-to-hide"], title: "踹机掉血+抓现行", tag: "控场", reason: "挂人后拿着心惊肉跳踹高进度机直接大退进度，同时触发无处可藏顺手把躲在旁边的修机佬抓出来。" },
    { id: "syn-k-pop-eruption", side: "killer", perks: ["k-pop-goes-the-weasel", "k-eruption"], title: "双踹机连环炸", tag: "控场", reason: "心惊肉跳踹完直接挂上爆发标记，击倒下一名逃生者时远程二段爆破并显露气场。" },
    { id: "syn-k-eruption-nth", side: "killer", perks: ["k-eruption", "k-nowhere-to-hide"], title: "踹机设雷+反潜行", tag: "控场", reason: "顺路踹机挂爆发的同时扫一遍周围 24 米，踹机动作一次打满双重收益。" },
    { id: "syn-k-enduring-sf", side: "killer", perks: ["k-enduring", "k-spirit-fury"], title: "耐力怨灵碎板杀", tag: "追击", reason: "踩两块板蓄满怨灵之怒，第三块直接硬吃砸板瞬碎 + 耐力大幅缩短硬直，原地直接白嫖一刀。" },
    { id: "syn-k-enduring-hubris", side: "killer", perks: ["k-enduring", "k-hubris"], title: "砸板必吃一刀倒", tag: "追击", reason: "吃板瞬间傲慢给逃生者挂暴露，耐力几乎秒解除眩晕，配合怨灵之怒直接一刀放倒。" },
    { id: "syn-k-bam-superior", side: "killer", perks: ["k-bamboozle", "k-superior-anatomy"], title: "光速封窗翻越", tag: "追击", reason: "花言巧语 +15% 翻窗并封窗，叠加超凡解剖额外 +40% 翻窗速度，大房强窗直接变成死亡陷阱。" },
    { id: "syn-k-plaything-penti", side: "killer", perks: ["k-hex-plaything", "k-hex-pentimento"], title: "玩具反悔双厄咒", tag: "厄咒", reason: "玩物迫使逃生者满图拆火图腾解除无心跳，拆一个你就用余恨重燃一个，30% 全场修机减速稳稳到手。" },
    { id: "syn-k-undying-devour", side: "killer", perks: ["k-hex-undying", "k-hex-devour-hope"], title: "不死保驾吞噬希望", tag: "厄咒", reason: "不死替吞噬希望挡掉第一波拆图腾且保留层数，安全攒到 3 层全场一刀倒、5 层直接处决。" },
    { id: "syn-k-undying-haunted", side: "killer", perks: ["k-hex-undying", "k-hex-haunted-ground"], title: "双倍闹鬼心理战", tag: "厄咒", reason: "拆掉一个闹鬼之地触发全场暴露后，不死还会把闹鬼转移重燃，逃生者拆也不是不拆也不是。" },
    { id: "syn-k-undying-ruin", side: "killer", perks: ["k-hex-undying", "k-hex-ruin"], title: "不死保毁灭压节奏", tag: "厄咒", reason: "不死大幅延长毁灭的存活时间，让你专注追人把逃生者赶离电机即可自动掉进度。" },
    { id: "syn-k-ruin-surv", side: "killer", perks: ["k-hex-ruin", "k-surveillance"], title: "毁灭监控全图报点", tag: "信息", reason: "逃生者一松手毁灭让电机变白倒退，一旦有人回头摸电机监控立刻变黄报点，全图电机尽在掌握。" },
    { id: "syn-k-unnerv-coulro-distress", side: "killer", perks: ["k-unnerving-presence", "k-coulrophobia", "k-distressing"], title: "大心跳魔鬼 QTE 套", tag: "检定", reason: "大恐惧撑大恐怖范围，恐慌降临缩小检定区 + 提高触发率，小丑恐惧症加速治疗检定，医生/威斯克专治手抖。" },
    { id: "syn-k-coulro-sloppy", side: "killer", perks: ["k-coulrophobia", "k-sloppy-butcher"], title: "重伤小丑禁疗套", tag: "控场", reason: "邋遢屠夫挂重伤出血 + 小丑恐惧症减速 50% 并加速治疗 QTE，受伤逃生者根本奶不动。" },
    { id: "syn-k-agitation-starstruck", side: "killer", perks: ["k-agitation", "k-starstruck"], title: "大范围抱人一刀倒", tag: "暴露", reason: "大心脏（激怒）把抱人时的恐怖范围扩大 12 米还加速移动，配合星光熠熠让附近想来扛刀/手电救的队友全吃暴露。" },
    { id: "syn-k-agitation-madgrit", side: "killer", perks: ["k-agitation", "k-mad-grit"], title: "背包战神反车队", tag: "守钩/挂人", reason: "激怒抱人健步如飞，疯狂勇气空挥无冷却、砍人停挣扎，车队敢来卡位扛刀直接买一送三。" },
    { id: "syn-k-iron-agitation", side: "killer", perks: ["k-iron-grasp", "k-agitation"], title: "地下室快递专车", tag: "守钩/挂人", reason: "铁手减晃加时长 + 激怒抱人提速，半张地图外都能稳稳把人塞进地下室。" },
    { id: "syn-k-nowayout-noed", side: "killer", perks: ["k-no-way-out", "k-noed"], title: "开门战绝望翻盘套", tag: "开门战", reason: "无路可逃最长封门 60 秒，配合一刀斩的加速和暴露效果，通电后反而进入杀手最强主场。" },
    { id: "syn-k-nowayout-warden", side: "killer", perks: ["k-no-way-out", "k-blood-warden"], title: "前后双封门绝杀", tag: "开门战", reason: "先靠无路可逃拖满 60 秒，门刚开就挂人触发血腥狱长再封 60 秒出口，极限终局团灭。" },
    { id: "syn-k-franklins-weave", side: "killer", perks: ["k-franklins-demise", "k-weave-attunement"], title: "打落道具永久插眼", tag: "信息", reason: "富兰克林之死打掉逃生者道具，编织共鸣直接在掉落点生成 12 米永久气场侦测眼位，拿走还要吃遗忘。" },
    { id: "syn-k-friends-ftc", side: "killer", perks: ["k-friends-til-the-end", "k-furtive-chase"], title: "血祭品连环暗杀", tag: "暴露", reason: "挂非血祭品让血祭品暴露爆点，挂血祭品触发鬼祟追击获得无法侦测 + 加速且换新血祭品，滚雪球极爽。" },
    { id: "syn-k-surge-surveillance", side: "killer", perks: ["k-surge", "k-surveillance"], title: "电涌自动监控网", tag: "控场", reason: "普攻击倒震爆 32 米内电机并自动倒退，监控立刻高亮所有被震到的电机，有人一碰立马变黄提示。" },
    { id: "syn-k-corrupt-deadlock", side: "killer", perks: ["k-corrupt-intervention", "k-deadlock"], title: "前期防速修双封锁", tag: "控场", reason: "腐烂干预开局锁最远三台机保发育，死锁每次修好一台自动锁住下一台最高进度机，稳稳拖住节奏。" },
    { id: "syn-k-im-all-ears-lethal", side: "killer", perks: ["k-im-all-ears", "k-lethal-pursuer"], title: "8秒穿墙精准预判", tag: "追击", reason: "洗耳恭听翻窗透视 6 秒加致命追踪者 2 秒，三角头/护士/枯萎者板窗博弈直接透视拉满。" },
    { id: "syn-k-stbfl-rapid", side: "killer", perks: ["k-save-the-best-for-last", "k-rapid-brutality"], title: "走地狂暴连砍流", tag: "追击", reason: "把最好的留到最后大幅缩短擦刀硬直，叠加迅猛残暴击中送 5% 移速，第二刀追击压迫感拉满。" },
    { id: "syn-k-infectious-knockout", side: "killer", perks: ["k-infectious-fright", "k-knock-out"], title: "滚雪球连倒压制", tag: "追击", reason: "击倒后传染恐惧立刻爆出附近潜在救人者位置，顺势转火打双倒扩大优势。" },
    { id: "syn-k-tinkerer-discord", side: "killer", perks: ["k-tinkerer", "k-discordance"], title: "精准抓机双警报", tag: "信息", reason: "配合默契抓多人合修，工匠抓单人 70% 快修完的电机并附带无心跳偷袭，一台关键机都别想悄悄亮。" }
  ];

  T.conflicts = [
    { id: "cf-k-ruin-pop", side: "killer", perks: ["k-hex-ruin", "k-pop-goes-the-weasel"], severity: "high", title: "毁灭与踹机技能冲突", reason: "厄咒：毁灭生效期间电机自动倒退，无法手动踢踹电机，心惊肉跳在毁灭被拆前完全废掉。" },
    { id: "cf-k-ruin-overcharge", side: "killer", perks: ["k-hex-ruin", "k-overcharge"], severity: "high", title: "毁灭卡死超载触发", reason: "毁灭生效时无法踹机，导致超载无法施加在电机上，两个控场槽位互相打架。" },
    { id: "cf-k-ruin-brine", side: "killer", perks: ["k-hex-ruin", "k-call-of-brine"], severity: "high", title: "毁灭卡死盐水呼唤", reason: "毁灭存在时无法踢踹电机，盐水呼唤全程无法启动。" },
    { id: "cf-k-ruin-nth", side: "killer", perks: ["k-hex-ruin", "k-nowhere-to-hide"], severity: "warn", title: "毁灭限制无处可藏", reason: "毁灭没被拆前不能踹机，无处可藏在前期等于少带一个技能。" },
    { id: "cf-k-ruin-eruption", side: "killer", perks: ["k-hex-ruin", "k-eruption"], severity: "warn", title: "毁灭限制爆发标记", reason: "毁灭存在时无法踢踹电机挂爆发标记，两者节奏冲突。" },
    { id: "cf-k-pwyf-stbfl", side: "killer", perks: ["k-play-with-your-food", "k-save-the-best-for-last"], severity: "warn", title: "双血祭品操作打架", reason: "玩弄猎物需要频繁找血祭品脱战叠层，而攻击会消耗层数；两套血祭品逻辑容易互相牵制。" },
    { id: "cf-k-insidious-distress", side: "killer", perks: ["k-insidious", "k-distressing"], severity: "high", title: "藏心跳与大心跳背道而驰", reason: "潜伏追求站定无心跳偷袭，大恐惧则扩大恐怖范围，思路完全相反。" },
    { id: "cf-s-calm-scene", side: "survivor", perks: ["s-calm-spirit", "s-scene-partner"], severity: "high", title: "冷静之心吞掉搭戏伙伴尖叫", reason: "冷静之心会完全抑制尖叫，导致需要靠尖叫触发气场透视的搭戏伙伴直接哑火。" },
    { id: "cf-s-object-distort", side: "survivor", perks: ["s-object-of-obsession", "s-distortion"], severity: "high", title: "执念目标疯狂烧光扭曲层数", reason: "执念目标每 30 秒主动向杀手暴露气场，会瞬间把扭曲的代币全烧干，两个技能互相拆台。" },
    { id: "cf-s-sprint-dh", side: "survivor", perks: ["s-sprint-burst", "s-dead-hard"], severity: "high", title: "弹射起步卡死钢筋铁骨", reason: "一跑步就触发弹射进入 40 秒疲劳，导致需要按 E 触发的钢筋铁骨几乎永远点不出来。" },
    { id: "cf-s-selfcare-med", side: "survivor", perks: ["s-self-care", "s-strength-in-shadows"], severity: "warn", title: "自摸功能高度重叠", reason: "自我疗愈与暗影之力都是单人回血手段，同时带会浪费宝贵的技能槽位。" }
  ];

  var NO_MITHER_HEAL_CONFLICT = {
    "s-self-care": 1, "s-botany-knowledge": 1, "s-circle-of-healing": 1,
    "s-inner-strength": 1, "s-strength-in-shadows": 1, "s-for-the-people": 1,
    "s-adrenaline": 1, "s-second-wind": 1, "s-solidarity": 1, "s-reactive-healing": 1,
    "s-pharmacy": 1, "s-renewal": 1, "s-plot-twist": 1
  };

  function perkMap() {
    var map = {};
    var list = T.perks || [];
    for (var i = 0; i < list.length; i++) map[list[i].id] = list[i];
    return map;
  }

  function hasAll(set, arr) {
    for (var i = 0; i < arr.length; i++) {
      if (!set[arr[i]]) return false;
    }
    return true;
  }

  T.evaluateBuild = function (side, perkIds) {
    var pmap = perkMap();
    var clean = [];
    var set = {};
    (perkIds || []).forEach(function (id) {
      if (id && !set[id] && pmap[id]) {
        set[id] = true;
        clean.push(id);
      }
    });

    var matchedSynergies = [];
    (T.synergies || []).forEach(function (syn) {
      if (syn.side === side && hasAll(set, syn.perks)) matchedSynergies.push(syn);
    });

    var matchedConflicts = [];
    var seenConflict = {};
    function pushConflict(c) {
      if (seenConflict[c.id]) return;
      seenConflict[c.id] = true;
      matchedConflicts.push(c);
    }

    (T.conflicts || []).forEach(function (cf) {
      if (cf.side === side && hasAll(set, cf.perks)) pushConflict(cf);
    });

    /* 规则 1：逃生者双疲劳 / 多疲劳冲突 */
    if (side === "survivor") {
      var exh = clean.filter(function (id) { return pmap[id] && pmap[id].exhaustion; });
      if (exh.length >= 2) {
        pushConflict({
          id: "rule-multi-exhaustion",
          side: "survivor",
          perks: exh,
          severity: "high",
          title: "多疲劳加速技能互卡 CD（" + exh.length + " 个）",
          reason: "同时携带 " + exh.map(function (id) { return pmap[id].zh; }).join("、") + " 会共用 40 秒疲劳冷却，实战往往只用得上一个。"
        });
      }
      /* 规则 2：不痛不痒 + 回血/治疗类技能冲突 */
      if (set["s-no-mither"]) {
        var badHeals = clean.filter(function (id) { return !!NO_MITHER_HEAL_CONFLICT[id]; });
        if (badHeals.length) {
          pushConflict({
            id: "rule-nomither-heal",
            side: "survivor",
            perks: ["s-no-mither"].concat(badHeals),
            severity: "high",
            title: "不痛不痒锁死不治状态",
            reason: "携带不痛不痒会全程处于不治状态无法恢复健康，与 " + badHeals.map(function (id) { return pmap[id].zh; }).join("、") + " 的回血收益直接冲突！"
          });
        }
      }
    }

    /* 规则 3：杀手厄咒过载预警 */
    if (side === "killer") {
      var hexes = clean.filter(function (id) {
        return pmap[id] && pmap[id].tags && pmap[id].tags.indexOf("厄咒") !== -1;
      });
      if (hexes.length >= 3 && !set["k-hex-undying"] && !set["k-hex-pentimento"]) {
        pushConflict({
          id: "rule-hex-overload",
          side: "killer",
          perks: hexes,
          severity: "warn",
          title: "纯厄咒过载预警（" + hexes.length + " 个无保底）",
          reason: "未携带不死或余恨的情况下带满 " + hexes.length + " 个厄咒，开局 1 分钟内极易被拆成白板坐牢。"
        });
      }
    }

    /* 统计标签画像 */
    var tagCounts = {};
    clean.forEach(function (id) {
      var tags = (pmap[id] && pmap[id].tags) || [];
      tags.forEach(function (t) { tagCounts[t] = (tagCounts[t] || 0) + 1; });
    });
    var topTag = "";
    var topCount = 0;
    Object.keys(tagCounts).forEach(function (t) {
      if (tagCounts[t] > topCount) { topCount = tagCounts[t]; topTag = t; }
    });

    /* 流派称号与趣味评语 */
    var hasHighConflict = matchedConflicts.some(function (c) { return c.severity === "high"; });
    var scoreLabel = "🧭 均衡稳健";
    var archetype = side === "killer" ? "迷雾多面手" : "全能求生者";
    var comment = "四技能各司其职，节奏稳健，适合大部分对局。";

    if (clean.length === 0) {
      scoreLabel = "📝 待配置";
      archetype = "空手账";
      comment = "点击左侧任意技能即可查看黄金联动与冲突排雷，并塞进当前 4 槽配装。";
    } else if (hasHighConflict && matchedSynergies.length === 0) {
      scoreLabel = "💀 反向冲突（坐牢预警）";
      archetype = side === "killer" ? "自带折磨的慈善屠夫" : "行为艺术整活人";
      comment = "技能之间互相卡死！这局建议当作整活挑战赛来打，心理预期放低一点。";
    } else if (hasHighConflict && matchedSynergies.length > 0) {
      scoreLabel = "⚠️ 冰火两重天";
      archetype = "高收益伴随内耗";
      comment = "既有亮眼联动，也踩了机制冲突坑；微调掉冲突槽位就能起飞。";
    } else if (matchedSynergies.length >= 2) {
      scoreLabel = "⚡ 天胡联动";
      archetype = matchedSynergies[0].title;
      comment = "触发 " + matchedSynergies.length + " 组高化学反应联动！核心思路高度统一，实战压迫感拉满。";
    } else if (matchedSynergies.length === 1) {
      scoreLabel = "⚡ 黄金联动";
      archetype = matchedSynergies[0].title;
      comment = "围绕「" + matchedSynergies[0].title + "」成型，兼顾其余槽位补短板，非常顺手。";
    } else if (matchedConflicts.length > 0) {
      scoreLabel = "⚠️ 小坑提示";
      archetype = side === "killer" ? "高风险博弈套" : "偏科整活套";
      comment = "有轻微机制冲突或高风险波动，注意看下方排雷说明。";
    } else if (topCount >= 3) {
      scoreLabel = "🎯 极致专精";
      archetype = "纯粹「" + topTag + "」流";
      comment = "4 槽里占了 " + topCount + " 个" + topTag + "向技能，主打一个把单点优势贯彻到底。";
    } else if (clean.length === 4) {
      scoreLabel = "🎲 整活混搭";
      archetype = topTag ? (topTag + "混搭流") : "迷雾随缘套";
      comment = "没有硬冲突也没固定公式，全靠临场基本功与心理博弈打出奇迹。";
    }

    return {
      synergies: matchedSynergies,
      conflicts: matchedConflicts,
      tagCounts: tagCounts,
      archetype: archetype,
      comment: comment,
      scoreLabel: scoreLabel
    };
  };
})();
