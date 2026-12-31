// 6 Endings definition, 15s fast-forward phone cinema scenes, and dynamic butterfly-effect epilogues

export const ENDINGS = {
  revenge_god: {
    id: 'revenge_god',
    code: '①',
    name: '收完錢先攬炒・神級復仇者',
    shortName: '神級復仇者',
    snarkyTitle: '中環冷血收數女王／帝',
    color: '#f59e0b',
    accentBg: 'linear-gradient(135deg, #451a03 0%, #7f1d1d 55%, #090d16 100%)',
    artImage: '/assets/endings/ending_1_art.webp',
    fullImage: '/assets/endings/ending_1.jpg',
    quote: '「錢我收足，群組炸熟。友誼咩嚟？能醫肚嗎？」',
    unlockHint: '成功收齊 7 人過數（和平 > 0 且心寒 ≥ 60%），喺最後 3 秒撳下轉發截圖再退谷掣',
    isHidden: true,
    scenes: [
      {
        stage: '1 日後 · 星期二 14:20',
        theme: 'bank',
        sceneImage: '/assets/endings/ending_1_art.webp',
        camPos: '50% 45%',
        camScale: [1.0, 1.06],
        headline: 'FPS / PayMe 全數入帳',
        body: '叮叮叮叮！七筆轉帳全部落袋，你對住螢幕冷笑咗三秒。',
        badge: '+$7,000+ 已穩袋',
        featuredChars: [
          { id: 'bianca', badge: '已過數' },
          { id: 'ceci', badge: '已過數' },
          { id: 'hayden', badge: '已過數' },
          { id: 'queena', badge: '已過數' },
          { id: 'jayden', badge: '已過數' },
          { id: 'yoyo', badge: '暗盤' },
          { id: 'bosco', badge: '已過數' },
        ],
        cards: [
          { icon: '💰', title: '銀行通知', sub: '已確認收到 7 筆轉帳，可用結餘安全回血！' },
          { icon: '📸', title: '3 張私谷截圖', sub: 'pilates / 去日本未 / 兄弟谷 全部已打包射入大谷' },
        ],
      },
      {
        stage: '3 日後 · 星期五 19:05',
        theme: 'exodus',
        sceneImage: '/assets/endings/ending_1_art.webp',
        camPos: '65% 45%',
        camScale: [1.04, 1.12],
        headline: '大谷連環爆破・集體退谷',
        body: '成個群組由 8 人急速蒸發剩返空氣，你按埋「離開並刪除群組」。',
        badge: 'Threads 52.4K Likes',
        featuredChars: [
          { id: 'bianca', badge: '已退谷', dimmed: true },
          { id: 'ceci', badge: '已退谷', dimmed: true },
          { id: 'hayden', badge: '已退谷', dimmed: true },
          { id: 'queena', badge: '已退谷', dimmed: true },
          { id: 'jayden', badge: '已退谷', dimmed: true },
          { id: 'bosco', badge: '已退谷', dimmed: true },
        ],
        cards: [
          { icon: '🚪', title: 'Bianca 已離開群組', sub: 'Queena、Ceci、Hayden、Jayden、Bosco 已離開群組' },
          { icon: '🧵', title: 'Threads 爆紅熱帖', sub: '《點樣優雅收返 $8,000 先再一鍵超渡成個偽閨蜜圈》 52.4K ❤️' },
        ],
      },
      {
        stage: '半年後 · 禮拜日 21:00',
        theme: 'peace',
        sceneImage: '/assets/endings/scene_solo_hotpot.webp',
        camPos: '50% 45%',
        camScale: [1.0, 1.07],
        headline: '世界清淨，一人邊爐',
        body: '零無謂通知、零假笑打卡。你自己切盤靚肥牛，開支梅酒慢慢嘆。',
        badge: '自由無價',
        featuredChars: [],
        cards: [
          { icon: '🍲', title: '一人豪華麻辣火鍋', sub: '唔使夾切餅費、唔使聽人計回贈，世界真美好' },
        ],
      },
    ],
  },

  threads_nuke: {
    id: 'threads_nuke',
    code: '②',
    name: 'Threads 核爆攬炒王',
    shortName: '核爆攬炒王',
    snarkyTitle: '爽完一秒・卡數爆煲',
    color: '#ef4444',
    accentBg: 'linear-gradient(135deg, #450a0a 0%, #1e1b4b 60%, #090d16 100%)',
    artImage: '/assets/endings/ending_2_art.webp',
    fullImage: '/assets/endings/ending_2.jpg',
    quote: '「成個 Threads 幫我吃瓜，但下個月卡數……」',
    unlockHint: '未收齊錢前撳下右下角【核爆攬炒】掣，或心寒 ≥ 70% 長撳 1.5 秒破防真心話',
    scenes: [
      {
        stage: '10 分鐘後 · 凌晨 02:25',
        theme: 'crack',
        sceneImage: '/assets/endings/ending_2_art.webp',
        camPos: '50% 45%',
        camScale: [1.0, 1.07],
        headline: '螢幕裂紋・全谷即場炸毀',
        body: '全場 6 人震驚到唔敢覆，淨係見到瘋狂「已讀」同「正在輸入中」。',
        badge: '一戰成名',
        featuredChars: [
          { id: 'bosco', badge: '已封鎖', dimmed: true },
          { id: 'jayden', badge: '已封鎖', dimmed: true },
        ],
        cards: [
          { icon: '💥', title: '8 人大谷核爆', sub: '你將成肚火一次過掟出公海，瞬間登頂茶餘飯後話題' },
          { icon: '🚫', title: '全部人靜音你', sub: 'Bosco 同 Jayden 直接 Block 埋你 WhatsApp' },
        ],
      },
      {
        stage: '1 個月後 · Threads 爆紅',
        theme: 'threads',
        sceneImage: '/assets/endings/ending_2_art.webp',
        camPos: '32% 30%',
        camScale: [1.06, 1.13],
        headline: '42.8K Likes 封你做嘴替',
        body: '成個香港打工仔同你一齊鬧爆 AA 制乞衣，你以為自己贏晒全世界…',
        badge: '42.8K Likes',
        featuredChars: [
          { id: 'ceci', badge: '嬲爆' },
          { id: 'bianca', badge: '社死' },
          { id: 'hayden', badge: '已潛水' },
        ],
        cards: [
          { icon: '🧵', title: '@hk_aa_survivor', sub: '「成枱扮醉由我碌八千，今晚一於大家唔好再扮 friend！」 42.8K ❤️' },
        ],
      },
      {
        stage: '半年後 · 最後警告',
        theme: 'overdue',
        sceneImage: '/assets/endings/scene_credit_overdue.webp',
        camPos: '50% 42%',
        camScale: [1.0, 1.07],
        headline: '銀行月結單突襲',
        body: '爽係真爽，但係因為你太早反枱，嗰班友順理成章集體走數…',
        badge: '明日到期',
        featuredChars: [],
        cards: [
          { icon: '💳', title: '信用卡電子月結單', sub: '尚欠卡數：$8,000.00（明日到期，逾期年息 35%）' },
        ],
      },
    ],
  },

  social_death: {
    id: 'social_death',
    code: '③',
    name: '手殘社死現場',
    shortName: '手殘社死現場',
    snarkyTitle: '雙藍剔處刑代表',
    color: '#38bdf8',
    accentBg: 'linear-gradient(135deg, #0c4a6e 0%, #0f172a 60%, #020617 100%)',
    artImage: '/assets/endings/ending_3_art.webp',
    fullImage: '/assets/endings/ending_3.jpg',
    quote: '「全世界靜咗 10 秒……跟住我就被 Kick 咗。」',
    unlockHint: 'Send 錯谷 4 秒收回失敗（冇 Ceci 救駕），或表面和平值跌到 0',
    scenes: [
      {
        stage: '1 日後 · 死寂雙藍剔',
        theme: 'blue_tick',
        sceneImage: '/assets/endings/ending_3_art.webp',
        camPos: '50% 45%',
        camScale: [1.0, 1.06],
        headline: '冰冷雙藍剔・全場靜默',
        body: '「全世界靜咗 10 秒……」你望住兩粒刺眼藍剔，尷尬到抓穿塊木地板。',
        badge: '和平值歸零',
        featuredChars: [
          { id: 'bianca', badge: '已讀', dimmed: true },
          { id: 'ceci', badge: '已讀', dimmed: true },
          { id: 'hayden', badge: '已讀', dimmed: true },
          { id: 'queena', badge: '已讀', dimmed: true },
          { id: 'jayden', badge: '已讀', dimmed: true },
          { id: 'bosco', badge: '已讀', dimmed: true },
        ],
        cards: [
          { icon: '✓✓', title: '已讀：Bianca、Ceci、Hayden…', sub: '6 人同時正在輸入中…然後一個字都冇覆過你' },
        ],
      },
      {
        stage: '2 星期後 · IG Story',
        theme: 'ig_story',
        sceneImage: '/assets/endings/scene_omakase_betrayal.webp',
        camPos: '50% 48%',
        camScale: [1.0, 1.07],
        headline: '佢哋 7 個食緊 Omakase',
        body: '你碌 IG 突然見到 Bianca 出咗個 Story，仲要特登唔 Tag 你。',
        badge: '7 人齊晒',
        featuredChars: [
          { id: 'bianca', badge: 'IG Story' },
          { id: 'ceci', badge: '在場' },
          { id: 'queena', badge: '在場' },
          { id: 'hayden', badge: '在場' },
          { id: 'jayden', badge: '在場' },
          { id: 'yoyo', badge: '在場' },
          { id: 'bosco', badge: '在場' },
        ],
        cards: [
          { icon: '🍣', title: 'Bianca 的限時動態', sub: '相入面啱啱好 7 個人舉杯：「真正嘅 besties 唔使多 ❤️」' },
        ],
      },
      {
        stage: '半年後 · 殘酷真相',
        theme: 'exile',
        sceneImage: '/assets/endings/ending_3_art.webp',
        camPos: '50% 50%',
        camScale: [1.02, 1.06],
        headline: '新群組截圖流出',
        body: '有日你終於明白，嗰日其實成個圈子只少咗你一個。',
        badge: '已邊緣化',
        featuredChars: [
          { id: 'bianca', badge: '管理員' },
          { id: 'ceci', badge: '在谷' },
          { id: 'queena', badge: '在谷' },
          { id: 'hayden', badge: '在谷' },
          { id: 'jayden', badge: '在谷' },
          { id: 'yoyo', badge: '在谷' },
          { id: 'bosco', badge: '在谷' },
        ],
        cards: [
          { icon: '👻', title: '✨真．pilates & matcha (7)', sub: '成員：Bianca、Ceci、Queena、Hayden、Jayden、Yoyo、Bosco' },
        ],
      },
    ],
  },

  central_tycoon: {
    id: 'central_tycoon',
    code: '④',
    name: '中環賣單大亨',
    shortName: '中環賣單大亨',
    snarkyTitle: '零蝕兼倒賺精算師',
    color: '#10b981',
    accentBg: 'linear-gradient(135deg, #064e3b 0%, #0f172a 60%, #042f2e 100%)',
    artImage: '/assets/endings/ending_4_art.webp',
    fullImage: '/assets/endings/ending_4.jpg',
    quote: '「友誼只值九毫子，公司公數先係 Bestie。」',
    unlockHint: '成功收數兼賣正本收據畀 Hayden，令最終淨支出 ≤ $1,000',
    scenes: [
      {
        stage: '1 日後 · 入數金幣雨',
        theme: 'coins',
        sceneImage: '/assets/endings/ending_4_art.webp',
        camPos: '45% 45%',
        camScale: [1.0, 1.06],
        headline: '收數加賣單・零蝕兼倒賺',
        body: '班人以為自己賺咗，實質成場局嘅精算皇者根本就係你！',
        badge: '淨支出 ≤ $1,000',
        featuredChars: [
          { id: 'hayden', badge: '買單苦主' },
        ],
        cards: [
          { icon: '💸', title: '全數回籠＋賣單收入', sub: '正本收據順利成交，卡數仲有得賺，Asia Miles 照袋！' },
        ],
      },
      {
        stage: '1 個月後 · Hayden 急 call',
        theme: 'hayden_call',
        sceneImage: '/assets/endings/ending_4_art.webp',
        camPos: '86% 32%',
        camScale: [1.06, 1.14],
        headline: 'Finance 查數風波',
        body: '電話響個不停，但你嘴角輕輕一揚，優雅撳落【靜音 1 年】。',
        badge: '靜音 1 年',
        featuredChars: [
          { id: 'hayden', badge: '被照肺', dimmed: true },
        ],
        cards: [
          { icon: '🔕', title: '已將 Hayden 設為靜音', sub: '佢條 company claim 數關你張信用卡咩事？' },
        ],
      },
      {
        stage: '半年後 · 日本單人遊',
        theme: 'flight',
        sceneImage: '/assets/endings/scene_tokyo_flight.webp',
        camPos: '50% 45%',
        camScale: [1.0, 1.07],
        headline: 'HKG ✈ NRT 商務艙起飛',
        body: '你用保住嘅 Asia Miles 換咗張東京單人機票，終於唔使再服侍任何人。',
        badge: 'CX504 · BOARDING',
        featuredChars: [],
        cards: [
          { icon: '✈️', title: 'Asia Miles 獎勵機票', sub: '乘客：YOU · 座位：11A（旁邊無人要求 AA 制）' },
        ],
      },
    ],
  },

  cwb_sucker: {
    id: 'cwb_sucker',
    code: '⑤',
    name: '銅鑼灣頂級水魚',
    shortName: '銅鑼灣頂級水魚',
    snarkyTitle: '慈善總裁・自己乾塘',
    color: '#64748b',
    accentBg: 'linear-gradient(135deg, #1e293b 0%, #0f172a 65%, #020617 100%)',
    artImage: '/assets/endings/ending_5_art.webp',
    fullImage: '/assets/endings/ending_5.jpg',
    quote: '「你用實金買咗一晚和平，佢哋確認咗你好恰。」',
    unlockHint: '成功收數但做爛好人硬食太多差額（最終淨支出 > $1,800）',
    scenes: [
      {
        stage: '1 日後 · 戶口警報',
        theme: 'broke',
        sceneImage: '/assets/endings/ending_5_art.webp',
        camPos: '50% 45%',
        camScale: [1.0, 1.06],
        headline: '銀行餘額急跌至 $38.50',
        body: '成場局個個食到飽飲到醉，淨係得你一個食返一個月營多撈麵。',
        badge: '戶口乾塘',
        featuredChars: [],
        cards: [
          { icon: '📉', title: '儲蓄戶口結餘：$38.50', sub: '差額食到盡，今個月連茶記凍飲加 $3 都要諗三秒' },
        ],
      },
      {
        stage: '1 個月後 · IG 暴擊',
        theme: 'ig_watch',
        sceneImage: '/assets/endings/ending_5_art.webp',
        camPos: '84% 34%',
        camScale: [1.06, 1.14],
        headline: 'Bosco 曬新錶',
        body: '話自己搵食艱難求減 $300 嘅 Bosco，居然 post 咗張新買嘅勞力士相。',
        badge: '做咗水魚',
        featuredChars: [
          { id: 'bosco', badge: '曬勞力士' },
        ],
        cards: [
          { icon: '⌚', title: 'bosco_lam 發佈了貼文', sub: '「終於入手 Dream Watch，多謝自己今年努力 🫡」' },
        ],
      },
      {
        stage: '半年後 · 姊妹邀請',
        theme: 'loan',
        sceneImage: '/assets/endings/ending_5_art.webp',
        camPos: '42% 52%',
        camScale: [1.0, 1.06],
        headline: 'Bianca 叫你做姊妹兼睇人情數',
        body: '畫面下面仲彈出一個針對你嘅銀行低息私人貸款廣告。',
        badge: '實際年利率 1.88%',
        featuredChars: [
          { id: 'bianca', badge: '叫你管數' },
        ],
        cards: [
          { icon: '💌', title: 'Bianca 私訊', sub: '「Babe 下年我結婚你幫我做姊妹兼管住啲人情數簿呀～」' },
          { icon: '🏦', title: '即時批核私人貸款', sub: '唔使等朋友過數，即借 $50,000 週轉無難度！' },
        ],
      },
    ],
  },

  fake_best_actor: {
    id: 'fake_best_actor',
    code: '⑥',
    name: '人緣假面影帝',
    shortName: '人緣假面影帝',
    snarkyTitle: '金像獎最佳和事佬',
    color: '#a78bfa',
    accentBg: 'linear-gradient(135deg, #1e1b4b 0%, #0f172a 60%, #090d16 100%)',
    artImage: '/assets/endings/ending_6_art.webp',
    fullImage: '/assets/endings/ending_6.jpg',
    quote: '「保住咗 7 個朋友，但失去咗做人嘅權利。」',
    unlockHint: '和平值 > 0、零反面兼控制到最終淨支出 ≤ $1,800',
    scenes: [
      {
        stage: '1 日後 · 風平浪靜',
        theme: 'calm',
        sceneImage: '/assets/endings/ending_6_art.webp',
        camPos: '50% 45%',
        camScale: [1.0, 1.05],
        headline: '表面天下太平',
        body: '全部人表面都仲係 friend，你張卡數亦都勉強收得返大部份。',
        badge: '零反面過關',
        featuredChars: [],
        cards: [
          { icon: '🎭', title: '你攞咗人緣王金牌', sub: '冇人爆血管、冇人退谷，但你心入面已經死咗一半' },
        ],
      },
      {
        stage: '1 個月後 · 一切如常',
        theme: 'calm',
        sceneImage: '/assets/endings/ending_6_art.webp',
        camPos: '46% 42%',
        camScale: [1.02, 1.07],
        headline: '繼續喺各個谷做配角',
        body: '間唔中俾人問下邊間餐廳好食，你以為終於可以安靜抖氣…',
        badge: '惡夢未完',
        featuredChars: [
          { id: 'bianca', badge: '搵你訂位' },
          { id: 'ceci', badge: '問料' },
          { id: 'queena', badge: '約打卡' },
          { id: 'hayden', badge: '講回贈' },
        ],
        cards: [
          { icon: '😌', title: '靜咗三個星期', sub: '你終於夠膽較返開啟通知鈴聲' },
        ],
      },
      {
        stage: '3 個月後 · 終極噩耗',
        theme: 'tokyo_trap',
        sceneImage: '/assets/endings/ending_6_art.webp',
        camPos: '55% 40%',
        camScale: [1.04, 1.09],
        headline: '新群組突然彈出！！',
        body: 'Bianca 啱啱開咗個新谷，七條 @你 同時轟炸過嚟…',
        badge: '墊支 $38,400',
        featuredChars: [
          { id: 'bianca', badge: '@你' },
          { id: 'queena', badge: '@你' },
          { id: 'hayden', badge: '@你' },
          { id: 'ceci', badge: '@你' },
        ],
        cards: [
          { icon: '✈️', title: 'Bianca 已建立「東京 5 日 4 夜自由行 🇯🇵 (8)」', sub: '7 人同時 @你：「人緣王你張卡多額度，幫手墊住 $38,400 訂機票酒店先啦 🥰」' },
        ],
      },
    ],
  },
};

