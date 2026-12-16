(() => {
  'use strict';

  const PLUGIN_ID = 'ning_fuben_studio';
  const PLUGIN_VERSION = '1.0.2';
  const PLUGIN_NAME = '宁宁无限流副本工坊';
  const INJECT_ID = 'ning_fuben_director_inject';
  const STORAGE_KEY_CFG = 'ning_fuben_cfg_v1';
  const STORAGE_KEY_LIB = 'ning_fuben_lib_v1';
  const STORAGE_KEY_CHAT_MAP = 'ning_fuben_chat_map_v1';

  const hostWin = (() => {
    try {
      if (window.parent && window.parent !== window && window.parent.document) {
        return window.parent;
      }
    } catch (_) {}
    return window;
  })();
  const hostDoc = hostWin.document;

  const getStorage = () => {
    try { return hostWin.localStorage; } catch (_) { return window.localStorage; }
  };
  const getTH = () => window.TavernHelper || hostWin.TavernHelper || null;
  const getST = () => hostWin.SillyTavern || window.SillyTavern || null;
  const getEventOn = () => (typeof window.eventOn === 'function' ? window.eventOn : (typeof hostWin.eventOn === 'function' ? hostWin.eventOn : null));
  const getTavernEvents = () => window.tavern_events || hostWin.tavern_events || null;

  if (hostWin.__NING_FUBEN_LOADED__) {
    try { hostWin.__NING_FUBEN_CLEANUP__ && hostWin.__NING_FUBEN_CLEANUP__(); } catch (_) {}
  }
  hostWin.__NING_FUBEN_LOADED__ = true;

  const DEFAULT_CONFIG = {
    theme: 'glass', // glass | dark | light
    glassAlpha: 0.78,
    fabEmoji: '🌀',
    fabSize: 48,
    fabAutoDock: true,
    fabSide: 'right',
    fabTop: 180,
    injectDepth: 1,
    injectRole: 'system', // system | user
    antiPassBuck: true,
    perChatState: true,
    useRecentAi: false,
    recentAiCount: 6,
    customApiEnabled: false,
    customApiUrl: '',
    customApiKey: '',
    customApiModel: '',
    customApiModels: []
  };

  const PRESET_DUNGEONS = [
    {
      id: 'preset_renan_ward',
      isPreset: true,
      title: '午夜四楼：仁安疗养院',
      genre: '规则怪谈',
      difficulty: '进阶诡谲',
      tone: '微恐氛围 · 细节推理',
      createdAt: '预设剧本',
      publicSummary: '暴雨夜，你作为新入职的夜班护理员被调往已封锁多年的仁安疗养院四楼。电梯门合上后，1至3楼的按键全部熄灭，唯有走廊尽头的护士站亮着惨白的灯。',
      publicRules: [
        '1. 零点至五点期间，若听到404病房传出敲击声，请隔门回应“药已送达”，绝对不要开门查看。',
        '2. 佩戴蓝色胸牌的医生只会在奇数整点巡房；若在偶数点遇见他，请立刻低头数清地砖缝隙，直到脚步声消失。',
        '3. 护士站抽屉里只有三支红色体温计，如果发现多出第四支，请立即将其折断并丢进医废桶。',
        '4. 记住，四楼没有413号病房。若你看见413的门牌，说明你已经走反了方向。'
      ],
      clearCondition: '在仁安疗养院四楼熬过三个午夜巡房周期，或查明四楼封锁的真正原因并找到前往天台的消防钥匙。',
      openingPrompt: '【系统提示：已进入无限流副本《午夜四楼：仁安疗养院》】请立即以沉浸式开场展开副本第一幕：暴雨拍打着窗玻璃，我正站在四楼电梯口，手里拿着一份皱巴巴的《夜班护理守则》和一串冷冰冰的钥匙。请自然呈现环境氛围、初始规则提示，并安排第一个异样事件或NPC登场，不要向我提问如何设计剧情。',
      secretTruth: '三年前四楼发生过一场被院方掩盖的违规药物试验事故，413病房其实是院长私设的隔离室。真正危险的并非失控的病人，而是每晚伪装成“蓝牌医生”清理目击者的院长执念。',
      outline: [
        '第一幕【入职初夜】：熟悉四楼走廊与护士站，触发第一次异常（第四支体温计或错位的门牌），结识躲在配药室的幸存护士。',
        '第二幕【规则矛盾】：两条守则同时冲突（偶数点蓝牌医生巡房 + 404敲门），迫使玩家利用环境漏洞而非死守规则脱险。',
        '第三幕【413真相】：通过配药记录与病历碎片拼出413病房的位置，发现所谓“病人”反而在试图提醒护理员逃生。',
        '第四幕【午夜破局】：在院长执念全面封锁走廊前，拿到藏在旧病历柜里的天台钥匙，或当众揭穿蓝牌医生的伪装完成通关。'
      ],
      foreshadowing: [
        { text: '护士站值班表上，前任夜班护士的离职日期被红笔反复涂改。', status: '待埋下' },
        { text: '404病房门缝下塞着一张折成千纸鹤的旧处方笺。', status: '待埋下' },
        { text: '蓝牌医生的白大褂袖口总有一股挥之不去的焦糊味与消毒水混合气味。', status: '待埋下' },
        { text: '走廊消防栓玻璃后隐约贴着一张手写便签，字迹与守则截然不同。', status: '待埋下' }
      ],
      npcs: [
        '林护士（配药室幸存者）：表面胆小神经质，实则掌握半份真实病历，在玩家证明可信后会交出旧档案室密码。',
        '蓝牌医生（核心威胁）：温文尔雅却从不眨眼，专门猎杀违反规则或接近413真相的人。',
        '404号病人（暗线助力）：不会说话，只会用敲击摩尔斯节奏或塞纸条的方式传递避险提示。'
      ]
    },
    {
      id: 'preset_huaiyin_bride',
      isPreset: true,
      title: '红纸新娘：槐阴村七日',
      genre: '中式民俗',
      difficulty: '噩梦求生',
      tone: '民俗诡异 · 宿命反转',
      createdAt: '预设剧本',
      publicSummary: '大雾封山，你受邀作为远房表亲来到与世隔绝的槐阴村参加一场“冲喜大婚”。村口老槐树挂满褪色红绸，祠堂锣鼓只在黄昏后响起，而新娘至今未曾露面。',
      publicRules: [
        '1. 日落之后切勿站在老槐树树荫下抬头数枝头红绸。',
        '2. 村中喜宴上若有人递来未剪开的红纸剪影，必须双手接过并藏于袖中，不可当众丢弃。',
        '3. 听见迎亲唢呐声靠近院门时，立刻熄灭屋内灯火并背对门窗，直至锣声远去。',
        '4. 绝不可在祠堂内直呼“新娘”二字，须尊称“红衣娘娘”。'
      ],
      clearCondition: '在第七日大婚拜堂完成前，找出被替换的生辰八字并破坏祠堂地下的借命阵，或成功替代祭品逃出迷雾山道。',
      openingPrompt: '【系统提示：已进入无限流副本《红纸新娘：槐阴村七日》】请直接开始副本第一幕：山雾湿冷，我刚踏入槐阴村村口，老槐树上的红绸在无风中轻轻晃动，村长带着诡异热情的笑容迎上来，引我前往偏院落脚。请自然抛出诡异习俗细节与第一个暗藏杀机的试探，推进剧情发展。',
      secretTruth: '槐阴村并非在办喜事，而是每隔七年用外乡女子的八字与纸人合婚，为病重的宗族长老续命。真正的新娘早在二十年前就已葬身槐树下，如今在夜里游荡的红衣影既是厉鬼也是想要毁掉村子的复仇者。',
      outline: [
        '第一幕【入村接风】：入住偏院，发现房中铜镜倒影延迟半拍，并在喜宴上收到第一份暗藏警示的红纸剪影。',
        '第二幕【夜半迎亲】：唢呐声破雾而来，同行的外乡人因好奇窥窗失踪，留下半截沾满槐花汁的红绳。',
        '第三幕【纸扎铺秘辛】：潜入村尾盲眼纸扎匠的小屋，得知生辰帖被藏在祠堂供桌暗格，并发现红衣新娘并非盲目杀人。',
        '第四幕【七日拜堂】：大婚当夜迷雾翻涌，在宗族护卫与纸人傀儡的围堵下烧毁假八字帖，借红衣新娘的怨气反杀破局。'
      ],
      foreshadowing: [
        { text: '偏院水井里捞出的喜糖盒，里面装的不是糖而是晒干的槐树籽。', status: '待埋下' },
        { text: '村里所有年轻女子的左腕上都系着一条早已发黑的旧红线。', status: '待埋下' },
        { text: '盲眼纸扎匠剪纸时从不用剪刀，纸人眉眼却神似前一位失踪的访客。', status: '待埋下' },
        { text: '祠堂牌位最底层有一块被倒扣着、刻痕深重的无字木牌。', status: '待埋下' }
      ],
      npcs: [
        '周村长（笑面虎）：满口宗族礼法，暗中监视所有外来者动向，负责在第六夜核对八字。',
        '盲眼纸扎匠（中立关键人）：当年被迫给真新娘扎替身的人，心怀愧疚，用隐晦童谣指点生路。',
        '阿杏（送茶丫鬟）：看似普通村姑，实则是上一轮逃脱失败、半纸化的残魂。'
      ]
    },
    {
      id: 'preset_k404_train',
      isPreset: true,
      title: '永冻列车：K404 次雪夜',
      genre: '暴风雪山庄',
      difficulty: '烧脑推理',
      tone: '密闭悬疑 · 时间循环',
      createdAt: '预设剧本',
      publicSummary: '暴雪封轨，你登上一列本不该停靠的绿皮卧铺列车 K404。车窗外是无边白雪，广播播报距离终点站还有三小时，但你手腕上的手表却在每次经过隧道后倒退十五分钟。',
      publicRules: [
        '1. 检票员查票时必须出示与你铺位号一致的车票，遗失车票者将被请往“餐车后厨”。',
        '2. 列车进入黑暗隧道的十秒内，不可离开当前车厢，也不可与邻铺搭话。',
        '3. 7号软卧车厢门锁若自行弹开，请立刻反锁并拉严窗帘。',
        '4. 不要相信广播里任何关于“提前到站”的通知。'
      ],
      clearCondition: '在列车能源彻底耗尽冻毙全员之前，找出导致时间回溯的“异常乘客”并拉下驾驶室的真正制动阀。',
      openingPrompt: '【系统提示：已进入无限流副本《永冻列车：K404 次雪夜》】请直接展开第一幕：车厢暖气发出嘶哑的咔哒声，窗外暴雪呼啸，我坐在6号硬卧车厢里核对手中的车票。广播刚刚响起刺耳的电流音，紧接着列车第一次驶入漆黑隧道，车灯骤暗。请主动推进车厢异变与乘客互动。',
      secretTruth: 'K404早在十年前就因雪崩坠谷，列车上藏着一位用执念不断重演事故前三小时的幸存工程师。只要有人能指出他行李箱里的真相并打破“完美避险”的执念循环，列车就能停在真正的雪原站台。',
      outline: [
        '第一幕【首次回溯】：体验隧道十秒黑暗与手表倒流，发现邻铺乘客的咖啡杯恢复了满杯状态。',
        '第二幕【失踪车票】：检票员开始逐节查票，车厢内出现第一起离奇失踪，牵出各怀鬼胎的几名关键乘客。',
        '第三幕【餐车密室】：潜入餐车后厨与7号软卧，发现十年之前的旧报纸与乘客名单对照表。',
        '第四幕【终末制动】：暴雪撕裂车厢连接处，在最终一次隧道黑暗降临前与执念体对峙，拉下紧急制动逃离永冻循环。'
      ],
      foreshadowing: [
        { text: '列车水牌上的“始发年份”油漆剥落，隐约露出十年前的旧字样。', status: '待埋下' },
        { text: '沉默寡言的工程师每次进隧道前都会下意识摸向胸口一块停摆的怀表。', status: '待埋下' },
        { text: '检票员的打孔钳在车票上留下的不是圆孔，而是锯齿状的雪花缺口。', status: '待埋下' }
      ],
      npcs: [
        '陈工（退休列车工程师）：核心执念源，温和细心，总在事故节点前悄悄修补破损门窗。',
        '白手套检票员（规则执行者）：严格遵循列车秩序，任何破坏票务规则的人都会被强制带走。',
        '女记者苏漫（同行玩家/NPC）：敏锐多疑，手里握着一张拍到模糊雪崩照片的拍立得。'
      ]
    },
    {
      id: 'preset_medusa_cruise',
      isPreset: true,
      title: '沉雾游轮：美杜莎号晚宴',
      genre: '生存博弈',
      difficulty: '进阶诡谲',
      tone: '华丽暗黑 · 身份博弈',
      createdAt: '预设剧本',
      publicSummary: '你持一张烫金匿名请柬登上了驶入公海浓雾的豪华游轮“美杜莎号”。甲板钟声敲响九下，船长宣布本航次共有十二位贵宾，但只有拿到“白银船票”的人才能在明早靠岸时活着下船。',
      publicRules: [
        '1. 每位贵宾进入宴会厅必须佩戴与身份牌对应的面具，晚宴结束前禁止当众摘下。',
        '2. 游轮每两小时举行一次“筹码拍卖”，你可以用情报、道具或秘密换取白银船票碎片。',
        '3. 凌晨两点后严禁踏足负二层底舱，那里属于“不请自来的乘客”。',
        '4. 若有侍者向你端来泛着紫光的香槟，切勿饮用，但须礼貌致谢。'
      ],
      clearCondition: '在黎明靠岸前凑齐三枚白银船票碎片，或揭穿船长设局收割灵魂的骗局并夺取救生艇权限。',
      openingPrompt: '【系统提示：已进入无限流副本《沉雾游轮：美杜莎号晚宴》】请直接展开第一幕：水晶吊灯在轻微摇晃的宴会厅里折射出冷光，我戴着半面蕾丝面具站在香槟塔旁，手里攥着一枚初始筹码与烫金请柬。船长的声音刚刚通过留声机响起，一位带着神秘笑意的贵宾朝我走了过来。',
      secretTruth: '“白银船票”本身就是筛选祭品的诱饵——船长与海雾深处的古神做过交易，凑齐船票的人其实会被送去顶替船长。真正的生路藏在底舱被囚禁的真正大副手中，只有破坏主引擎室的祭坛罗盘才能让游轮驶出迷雾。',
      outline: [
        '第一幕【假面开席】：熟悉宴会厅格局与贵宾暗流，遭遇第一次香槟试探与筹码交易邀请。',
        '第二幕【拍卖暗战】：第一场筹码拍卖爆发信任危机，一名高调炫耀船票碎片的贵宾离奇石化。',
        '第三幕【底舱潜行】：借侍者通道潜入负二层，发现所谓“白银船票”背面的诅咒铭文，解救被困大副。',
        '第四幕【破雾靠岸】：船长察觉异常启动全船封锁，在迷雾触手攀上甲板之际毁掉祭坛罗盘，强行驾艇脱险。'
      ],
      foreshadowing: [
        { text: '宴会厅尽头的油画里，历任船长的胸口都别着一枚白银船票胸针。', status: '待埋下' },
        { text: '侍者们走路几乎没有脚步声，衣领下隐约可见干涸的盐霜。', status: '待埋下' },
        { text: '救生艇甲板的铁链上挂着一把新换的铜锁，钥匙槽里塞着半张海图。', status: '待埋下' }
      ],
      npcs: [
        '黑鸦面具贵宾（情报贩子）：精明狡猾，喜欢做等价交换，知道底舱入口却不愿亲自涉险。',
        '船长（幕后操盘手）：举止优雅，用温和语调煽动贵宾互相猜忌争夺船票。',
        '大副老柯（底舱囚徒）：唯一清醒的船员，知道如何关闭引擎室罗盘。'
      ]
    }
  ];

  const GENRE_OPTIONS = [
    '规则怪谈', '中式民俗', '暴风雪山庄', '生存逃杀',
    '病院惊魂', '古宅解谜', '校园诡异', '海上幽灵船', '赛博废土', '全随机'
  ];
  const DIFFICULTY_OPTIONS = ['新手试炼', '进阶诡谲', '噩梦求生', '地狱绝境'];
  const TONE_OPTIONS = ['微恐悬疑', '烧脑推理', '高能逃杀', '群像博弈', '民俗诡异', '克苏鲁不可名状'];

  // ---------- Utilities ----------
  function safeJsonParse(str, fallback) {
    try { return JSON.parse(str); } catch (_) { return fallback; }
  }

  function loadConfig() {
    const saved = safeJsonParse(getStorage().getItem(STORAGE_KEY_CFG) || '{}', {});
    const merged = Object.assign({}, DEFAULT_CONFIG, saved);
    if (!Array.isArray(merged.customApiModels)) merged.customApiModels = [];
    return merged;
  }

  function saveConfig(cfg) {
    try { getStorage().setItem(STORAGE_KEY_CFG, JSON.stringify(cfg)); } catch (_) {}
  }

  function loadUserLibrary() {
    const arr = safeJsonParse(getStorage().getItem(STORAGE_KEY_LIB) || '[]', []);
    return Array.isArray(arr) ? arr : [];
  }

  function saveUserLibrary(list) {
    try { getStorage().setItem(STORAGE_KEY_LIB, JSON.stringify(list)); } catch (_) {}
  }

  function loadChatMap() {
    const obj = safeJsonParse(getStorage().getItem(STORAGE_KEY_CHAT_MAP) || '{}', {});
    return obj && typeof obj === 'object' ? obj : {};
  }

  function saveChatMap(map) {
    try { getStorage().setItem(STORAGE_KEY_CHAT_MAP, JSON.stringify(map)); } catch (_) {}
  }

  function getCurrentChatKey(cfg) {
    if (!cfg.perChatState) return '__global__';
    try {
      const st = getST();
      const ctx = st && st.getContext ? st.getContext() : null;
      if (ctx) {
        const cid = ctx.chatId || ctx.groupId || (ctx.characterId != null ? 'char_' + ctx.characterId : '');
        if (cid) return String(cid);
      }
    } catch (_) {}
    return '__global__';
  }

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function genId(prefix) {
    return (prefix || 'fb') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function nowLabel() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function cloneObj(o) {
    return safeJsonParse(JSON.stringify(o), null);
  }

  function normalizeDungeon(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const toArr = (v) => {
      if (Array.isArray(v)) return v.map((x) => String(x || '').trim()).filter(Boolean);
      if (typeof v === 'string') return v.split(/\n+/).map((x) => x.trim()).filter(Boolean);
      return [];
    };
    const normForeshadow = (v) => {
      if (Array.isArray(v)) {
        return v.map((item) => {
          if (typeof item === 'string') return { text: item.trim(), status: '待埋下' };
          if (item && typeof item === 'object') {
            return {
              text: String(item.text || item.content || item.clue || '').trim(),
              status: ['待埋下', '已埋待回收', '已回收'].includes(item.status) ? item.status : '待埋下'
            };
          }
          return null;
        }).filter((x) => x && x.text);
      }
      if (typeof v === 'string') {
        return v.split(/\n+/).map((s) => s.trim()).filter(Boolean).map((text) => ({ text, status: '待埋下' }));
      }
      return [];
    };

    return {
      id: String(raw.id || genId('custom')),
      isPreset: Boolean(raw.isPreset),
      title: String(raw.title || '未命名无限流副本').trim(),
      genre: String(raw.genre || '无限流').trim(),
      difficulty: String(raw.difficulty || '进阶诡谲').trim(),
      tone: String(raw.tone || '微恐悬疑').trim(),
      createdAt: String(raw.createdAt || nowLabel()),
      publicSummary: String(raw.publicSummary || '').trim(),
      publicRules: toArr(raw.publicRules),
      clearCondition: String(raw.clearCondition || '').trim(),
      openingPrompt: String(raw.openingPrompt || '').trim(),
      secretTruth: String(raw.secretTruth || '').trim(),
      outline: toArr(raw.outline),
      foreshadowing: normForeshadow(raw.foreshadowing),
      npcs: toArr(raw.npcs)
    };
  }

  // ---------- State ----------
  let config = loadConfig();
  let userLibrary = loadUserLibrary().map(normalizeDungeon).filter(Boolean);
  let chatMap = loadChatMap();

  let uiState = {
    isOpen: false,
    activeTab: 'current', // current | generate | library | settings
    libFilter: 'all', // all | custom | preset
    libSearch: '',
    genGenre: '规则怪谈',
    genDifficulty: '进阶诡谲',
    genTone: '微恐悬疑',
    genExtra: '',
    isGenerating: false,
    isFetchingModels: false,
    modelFetchStatus: '',
    draftDungeon: null,
    editingCurrent: false,
    previewDungeonId: null
  };

  function getChatState() {
    const key = getCurrentChatKey(config);
    if (!chatMap[key]) {
      chatMap[key] = { enabled: false, activeDungeon: null };
    }
    return chatMap[key];
  }

  function setChatState(patch) {
    const key = getCurrentChatKey(config);
    chatMap[key] = Object.assign({ enabled: false, activeDungeon: null }, chatMap[key] || {}, patch);
    saveChatMap(chatMap);
    syncInjection();
  }

  // ---------- Custom API Model Fetching ----------
  function normalizeBaseApiUrl(rawUrl) {
    let url = String(rawUrl || '').trim().replace(/\/+$/, '');
    url = url.replace(/\/chat\/completions$/i, '');
    url = url.replace(/\/models$/i, '');
    return url;
  }

  function extractModelIdsFromPayload(data) {
    let list = [];
    if (Array.isArray(data)) {
      list = data;
    } else if (data && Array.isArray(data.data)) {
      list = data.data;
    } else if (data && Array.isArray(data.models)) {
      list = data.models;
    }
    const ids = list.map((item) => {
      if (typeof item === 'string') return item.trim();
      if (item && typeof item === 'object') {
        const id = item.id || item.name || item.model || '';
        return String(id).replace(/^models\//, '').trim();
      }
      return '';
    }).filter(Boolean);
    return Array.from(new Set(ids)).sort((a, b) => a.localeCompare(b));
  }

  async function handleFetchCustomModels() {
    if (uiState.isFetchingModels) return;
    const urlInput = hostDoc.getElementById('nf-api-url');
    const keyInput = hostDoc.getElementById('nf-api-key');
    const modelInput = hostDoc.getElementById('nf-api-model');
    if (urlInput) config.customApiUrl = urlInput.value.trim();
    if (keyInput) config.customApiKey = keyInput.value.trim();
    if (modelInput) config.customApiModel = modelInput.value.trim();
    saveConfig(config);

    if (!config.customApiUrl) {
      showToast('请先填写 API Base URL');
      return;
    }

    uiState.isFetchingModels = true;
    uiState.modelFetchStatus = '正在拉取模型列表…';
    renderModal();

    const base = normalizeBaseApiUrl(config.customApiUrl);
    const candidates = /\/v\d+(?:beta\d*)?$/i.test(base)
      ? [`${base}/models`]
      : [`${base}/v1/models`, `${base}/models`];

    const headers = { 'Accept': 'application/json' };
    if (config.customApiKey) {
      headers['Authorization'] = 'Bearer ' + config.customApiKey;
    }

    let lastErr = '';
    let fetched = [];

    for (const endpoint of candidates) {
      try {
        const resp = await fetch(endpoint, { method: 'GET', headers });
        if (!resp.ok) {
          lastErr = `HTTP ${resp.status}`;
          continue;
        }
        const data = await resp.json();
        const ids = extractModelIdsFromPayload(data);
        if (ids.length) {
          fetched = ids;
          break;
        } else {
          lastErr = '返回列表为空';
        }
      } catch (err) {
        lastErr = err && err.message ? err.message : '网络或跨域(CORS)受限';
      }
    }

    uiState.isFetchingModels = false;
    if (fetched.length) {
      config.customApiModels = fetched;
      if (!config.customApiModel || !fetched.includes(config.customApiModel)) {
        config.customApiModel = fetched[0];
      }
      saveConfig(config);
      uiState.modelFetchStatus = `已成功拉取 ${fetched.length} 个模型`;
      showToast(`拉取成功！共 ${fetched.length} 个模型`);
    } else {
      uiState.modelFetchStatus = `拉取失败（${lastErr || '请检查地址、Key 或接口是否允许浏览器跨域'}），也可直接手动填写模型名`;
      showToast('拉取模型失败，可检查 URL/Key 或手动填写');
    }
    renderModal();
  }

  // ---------- SillyTavern & TavernHelper Bridges ----------
  function buildInjectionPrompt(dungeon) {
    if (!dungeon) return '';
    const lines = [
      '【无限流副本导演脚本 — 后台强制执行（严禁直接向玩家剧透暗线真相）】',
      `副本名称：${dungeon.title}`,
      `题材/难度：${dungeon.genre} ｜ ${dungeon.difficulty} ｜ 氛围：${dungeon.tone}`,
      '',
      '【明面背景】',
      dungeon.publicSummary || '无',
      '',
      '【已知表面规则/禁忌】',
      ...(dungeon.publicRules.length ? dungeon.publicRules : ['无']),
      '',
      '【主线通关条件】',
      dungeon.clearCondition || '无',
      '',
      '【后台暗线真相（严禁直接剧透，仅用于保持逻辑严密与合理埋线）】',
      dungeon.secretTruth || '无',
      '',
      '【分幕推进大纲】',
      ...(dungeon.outline.length ? dungeon.outline : ['按副本逻辑自然推进']),
      '',
      '【伏笔清单（请寻找自然时机逐步埋下并在后期回收）】',
      ...(dungeon.foreshadowing.length
        ? dungeon.foreshadowing.map((f, i) => `${i + 1}. [${f.status}] ${f.text}`)
        : ['无']),
      '',
      '【关键NPC与隐藏线索】',
      ...(dungeon.npcs.length ? dungeon.npcs : ['无'])
    ];

    if (config.antiPassBuck) {
      lines.push(
        '',
        '【演出铁律】',
        '1. 你是本无限流副本的导演兼世界运转者，必须严格按上述设定与伏笔自主推进剧情、主动抛出环境异变、危机事件、NPC互动与线索。',
        '2. 严禁把副本设计权、规则设定或下一步剧情走向推给玩家（禁止反问“你觉得这里有什么规则”“接下来你想触发什么事件”）。',
        '3. 保持沉浸感，不要直接泄露【后台暗线真相】，让玩家通过探索与互动逐步拼凑真相。'
      );
    }

    return lines.join('\n');
  }

  function syncInjection() {
    const st = getChatState();
    const shouldInject = Boolean(st.enabled && st.activeDungeon);
    const content = shouldInject ? buildInjectionPrompt(st.activeDungeon) : '';

    try {
      const th = getTH();
      if (th && typeof th.injectPrompts === 'function' && typeof th.uninjectPrompts === 'function') {
        try { th.uninjectPrompts([INJECT_ID]); } catch (_) {}
        if (shouldInject && content) {
          th.injectPrompts([
            {
              id: INJECT_ID,
              position: 'in_chat',
              depth: Number(config.injectDepth) || 1,
              role: config.injectRole === 'user' ? 'user' : 'system',
              content,
              should_scan: false
            }
          ]);
        }
        return;
      }
    } catch (_) {}

    try {
      const stObj = getST();
      const ctx = stObj && stObj.getContext ? stObj.getContext() : null;
      if (ctx && typeof ctx.setExtensionPrompt === 'function') {
        const roleNum = config.injectRole === 'user' ? 1 : 0;
        ctx.setExtensionPrompt(
          INJECT_ID,
          shouldInject ? content : '',
          1, // IN_CHAT
          Number(config.injectDepth) || 1,
          false,
          roleNum
        );
      }
    } catch (_) {}
  }

  function getRecentAiOnlyMessages(limit) {
    const n = Math.max(1, Math.min(50, Number(limit) || 6));
    let rawMsgs = [];
    try {
      const th = getTH();
      if (th && typeof th.getChatMessages === 'function') {
        const res = th.getChatMessages('0-{{lastMessageId}}');
        if (Array.isArray(res)) rawMsgs = res;
      }
    } catch (_) {}

    if (!rawMsgs.length) {
      try {
        const stObj = getST();
        const ctx = stObj && stObj.getContext ? stObj.getContext() : null;
        if (ctx && Array.isArray(ctx.chat)) rawMsgs = ctx.chat;
      } catch (_) {}
    }

    const aiMsgs = rawMsgs.filter((m) => {
      if (!m) return false;
      if (m.is_user === true || m.is_system === true) return false;
      if (m.role && m.role !== 'assistant') return false;
      const text = String(m.message || m.mes || '').trim();
      return text.length > 0;
    });

    return aiMsgs.slice(-n).map((m, idx) => {
      const text = String(m.message || m.mes || '').trim();
      const clipped = text.length > 1200 ? text.slice(0, 1200) + '…' : text;
      return `【AI剧情片段 ${idx + 1}】\n${clipped}`;
    });
  }

  async function callModelForDungeon(systemPrompt, userPrompt) {
    if (config.customApiEnabled && config.customApiUrl && config.customApiKey) {
      let base = normalizeBaseApiUrl(config.customApiUrl);
      const url = /\/v\d+(?:beta\d*)?$/i.test(base)
        ? `${base}/chat/completions`
        : `${base}/v1/chat/completions`;
      const resp = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + config.customApiKey.trim()
        },
        body: JSON.stringify({
          model: config.customApiModel.trim() || 'gpt-4o-mini',
          temperature: 0.85,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ]
        })
      });
      if (!resp.ok) {
        throw new Error(`独立API请求失败 (${resp.status})`);
      }
      const data = await resp.json();
      const content = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      if (!content) throw new Error('独立API返回内容为空');
      return String(content);
    }

    const combined = `${systemPrompt}\n\n${userPrompt}`;
    const th = getTH();
    if (th && typeof th.generateRaw === 'function') {
      const res = await th.generateRaw({
        ordered_prompts: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ]
      });
      if (typeof res === 'string' && res.trim()) return res;
    }

    const stObj = getST();
    const ctx = stObj && stObj.getContext ? stObj.getContext() : null;
    if (ctx && typeof ctx.generateRaw === 'function') {
      const res = await ctx.generateRaw({ prompt: combined, systemPrompt });
      if (typeof res === 'string' && res.trim()) return res;
    }
    if (ctx && typeof ctx.generateQuietPrompt === 'function') {
      const res = await ctx.generateQuietPrompt({ quietPrompt: combined });
      if (typeof res === 'string' && res.trim()) return res;
    }

    throw new Error('未检测到可用的酒馆生成接口，可在设置中开启独立API或检查酒馆连接');
  }

  function parseDungeonFromAiText(rawText, meta) {
    let cleaned = String(rawText || '').trim();
    const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenceMatch && fenceMatch[1]) {
      cleaned = fenceMatch[1].trim();
    } else {
      const firstBrace = cleaned.indexOf('{');
      const lastBrace = cleaned.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace > firstBrace) {
        cleaned = cleaned.slice(firstBrace, lastBrace + 1);
      }
    }

    const parsed = safeJsonParse(cleaned, null);
    if (parsed && typeof parsed === 'object') {
      return normalizeDungeon(Object.assign({
        id: genId('custom'),
        isPreset: false,
        genre: meta.genre,
        difficulty: meta.difficulty,
        tone: meta.tone,
        createdAt: nowLabel()
      }, parsed));
    }

    return normalizeDungeon({
      id: genId('custom'),
      isPreset: false,
      title: `${meta.genre}·新副本`,
      genre: meta.genre,
      difficulty: meta.difficulty,
      tone: meta.tone,
      createdAt: nowLabel(),
      publicSummary: '副本已生成（未能按标准JSON分段，完整内容已放入暗线大纲中，可点击编辑整理）。',
      publicRules: ['1. 请遵循副本内出现的一切明面提示。'],
      clearCondition: '查明副本真相并存活至通关节点。',
      openingPrompt: '【系统提示：已进入新无限流副本】请依据注入的副本脚本，直接开启第一幕剧情，自然抛出环境、规则与第一个异样事件。',
      secretTruth: rawText.slice(0, 2000),
      outline: ['请展开暗线查看完整生成内容。'],
      foreshadowing: [],
      npcs: []
    });
  }

  async function fillOpeningToInput(dungeon) {
    if (!dungeon) return;
    setChatState({ enabled: true, activeDungeon: cloneObj(dungeon) });

    const text = dungeon.openingPrompt ||
      `【系统提示：已进入无限流副本《${dungeon.title}》】请严格按照后台注入的副本脚本开启第一幕：自然呈现场景氛围、表面规则与首个异常事件或NPC登场，自主推进剧情。`;

    const textarea = hostDoc.querySelector('#send_textarea');
    if (textarea) {
      const existing = textarea.value.trim();
      textarea.value = existing ? `${existing}\n\n${text}` : text;
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
      textarea.dispatchEvent(new Event('change', { bubbles: true }));
      closePanel();
      try {
        textarea.focus();
        textarea.setSelectionRange(textarea.value.length, textarea.value.length);
      } catch (_) {}
      showToast('已装备副本并填入输入框，确认后再发送～');
      return;
    }

    try {
      await hostWin.navigator.clipboard.writeText(text);
      showToast('已装备副本！开场语已复制，可粘贴到输入框');
    } catch (_) {
      showToast('已装备并开启注入，请手动输入开场消息');
    }
    closePanel();
  }

  // ---------- Toast ----------
  let toastTimer = null;
  function showToast(msg) {
    let el = hostDoc.getElementById('nf-toast');
    if (!el) {
      el = hostDoc.createElement('div');
      el.id = 'nf-toast';
      hostDoc.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  // ---------- Styles ----------
  const STYLE_ID = 'ning-fuben-styles';
  function injectStyles() {
    let old = hostDoc.getElementById(STYLE_ID);
    if (old) old.remove();
    const style = hostDoc.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #nf-root {
        --nf-bg: rgba(245, 247, 255, var(--nf-alpha, 0.78));
        --nf-card: rgba(255, 255, 255, 0.58);
        --nf-card-hover: rgba(255, 255, 255, 0.76);
        --nf-border: rgba(255, 255, 255, 0.52);
        --nf-text: #1f2430;
        --nf-muted: #5f687a;
        --nf-accent: #6c63ff;
        --nf-accent-soft: rgba(108, 99, 255, 0.14);
        --nf-danger: #e5484d;
        --nf-success: #22a06b;
        --nf-warn: #d97706;
        --nf-input-bg: rgba(255, 255, 255, 0.72);
        --nf-shadow: 0 20px 50px rgba(20, 26, 48, 0.22);
        --nf-blur: blur(22px) saturate(160%);
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Microsoft YaHei", sans-serif;
      }
      #nf-root[data-theme="dark"] {
        --nf-bg: #14161d;
        --nf-card: #1d202b;
        --nf-card-hover: #252938;
        --nf-border: rgba(255, 255, 255, 0.10);
        --nf-text: #eef1f7;
        --nf-muted: #98a1b5;
        --nf-accent: #8b82ff;
        --nf-accent-soft: rgba(139, 130, 255, 0.18);
        --nf-input-bg: #12141b;
        --nf-shadow: 0 22px 54px rgba(0, 0, 0, 0.6);
        --nf-blur: none;
      }
      #nf-root[data-theme="light"] {
        --nf-bg: #f8f5ef;
        --nf-card: #fffdf9;
        --nf-card-hover: #f3eee4;
        --nf-border: rgba(90, 75, 55, 0.14);
        --nf-text: #2a241d;
        --nf-muted: #766a5c;
        --nf-accent: #7a5af8;
        --nf-accent-soft: rgba(122, 90, 248, 0.12);
        --nf-input-bg: #ffffff;
        --nf-shadow: 0 18px 42px rgba(58, 46, 30, 0.14);
        --nf-blur: none;
      }

      #nf-fab {
        position: fixed;
        z-index: 99990;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        user-select: none;
        touch-action: none;
        background: rgba(255, 255, 255, 0.72);
        backdrop-filter: blur(14px) saturate(160%);
        -webkit-backdrop-filter: blur(14px) saturate(160%);
        border: 1.5px solid rgba(255, 255, 255, 0.65);
        box-shadow: 0 8px 24px rgba(30, 34, 60, 0.24);
        transition: opacity 0.3s ease, transform 0.25s ease, left 0.25s ease, right 0.25s ease;
      }
      #nf-fab.nf-fab-dark {
        background: rgba(28, 32, 44, 0.88);
        border-color: rgba(255, 255, 255, 0.16);
      }
      #nf-fab.nf-fab-idle {
        opacity: 0.34;
      }
      #nf-fab.nf-fab-idle.nf-dock-right {
        transform: translateX(35%);
      }
      #nf-fab.nf-fab-idle.nf-dock-left {
        transform: translateX(-35%);
      }
      #nf-fab:hover, #nf-fab:active {
        opacity: 1 !important;
        transform: translateX(0) scale(1.05) !important;
      }
      #nf-fab .nf-fab-dot {
        position: absolute;
        top: 2px;
        right: 2px;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: #22c55e;
        border: 2px solid #fff;
        display: none;
      }
      #nf-fab.nf-running .nf-fab-dot {
        display: block;
      }

      #nf-overlay {
        position: fixed;
        inset: 0;
        z-index: 99995;
        background: rgba(12, 16, 28, 0.42);
        backdrop-filter: blur(4px);
        -webkit-backdrop-filter: blur(4px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 12px;
        box-sizing: border-box;
      }
      #nf-overlay.open {
        display: flex;
      }

      #nf-modal {
        width: min(680px, 100%);
        height: min(88dvh, 780px);
        max-height: 94dvh;
        background: var(--nf-bg);
        backdrop-filter: var(--nf-blur);
        -webkit-backdrop-filter: var(--nf-blur);
        border: 1px solid var(--nf-border);
        border-radius: 22px;
        box-shadow: var(--nf-shadow);
        color: var(--nf-text);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      @media (max-width: 600px) {
        #nf-overlay { padding: 0; }
        #nf-modal {
          width: 100%;
          height: 100dvh;
          max-height: 100dvh;
          border-radius: 0;
          border: none;
        }
      }

      .nf-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 16px 10px;
        border-bottom: 1px solid var(--nf-border);
        gap: 8px;
        flex-shrink: 0;
      }
      .nf-title-wrap {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
      }
      .nf-title {
        font-size: 16px;
        font-weight: 700;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .nf-ver {
        font-size: 11px;
        padding: 2px 7px;
        border-radius: 999px;
        background: var(--nf-accent-soft);
        color: var(--nf-accent);
        font-weight: 600;
      }
      .nf-header-actions {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }
      .nf-icon-btn {
        border: 1px solid var(--nf-border);
        background: var(--nf-card);
        color: var(--nf-text);
        border-radius: 10px;
        height: 32px;
        padding: 0 10px;
        font-size: 13px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
      }
      .nf-icon-btn:hover { background: var(--nf-card-hover); }

      .nf-status-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 16px;
        background: var(--nf-card);
        border-bottom: 1px solid var(--nf-border);
        gap: 10px;
        flex-shrink: 0;
        flex-wrap: wrap;
      }
      .nf-status-left {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        flex: 1;
      }
      .nf-dot {
        width: 9px;
        height: 9px;
        border-radius: 50%;
        background: var(--nf-muted);
        flex-shrink: 0;
      }
      .nf-dot.on { background: var(--nf-success); box-shadow: 0 0 8px rgba(34, 160, 107, 0.6); }
      .nf-status-text {
        font-size: 13px;
        font-weight: 600;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .nf-tabs {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 6px;
        padding: 10px 14px 8px;
        flex-shrink: 0;
      }
      .nf-tab {
        border: 1px solid transparent;
        background: var(--nf-card);
        color: var(--nf-muted);
        border-radius: 12px;
        padding: 8px 4px;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        text-align: center;
        transition: all 0.18s ease;
      }
      .nf-tab.active {
        background: var(--nf-accent);
        color: #fff;
        box-shadow: 0 4px 14px rgba(108, 99, 255, 0.32);
      }

      .nf-body {
        flex: 1;
        overflow-y: auto;
        padding: 8px 14px 20px;
        -webkit-overflow-scrolling: touch;
      }

      .nf-card {
        background: var(--nf-card);
        border: 1px solid var(--nf-border);
        border-radius: 16px;
        padding: 13px 14px;
        margin-bottom: 12px;
      }
      .nf-card-title {
        font-size: 14px;
        font-weight: 700;
        margin-bottom: 8px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .nf-sub {
        font-size: 12px;
        color: var(--nf-muted);
        line-height: 1.5;
      }
      .nf-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin: 6px 0;
      }
      .nf-tag {
        font-size: 11.5px;
        padding: 3px 9px;
        border-radius: 999px;
        background: var(--nf-accent-soft);
        color: var(--nf-accent);
        font-weight: 600;
      }
      .nf-tag.muted {
        background: rgba(128, 136, 156, 0.14);
        color: var(--nf-muted);
      }
      .nf-tag.ok {
        background: rgba(34, 160, 107, 0.16);
        color: var(--nf-success);
      }

      .nf-list {
        margin: 0;
        padding-left: 18px;
        font-size: 13px;
        line-height: 1.65;
      }
      .nf-list li { margin-bottom: 5px; }

      .nf-details {
        border: 1px dashed var(--nf-border);
        border-radius: 12px;
        padding: 9px 11px;
        margin-top: 8px;
        background: rgba(128, 136, 156, 0.05);
      }
      .nf-details summary {
        cursor: pointer;
        font-size: 13px;
        font-weight: 700;
        color: var(--nf-text);
        list-style: none;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .nf-details summary::-webkit-details-marker { display: none; }
      .nf-details summary::after {
        content: '点击展开防剧透 ▾';
        font-size: 11px;
        font-weight: 500;
        color: var(--nf-muted);
      }
      .nf-details[open] summary::after {
        content: '收起 ▴';
      }
      .nf-details-body {
        margin-top: 9px;
        padding-top: 9px;
        border-top: 1px solid var(--nf-border);
        font-size: 13px;
        line-height: 1.65;
      }

      .nf-btn-row {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 10px;
      }
      .nf-btn {
        border: 1px solid var(--nf-border);
        background: var(--nf-card-hover);
        color: var(--nf-text);
        border-radius: 11px;
        padding: 8px 13px;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
      }
      .nf-btn:disabled { opacity: 0.55; cursor: not-allowed; }
      .nf-btn.primary {
        background: var(--nf-accent);
        color: #fff;
        border-color: transparent;
      }
      .nf-btn.success {
        background: var(--nf-success);
        color: #fff;
        border-color: transparent;
      }
      .nf-btn.danger {
        background: rgba(229, 72, 77, 0.14);
        color: var(--nf-danger);
        border-color: rgba(229, 72, 77, 0.3);
      }
      .nf-btn.sm {
        padding: 5px 10px;
        font-size: 12px;
        border-radius: 9px;
      }

      .nf-chip-group {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin: 6px 0 10px;
      }
      .nf-chip {
        border: 1px solid var(--nf-border);
        background: var(--nf-input-bg);
        color: var(--nf-text);
        border-radius: 999px;
        padding: 5px 11px;
        font-size: 12.5px;
        cursor: pointer;
      }
      .nf-chip.selected {
        background: var(--nf-accent);
        color: #fff;
        border-color: transparent;
      }

      .nf-field {
        margin-bottom: 11px;
      }
      .nf-label {
        display: block;
        font-size: 12.5px;
        font-weight: 600;
        margin-bottom: 5px;
        color: var(--nf-text);
      }
      .nf-input, .nf-textarea, .nf-select {
        width: 100%;
        box-sizing: border-box;
        border: 1px solid var(--nf-border);
        background: var(--nf-input-bg);
        color: var(--nf-text);
        border-radius: 11px;
        padding: 8px 11px;
        font-size: 13px;
        font-family: inherit;
        outline: none;
      }
      .nf-textarea {
        min-height: 76px;
        resize: vertical;
        line-height: 1.5;
      }
      .nf-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 6px 0;
      }
      .nf-switch {
        position: relative;
        width: 44px;
        height: 24px;
        border-radius: 999px;
        background: rgba(128, 136, 156, 0.35);
        cursor: pointer;
        border: none;
        flex-shrink: 0;
        transition: background 0.2s;
      }
      .nf-switch.on { background: var(--nf-success); }
      .nf-switch::after {
        content: '';
        position: absolute;
        top: 3px;
        left: 3px;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: #fff;
        transition: transform 0.2s;
      }
      .nf-switch.on::after { transform: translateX(20px); }

      .nf-foreshadow-item {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 8px;
        padding: 6px 0;
        border-bottom: 1px solid var(--nf-border);
      }
      .nf-foreshadow-item:last-child { border-bottom: none; }
      .nf-status-pill {
        flex-shrink: 0;
        font-size: 11px;
        padding: 2px 8px;
        border-radius: 999px;
        border: 1px solid var(--nf-border);
        background: var(--nf-input-bg);
        color: var(--nf-text);
        cursor: pointer;
      }
      .nf-status-pill[data-st="已埋待回收"] {
        background: rgba(217, 119, 6, 0.16);
        color: var(--nf-warn);
        border-color: rgba(217, 119, 6, 0.35);
      }
      .nf-status-pill[data-st="已回收"] {
        background: rgba(34, 160, 107, 0.16);
        color: var(--nf-success);
        border-color: rgba(34, 160, 107, 0.35);
      }

      .nf-empty {
        text-align: center;
        padding: 28px 14px;
        color: var(--nf-muted);
        font-size: 13px;
        line-height: 1.7;
      }

      #nf-toast {
        position: fixed;
        bottom: 24px;
        left: 50%;
        transform: translateX(-50%) translateY(16px);
        z-index: 100000;
        background: rgba(24, 28, 40, 0.92);
        color: #fff;
        padding: 9px 16px;
        border-radius: 999px;
        font-size: 13px;
        font-weight: 500;
        opacity: 0;
        pointer-events: none;
        transition: all 0.25s ease;
        box-shadow: 0 8px 24px rgba(0,0,0,0.28);
      }
      #nf-toast.show {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }
    `;
    hostDoc.head.appendChild(style);
  }

  // ---------- Render Helpers ----------
  function renderDungeonCardBody(dungeon, opts) {
    const allowForeshadowToggle = Boolean(opts && opts.allowForeshadowToggle);
    const rulesHtml = dungeon.publicRules.length
      ? `<ul class="nf-list">${dungeon.publicRules.map((r) => `<li>${escHtml(r)}</li>`).join('')}</ul>`
      : '<div class="nf-sub">暂无表面规则</div>';

    const outlineHtml = dungeon.outline.length
      ? `<ul class="nf-list">${dungeon.outline.map((o) => `<li>${escHtml(o)}</li>`).join('')}</ul>`
      : '<div class="nf-sub">暂无分幕大纲</div>';

    const npcsHtml = dungeon.npcs.length
      ? `<ul class="nf-list">${dungeon.npcs.map((n) => `<li>${escHtml(n)}</li>`).join('')}</ul>`
      : '<div class="nf-sub">暂无关键NPC记录</div>';

    const fsHtml = dungeon.foreshadowing.length
      ? dungeon.foreshadowing.map((f, idx) => `
          <div class="nf-foreshadow-item">
            <span>${escHtml(f.text)}</span>
            ${allowForeshadowToggle
              ? `<button class="nf-status-pill" data-action="cycle-fs" data-idx="${idx}" data-st="${escHtml(f.status)}">${escHtml(f.status)}</button>`
              : `<span class="nf-status-pill" data-st="${escHtml(f.status)}">${escHtml(f.status)}</span>`
            }
          </div>
        `).join('')
      : '<div class="nf-sub">暂无预设伏笔</div>';

    return `
      <div class="nf-tags">
        <span class="nf-tag">${escHtml(dungeon.genre)}</span>
        <span class="nf-tag muted">${escHtml(dungeon.difficulty)}</span>
        <span class="nf-tag muted">${escHtml(dungeon.tone)}</span>
        ${dungeon.isPreset ? '<span class="nf-tag ok">内置预设</span>' : '<span class="nf-tag ok">自定义保存</span>'}
      </div>
      <div style="font-size:13px;line-height:1.65;margin:8px 0;">${escHtml(dungeon.publicSummary)}</div>
      <div class="nf-label" style="margin-top:10px;">📜 已知表面规则 / 禁忌</div>
      ${rulesHtml}
      <div class="nf-label" style="margin-top:10px;">🎯 主线通关条件</div>
      <div style="font-size:13px;line-height:1.6;">${escHtml(dungeon.clearCondition)}</div>

      <details class="nf-details">
        <summary>🕵️ 核心真相与底层逻辑（防剧透）</summary>
        <div class="nf-details-body">${escHtml(dungeon.secretTruth || '暂无')}</div>
      </details>

      <details class="nf-details">
        <summary>📖 分幕剧情大纲（防剧透）</summary>
        <div class="nf-details-body">${outlineHtml}</div>
      </details>

      <details class="nf-details">
        <summary>🧩 预设伏笔清单（共 ${dungeon.foreshadowing.length} 条）</summary>
        <div class="nf-details-body">${fsHtml}</div>
      </details>

      <details class="nf-details">
        <summary>🎭 关键 NPC 与隐藏线索（防剧透）</summary>
        <div class="nf-details-body">${npcsHtml}</div>
      </details>
    `;
  }

  function renderCurrentTab() {
    const st = getChatState();
    const d = st.activeDungeon;

    if (!d) {
      return `
        <div class="nf-card">
          <div class="nf-empty">
            <div style="font-size:28px;margin-bottom:6px;">🌀</div>
            当前聊天还没有装备无限流副本<br/>
            平时走日常剧情保持休眠即可，0 token 消耗～
            <div class="nf-btn-row" style="justify-content:center;margin-top:14px;">
              <button class="nf-btn primary" data-action="go-tab" data-tab="generate">✨ 去生成新副本</button>
              <button class="nf-btn" data-action="go-tab" data-tab="library">📚 选一个预设/收藏副本</button>
            </div>
          </div>
        </div>
      `;
    }

    if (uiState.editingCurrent) {
      return `
        <div class="nf-card">
          <div class="nf-card-title">
            <span>✏️ 编辑当前副本</span>
            <button class="nf-btn sm" data-action="cancel-edit">取消</button>
          </div>
          <div class="nf-field">
            <label class="nf-label">副本名称</label>
            <input class="nf-input" id="nf-edit-title" value="${escHtml(d.title)}" />
          </div>
          <div class="nf-row" style="padding:0;margin-bottom:10px;">
            <div style="flex:1;">
              <label class="nf-label">题材</label>
              <input class="nf-input" id="nf-edit-genre" value="${escHtml(d.genre)}" />
            </div>
            <div style="flex:1;">
              <label class="nf-label">难度</label>
              <input class="nf-input" id="nf-edit-diff" value="${escHtml(d.difficulty)}" />
            </div>
          </div>
          <div class="nf-field">
            <label class="nf-label">明面背景</label>
            <textarea class="nf-textarea" id="nf-edit-summary">${escHtml(d.publicSummary)}</textarea>
          </div>
          <div class="nf-field">
            <label class="nf-label">表面规则（每行一条）</label>
            <textarea class="nf-textarea" id="nf-edit-rules">${escHtml(d.publicRules.join('\n'))}</textarea>
          </div>
          <div class="nf-field">
            <label class="nf-label">通关条件</label>
            <input class="nf-input" id="nf-edit-clear" value="${escHtml(d.clearCondition)}" />
          </div>
          <div class="nf-field">
            <label class="nf-label">开场触发语（点“填入输入框”时放入聊天框，不会自动发送）</label>
            <textarea class="nf-textarea" id="nf-edit-opening">${escHtml(d.openingPrompt)}</textarea>
          </div>
          <div class="nf-field">
            <label class="nf-label">核心真相（防剧透暗线）</label>
            <textarea class="nf-textarea" id="nf-edit-truth">${escHtml(d.secretTruth)}</textarea>
          </div>
          <div class="nf-field">
            <label class="nf-label">分幕大纲（每行一幕）</label>
            <textarea class="nf-textarea" id="nf-edit-outline">${escHtml(d.outline.join('\n'))}</textarea>
          </div>
          <div class="nf-field">
            <label class="nf-label">伏笔清单（每行一条）</label>
            <textarea class="nf-textarea" id="nf-edit-fs">${escHtml(d.foreshadowing.map((f) => f.text).join('\n'))}</textarea>
          </div>
          <div class="nf-field">
            <label class="nf-label">关键 NPC 与线索（每行一条）</label>
            <textarea class="nf-textarea" id="nf-edit-npcs">${escHtml(d.npcs.join('\n'))}</textarea>
          </div>
          <div class="nf-btn-row">
            <button class="nf-btn primary" data-action="save-edit">💾 保存修改</button>
            <button class="nf-btn" data-action="cancel-edit">取消</button>
          </div>
        </div>
      `;
    }

    const alreadySaved = userLibrary.some((item) => item.id === d.id);

    return `
      <div class="nf-card">
        <div class="nf-card-title">
          <span>${escHtml(d.title)}</span>
          <button class="nf-btn sm" data-action="start-edit">✏️ 编辑</button>
        </div>
        ${renderDungeonCardBody(d, { allowForeshadowToggle: true })}
        <div class="nf-btn-row" style="margin-top:14px;">
          <button class="nf-btn primary" data-action="fill-opening">📝 开场语填入输入框</button>
          <button class="nf-btn success" data-action="save-current-to-lib">${alreadySaved ? '💾 更新到副本库' : '💾 存入副本库'}</button>
          <button class="nf-btn danger" data-action="unequip-current">卸下副本</button>
        </div>
      </div>
    `;
  }

  function renderGenerateTab() {
    const genreChips = GENRE_OPTIONS.map((g) =>
      `<button class="nf-chip ${uiState.genGenre === g ? 'selected' : ''}" data-action="pick-genre" data-val="${escHtml(g)}">${escHtml(g)}</button>`
    ).join('');

    const diffChips = DIFFICULTY_OPTIONS.map((d) =>
      `<button class="nf-chip ${uiState.genDifficulty === d ? 'selected' : ''}" data-action="pick-diff" data-val="${escHtml(d)}">${escHtml(d)}</button>`
    ).join('');

    const toneChips = TONE_OPTIONS.map((t) =>
      `<button class="nf-chip ${uiState.genTone === t ? 'selected' : ''}" data-action="pick-tone" data-val="${escHtml(t)}">${escHtml(t)}</button>`
    ).join('');

    const countChips = [3, 5, 10, 20].map((c) =>
      `<button class="nf-chip ${Number(config.recentAiCount) === c ? 'selected' : ''}" data-action="pick-ai-count" data-val="${c}">最近 ${c} 层</button>`
    ).join('');

    let draftHtml = '';
    if (uiState.draftDungeon) {
      draftHtml = `
        <div class="nf-card">
          <div class="nf-card-title">
            <span>🎉 新副本已生成：${escHtml(uiState.draftDungeon.title)}</span>
          </div>
          <div class="nf-sub" style="margin-bottom:6px;">暗线真相、大纲和伏笔已默认折叠防剧透，满意可以直接装备或存入副本库以后复用～</div>
          ${renderDungeonCardBody(uiState.draftDungeon, { allowForeshadowToggle: false })}
          <div class="nf-btn-row" style="margin-top:14px;">
            <button class="nf-btn primary" data-action="draft-equip-fill">📝 装备并填入输入框</button>
            <button class="nf-btn" data-action="draft-equip">📌 仅装备</button>
            <button class="nf-btn success" data-action="draft-save-lib">💾 存入副本库</button>
          </div>
        </div>
      `;
    }

    return `
      <div class="nf-card">
        <div class="nf-card-title"><span>✨ AI 生成新副本</span></div>
        <div class="nf-label">1. 选择题材</div>
        <div class="nf-chip-group">${genreChips}</div>

        <div class="nf-label">2. 副本难度</div>
        <div class="nf-chip-group">${diffChips}</div>

        <div class="nf-label">3. 氛围基调</div>
        <div class="nf-chip-group">${toneChips}</div>

        <div class="nf-field">
          <label class="nf-label">4. 额外脑洞 / 避雷要求（选填）</label>
          <textarea class="nf-textarea" id="nf-gen-extra" placeholder="比如：想玩时间循环、希望有个表面温柔实则危险的NPC、主角是女性视角、不要太血腥…">${escHtml(uiState.genExtra)}</textarea>
        </div>

        <div class="nf-row">
          <div>
            <div class="nf-label" style="margin:0;">参考当前聊天最近 AI 回复（自动过滤你的输入）</div>
            <div class="nf-sub">开启后会读取最近几层纯 AI 回复衔接大世界，关闭则生成完全独立的新副本</div>
          </div>
          <button class="nf-switch ${config.useRecentAi ? 'on' : ''}" data-action="toggle-recent-ai"></button>
        </div>

        ${config.useRecentAi ? `
          <div class="nf-chip-group" style="align-items:center;">
            ${countChips}
            <input class="nf-input" id="nf-recent-count" type="number" min="1" max="50" value="${Number(config.recentAiCount) || 6}" style="width:74px;padding:4px 8px;" />
            <span class="nf-sub">层</span>
          </div>
        ` : ''}

        <div class="nf-btn-row">
          <button class="nf-btn primary" data-action="run-generate" ${uiState.isGenerating ? 'disabled' : ''}>
            ${uiState.isGenerating ? '⏳ 正在构思副本与伏笔…' : '🎲 生成完整副本'}
          </button>
        </div>
      </div>
      ${draftHtml}
    `;
  }

  function renderLibraryTab() {
    const allList = [...userLibrary, ...PRESET_DUNGEONS];
    const q = uiState.libSearch.trim().toLowerCase();
    const filtered = allList.filter((d) => {
      if (uiState.libFilter === 'custom' && d.isPreset) return false;
      if (uiState.libFilter === 'preset' && !d.isPreset) return false;
      if (q) {
        const hay = `${d.title} ${d.genre} ${d.difficulty} ${d.publicSummary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const cards = filtered.length ? filtered.map((d) => {
      const isPreview = uiState.previewDungeonId === d.id;
      return `
        <div class="nf-card">
          <div class="nf-card-title">
            <span>${escHtml(d.title)}</span>
            <span class="nf-sub">${escHtml(d.createdAt || '')}</span>
          </div>
          <div class="nf-tags">
            <span class="nf-tag">${escHtml(d.genre)}</span>
            <span class="nf-tag muted">${escHtml(d.difficulty)}</span>
            ${d.isPreset ? '<span class="nf-tag ok">内置预设</span>' : '<span class="nf-tag ok">我的保存</span>'}
          </div>
          <div class="nf-sub" style="margin:6px 0;">${escHtml(d.publicSummary)}</div>
          ${isPreview ? `<div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--nf-border);">${renderDungeonCardBody(d, { allowForeshadowToggle: false })}</div>` : ''}
          <div class="nf-btn-row">
            <button class="nf-btn primary sm" data-action="lib-equip-fill" data-id="${escHtml(d.id)}">📝 装备并填入输入框</button>
            <button class="nf-btn sm" data-action="lib-equip" data-id="${escHtml(d.id)}">📌 仅装备</button>
            <button class="nf-btn sm" data-action="lib-preview" data-id="${escHtml(d.id)}">${isPreview ? '收起预览' : '👁️ 防剧透预览'}</button>
            ${!d.isPreset ? `<button class="nf-btn sm" data-action="lib-export-one" data-id="${escHtml(d.id)}">📤 导出</button>` : ''}
            ${!d.isPreset ? `<button class="nf-btn danger sm" data-action="lib-delete" data-id="${escHtml(d.id)}">删除</button>` : ''}
          </div>
        </div>
      `;
    }).join('') : `<div class="nf-card"><div class="nf-empty">没有找到匹配的副本，试试切换筛选或去生成一个吧～</div></div>`;

    return `
      <div class="nf-card">
        <div class="nf-btn-row" style="margin-top:0;justify-content:space-between;align-items:center;">
          <div class="nf-chip-group" style="margin:0;">
            <button class="nf-chip ${uiState.libFilter === 'all' ? 'selected' : ''}" data-action="lib-filter" data-val="all">全部 (${allList.length})</button>
            <button class="nf-chip ${uiState.libFilter === 'custom' ? 'selected' : ''}" data-action="lib-filter" data-val="custom">我的保存 (${userLibrary.length})</button>
            <button class="nf-chip ${uiState.libFilter === 'preset' ? 'selected' : ''}" data-action="lib-filter" data-val="preset">内置预设 (${PRESET_DUNGEONS.length})</button>
          </div>
          <div style="display:flex;gap:6px;">
            <button class="nf-btn sm" data-action="lib-import">📥 导入</button>
            <button class="nf-btn sm" data-action="lib-export-all">📤 导出全部</button>
          </div>
        </div>
        <div style="margin-top:10px;">
          <input class="nf-input" id="nf-lib-search" placeholder="搜索副本名、题材或简介…" value="${escHtml(uiState.libSearch)}" />
        </div>
      </div>
      ${cards}
    `;
  }

  function renderSettingsTab() {
    const models = Array.isArray(config.customApiModels) ? config.customApiModels : [];
    const modelOptionsHtml = models.length
      ? `<div class="nf-field">
          <label class="nf-label">已拉取模型列表（共 ${models.length} 个，点选自动填入）</label>
          <select class="nf-select" id="nf-api-model-select">
            <option value="">-- 请选择模型 --</option>
            ${models.map((m) => `<option value="${escHtml(m)}" ${config.customApiModel === m ? 'selected' : ''}>${escHtml(m)}</option>`).join('')}
          </select>
        </div>`
      : '';

    return `
      <div class="nf-card">
        <div class="nf-card-title"><span>🎨 外观与主题</span></div>
        <div class="nf-chip-group">
          <button class="nf-chip ${config.theme === 'glass' ? 'selected' : ''}" data-action="set-theme" data-val="glass">🫧 毛玻璃</button>
          <button class="nf-chip ${config.theme === 'dark' ? 'selected' : ''}" data-action="set-theme" data-val="dark">🌙 夜间模式</button>
          <button class="nf-chip ${config.theme === 'light' ? 'selected' : ''}" data-action="set-theme" data-val="light">☀️ 日间纸书</button>
        </div>
        ${config.theme === 'glass' ? `
          <div class="nf-field">
            <label class="nf-label">毛玻璃不透明度：${Math.round(config.glassAlpha * 100)}%</label>
            <input type="range" id="nf-glass-alpha" min="45" max="95" value="${Math.round(config.glassAlpha * 100)}" style="width:100%;" />
          </div>
        ` : ''}
        <div class="nf-row">
          <div>
            <div class="nf-label" style="margin:0;">悬浮球图标</div>
            <div class="nf-sub">可自定义任意 Emoji</div>
          </div>
          <input class="nf-input" id="nf-fab-emoji" value="${escHtml(config.fabEmoji)}" style="width:74px;text-align:center;" />
        </div>
        <div class="nf-row">
          <div>
            <div class="nf-label" style="margin:0;">悬浮球空闲自动贴边半透明</div>
            <div class="nf-sub">不挡聊天内容，点击或悬停即恢复</div>
          </div>
          <button class="nf-switch ${config.fabAutoDock ? 'on' : ''}" data-action="toggle-fab-dock"></button>
        </div>
      </div>

      <div class="nf-card">
        <div class="nf-card-title"><span>⚙️ 注入与发送设置</span></div>
        <div class="nf-row">
          <div>
            <div class="nf-label" style="margin:0;">按聊天独立保存副本状态</div>
            <div class="nf-sub">不同角色卡/聊天各自记住开关与当前副本，日常卡零干扰</div>
          </div>
          <button class="nf-switch ${config.perChatState ? 'on' : ''}" data-action="toggle-per-chat"></button>
        </div>
        <div class="nf-row">
          <div>
            <div class="nf-label" style="margin:0;">防甩锅导演铁律</div>
            <div class="nf-sub">禁止主 AI 把副本规则和剧情设计权推给玩家</div>
          </div>
          <button class="nf-switch ${config.antiPassBuck ? 'on' : ''}" data-action="toggle-anti-buck"></button>
        </div>
        <div class="nf-row">
          <div>
            <div class="nf-label" style="margin:0;">注入深度（Depth）</div>
            <div class="nf-sub">建议 1 或 2，越靠前权重越高</div>
          </div>
          <input class="nf-input" id="nf-inject-depth" type="number" min="0" max="10" value="${Number(config.injectDepth) || 1}" style="width:74px;text-align:center;" />
        </div>
        <div class="nf-row">
          <div>
            <div class="nf-label" style="margin:0;">注入角色位</div>
          </div>
          <select class="nf-select" id="nf-inject-role" style="width:120px;">
            <option value="system" ${config.injectRole === 'system' ? 'selected' : ''}>System</option>
            <option value="user" ${config.injectRole === 'user' ? 'selected' : ''}>User</option>
          </select>
        </div>
      </div>

      <div class="nf-card">
        <div class="nf-card-title"><span>🔌 生成副本用的 API（选填）</span></div>
        <div class="nf-row">
          <div>
            <div class="nf-label" style="margin:0;">使用独立 API 生成副本</div>
            <div class="nf-sub">默认关闭（直接使用酒馆当前连接的模型，无需填 Key）</div>
          </div>
          <button class="nf-switch ${config.customApiEnabled ? 'on' : ''}" data-action="toggle-custom-api"></button>
        </div>
        ${config.customApiEnabled ? `
          <div class="nf-field">
            <label class="nf-label">API Base URL（OpenAI 兼容格式，填到 /v1 或域名即可）</label>
            <input class="nf-input" id="nf-api-url" placeholder="https://your-api-endpoint/v1" value="${escHtml(config.customApiUrl)}" />
          </div>
          <div class="nf-field">
            <label class="nf-label">API Key（仅存本机浏览器）</label>
            <input class="nf-input" type="password" id="nf-api-key" placeholder="sk-..." value="${escHtml(config.customApiKey)}" />
          </div>
          <div class="nf-btn-row" style="margin-top:0;margin-bottom:10px;">
            <button class="nf-btn sm" data-action="fetch-models" ${uiState.isFetchingModels ? 'disabled' : ''}>
              ${uiState.isFetchingModels ? '⏳ 正在拉取模型…' : '🔄 拉取模型列表'}
            </button>
            <button class="nf-btn primary sm" data-action="save-api-cfg">💾 保存 API 设置</button>
          </div>
          ${uiState.modelFetchStatus ? `<div class="nf-sub" style="margin-bottom:8px;">${escHtml(uiState.modelFetchStatus)}</div>` : ''}
          ${modelOptionsHtml}
          <div class="nf-field">
            <label class="nf-label">当前使用的模型名称（拉取后可选，也可手动填写）</label>
            <input class="nf-input" id="nf-api-model" placeholder="例如 gemini-2.5-pro / gpt-4o" value="${escHtml(config.customApiModel)}" />
          </div>
        ` : ''}
      </div>
    `;
  }

  // ---------- Main DOM & Events ----------
  let rootEl = null;
  let fabEl = null;
  let idleTimer = null;
  let mountTimers = [];

  function applyTheme() {
    if (!rootEl) return;
    rootEl.setAttribute('data-theme', config.theme || 'glass');
    rootEl.style.setProperty('--nf-alpha', String(config.glassAlpha || 0.78));
    if (fabEl) {
      fabEl.classList.toggle('nf-fab-dark', config.theme === 'dark');
      fabEl.style.width = `${config.fabSize}px`;
      fabEl.style.height = `${config.fabSize}px`;
      fabEl.style.fontSize = `${Math.round(config.fabSize * 0.48)}px`;
      const iconSpan = fabEl.querySelector('.nf-fab-icon');
      if (iconSpan) iconSpan.textContent = config.fabEmoji || '🌀';
      const st = getChatState();
      fabEl.classList.toggle('nf-running', Boolean(st.enabled && st.activeDungeon));
    }
  }

  function renderModal() {
    if (!rootEl) return;
    const overlay = rootEl.querySelector('#nf-overlay');
    if (!overlay) return;
    overlay.classList.toggle('open', uiState.isOpen);
    applyTheme();
    if (!uiState.isOpen) return;

    const st = getChatState();
    const isRunning = Boolean(st.enabled && st.activeDungeon);
    const statusLabel = isRunning
      ? `副本注入中：${st.activeDungeon.title}`
      : (st.activeDungeon ? `已休眠（日常模式）：${st.activeDungeon.title}` : '休眠中（日常模式 · 0 消耗）');

    const themeIcon = config.theme === 'glass' ? '🫧' : (config.theme === 'dark' ? '🌙' : '☀️');

    let tabBody = '';
    if (uiState.activeTab === 'current') tabBody = renderCurrentTab();
    else if (uiState.activeTab === 'generate') tabBody = renderGenerateTab();
    else if (uiState.activeTab === 'library') tabBody = renderLibraryTab();
    else tabBody = renderSettingsTab();

    const modal = rootEl.querySelector('#nf-modal');
    const prevScroll = modal && modal.querySelector('.nf-body') ? modal.querySelector('.nf-body').scrollTop : 0;

    modal.innerHTML = `
      <div class="nf-header">
        <div class="nf-title-wrap">
          <span style="font-size:18px;">${escHtml(config.fabEmoji || '🌀')}</span>
          <span class="nf-title">${PLUGIN_NAME}</span>
          <span class="nf-ver">v${PLUGIN_VERSION}</span>
        </div>
        <div class="nf-header-actions">
          <button class="nf-icon-btn" data-action="cycle-theme" title="切换主题">${themeIcon}</button>
          <button class="nf-icon-btn" data-action="close-panel" title="关闭">✕</button>
        </div>
      </div>

      <div class="nf-status-bar">
        <div class="nf-status-left">
          <span class="nf-dot ${isRunning ? 'on' : ''}"></span>
          <span class="nf-status-text">${escHtml(statusLabel)}</span>
        </div>
        <button class="nf-switch ${st.enabled ? 'on' : ''}" data-action="toggle-enabled" title="开启或休眠副本注入"></button>
      </div>

      <div class="nf-tabs">
        <button class="nf-tab ${uiState.activeTab === 'current' ? 'active' : ''}" data-action="go-tab" data-tab="current">当前副本</button>
        <button class="nf-tab ${uiState.activeTab === 'generate' ? 'active' : ''}" data-action="go-tab" data-tab="generate">生成副本</button>
        <button class="nf-tab ${uiState.activeTab === 'library' ? 'active' : ''}" data-action="go-tab" data-tab="library">副本库</button>
        <button class="nf-tab ${uiState.activeTab === 'settings' ? 'active' : ''}" data-action="go-tab" data-tab="settings">设置</button>
      </div>

      <div class="nf-body">${tabBody}</div>
    `;

    const newBody = modal.querySelector('.nf-body');
    if (newBody) newBody.scrollTop = prevScroll;
  }

  function openPanel() {
    uiState.isOpen = true;
    renderModal();
  }

  function closePanel() {
    uiState.isOpen = false;
    renderModal();
  }

  function findDungeonById(id) {
    return userLibrary.find((d) => d.id === id) || PRESET_DUNGEONS.find((d) => d.id === id) || null;
  }

  function upsertToUserLibrary(dungeon) {
    const copy = cloneObj(dungeon);
    copy.isPreset = false;
    if (!copy.id || copy.id.startsWith('preset_')) {
      copy.id = genId('custom');
    }
    copy.createdAt = nowLabel();
    const idx = userLibrary.findIndex((x) => x.id === copy.id);
    if (idx >= 0) {
      userLibrary[idx] = copy;
    } else {
      userLibrary.unshift(copy);
    }
    saveUserLibrary(userLibrary);
    return copy;
  }

  async function handleGenerateDungeon() {
    if (uiState.isGenerating) return;
    const extraEl = hostDoc.getElementById('nf-gen-extra');
    if (extraEl) uiState.genExtra = extraEl.value;

    uiState.isGenerating = true;
    renderModal();

    const genre = uiState.genGenre === '全随机'
      ? GENRE_OPTIONS[Math.floor(Math.random() * (GENRE_OPTIONS.length - 1))]
      : uiState.genGenre;

    let recentContext = '';
    if (config.useRecentAi) {
      const msgs = getRecentAiOnlyMessages(config.recentAiCount);
      if (msgs.length) {
        recentContext = `\n\n【前情参考（仅提取最近 ${msgs.length} 层 AI 剧情，不含用户输入，可适当衔接世界观或埋入彩蛋）】\n` + msgs.join('\n\n');
      }
    }

    const systemPrompt = [
      '你是专业的无限流副本总导演兼剧本设计师。',
      '请根据用户给定的题材、难度、氛围和补充要求，设计一个逻辑闭环、规则鲜明、伏笔扎实、可直接用于跑团/文字冒险的无限流副本。',
      '默认玩家主角为女性视角。',
      '你必须严格只输出一个合法的 JSON 对象（不要任何多余解释），字段结构如下：',
      '{',
      '  "title": "副本名称",',
      '  "genre": "题材",',
      '  "difficulty": "难度",',
      '  "tone": "氛围基调",',
      '  "publicSummary": "明面背景介绍（80-150字，绝不剧透暗线真相）",',
      '  "publicRules": ["1. 规则一", "2. 规则二", "3. 规则三", "4. 规则四"],',
      '  "clearCondition": "主线通关条件",',
      '  "openingPrompt": "【系统提示：已进入无限流副本《...》】给主AI的开场指令，要求直接展开第一幕场景、氛围与首个异常事件，不要反问玩家",',
      '  "secretTruth": "核心真相与底层逻辑（供导演后台把控，防剧透）",',
      '  "outline": ["第一幕【...】：...", "第二幕【...】：...", "第三幕【...】：...", "第四幕【...】：..."],',
      '  "foreshadowing": [{"text": "伏笔内容", "status": "待埋下"}],',
      '  "npcs": ["NPC名字（身份）：性格与隐藏线索"]',
      '}'
    ].join('\n');

    const userPrompt = [
      '请生成一个全新的无限流副本：',
      `- 题材：${genre}`,
      `- 难度：${uiState.genDifficulty}`,
      `- 氛围基调：${uiState.genTone}`,
      uiState.genExtra.trim() ? `- 额外要求：${uiState.genExtra.trim()}` : '- 额外要求：剧情有反转、规则之间留有可利用的逻辑空隙、伏笔至少4条',
      recentContext
    ].join('\n');

    try {
      const raw = await callModelForDungeon(systemPrompt, userPrompt);
      uiState.draftDungeon = parseDungeonFromAiText(raw, {
        genre,
        difficulty: uiState.genDifficulty,
        tone: uiState.genTone
      });
      showToast('新副本生成完成！暗线已折叠防剧透');
    } catch (err) {
      showToast('生成失败：' + (err && err.message ? err.message : '未知错误'));
    } finally {
      uiState.isGenerating = false;
      renderModal();
    }
  }

  function downloadJsonFile(filename, dataObj) {
    const blob = new Blob([JSON.stringify(dataObj, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = hostDoc.createElement('a');
    a.href = url;
    a.download = filename;
    hostDoc.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function triggerImportJson() {
    const input = hostDoc.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = () => {
      const file = input.files && input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const parsed = safeJsonParse(String(reader.result || ''), null);
        if (!parsed) {
          showToast('JSON 格式解析失败');
          return;
        }
        const items = Array.isArray(parsed) ? parsed : [parsed];
        let count = 0;
        items.forEach((raw) => {
          const norm = normalizeDungeon(raw);
          if (norm) {
            upsertToUserLibrary(norm);
            count++;
          }
        });
        showToast(`成功导入 ${count} 个副本到我的副本库`);
        renderModal();
      };
      reader.readAsText(file, 'utf-8');
    };
    input.click();
  }

  function bindModalEvents() {
    rootEl.addEventListener('click', async (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) {
        if (e.target && e.target.id === 'nf-overlay') closePanel();
        return;
      }
      const action = target.getAttribute('data-action');
      const val = target.getAttribute('data-val');
      const id = target.getAttribute('data-id');

      if (action === 'close-panel') {
        closePanel();
      } else if (action === 'cycle-theme') {
        const order = ['glass', 'dark', 'light'];
        const next = order[(order.indexOf(config.theme) + 1) % order.length];
        config.theme = next;
        saveConfig(config);
        renderModal();
      } else if (action === 'set-theme') {
        config.theme = val;
        saveConfig(config);
        renderModal();
      } else if (action === 'go-tab') {
        uiState.activeTab = target.getAttribute('data-tab');
        uiState.editingCurrent = false;
        renderModal();
      } else if (action === 'toggle-enabled') {
        const st = getChatState();
        if (!st.enabled && !st.activeDungeon) {
          showToast('请先在“生成副本”或“副本库”里装备一个副本哦');
          return;
        }
        setChatState({ enabled: !st.enabled });
        showToast(!st.enabled ? '已开启副本注入' : '已切换为休眠（日常模式）');
        renderModal();
      } else if (action === 'cycle-fs') {
        const idx = Number(target.getAttribute('data-idx'));
        const st = getChatState();
        if (st.activeDungeon && st.activeDungeon.foreshadowing[idx]) {
          const order = ['待埋下', '已埋待回收', '已回收'];
          const cur = st.activeDungeon.foreshadowing[idx].status;
          st.activeDungeon.foreshadowing[idx].status = order[(order.indexOf(cur) + 1) % order.length];
          setChatState({ activeDungeon: st.activeDungeon });
          renderModal();
        }
      } else if (action === 'fill-opening') {
        const st = getChatState();
        await fillOpeningToInput(st.activeDungeon);
      } else if (action === 'save-current-to-lib') {
        const st = getChatState();
        if (st.activeDungeon) {
          const saved = upsertToUserLibrary(st.activeDungeon);
          setChatState({ activeDungeon: cloneObj(saved) });
          showToast('已保存到我的副本库，随时可以复用！');
          renderModal();
        }
      } else if (action === 'unequip-current') {
        setChatState({ enabled: false, activeDungeon: null });
        showToast('已卸下当前副本并关闭注入');
        renderModal();
      } else if (action === 'start-edit') {
        uiState.editingCurrent = true;
        renderModal();
      } else if (action === 'cancel-edit') {
        uiState.editingCurrent = false;
        renderModal();
      } else if (action === 'save-edit') {
        const st = getChatState();
        if (!st.activeDungeon) return;
        const updated = normalizeDungeon(Object.assign({}, st.activeDungeon, {
          title: (hostDoc.getElementById('nf-edit-title') || {}).value,
          genre: (hostDoc.getElementById('nf-edit-genre') || {}).value,
          difficulty: (hostDoc.getElementById('nf-edit-diff') || {}).value,
          publicSummary: (hostDoc.getElementById('nf-edit-summary') || {}).value,
          publicRules: (hostDoc.getElementById('nf-edit-rules') || {}).value,
          clearCondition: (hostDoc.getElementById('nf-edit-clear') || {}).value,
          openingPrompt: (hostDoc.getElementById('nf-edit-opening') || {}).value,
          secretTruth: (hostDoc.getElementById('nf-edit-truth') || {}).value,
          outline: (hostDoc.getElementById('nf-edit-outline') || {}).value,
          foreshadowing: (hostDoc.getElementById('nf-edit-fs') || {}).value,
          npcs: (hostDoc.getElementById('nf-edit-npcs') || {}).value
        }));
        setChatState({ activeDungeon: updated });
        uiState.editingCurrent = false;
        showToast('副本修改已生效！');
        renderModal();
      } else if (action === 'pick-genre') {
        uiState.genGenre = val;
        renderModal();
      } else if (action === 'pick-diff') {
        uiState.genDifficulty = val;
        renderModal();
      } else if (action === 'pick-tone') {
        uiState.genTone = val;
        renderModal();
      } else if (action === 'toggle-recent-ai') {
        config.useRecentAi = !config.useRecentAi;
        saveConfig(config);
        renderModal();
      } else if (action === 'pick-ai-count') {
        config.recentAiCount = Number(val) || 6;
        saveConfig(config);
        renderModal();
      } else if (action === 'run-generate') {
        await handleGenerateDungeon();
      } else if (action === 'draft-equip-fill') {
        if (uiState.draftDungeon) await fillOpeningToInput(uiState.draftDungeon);
      } else if (action === 'draft-equip') {
        if (uiState.draftDungeon) {
          setChatState({ enabled: true, activeDungeon: cloneObj(uiState.draftDungeon) });
          uiState.activeTab = 'current';
          showToast('已装备新副本并开启注入！');
          renderModal();
        }
      } else if (action === 'draft-save-lib') {
        if (uiState.draftDungeon) {
          uiState.draftDungeon = upsertToUserLibrary(uiState.draftDungeon);
          showToast('已存入“我的副本库”，换卡也能直接用！');
          renderModal();
        }
      } else if (action === 'lib-filter') {
        uiState.libFilter = val;
        renderModal();
      } else if (action === 'lib-preview') {
        uiState.previewDungeonId = uiState.previewDungeonId === id ? null : id;
        renderModal();
      } else if (action === 'lib-equip-fill') {
        const d = findDungeonById(id);
        if (d) await fillOpeningToInput(d);
      } else if (action === 'lib-equip') {
        const d = findDungeonById(id);
        if (d) {
          setChatState({ enabled: true, activeDungeon: cloneObj(d) });
          uiState.activeTab = 'current';
          showToast(`已装备《${d.title}》并开启注入`);
          renderModal();
        }
      } else if (action === 'lib-export-one') {
        const d = findDungeonById(id);
        if (d) downloadJsonFile(`${d.title || 'fuben'}.json`, d);
      } else if (action === 'lib-export-all') {
        if (!userLibrary.length) {
          showToast('你的自定义副本库目前还是空的哦');
          return;
        }
        downloadJsonFile(`ningfuben-backup-${Date.now()}.json`, userLibrary);
      } else if (action === 'lib-import') {
        triggerImportJson();
      } else if (action === 'lib-delete') {
        const d = userLibrary.find((x) => x.id === id);
        if (d && hostWin.confirm(`确定要从副本库删除《${d.title}》吗？`)) {
          userLibrary = userLibrary.filter((x) => x.id !== id);
          saveUserLibrary(userLibrary);
          showToast('已删除该副本');
          renderModal();
        }
      } else if (action === 'toggle-fab-dock') {
        config.fabAutoDock = !config.fabAutoDock;
        saveConfig(config);
        scheduleFabIdle();
        renderModal();
      } else if (action === 'toggle-per-chat') {
        config.perChatState = !config.perChatState;
        saveConfig(config);
        syncInjection();
        renderModal();
      } else if (action === 'toggle-anti-buck') {
        config.antiPassBuck = !config.antiPassBuck;
        saveConfig(config);
        syncInjection();
        renderModal();
      } else if (action === 'toggle-custom-api') {
        config.customApiEnabled = !config.customApiEnabled;
        saveConfig(config);
        renderModal();
      } else if (action === 'fetch-models') {
        await handleFetchCustomModels();
      } else if (action === 'save-api-cfg') {
        config.customApiUrl = ((hostDoc.getElementById('nf-api-url') || {}).value || '').trim();
        config.customApiKey = ((hostDoc.getElementById('nf-api-key') || {}).value || '').trim();
        config.customApiModel = ((hostDoc.getElementById('nf-api-model') || {}).value || '').trim();
        saveConfig(config);
        showToast('独立 API 设置已保存');
      }
    });

    rootEl.addEventListener('input', (e) => {
      const t = e.target;
      if (!t || !t.id) return;
      if (t.id === 'nf-gen-extra') {
        uiState.genExtra = t.value;
      } else if (t.id === 'nf-recent-count') {
        config.recentAiCount = Math.max(1, Math.min(50, Number(t.value) || 6));
        saveConfig(config);
      } else if (t.id === 'nf-lib-search') {
        uiState.libSearch = t.value;
        renderModal();
        const nextInput = hostDoc.getElementById('nf-lib-search');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
        }
      } else if (t.id === 'nf-glass-alpha') {
        config.glassAlpha = Number(t.value) / 100;
        saveConfig(config);
        applyTheme();
      } else if (t.id === 'nf-fab-emoji') {
        config.fabEmoji = t.value.trim() || '🌀';
        saveConfig(config);
        applyTheme();
      } else if (t.id === 'nf-inject-depth') {
        config.injectDepth = Math.max(0, Math.min(10, Number(t.value) || 0));
        saveConfig(config);
        syncInjection();
      } else if (t.id === 'nf-api-url') {
        config.customApiUrl = t.value.trim();
        saveConfig(config);
      } else if (t.id === 'nf-api-key') {
        config.customApiKey = t.value.trim();
        saveConfig(config);
      } else if (t.id === 'nf-api-model') {
        config.customApiModel = t.value.trim();
        saveConfig(config);
      }
    });

    rootEl.addEventListener('change', (e) => {
      const t = e.target;
      if (!t || !t.id) return;
      if (t.id === 'nf-inject-role') {
        config.injectRole = t.value === 'user' ? 'user' : 'system';
        saveConfig(config);
        syncInjection();
      } else if (t.id === 'nf-api-model-select' && t.value) {
        config.customApiModel = t.value;
        saveConfig(config);
        const modelInput = hostDoc.getElementById('nf-api-model');
        if (modelInput) modelInput.value = t.value;
        showToast(`已选择模型：${t.value}`);
      }
    });
  }

  // ---------- FAB & Menu Mounts ----------
  function scheduleFabIdle() {
    clearTimeout(idleTimer);
    if (!fabEl) return;
    fabEl.classList.remove('nf-fab-idle');
    if (!config.fabAutoDock) return;
    idleTimer = setTimeout(() => {
      if (fabEl && !uiState.isOpen) {
        fabEl.classList.add('nf-fab-idle');
      }
    }, 3500);
  }

  function applyFabPosition() {
    if (!fabEl) return;
    const top = Math.max(48, Math.min(hostWin.innerHeight - config.fabSize - 24, Number(config.fabTop) || 180));
    fabEl.style.top = `${top}px`;
    if (config.fabSide === 'left') {
      fabEl.style.left = '10px';
      fabEl.style.right = 'auto';
      fabEl.classList.add('nf-dock-left');
      fabEl.classList.remove('nf-dock-right');
    } else {
      fabEl.style.right = '10px';
      fabEl.style.left = 'auto';
      fabEl.classList.add('nf-dock-right');
      fabEl.classList.remove('nf-dock-left');
    }
  }

  function createFab() {
    const old = hostDoc.getElementById('nf-fab');
    if (old) old.remove();

    fabEl = hostDoc.createElement('div');
    fabEl.id = 'nf-fab';
    fabEl.title = PLUGIN_NAME;
    fabEl.innerHTML = `<span class="nf-fab-icon">${escHtml(config.fabEmoji || '🌀')}</span><span class="nf-fab-dot"></span>`;
    hostDoc.body.appendChild(fabEl);

    applyFabPosition();
    applyTheme();
    scheduleFabIdle();

    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let origTop = 0;

    fabEl.addEventListener('pointerdown', (e) => {
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      origTop = fabEl.getBoundingClientRect().top;
      fabEl.classList.remove('nf-fab-idle');
      clearTimeout(idleTimer);
      try { fabEl.setPointerCapture(e.pointerId); } catch (_) {}
    });

    fabEl.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) moved = true;
      if (!moved) return;
      const newTop = Math.max(40, Math.min(hostWin.innerHeight - config.fabSize - 20, origTop + dy));
      fabEl.style.top = `${newTop}px`;
      fabEl.style.left = `${Math.max(6, Math.min(hostWin.innerWidth - config.fabSize - 6, e.clientX - config.fabSize / 2))}px`;
      fabEl.style.right = 'auto';
    });

    fabEl.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false;
      try { fabEl.releasePointerCapture(e.pointerId); } catch (_) {}
      if (!moved) {
        openPanel();
      } else {
        const rect = fabEl.getBoundingClientRect();
        config.fabTop = Math.round(rect.top);
        config.fabSide = (rect.left + rect.width / 2) < hostWin.innerWidth / 2 ? 'left' : 'right';
        saveConfig(config);
        applyFabPosition();
      }
      scheduleFabIdle();
    });
  }

  function mountExtensionsEntry() {
    // 1. 魔法棒扩展菜单 (#extensionsMenu)
    const extMenu = hostDoc.getElementById('extensionsMenu');
    if (extMenu && !hostDoc.getElementById('nf-ext-menu-item')) {
      const item = hostDoc.createElement('div');
      item.id = 'nf-ext-menu-item';
      item.className = 'list-group-item flex-container flexGap5 interactable';
      item.style.cursor = 'pointer';
      item.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles"></i><span>${PLUGIN_NAME}</span>`;
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        openPanel();
      });
      extMenu.appendChild(item);
    }

    // 2. 扩展设置抽屉 (#extensions_settings2 或 #extensions_settings)
    const drawer = hostDoc.getElementById('extensions_settings2') || hostDoc.getElementById('extensions_settings');
    if (drawer && !hostDoc.getElementById('nf-ext-drawer-entry')) {
      const block = hostDoc.createElement('div');
      block.id = 'nf-ext-drawer-entry';
      block.className = 'inline-drawer';
      block.innerHTML = `
        <div class="inline-drawer-toggle inline-drawer-header">
          <b>${PLUGIN_NAME} v${PLUGIN_VERSION}</b>
          <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
        </div>
        <div class="inline-drawer-content" style="padding:8px 4px;">
          <button type="button" class="menu_button" id="nf-drawer-open-btn" style="width:100%;">
            打开 ${PLUGIN_NAME} 面板
          </button>
        </div>
      `;
      drawer.appendChild(block);
      const btn = block.querySelector('#nf-drawer-open-btn');
      if (btn) btn.addEventListener('click', openPanel);
    }
  }

  function bindWandButtonHook() {
    const wandBtn = hostDoc.getElementById('extensionsMenuButton');
    if (wandBtn && !wandBtn.__nfBound) {
      wandBtn.__nfBound = true;
      wandBtn.addEventListener('click', () => {
        setTimeout(mountExtensionsEntry, 50);
      });
    }
  }

  function bindChatChangeHook() {
    const onChatChanged = () => {
      syncInjection();
      applyTheme();
      if (uiState.isOpen) renderModal();
    };

    try {
      const evOn = getEventOn();
      const tEvents = getTavernEvents();
      if (evOn && tEvents && tEvents.CHAT_CHANGED) {
        evOn(tEvents.CHAT_CHANGED, onChatChanged);
      } else {
        const stObj = getST();
        const ctx = stObj && stObj.getContext ? stObj.getContext() : null;
        if (ctx && ctx.eventSource && ctx.event_types && ctx.event_types.CHAT_CHANGED) {
          ctx.eventSource.on(ctx.event_types.CHAT_CHANGED, onChatChanged);
        }
      }
    } catch (_) {}
  }

  function init() {
    injectStyles();
    const oldRoot = hostDoc.getElementById('nf-root');
    if (oldRoot) oldRoot.remove();

    rootEl = hostDoc.createElement('div');
    rootEl.id = 'nf-root';
    rootEl.innerHTML = `<div id="nf-overlay"><div id="nf-modal" role="dialog" aria-modal="true"></div></div>`;
    hostDoc.body.appendChild(rootEl);

    bindModalEvents();
    createFab();
    mountExtensionsEntry();
    bindWandButtonHook();
    mountTimers = [500, 1500, 3500].map((ms) => setTimeout(() => {
      mountExtensionsEntry();
      bindWandButtonHook();
    }, ms));
    bindChatChangeHook();
    syncInjection();
  }

  hostWin.__NING_FUBEN_CLEANUP__ = () => {
    try { clearTimeout(idleTimer); } catch (_) {}
    mountTimers.forEach((t) => { try { clearTimeout(t); } catch (_) {} });
    ['nf-root', 'nf-fab', 'nf-toast', 'nf-ext-menu-item', 'nf-ext-drawer-entry', STYLE_ID].forEach((id) => {
      const el = hostDoc.getElementById(id);
      if (el) el.remove();
    });
  };

  if (hostDoc.readyState === 'loading') {
    hostDoc.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
