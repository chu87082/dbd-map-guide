window.DBD = {
  asOf: "2026-12-13",
  credits: {
    steam: "画师 SamoelColt，Steam 指南《Dead by Daylight - Maps (isometric)》2899093390，更新于 2025-09-27。时钟数字是画师自己的方向，不一定是「主楼当 12 点」。",
    wiki: "Dead by Daylight 官方 Wiki 的楼层平面图。按图上图例看：蓝区能走，红区封死，黄点是出口，绿线是游戏额外打开的门。",
    trick: "Reddit 用户 No-Introduction126，2026-03-19 的时钟报点图。同帖还有几张配色不同的版本，这里只放总图。",
    mall: "Reddit 用户 C3-Tooth，图上署名为ミっŁatooth，2026-10-29。作者写明健身房、施工区和楼上落点有变体。下层那张没有把每一间店画完。",
    hawkins: "Dead by Daylight 官方 Wiki 的结构图。绿色是上层，红点是落点，黄色是出口。Wiki 写明连廊很多，面积不好精确量。",
    hens: "2026 标准报点图。hens333.com/callouts，抓取于 2026-12-13。12 点在画面上中。图由 Lethia 与 diesermerlin 绘制。这是时钟报点用的俯视图，室外板区每局仍会变。"
  },
  standard: [
    "coal-tower", "groaning-storehouse", "ironworks", "shelter-woods", "suffocation-pit",
    "azarov", "blood-lodge", "gas-heaven", "wreckers-yard", "wretched-shop",
    "fractured-cowshed", "rancid-abattoir", "rotten-fields", "thompson-house", "torment-creek",
    "disturbed-ward", "chapel", "pale-rose", "grim-pantry", "treatment",
    "mothers-dwelling", "temple", "badham", "the-game", "family-residence", "sanctum",
    "ormond-resort", "ormond-mine", "hawkins", "dead-dawg", "midwich",
    "rpd-east", "rpd-west", "eyrie", "dead-sands", "garden-of-joy", "greenville",
    "freddy", "fallen-refuge", "shattered-square", "forgotten-ruins", "toba", "nostromo",
    "trickster", "hartshorne"
  ],
  realms: [
    { id: "macmillan", en: "The MacMillan Estate", zh: "麦克米兰庄园", offering: { en: "MacMillan's Phalanx Bone", zh: "麦克米兰的指骨", secret: true } },
    { id: "autohaven", en: "Autohaven Wreckers", zh: "奥托黑文废车场", offering: { en: "Azarov's Key", zh: "阿扎罗夫的钥匙", secret: true } },
    { id: "coldwind", en: "Coldwind Farm", zh: "冷风农场", offering: { en: "Heart Locket", zh: "心形吊坠", secret: true } },
    { id: "crotus", en: "Crotus Prenn Asylum", zh: "克洛图斯·普恩疯人院", offering: { en: "Charred Wedding Photograph", zh: "烧焦的结婚照", secret: true } },
    { id: "haddonfield", en: "Haddonfield", zh: "哈登菲尔德", offering: { en: "Strode Realty Key", zh: "斯特罗德房产钥匙", secret: true, retired: true } },
    { id: "swamp", en: "Backwater Swamp", zh: "黑水沼泽", offering: { en: "Grandma's Cookbook", zh: "奶奶的食谱", secret: true } },
    { id: "lery", en: "Léry's Memorial Institute", zh: "莱里纪念研究所", offering: { en: "Shattered Glasses", zh: "碎裂眼镜", secret: true } },
    { id: "redforest", en: "Red Forest", zh: "红森林", offering: { en: "The Last Mask", zh: "最后的面具", secret: true } },
    { id: "springwood", en: "Springwood", zh: "斯普林伍德", offering: { en: "The Pied Piper", zh: "花衣吹笛人", secret: true } },
    { id: "gideon", en: "Gideon Meat Plant", zh: "吉迪恩肉联厂", offering: { en: "Jigsaw Piece", zh: "拼图碎片", secret: true } },
    { id: "yamaoka", en: "Yamaoka Estate", zh: "山冈家族地产", offering: { en: "Yamaoka Family Crest", zh: "山冈家徽", secret: true } },
    { id: "ormond", en: "Ormond", zh: "奥蒙德", offering: { en: "Damaged Photo", zh: "破损照片", secret: true } },
    { id: "hawkins", en: "Hawkins National Laboratory", zh: "霍金斯国家实验室", offering: { en: "Hawkins National Laboratory ID", zh: "霍金斯实验室证件", secret: true } },
    { id: "glenvale", en: "Grave of Glenvale", zh: "格伦维尔墓地", offering: { en: "Shattered Bottle", zh: "碎酒瓶", secret: true } },
    { id: "silent", en: "Silent Hill", zh: "寂静岭", offering: { en: "Mary's Letter", zh: "玛丽的信", secret: true } },
    { id: "raccoon", en: "Raccoon City", zh: "浣熊市", offering: { en: "R.P.D. Badge", zh: "浣熊市警局徽章", secret: true } },
    { id: "boneyard", en: "Forsaken Boneyard", zh: "遗弃埋骨地", offering: { en: "Crow's Eye", zh: "乌鸦之眼", secret: true } },
    { id: "withered", en: "Withered Isle", zh: "枯萎之岛", offering: { en: "Ichorous Loam", zh: "灵液沃土", secret: true } },
    { id: "borgo", en: "The Decimated Borgo", zh: "残破村落", offering: { en: "Beef Tallow Mixture", zh: "牛脂混合物", secret: true } },
    { id: "dvarka", en: "Dvarka Deepwood", zh: "德瓦卡深林", offering: { en: "见具体地图", zh: "这个系列两张图各有祭品", secret: true, scope: "不要烧错。外星花去着陆点，气闸门去诺斯特罗莫。" } },
    { id: "sleepless", en: "Sleepless District", zh: "无眠街区", offering: { en: "VIP Wristband", zh: "VIP 腕带", secret: true } },
    { id: "subdivisions", en: "The Subdivisions", zh: "阈限郊区", offering: { en: "Hartshorne Rewards Tote", zh: "哈茨霍恩积分袋", secret: false } }
  ],
  maps: [
    {
      id: "coal-tower", en: "Coal Tower", zh: "煤矿废塔", zhFrom: "wiki", realm: "macmillan", kind: "outdoor", status: "live",
      nick: ["煤塔", "煤矿", "废塔", "麦克米兰"],
      spot: ["天际线上有一座很高的煤矿塔。", "工业区的雾是冷蓝色，地面是矿场和铁轨。"],
      pins: ["主楼就是那座塔，里面有上下层，报点图是整张图，没有单独切层。", "小白房在塔的对面一侧，地下室常刷在塔或小白房。"],
      warn: ["塔内楼梯只有一条好用的路线，被堵就得跳窗出去。", "别在塔顶和塔底之间来回跑，掉下去再爬很亏。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/coal-tower/callout.jpg", credit: "steam" }]
    },
    {
      id: "groaning-storehouse", en: "Groaning Storehouse", zh: "哀嚎仓库", zhFrom: "community", realm: "macmillan", kind: "outdoor", status: "live",
      nick: ["仓库", "哀嚎", "呻吟仓库"],
      spot: ["主楼是一长条仓库，门多，里面堆着货架。", "还是麦克米兰那种冷蓝矿场，但没有高塔。"],
      pins: ["仓库两端都能进，中间隔断多。", "小白房在仓库长边的外侧。"],
      warn: ["仓库里容易和杀手隔着货架互相看不见，修机前先听脚步。", "死胡同多在仓库尽头的小房间。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/groaning-storehouse/callout.jpg", credit: "steam" }]
    },
    {
      id: "ironworks", en: "Ironworks of Misery", zh: "悲惨钢铁厂", zhFrom: "wiki", realm: "macmillan", kind: "outdoor", status: "live",
      nick: ["铁厂", "钢铁厂", "熔炉", "铸造厂"],
      spot: ["主楼是带熔炉的大铁厂，比仓库更高、更空。", "厂里能看到楼上的铁走道。"],
      pins: ["铁厂有室内楼梯和室外楼梯，楼上有一间办公室。", "下层常有一台电机。地下室入口可能在厂内。"],
      warn: ["楼上楼下用洞和楼梯连着，跳错洞会落到杀手脸上。", "办公室那扇窗经常有一扇是封死的，别冲进去才发现没出口。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/ironworks/callout.jpg", credit: "steam", note: "主楼分上下层。这张是整图，没有单独的楼层切页。" }]
    },
    {
      id: "shelter-woods", en: "Shelter Woods", zh: "掩护林", zhFrom: "community", realm: "macmillan", kind: "outdoor", status: "live",
      nick: ["树林", "森林", "树图"],
      spot: ["树特别密，没有一座一眼能认出来的大主楼。", "空地、树墙、小白房就是全部地标。"],
      pins: ["先找小白房定方向，再数自己在树墙的哪一侧。", "成就点叫指挥中心，实战里不好认，别靠它找路。"],
      warn: ["这张图最容易迷路，因为每棵树长得差不多。", "板区一变，刚才那条树缝就没了，沿外墙走更稳。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/shelter-woods/callout.jpg", credit: "steam" }]
    },
    {
      id: "suffocation-pit", en: "Suffocation Pit", zh: "窒息矿井", zhFrom: "community", realm: "macmillan", kind: "outdoor", status: "live",
      nick: ["矿井", "深坑", "大坑", "窒息"],
      spot: ["地图中间是一个很大的矿坑，人会掉进去。", "不是雪地。雪地矿井是奥蒙德那张。"],
      pins: ["坑沿、吊车和坑底是三个报点。", "小白房在坑的外面，不要在坑底找它。"],
      warn: ["掉进坑里再爬上来很慢，追击时别主动跳。", "坑底电机最容易被守，听到脚步就上楼沿。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/suffocation-pit/callout.jpg", credit: "steam" }]
    },
    {
      id: "azarov", en: "Azarov's Resting Place", zh: "阿扎罗夫长眠处", zhFrom: "wiki", realm: "autohaven", kind: "outdoor", status: "live",
      nick: ["办公室", "阿扎罗夫", "废车办公室"],
      spot: ["废车堆里有一栋小办公楼，楼里有保险柜。", "车架是黄绿色的，和冷风的玉米完全不同。"],
      pins: ["办公楼就是主楼，一层，一扇窗，可能有地下室。", "小白房在车堆外面。"],
      warn: ["车架夹缝很多，看起来能过的缝其实过不去。", "办公楼不大，别在里面和杀手绕第二圈。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/azarov/callout.jpg", credit: "steam" }]
    },
    {
      id: "blood-lodge", en: "Blood Lodge", zh: "血屋", zhFrom: "community", realm: "autohaven", kind: "outdoor", status: "live",
      nick: ["鲜血之屋", "木屋", "猎屋"],
      spot: ["主楼是一栋深色木屋，比小白房大一圈，墙上有猎物和血。", "周围仍是废车，不是农场。"],
      pins: ["血屋门口和屋后是两个不同方向，报点时说清前后。", "小白房不要和血屋认错：血屋更大，而且是主楼。"],
      warn: ["屋内隔断短，杀手转角就能打到。", "车堆里的死胡同比屋里更多。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/blood-lodge/callout.jpg", credit: "steam" }]
    },
    {
      id: "gas-heaven", en: "Gas Heaven", zh: "汽油天堂", zhFrom: "community", realm: "autohaven", kind: "outdoor", status: "live",
      nick: ["加油站", "巴士", "校车"],
      spot: ["一眼能看到加油站顶棚，旁边常有一辆大巴士。", "地面是水泥和废车，不是玉米。"],
      pins: ["加油站是主楼。巴士、吊车是副报点。", "小白房在站外的车堆里。"],
      warn: ["顶棚下面很空，修机容易被直线看到。", "巴士周围有时能绕，有时是死角，先看有没有窗。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/gas-heaven/callout.jpg", credit: "steam" }]
    },
    {
      id: "wreckers-yard", en: "Wreckers' Yard", zh: "废车回收站", zhFrom: "community", realm: "autohaven", kind: "outdoor", status: "live",
      nick: ["废车场", "回收站", "废铁"],
      spot: ["几乎全是压成块的废车，主楼不突出。", "比阿扎罗夫更扁，没有那栋办公室。"],
      pins: ["用小白房和地图中央的大车堆定方向。", "外圈是围墙，大门在围墙上。"],
      warn: ["车块长得都一样，不要离开小白房太远还不回头看它在哪。", "有些车顶能上，追击时别跳到下不来的地方。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/wreckers-yard/callout.jpg", credit: "steam" }]
    },
    {
      id: "wretched-shop", en: "Wretched Shop", zh: "悲惨商店", zhFrom: "community", realm: "autohaven", kind: "outdoor", status: "live",
      nick: ["车库", "汽修", "商店"],
      spot: ["主楼是一间汽修车库，卷帘门是认它的最快办法。", "外面还是废车场。"],
      pins: ["车库前后门都算入口，报点说车库内或车库外。", "小白房在车库侧面的空地。"],
      warn: ["车库里工具架会挡路，看起来能绕其实要回头。", "卷帘门旁边常是追击的交界，别在门洞里吃刀。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/wretched-shop/callout.jpg", credit: "steam" }]
    },
    {
      id: "fractured-cowshed", en: "Fractured Cowshed", zh: "断骨牛舍", zhFrom: "community", realm: "coldwind", kind: "outdoor", status: "live",
      nick: ["牛棚", "牛舍", "断骨"],
      spot: ["破木牛棚，棚顶是塌的，四周是农场泥地，不是玉米海。", "冷风的天是黄橙色。"],
      pins: ["牛棚是主楼，一圈都有入口。", "小白房在农田另一头。"],
      warn: ["棚里柱子多，绕柱子时容易贴脸。", "别把牛棚和小白房认反，牛棚明显更大、更破。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/fractured-cowshed/callout.jpg", credit: "steam" }]
    },
    {
      id: "rancid-abattoir", en: "Rancid Abattoir", zh: "腐败屠宰场", zhFrom: "wiki", realm: "coldwind", kind: "outdoor", status: "live",
      nick: ["屠宰场", "屠宰"],
      spot: ["主楼是铁皮屠宰房，里面有导牛的栏杆。", "这不是吉迪恩肉厂。肉厂是全室内的电锯图。"],
      pins: ["屠宰场四个方向都能进，里面有窗。", "地下室入口可能在屋里。"],
      warn: ["栏杆会把你引进死胡同，进门先看哪边能出去。", "屋里电机如果和门口板子绑在一起，修的时候留一条窗。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/rancid-abattoir/callout.jpg", credit: "steam" }]
    },
    {
      id: "rotten-fields", en: "Rotten Fields", zh: "腐臭之地", zhFrom: "wiki", realm: "coldwind", kind: "outdoor", status: "live",
      nick: ["玉米", "玉米地", "玉米田"],
      spot: ["满眼玉米，没有大房子。", "收割机和挂着牛的枯树从玉米里伸出来。"],
      pins: ["小白房、收割机、挂牛的树，三个就够报点。", "地下室多在小白房。"],
      warn: ["玉米墙挡视线，杀手可以贴着垄走过来。", "不要在玉米深处同时留三台靠得很近的电机。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/rotten-fields/callout.jpg", credit: "steam" }]
    },
    {
      id: "thompson-house", en: "The Thompson House", zh: "汤姆森宅邸", zhFrom: "wiki", realm: "coldwind", kind: "outdoor", status: "live",
      nick: ["汤普森", "农舍", "农场主屋", "冷风房子"],
      spot: ["一栋两层农舍，有门廊，是冷风里最像「家」的楼。", "院子里是农场杂物，不是整片玉米。"],
      pins: ["农舍上下层都有窗，地下室可能在屋里。", "小白房在房子外面的田里。"],
      warn: ["二楼窗跳下去不一定有板，先看落地有没有障碍。", "门廊很直，别在门口修机。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/thompson-house/callout.jpg", credit: "steam", note: "主楼有两层。这张是整图。" }]
    },
    {
      id: "torment-creek", en: "Torment Creek", zh: "痛苦溪流", zhFrom: "wiki", realm: "coldwind", kind: "outdoor", status: "live",
      nick: ["筒仓", "谷仓", "溪流"],
      spot: ["有一座筒仓或大谷仓，旁边是泥溪和木桥。", "比牛棚更高，比农舍更「农具」。"],
      pins: ["筒仓/谷仓是主楼。", "小白房在溪的另一侧时，过桥就是换边。"],
      warn: ["桥上没有掩体，被追时不要在桥中间回头。", "谷仓里层数少，绕完一圈就得出去。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/torment-creek/callout.jpg", credit: "steam" }]
    },
    {
      id: "disturbed-ward", en: "Disturbed Ward", zh: "扰乱病房", zhFrom: "community", realm: "crotus", kind: "outdoor", status: "live",
      nick: ["疯人院", "精神病院", "电疗", "病房"],
      spot: ["一座很大的白色疯人院，比任何小白房都大。", "院子里有温室，玻璃墙能看到人。"],
      pins: ["主楼是医院主体，二楼有电疗室。", "温室是副报点。小白房在院子外侧。"],
      warn: ["温室的玻璃很薄，杀手有时能隔着墙打到你。", "医院走廊长，没看到窗就不要一路跑到底。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/disturbed-ward/callout.jpg", credit: "steam" }]
    },
    {
      id: "chapel", en: "Father Campbell's Chapel", zh: "坎贝尔神父的教堂", zhFrom: "wiki", realm: "crotus", kind: "outdoor", status: "live",
      nick: ["教堂", "马戏团", "神父", "篷车"],
      spot: ["破教堂，旁边停着一辆花里胡哨的马戏团篷车。", "还是疯人院那种灰黄的天，但主楼是教堂不是病房楼。"],
      pins: ["教堂是主楼，可能有往上的层。篷车是第二个报点。", "小白房在教堂院子外面。"],
      warn: ["篷车颜色很亮，但里面空间小，别钻进去出不来。", "教堂长椅会挡跑位，沿墙走比穿中道稳。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/chapel/callout.jpg", credit: "steam" }]
    },
    {
      id: "lampkin-lane", en: "Lampkin Lane", zh: "兰普金街", zhFrom: "community", realm: "haddonfield", kind: "outdoor", status: "removed",
      nick: ["哈登菲尔德", "南瓜", "郊区", "迈克尔斯", "万圣节"],
      spot: ["这条郊区街已经在 2026-01-19 从游戏里拿走了。", "以前的样子是一条居民街，迈尔斯家是主楼。"],
      pins: ["排位和自定义都进不去。", "下面的图只供你认老录像，不要在现版本等它。"],
      warn: ["祭品斯特罗德房产钥匙一起退役了。", "万圣节角色若你以前解锁过仍能玩，但这张图不会再出现。"],
      views: [{ g: "报点图", t: "已下架", src: "assets/maps/lampkin-lane/callout.jpg", credit: "steam", note: "2026-01-19 / 版本 9.4.0 起移出轮换和自定义。" }]
    },
    {
      id: "pale-rose", en: "The Pale Rose", zh: "苍白玫瑰", zhFrom: "wiki", realm: "swamp", kind: "outdoor", status: "live",
      nick: ["大船", "蒸汽船", "船", "桨轮船"],
      spot: ["沼泽正中一艘两层明轮船，这就是玩家说的大船。", "雾是灰白的，脚下是水和木栈道。"],
      pins: ["船的下层有多个入口，上层有电机和窗。", "旁边还有一条小虾船。小白房在岸上，不在甲板。"],
      warn: ["外圈很多是水，看起来能抄近路，其实要绕栈道。", "从上层跳下去看清水深，有的位置直接落地吃刀。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/pale-rose/callout.jpg", credit: "steam", note: "船有上下层。这张是整图。" }]
    },
    {
      id: "grim-pantry", en: "Grim Pantry", zh: "阴森棚屋", zhFrom: "wiki", realm: "swamp", kind: "outdoor", status: "live",
      nick: ["食品库", "棚屋", "肉仓"],
      spot: ["没有大船。主楼是一间阴森的食品棚屋。", "同样是沼泽栈道。"],
      pins: ["棚屋是主楼，和小白房分开。", "码头和棚屋门口是两个报点。"],
      warn: ["棚屋不大，里面绕一圈就到头。", "栈道断头多，追击时先看木板是不是连到岸上。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/grim-pantry/callout.jpg", credit: "steam" }]
    },
    {
      id: "treatment", en: "Treatment Theatre", zh: "疗程教室", zhFrom: "community", realm: "lery", kind: "indoor", status: "live",
      nick: ["医院", "莱里", "电疗室", "疗程", "手术室"],
      spot: ["一进门就是医院室内，白墙、病房、没有任何室外。", "没有小白房，也没有玉米和树。"],
      pins: ["手术室/电疗室在中部，用来当锚点。", "图书馆、浴室这些房间功能比东西南北好用。", "两扇出口门在建筑外圈，长得不是室外铁门。"],
      warn: ["走廊左右对称，最容易迷路。记房间牌子，不要记「我刚往左转」。", "同一层角落容易刷三台靠很近的电机。", "死胡同是单门病房，进之前看有没有窗或第二扇门。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/treatment/callout.jpg", credit: "steam", note: "Wiki 上这张图的轮廓文件只是外框尺寸，不是平面图，所以这里只用报点图。" }]
    },
    {
      id: "mothers-dwelling", en: "Mother's Dwelling", zh: "母亲的住所", zhFrom: "community", realm: "redforest", kind: "outdoor", status: "live",
      nick: ["母宅", "红森林房子", "母亲"],
      spot: ["红森林里一栋很大的木屋，窗多，周围是红树。", "天色偏青，不是冷风的黄。"],
      pins: ["木屋是主楼，上下都有窗。", "小白房在林子另一头。"],
      warn: ["这张图曾经很大，现在仍偏大，从主楼跑到对面要时间。", "红树挡视线，沿屋墙转到小白房比穿林稳。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/mothers-dwelling/callout.jpg", credit: "steam" }]
    },
    {
      id: "temple", en: "The Temple of Purgation", zh: "赎罪神庙", zhFrom: "community", realm: "redforest", kind: "outdoor", status: "live",
      nick: ["神庙", "庙", "净化"],
      spot: ["一座石庙，不是木屋。有台阶和地下结构。", "还是红森林的树和青雾。"],
      pins: ["神庙本体是主楼，地穴是第二个报点。", "小白房在庙外的林子里。"],
      warn: ["台阶和地穴只有少数出入口，下去之前看清楼梯在哪。", "庙前空地很直，不要在台阶上修机。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/temple/callout.jpg", credit: "steam" }]
    },
    {
      id: "badham", en: "Badham Preschool", zh: "巴德姆幼儿园", zhFrom: "community", realm: "springwood", kind: "outdoor", status: "live",
      nick: ["学前班", "幼儿园", "小学", "弗莱迪", "春木", "巴德汉", "巴德姆"],
      spot: ["街中间是一所幼儿园，四周是居民房。", "天是紫色的。这不是寂静岭那所室内小学。"],
      pins: ["幼儿园是主楼，地下室可能在里面。", "周围房子是副报点，小白房在街区外侧。"],
      warn: ["排位只剩学前班 I。II 到 V 只在自定义，不要拿老图对现在的房子位置。", "居民房有的只有一个门，追击时别钻进没窗的客厅。"],
      views: [{ g: "报点图", t: "学前班 I", src: "assets/maps/badham/callout.jpg", credit: "steam", note: "版本 8.6.0 起排位关闭地图变种。这里是仍在排位里的 I。" }]
    },
    {
      id: "the-game", en: "The Game", zh: "游戏", zhFrom: "community", realm: "gideon", kind: "indoor", status: "live",
      nick: ["肉厂", "肉联厂", "电锯", "吉迪恩", "游戏图"],
      spot: ["全室内的肉联厂，铁墙、冷库、浴室，没有天。", "开局先看脚下是上层还是下层，两层长得都像工厂。"],
      pins: ["上层图上标的是 Floor 0，下层是 Floor -1。", "浴室、冷库、掉洞是报点。没有室外小白房。", "两层用楼梯和地上的洞连接。"],
      warn: ["中间那组楼梯每局会换位置，图上的楼梯只是示意。", "洞口能掉到另一层，也可能掉到杀手旁边。", "同一层的角落房间容易变成三台电机挤在一起。"],
      views: [
        { g: "报点图", t: "上层 Floor 0", src: "assets/maps/the-game/callout-1.jpg", credit: "steam", note: "中央楼梯的位置每局可能变。" },
        { g: "报点图", t: "下层 Floor -1", src: "assets/maps/the-game/callout-2.jpg", credit: "steam", note: "中央楼梯的位置每局可能变。" }
      ]
    },
    {
      id: "family-residence", en: "Family Residence", zh: "家族宅邸", zhFrom: "community", realm: "yamaoka", kind: "outdoor", status: "live",
      nick: ["山冈", "日式", "宅邸", "家族"],
      spot: ["一栋两层日式大宅，纸门和木廊。", "院子是山冈那种橙青色，有石灯。"],
      pins: ["大宅是主楼。有的墙可以破坏，不是每面墙都能绕。", "小白房在宅子外面。"],
      warn: ["纸门被拆掉之后路线会变，追击时看门还在不在。", "二楼走廊长，尽头有时没有窗。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/family-residence/callout.jpg", credit: "steam", note: "主楼有两层。这张是整图。排位只用原始布局。" }]
    },
    {
      id: "sanctum", en: "Sanctum of Wrath", zh: "愤怒圣所", zhFrom: "community", realm: "yamaoka", kind: "outdoor", status: "live",
      nick: ["神社", "鸟居", "圣所"],
      spot: ["主楼是神社，有鸟居和长台阶，不是住宅。", "还是山冈的橙青配色。"],
      pins: ["神社高台是主楼。台阶上下是两个报点。", "小白房在神社围墙外。"],
      warn: ["台阶中间没有掩体。", "神社侧面的围墙会把你引进单出口。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/sanctum/callout.jpg", credit: "steam" }]
    },
    {
      id: "ormond-resort", en: "Mount Ormond Resort", zh: "奥蒙德山度假村", zhFrom: "community", realm: "ormond", kind: "outdoor", status: "live",
      nick: ["雪地", "滑雪", "度假村", "木屋", "缆车"],
      spot: ["雪、松树、一栋多层木屋度假楼。", "能看到缆车或雪地车，不是矿井。"],
      pins: ["木屋是主楼，能上楼再从阳台跳下。", "小白房在雪地里，和木屋隔着空地。"],
      warn: ["排位只用原始度假村，变种不进排位。", "二楼跳下去之前看地上有没有东西，雪地空降很伤。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/ormond-resort/callout.jpg", credit: "steam", note: "主楼有多层。这张是整图。" }]
    },
    {
      id: "ormond-mine", en: "Ormond Lake Mine", zh: "奥蒙德湖矿场", zhFrom: "community", realm: "ormond", kind: "outdoor", status: "live",
      nick: ["雪地矿", "湖矿", "矿洞", "电梯"],
      spot: ["还是雪，但主建筑是矿场和井架，不是滑雪木屋。", "和麦克米兰的窒息矿井不是同一张。这里有雪。"],
      pins: ["矿楼和电梯是主报点。", "小白房在雪地外侧。"],
      warn: ["矿楼里落差大，跳错层要绕很久才回得去。", "电梯井旁边不要站在能被直接看到的电机上。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/ormond-mine/callout.jpg", credit: "steam" }]
    },
    {
      id: "hawkins", en: "The Underground Complex", zh: "地下设施", zhFrom: "community", realm: "hawkins", kind: "indoor", status: "live",
      nick: ["实验室", "霍金斯", "怪形", "地下"],
      spot: ["全室内实验室，有连廊和上下层，没有天空。", "没有小白房。墙是实验室的白和绿。"],
      pins: ["先分清自己在下层大厅还是上层连廊。", "出口在设施两端，黄色标记在结构图上。", "隔离室是成就地标，实战用大房间的形状认路。"],
      warn: ["连廊多，掉下去和跑楼梯不是同一条路。", "结构图上的红点是落点，不要把落点当出口。", "实验室房间门少，钻进单门实验室之前先找窗。"],
      views: [
        { g: "报点图", t: "整图", src: "assets/maps/hawkins/callout.jpg", credit: "steam" },
        { g: "结构图", t: "分层", src: "assets/maps/hawkins/outline.png", credit: "hawkins" }
      ]
    },
    {
      id: "dead-dawg", en: "Dead Dawg Saloon", zh: "死狗酒馆", zhFrom: "community", realm: "glenvale", kind: "outdoor", status: "live",
      nick: ["酒馆", "西部", "死狗", "牛仔"],
      spot: ["西部主街，一座酒馆是主楼，旁边有绞架。", "土是干的，天是黄褐色，不是沼泽。"],
      pins: ["酒馆是主楼。绞架和水车一类的东西做副报点。", "小白房在镇外。"],
      warn: ["酒馆有上下，二楼窗跳到街上很直。", "主街没有掩体，修机去房子侧面。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/dead-dawg/callout.jpg", credit: "steam" }]
    },
    {
      id: "midwich", en: "Midwich Elementary School", zh: "米德维奇小学", zhFrom: "community", realm: "silent", kind: "indoor", status: "live",
      nick: ["小学", "寂静岭", "钟楼", "米德维奇"],
      spot: ["全室内的学校，中间是中庭，中庭里有钟楼。", "不是巴德姆那种外面还有居民房的幼儿园。"],
      pins: ["1 层认钟楼、门厅、医务室。", "2 层认图书馆、音乐教室、化学教室。", "两层用楼梯和中庭连着。没有室外小白房。"],
      warn: ["教室很多只有一个门。进教室前看有没有第二出口。", "中庭是空的，被追时不要在钟楼脚下停。", "同一层连续三间教室如果都有电机，先推开一台。"],
      views: [
        { g: "报点图", t: "1F 钟楼", src: "assets/maps/midwich/callout-2.jpg", credit: "steam" },
        { g: "报点图", t: "2F", src: "assets/maps/midwich/callout-1.jpg", credit: "steam" },
        { g: "官方平面", t: "1F", src: "assets/maps/midwich/outline-lower.png", credit: "wiki" },
        { g: "官方平面", t: "2F", src: "assets/maps/midwich/outline-upper.png", credit: "wiki", note: "Wiki 标题写成 1st/2nd Floor，指的是楼上，对应报点图的 Floor 2。" }
      ]
    },
    {
      id: "rpd-east", en: "Raccoon City Police Station East Wing", zh: "浣熊市警察局东翼", zhFrom: "community", realm: "raccoon", kind: "indoor", status: "live",
      nick: ["警察局", "警局", "RPD", "R.P.D.", "东翼", "浣熊", "图书馆"],
      spot: ["全室内警察局。东翼开局能用的是主厅东侧这一套房间。", "另一翼的门是封死的，不是你还没找到路。"],
      pins: ["主厅是锚点，两层都有。", "用本翼平面看蓝区。双翼对照只用来记房间英文名。", "1 层和 2 层用主厅楼梯连。"],
      warn: ["红区不要撞门，那是封死的。", "明星办公室、馆长室这种小房间先看有没有第二扇门。", "不要把 2v8 的双翼全开图当成现在这局。"],
      views: [
        { g: "本翼平面", t: "1F", src: "assets/maps/rpd-east/outline-lower.png", credit: "wiki" },
        { g: "本翼平面", t: "2F", src: "assets/maps/rpd-east/outline-upper.png", credit: "wiki" },
        { g: "双翼对照", t: "1F", src: "assets/maps/rpd-full/callout-2.jpg", credit: "steam", note: "这是东西翼连在一起的旧图，只用来认房间名。排位东翼走不到另一翼。" },
        { g: "双翼对照", t: "2F", src: "assets/maps/rpd-full/callout-1.jpg", credit: "steam", note: "图上写的是 2nd Floor。排位东翼走不到另一翼。" }
      ]
    },
    {
      id: "rpd-west", en: "Raccoon City Police Station West Wing", zh: "浣熊市警察局西翼", zhFrom: "community", realm: "raccoon", kind: "indoor", status: "live",
      nick: ["警察局", "警局", "RPD", "R.P.D.", "西翼", "浣熊"],
      spot: ["还是警察局，但封死的是另一套房间。", "先看主厅，再看自己能进的是西办公室这一侧还是图书馆这一侧。"],
      pins: ["以本翼平面的蓝区为准。", "主厅楼梯连接 1 层和 2 层。", "双翼对照图上的房间名可以读，路径不能照着走。"],
      warn: ["东翼和西翼是两张图，不是同一张图的两层。", "小房间没有窗就当死胡同。", "出口在建筑边缘，不是主厅中间。"],
      views: [
        { g: "本翼平面", t: "1F", src: "assets/maps/rpd-west/outline-lower.png", credit: "wiki" },
        { g: "本翼平面", t: "2F", src: "assets/maps/rpd-west/outline-upper.png", credit: "wiki" },
        { g: "双翼对照", t: "1F", src: "assets/maps/rpd-full/callout-2.jpg", credit: "steam", note: "旧版双翼图，只用来认房间名。" },
        { g: "双翼对照", t: "2F", src: "assets/maps/rpd-full/callout-1.jpg", credit: "steam", note: "旧版双翼图的 2 层。" }
      ]
    },
    {
      id: "rpd-full", en: "Raccoon City Police Station", zh: "浣熊市警察局（双翼）", zhFrom: "community", realm: "raccoon", kind: "indoor", status: "2v8",
      nick: ["警察局", "警局", "RPD", "双翼", "2v8", "浣熊"],
      spot: ["东西翼同时打开的大警察局。排位不会进。", "只在 2v8 里出现。"],
      pins: ["1 层主厅把东办公室和西办公室连在一起。", "2 层是图书馆、明星办公室、馆长室、美术室这一层。"],
      warn: ["如果你在排位，打开东翼或西翼，不要用这张全开图找路。", "图很大，从西头跑到东头很亏，先在自己这半边找电机。"],
      views: [
        { g: "报点图", t: "1F", src: "assets/maps/rpd-full/callout-2.jpg", credit: "steam" },
        { g: "报点图", t: "2F", src: "assets/maps/rpd-full/callout-1.jpg", credit: "steam" }
      ]
    },
    {
      id: "eyrie", en: "Eyrie of Crows", zh: "乌鸦巢穴", zhFrom: "community", realm: "boneyard", kind: "outdoor", status: "live",
      nick: ["鸦巢", "鸟巢", "沙漠神殿", "乌鸦"],
      spot: ["沙漠里一座很高的主建筑，乌鸦多。", "死亡沙漠是另一张，那边没有这座高楼，全是墓碑。"],
      pins: ["高楼是主楼。", "小白房在沙地外侧。"],
      warn: ["主楼落差大，从高处跳要看落点。", "沙漠空地很直，板子在建筑边上，不在空地中间。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/eyrie/callout.jpg", credit: "steam" }]
    },
    {
      id: "dead-sands", en: "Dead Sands", zh: "死亡沙漠", zhFrom: "community", realm: "boneyard", kind: "outdoor", status: "live",
      nick: ["沙漠", "墓碑", "沙地", "坟墓"],
      spot: ["没有高楼。小白房周围是墓碑、小墓室和石头。", "和乌鸦巢穴同一片沙漠，但主建筑换成了坟地。"],
      pins: ["小白房就是中心。墓室和喷泉做副报点。", "外圈是沙和围栏。"],
      warn: ["墓碑挡视线，但挡不住刀，不要贴着矮墓碑修机。", "小墓室可能只有一个门。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/dead-sands/callout.jpg", credit: "steam" }]
    },
    {
      id: "garden-of-joy", en: "Garden of Joy", zh: "欢乐花园", zhFrom: "community", realm: "withered", kind: "outdoor", status: "live",
      nick: ["鬼屋", "大别墅", "洋房", "花园"],
      spot: ["一栋很大的两层洋房，房子本身扭得很厉害。", "院子里有花圃、停车空地，天是枯萎之岛那种雷云。"],
      pins: ["洋房是主楼，楼上有固定能找到的房间结构。", "小白房在院子另一侧。"],
      warn: ["主楼很强，板和窗都多，但里面也容易迷路。", "不要在主楼里把所有板都砸完，外面板区更危险。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/garden-of-joy/callout.jpg", credit: "steam", note: "主楼有两层。这张是整图。" }]
    },
    {
      id: "greenville", en: "Greenville Square", zh: "格林威尔广场", zhFrom: "community", realm: "withered", kind: "outdoor", status: "live",
      nick: ["电影院", "广场", "格林维尔", "艾伦"],
      spot: ["主楼是一座亮着霓虹的电影院。", "广场上有雕像、树和停车场，不是洋房。"],
      pins: ["电影院是主楼。雕像在广场中部。", "小白房在电影院侧面。"],
      warn: ["电影院门口很亮、很直。", "停车场的车只能挡一部分视线。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/greenville/callout.jpg", credit: "steam" }]
    },
    {
      id: "freddy", en: "Freddy Fazbear's Pizza", zh: "费斯熊的披萨店", zhFrom: "community", realm: "withered", kind: "outdoor", status: "live",
      nick: ["披萨", "披萨店", "玩具熊", "费斯熊", "FNAF"],
      spot: ["一块草地上的披萨店，门口有霓虹招牌和停车场。", "店是主楼，不是整张图。外面还有小白房。"],
      pins: ["舞台在店里，舞台前那台电机修好，动画会动一下。", "小白房在店外的草地一侧。"],
      warn: ["店里隔间多，员工区可能只有一个门。", "不要把店内当成全室内图，大门在草地外圈。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/freddy/callout.jpg", credit: "steam" }]
    },
    {
      id: "fallen-refuge", en: "Fallen Refuge", zh: "坠落避难所", zhFrom: "community", realm: "withered", kind: "outdoor", status: "live",
      nick: ["避难所", "监狱塔", "行尸", "别开门"],
      spot: ["主楼是监狱塔接医院门，门上是「别开门」那种医院。", "还是枯萎之岛的雷云和浮岛边。"],
      pins: ["塔楼是主楼，里面有一台电机，成就和这台有关。", "小白房单独在旁边，不要和塔楼认成一栋。"],
      warn: ["塔楼本身是一块短墙类迷宫，不大，绕完就要出去。", "门口的尸体和门只是装饰，撞不开。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/fallen-refuge/callout.jpg", credit: "steam" }]
    },
    {
      id: "shattered-square", en: "The Shattered Square", zh: "残垣广场", zhFrom: "community", realm: "borgo", kind: "outdoor", status: "live",
      nick: ["广场", "村子", "着火", "博尔戈", "残垣"],
      spot: ["着火的中世纪木屋村子，主楼是较大的那栋燃着的房子。", "雾是青黑色的，不是红森林。"],
      pins: ["着火主楼、小白房、中间的木屋，三个点。", "绞架和市集在这张图的固定装饰里，报点图上能对上位置。"],
      warn: ["木屋有的只有一扇门。", "空地是直的，板子在房子边上。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/shattered-square/callout.jpg", credit: "steam" }]
    },
    {
      id: "forgotten-ruins", en: "Forgotten Ruins", zh: "遗忘废墟", zhFrom: "community", realm: "borgo", kind: "outdoor", status: "live",
      nick: ["地牢", "废墟", "地下城", "DND", "龙与地下城"],
      spot: ["地面是废塔和小白房，雾和残垣广场一样。", "另外有一整层地牢，在地面之下。"],
      pins: ["地面先找塔和小白房。板区每局变，图上没画死。", "地牢比地面固定：书房、刑房、柱厅可以按图认。", "地牢入口是楼梯，不是随便一个洞。"],
      warn: ["下地牢之前记楼梯在哪，里面追击很容易找不到上来的路。", "地面这张报点图很简，只能用来定方向，不能用来找每一块板。"],
      views: [
        { g: "报点图", t: "地面", src: "assets/maps/forgotten-ruins/callout-1.jpg", credit: "steam", note: "只标了塔、小白房和时钟。板区每局会变。" },
        { g: "报点图", t: "地牢", src: "assets/maps/forgotten-ruins/callout-2.jpg", credit: "steam", note: "地牢内部比地面固定。楼梯在图的一侧。" }
      ]
    },
    {
      id: "toba", en: "Toba Landing", zh: "多巴着陆点", zhFrom: "community", realm: "dvarka", kind: "outdoor", status: "live",
      nick: ["外星", "丛林", "着陆", "基地", "花"],
      offering: { en: "Alien Flora", zh: "外星植物", secret: true, scope: "只提高多巴着陆点，不是整个德瓦卡。" },
      spot: ["外星丛林，主楼是人类基地站，旁边有探测车和怪花。", "不是飞船。飞船是诺斯特罗莫。"],
      pins: ["基地站是主楼。探测车和花是副报点。", "小白房在丛林外侧。"],
      warn: ["植物很高，挡视线。", "基地站里房间不多，看清门再往里修机。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/toba/callout.jpg", credit: "steam" }]
    },
    {
      id: "nostromo", en: "Nostromo Wreckage", zh: "诺斯特罗莫号残骸", zhFrom: "community", realm: "dvarka", kind: "outdoor", status: "live",
      nick: ["飞船", "异形", "残骸", "诺斯特罗莫"],
      offering: { en: "Airlock Doors", zh: "气闸门", secret: true, scope: "只提高诺斯特罗莫号残骸。" },
      spot: ["一座坠毁的大飞船压在地图一侧，这是主楼。", "旁边还有一艘小的救生艇，另外有小白房。"],
      pins: ["餐厅里有一台比较固定的电机。", "船是一层，用坡道进出，不是上下两层平面。", "救生艇是副报点。"],
      warn: ["船内走廊像室内图，但大门在船外面的空地边缘。", "有的走廊尽头是破洞，不是出口。"],
      views: [{ g: "报点图", t: "整图", src: "assets/maps/nostromo/callout-1.jpg", credit: "steam", note: "指南里另有两张 GIF 细节，没有收进页面。认路用这一张总图。" }]
    },
    {
      id: "trickster", en: "Trickster's Delusion", zh: "诡计妄念", zhFrom: "community", realm: "sleepless", kind: "outdoor", status: "live",
      nick: ["夜店", "霓虹", "韩国街", "诡计", "无眠", "市场"],
      spot: ["霓虹街道加一座夜店，不是室内单一建筑。", "地面像城市路口，有路障，不是浮岛。" ],
      pins: ["图上 12 和 8 标了大门。夜店在 1 到 2 点。市场在中间。小白房靠近 8 到 9。", "Wiki：夜店看台边有一台固定电机，市场也有一台固定电机。", "高街和低街是两排店铺，用店名报点比用左右好。"],
      warn: ["巷子多，报点要带店名，只说「巷子」对不上。", "夜店下层舞池进不去，能走的是吧台和后台。", "车库门会突然响，不是杀手来了。"],
      views: [{ g: "报点图", t: "总图", src: "assets/maps/trickster/callout-1.png", credit: "trick" }]
    },
    {
      id: "hartshorne", en: "Hartshorne Mall", zh: "哈茨霍恩商场", zhFrom: "community", realm: "subdivisions", kind: "indoor", status: "live",
      nick: ["商场", "购物中心", "喷泉", "阈限", "哈茨霍恩"],
      spot: ["全室内两层商场。先找喷泉和健身房。", "有广播找人，那是地图自己的声音。"],
      pins: ["喷泉、健身房、大商店、施工区、室内小白房。", "上层图把商店名画全了。下层图只重点画了喷泉和健身房。", "两层用楼梯和落点连接。"],
      warn: ["健身房、施工区和楼上落点有变体，图不能当成每一局的板位。", "商店走廊容易是死胡同，进店先看有没有第二个口。", "作者说一侧大门比较固定，另一侧大门可能在另一层。通电后两层都看一眼。"],
      views: [
        { g: "手绘平面", t: "上层", src: "assets/maps/hartshorne/callout-1.png", credit: "mall", note: "商店名比较全。板和落点会变。" },
        { g: "手绘平面", t: "下层", src: "assets/maps/hartshorne/callout-2.png", credit: "mall", note: "只重点画了下层健身房、喷泉和一侧大门，周围格子没画完。" }
      ]
    }
  ]
};