export const ENDING_ORDER = [
  'revenge_god',
  'threads_nuke',
  'social_death',
  'central_tycoon',
  'cwb_sucker',
  'fake_best_actor',
];

// Dynamic butterfly-effect epilogue cards + 3 battle-card sins
export function buildButterflyEpilogues(flags = {}, chiliOilCount = 0, netCost = 1000, receiptSaleFee = 0) {
  const epilogues = [];
  const sins = [];

  if (flags.yoyoSecretPay) {
    epilogues.push({
      icon: '💔',
      tag: '蝴蝶效應 · 暗盤爆煲',
      text: '半年後 Jayden 發現 Yoyo 曾經偷偷過 $250 畀你，頭像轉咗全黑，成日喺 IG 轉發傷感語錄。',
      chars: ['jayden', 'yoyo'],
    });
    sins.push('暗收新女 Yoyo $250 做假面單（令 Jayden 後來轉全黑頭像）');
  } else if (flags.snitchedToJayden) {
    epilogues.push({
      icon: '🥊',
      tag: '蝴蝶效應 · 男人尊嚴',
      text: 'Jayden 硬食 $1,950 後喺兄弟谷威足半年，但背後瘋狂叫 Yoyo 唔好再買咁多 Jellycat。',
      chars: ['jayden', 'yoyo'],
    });
    sins.push('將 Yoyo 私訊通水畀 Jayden，激到佢為面硬食 $1,950');
  } else if (flags.exposedCouple) {
    epilogues.push({
      icon: '🧊',
      tag: '蝴蝶效應 · 情侶拖數',
      text: '公海寫明兩份後 Jayden 拖數拖足兩日，最終兩個感情出現裂痕雙雙淡出谷。',
      chars: ['jayden', 'yoyo'],
    });
    sins.push('公海實寫 Jayden & Yoyo 兩份實數，引爆情侶拖數冷戰');
  }

  if (flags.ceciBetrayed) {
    epilogues.push({
      icon: '✂️',
      tag: '蝴蝶效應 · 港女反目',
      text: '你貼咗張起格和牛相之後，Queena 同 Ceci 即場互 Unfollow，pilates & matcha 正式倒閉。',
      chars: ['ceci', 'queena'],
    });
    sins.push('直接貼出 Ceci 偷拍起格和牛相，引爆雙面茶互撕 Unfollow');
  } else if (flags.ceciAlly) {
    epilogues.push({
      icon: '🍵',
      tag: '蝴蝶效應 · 四面人同盟',
      text: 'Ceci 覺得你夠口密，繼續喺各個細谷之間同你交換情報，暫時唔敢插你背脊。',
      chars: ['ceci'],
    });
    sins.push('同四面人大 Boss Ceci 結盟，成功守住條秘密防線');
  }

  if (chiliOilCount === 1) {
    epilogues.push({
      icon: '🌶️',
      tag: '蝴蝶效應 · HR 照肺',
      text: 'Hayden 交咗張有沙爹辣油印嘅正本收據，俾公司 Finance 同 HR 叫入房照足半粒鐘肺。',
      chars: ['hayden'],
    });
    sins.push('精準滴咗 1 滴沙爹辣油塗改液，令 Hayden 被 Finance 照肺');
  } else if (chiliOilCount >= 2) {
    epilogues.push({
      icon: '🚨',
      tag: '蝴蝶效應 · 辣油穿崩',
      text: '兩滴以上辣油整到張單完全變紅紙，全員查數兼 Hayden 公司拒收你張「藝術品」。',
      chars: ['hayden'],
    });
    sins.push(`手震滴咗 ${chiliOilCount} 滴沙爹辣油，整崩張熱感紙被全員查數`);
  }

  if (flags.chaseMethod === 'ig_like') {
    epilogues.push({
      icon: '🫶',
      tag: '蝴蝶效應 · 凌晨無聲施壓',
      text: '你凌晨 1 點 Like 咗 Bosco 兩年前舊相後佢即刻秒找數，轉頭默默轉咗 Private Account 剔除你。',
      chars: ['bosco'],
    });
    sins.push('用「凌晨 1 點 Like 兩年前 IG 舊相」無聲逼到 Bosco 過數');
  } else if (flags.chaseMethod === 'public_tag') {
    sins.push('喺 8 人大谷溫柔 @Tag 公開處刑已讀不回 48 小時嘅大爺');
  }

  if (flags.pushedToHayden) {
    sins.push(`成功借刀將 Bianca $1,000 撥落 Hayden，賣單價抬高至 $${receiptSaleFee || 500}`);
  } else if (flags.biancaAlly) {
    sins.push('自己幫壽星 Bianca 頂單 $1,000，換取佢幫口追 Queena 飲酒數');
  }

  if (flags.sneakedBosco) {
    sins.push('趁 Bosco 酒醒進度條未完，偷偷倒塞咗 $180 無人認領雜費');
  }

  // Always return exactly 3 punchy lines for the battle card
  if (sins.length < 3) {
    const diff = 1000 - netCost;
    sins.push(
      diff >= 0
        ? `面對 $8,000 修羅場，最終比公平價慳／賺咗 $${Math.abs(diff).toFixed(0)}`
        : `作為全場和事佬，最終硬蝕多咗 $${Math.abs(diff).toFixed(0)} 買教訓`
    );
  }
  if (sins.length < 3) {
    sins.push('全程用 100% 港式偽善對白周旋於 4 個宮心計 WhatsApp 谷之間');
  }

  return {
    epilogues: epilogues.slice(0, 3),
    sins: sins.slice(0, 3),
  };
}
