// Complete 4-wave interactive narrative script (Beats 0-10)
// 100% authentic Hong Kong Cantonese + natural HK English mixing. Zero placeholders.

export const STORY_BEATS = [
  // ================= WAVE 1: 23:30 - 23:44 (Battery 22% -> 19%) =================
  {
    id: 'beat_0_bianca_cake',
    wave: 1,
    clock: '23:32',
    battery: 22,
    boscoSober: 15,
    chatId: 'main',
    unlockChats: ['main', 'pilates'],
    unlockCards: ['bianca'],
    typingCharId: 'bianca',
    notify: {
      chatId: 'main',
      title: '🥂 bianca’s big girl promo 🥂✨',
      body: 'Bianca：多謝大家今晚嚟撐我～聽講 total 8k？壽星係咪免單架 🥺',
    },
    messages: [
      {
        id: 'm0_sys',
        type: 'system',
        text: '23:30 · 你喺銅鑼灣「滾得奢」碌咗 $8,000.00，全員聲稱去廁所／醉咗／截唔到的士',
      },
      {
        id: 'm0_1',
        sender: 'bianca',
        time: '23:31',
        text: 'OMG 各位今晚玩得好開心呀 ✨ 多謝你地同我慶祝升 Senior Exec！其實個 title 差半級就掂到 CEO 㗎喇 🤭',
      },
      {
        id: 'm0_2',
        sender: 'bianca',
        time: '23:32',
        text: 'BTW 我頭先帶嚟個開心果千層蛋糕好唔好食呀～間餐廳衰到收 $250 切餅費…總數啱啱 $8,000？我作為壽星今晚係咪唔使夾架 🥺👉👈',
      },
      {
        id: 'm0_3',
        sender: 'ceci',
        time: '23:32',
        text: '當然啦 babe！升職大日子點可以要你夾錢呀！！你咁叻女實值得嘅 💕💕',
      },
    ],
    choices: [
      {
        id: 'bianca_absorb',
        label: '😇 幫壽星頂',
        draftText: '梗係唔使啦 Bianca！升職梗係大家慶祝～你嗰份同切餅尾數我今晚搞掂，你返去敷 mask 啦 ✨',
        peaceDelta: 8,
        chillDelta: 18,
        flagUpdates: { biancaAlly: true },
        disputeUpdates: { bianca: 'self_absorb' },
        followUpChat: 'pilates',
        followUpMessages: [
          {
            id: 'm0_f_self_1',
            sender: 'ceci',
            time: '23:33',
            text: 'cls 你真係做兵做到出面 🤡 升 Senior Exec 當自己攞咗諾貝爾獎，仲帶個 $180 餅過嚟收大家 $250 切餅費',
          },
          {
            id: 'm0_f_self_2',
            sender: 'queena',
            time: '23:33',
            text: '笑死，佢頭先仲叫侍應影咗四十張相…我今晚其實減肥食得三條菜，唔會要我夾佢份掛 😂',
          },
        ],
      },
      {
        id: 'bianca_push_hayden',
        label: '🐍 推畀Hayden',
        draftText: '壽星女點會要你出錢呀～頭先 Hayden 喺枱面話今晚升職賀禮佢包大份少少，我問問佢點夾俾你啦 Hayden bro 🥳',
        peaceDelta: -6,
        chillDelta: 10,
        ventText: 'Bianca 升職扮大佬，順手推返畀叫和牛個 Hayden 食',
        flagUpdates: { pushedToHayden: true },
        disputeUpdates: { bianca: 'push_hayden' },
        followUpChat: 'main',
        followUpMessages: [
          {
            id: 'm0_f_hay_1',
            sender: 'hayden',
            time: '23:33',
            text: '？Bro 唔好喺公海亂講嘢喎，我講笑咋，頭先係叫和牛嗰陣順口話「大家盡興」啫 😅',
          },
          {
            id: 'm0_f_hay_2',
            sender: 'ceci',
            time: '23:34',
            text: 'Hayden 你咁大隻金融才俊唔好計較啦～（轉頭私訊我睇下佢咩樣 👀）',
          },
        ],
      },
      {
        id: 'bianca_split7',
        label: '🤡 扮傻平分',
        draftText: '哈哈收到！等我睇睇張單先～咁大家幫幫手拆開 7 份少少地，唔好要壽星煩啦 😂🙏',
        peaceDelta: -4,
        chillDelta: 12,
        flagUpdates: {},
        disputeUpdates: { bianca: 'split_7' },
        followUpChat: 'pilates',
        followUpMessages: [
          {
            id: 'm0_f_sp_1',
            sender: 'ceci',
            time: '23:33',
            text: '頂…睇見佢頭先大谷扮大方我就作嘔 🙄 明明自己話食最貴，宜家仲要 7 個人同佢包底',
          },
          {
            id: 'm0_f_sp_2',
            sender: 'queena',
            time: '23:33',
            text: 'agree，條女升個 Senior Exec 當自己 CEO，其實 artificial 到爆',
          },
        ],
      },
    ],
    snapText:
      '升 Senior Exec 當自己特首？自帶蛋糕收 $250 切餅費仲問我免唔免單，我係人緣王定你個 ATM 呀？每人 $1,000 一蚊都唔少，要面自己找數啦！',
  },

  {
    id: 'beat_1_pilates_tea',
    wave: 1,
    clock: '23:41',
    battery: 19,
    boscoSober: 18,
    chatId: 'pilates',
    unlockChats: ['main', 'pilates'],
    unlockCards: ['bianca'],
    typingCharId: 'ceci',
    notify: {
      chatId: 'pilates',
      title: '🧘🏻‍♀️ pilates & matcha 🍵',
      body: 'Ceci：睇唔睇到頭先大谷？我真係頂佢唔順…',
    },
    messages: [
      {
        id: 'm1_sys',
        type: 'system',
        text: '你睇住頂部「在場頭像條」— Bianca 唔喺呢個谷。Ceci 兩分鐘前先喺大谷喊住讚佢',
      },
      {
        id: 'm1_1',
        sender: 'ceci',
        time: '23:40',
        text: '講真嗰句，Bianca 連切餅費 $250 都要攤分真係有啲乞衣囉 🤦🏻‍♀️ 頭先喺大谷我唔想落佢面先照讚',
      },
      {
        id: 'm1_2',
        sender: 'ceci',
        time: '23:41',
        text: '你唔好真係改名寫咩「VIP 房雜費」呀，好肉酸㗎。btw 唔好收貴我超過 $1,000 唔該，我淨係食咗兩塊菇',
      },
    ],
    choices: [
      {
        id: 'pilates_flatter',
        label: '🤝 順住佢鬧',
        draftText: '唉我都明，你知我夾喺中間最難做啦 😔 放心，你嗰份我實幫你睇實，唔會俾人亂加你數',
        peaceDelta: 4,
        chillDelta: 14,
        ventText: 'Bianca 連二百五切餅費都要攤分，做人做到佢咁乞衣真係冇眼睇',
        flagUpdates: { ceciAlly: true },
        followUpChat: 'pilates',
        followUpMessages: [
          {
            id: 'm1_f_1',
            sender: 'ceci',
            time: '23:42',
            text: '識貨啦～果然得你最清醒。陣間我私訊張好嘢你睇，包你笑到反艇 👀🍵',
          },
        ],
      },
      {
        id: 'pilates_neutral',
        label: '🤐 講笑打圓場',
        draftText: '哈哈算啦今晚開心最緊要，我張單都係跟餐廳正價計，睇下陣間點樣唔好令大家唔開心啦 😅',
        peaceDelta: 2,
        chillDelta: 10,
        flagUpdates: { ceciAlly: true },
        followUpChat: 'pilates',
        followUpMessages: [
          {
            id: 'm1_f_2',
            sender: 'ceci',
            time: '23:42',
            text: '你個人就係太好人成日做爛好人，小心俾人食住上呀～陣間私訊講你聽個秘密',
          },
        ],
      },
    ],
    snapText:
      'Ceci 你兩分鐘前先喺大谷叫人 babe 話佢實值得，轉個頭喺呢度鬧人乞衣？你杯 Matcha 係咪用雙面膠沖㗎？',
  },

  // ================= WAVE 2: 23:54 - 00:21 (Battery 17% -> 14%) =================
  {
    id: 'beat_2_bros_jayden',
    wave: 2,
    clock: '23:55',
    battery: 17,
    boscoSober: 24,
    chatId: 'bros',
    unlockChats: ['main', 'pilates', 'bros', 'japan', 'dm_ceci', 'dm_queena'],
    unlockCards: ['bianca', 'hayden', 'queena'],
    typingCharId: 'jayden',
    notify: {
      chatId: 'bros',
      title: '📈 財自定破產 🍻',
      body: 'Jayden：頭先帶 Yoyo 嚟大家唔好介意呀，兄弟一場我包底啦',
    },
    messages: [
      {
        id: 'm2_sys',
        type: 'system',
        text: '新群組解鎖：「📈 財自定破產 🍻」＋「去日本未 🇯🇵✈️」＋私訊 Ceci / Queena',
      },
      {
        id: 'm2_1',
        sender: 'jayden',
        time: '23:54',
        text: 'Bro 們，今晚帶埋條女 Yoyo 上嚟見見世面，唔好意思冇預先講 🙏 放心，兄弟唔會令你地蝕，條數我包底！',
      },
      {
        id: 'm2_2',
        sender: 'hayden',
        time: '23:55',
        text: '型啦 Jayden！btw 我頭先嗰支 Bordeaux 開瓶費 $300 唔計啦，不過你張卡碌 $8,000 應該食到 4% 回贈加 1,600 Asia Miles 喎，折返 $400 差唔多啦',
      },
      {
        id: 'm2_3',
        sender: 'bosco',
        time: '23:55',
        text: '唔好提…我好似有啲斷片…聽朝先睇數…zzZ 🍺',
      },
    ],
    choices: [
      {
        id: 'bros_laugh',
        label: '🤣 擦鞋吹捧',
        draftText: 'Jayden 果然夠義氣！Hayden bro 你啲回贈我睇睇條款先～Bosco 返到屋企飲多杯水唔好嘔落床 😂',
        peaceDelta: 4,
        chillDelta: 14,
        flagUpdates: {},
        followUpChat: 'bros',
        followUpMessages: [
          {
            id: 'm2_f_1',
            sender: 'hayden',
            time: '23:56',
            text: '條款寫明本地餐飲有 4% 喎唔好扮唔知，陣間 DM 你計清楚條數 😎',
          },
        ],
      },
      {
        id: 'bros_hint_card',
        label: '😏 串佢碌卡',
        draftText: '下？4% 回贈要簽夠額先有架喎 bro，而且張單有 $630 雜費免加一唔計分架 😂 下次不如你張黑卡碌晒佢？',
        peaceDelta: -5,
        chillDelta: 8,
        ventText: 'Hayden 叫成 $3,256 和牛象拔蚌仲好意思叫我拆回贈，下次佢自己碌啦',
        flagUpdates: {},
        followUpChat: 'bros',
        followUpMessages: [
          {
            id: 'm2_f_2',
            sender: 'hayden',
            time: '23:56',
            text: 'Bro 唔係計嗰少少呀嘛，我平時幫大家訂位都冇收 service fee 啦。陣間 DM 你傾',
          },
        ],
      },
    ],
    snapText:
      'Jayden 帶條女唔打招呼仲喺兄弟谷吹水包底，Hayden 叫 $3,256 和牛轉頭追我 $400 里數，Bosco 掃三盒剩菜扮斷片，呢度係男人谷定乞衣谷？',
  },

  {
    id: 'beat_3_japan_group',
    wave: 2,
    clock: '00:08',
    battery: 16,
    boscoSober: 32,
    chatId: 'japan',
    unlockChats: ['main', 'pilates', 'bros', 'japan', 'dm_ceci', 'dm_queena'],
    unlockCards: ['bianca', 'hayden', 'queena'],
    typingCharId: 'ceci',
    notify: {
      chatId: 'japan',
      title: '去日本未 🇯🇵✈️',
      body: 'Ceci：Queena 頭先飲到咁 high 陣間實話自己只食菜 笑死',
    },
    messages: [
      {
        id: 'm3_sys',
        type: 'system',
        text: '你睇見「去日本未」只有你、Bianca 同 Ceci（Queena 唔喺谷）',
      },
      {
        id: 'm3_1',
        sender: 'ceci',
        time: '00:07',
        text: '笑到我肚痛 😂 頭先 Queena 喺廁所門口話自己減肥冇食嘢，佢知唔知我坐佢對面睇住佢連夾四塊 A5 和牛',
      },
      {
        id: 'm3_2',
        sender: 'bianca',
        time: '00:08',
        text: '真咩 omg 🤢 支十四代 $1,540 佢自己隊咗半支仲成晚打卡！我真係頂唔順呢啲算死草',
      },
    ],
    choices: [
      {
        id: 'japan_echo',
        label: '👀 附和套料',
        draftText: '原來佢夾咗四塊和牛咁誇張…我頭先忙住埋單冇留意到 😅 咁陣間佢 DM 我話減肥我就心中有數啦',
        peaceDelta: 3,
        chillDelta: 12,
        ventText: 'Queena 話自己減肥食三條菜，轉頭隊半支清酒偷食四塊和牛，面皮厚過火鍋煲',
        flagUpdates: { ceciAlly: true },
        followUpChat: 'japan',
        followUpMessages: [
          {
            id: 'm3_f_1',
            sender: 'bianca',
            time: '00:09',
            text: '放心～有咩事我喺公海幫你撐句！反正呢啲人最驚俾人睇穿 ✨',
          },
        ],
      },
      {
        id: 'japan_chill',
        label: '🍵 冷眼睇戲',
        draftText: '哈哈算啦可能佢計卡路里係計和牛以外嘅嘢 😂 我等佢自己搵我講點計數先啦',
        peaceDelta: 2,
        chillDelta: 15,
        flagUpdates: {},
        followUpChat: 'japan',
        followUpMessages: [
          {
            id: 'm3_f_2',
            sender: 'ceci',
            time: '00:09',
            text: '唔信？我 DM Send 張鐵證畀你睇，記得唔好爆係我影㗎 🤫',
          },
        ],
      },
    ],
    snapText:
      'Ceci 你頭先先喺 pilates 谷同 Queena 齊齊鬧 Bianca，轉頭就嚟「去日本未」同 Bianca 齊齊笑 Queena！你份工係唔係做雙面間諜？',
  },

  {
    id: 'beat_4_ceci_dm',
    wave: 2,
    clock: '00:15',
    battery: 15,
    boscoSober: 38,
    chatId: 'dm_ceci',
    unlockChats: ['main', 'pilates', 'bros', 'japan', 'dm_ceci', 'dm_queena'],
    unlockCards: ['bianca', 'hayden', 'queena'],
    typingCharId: 'ceci',
    notify: {
      chatId: 'dm_ceci',
      title: 'Ceci (雙面茶🍵)',
      body: '[圖片] 🤫 Zoom 到起格都見到塊和牛喺佢碗邊…',
    },
    messages: [
      {
        id: 'm4_1',
        sender: 'ceci',
        time: '00:14',
        type: 'image',
        evidenceType: 'wagyu_zoom',
        text: 'Zoom 到起格鐵證：Queena 隻碗邊黏住塊咬過嘅 A5 和牛＋半杯清酒',
      },
      {
        id: 'm4_2',
        sender: 'ceci',
        time: '00:15',
        text: '我唔係八卦呀，純粹想幫你睇實條數唔好蝕 🥰 記住！千祈唔好爆係我影，同埋你幫我壓低少少我嗰份 $980 左右啦，唔該晒 bestie 🫶',
      },
    ],
    choices: [
      {
        id: 'ceci_keep_secret',
        label: '🤫 應承保密',
        draftText: '收到！呢張相我會自己珍藏唔會爆你名 🤐 你條數放心啦我盡量唔過 $1,000～',
        peaceDelta: 4,
        chillDelta: 12,
        flagUpdates: { ceciAlly: true },
        followUpChat: 'dm_ceci',
        followUpMessages: [
          {
            id: 'm4_f_1',
            sender: 'ceci',
            time: '00:15',
            text: 'Love u babe～今晚萬一公海有咩大鑊嘢，我一定第一時間幫你兜底 🫡💕',
          },
        ],
      },
      {
        id: 'ceci_cold_ok',
        label: '🙃 敷衍收到',
        draftText: '嘩…咁清嘅咩 😶 我睇下陣間 Queena 講咩先啦，我盡量搞掂～',
        peaceDelta: -1,
        chillDelta: 16,
        flagUpdates: { ceciAlly: true },
        followUpChat: 'dm_ceci',
        followUpMessages: [
          {
            id: 'm4_f_2',
            sender: 'ceci',
            time: '00:16',
            text: '記得唔好出賣我呀，如果唔係以後 pilates 我好難做人㗎～',
          },
        ],
      },
    ],
    snapText:
      '你影相 Zoom 到起格插完閨蜜一刀，仲叫我壓低你條數到 $980？你條數我同你逐塊菇計，咪再叫我 bestie！',
  },

  {
    id: 'beat_5_queena_dm',
    wave: 2,
    clock: '00:21',
    battery: 14,
    boscoSober: 44,
    chatId: 'dm_queena',
    unlockChats: ['main', 'pilates', 'bros', 'japan', 'dm_ceci', 'dm_queena'],
    unlockCards: ['bianca', 'hayden', 'queena'],
    typingCharId: 'queena',
    notify: {
      chatId: 'dm_queena',
      title: 'Queena (打卡酒鬼🍷)',
      body: '我今晚戒澱粉減肥只食咗三條菜，出 $400 算啦唔該 ❤️',
    },
    messages: [
      {
        id: 'm5_1',
        sender: 'queena',
        time: '00:21',
        text: 'Hihi～唔好意思咁夜煩你呀 🥺 我呢排戒澱粉嚴格減肥，今晚真係淨係食咗三條娃娃菜同飲咗杯水，我出 $400 畀你得唔得呀？愛你 ❤️',
      },
    ],
    choices: [
      {
        id: 'queena_accept',
        label: '😇 順意400',
        draftText: '哈哈明白嘅，減肥最緊要堅持啦～咁我暫時記你 $400 先啦（差嗰 $600 我再諗辦法…）',
        peaceDelta: 6,
        chillDelta: 18,
        flagUpdates: {},
        disputeUpdates: { queena: 'accept_400' },
        followUpChat: 'dm_queena',
        followUpMessages: [
          {
            id: 'm5_f_1',
            sender: 'queena',
            time: '00:22',
            text: '果然得你最好人！！等我下星期請你飲杯燕麥奶 matcha 呀 🍵',
          },
        ],
      },
      {
        id: 'queena_hint',
        label: '😼 陰陽暗示',
        draftText: '三條菜呀？不過我見你頭先支十四代好似隊咗半支，而且隻碟邊仲有少少和牛味喎 😂 加多 $250 唔算過份啦掛？',
        peaceDelta: -6,
        chillDelta: 8,
        flagUpdates: {},
        disputeUpdates: { queena: 'hint_wagyu' },
        followUpChat: 'dm_queena',
        followUpMessages: [
          {
            id: 'm5_f_2',
            sender: 'queena',
            time: '00:22',
            text: '…下？邊個咁無聊睇住人食飯呀 😒 算啦最多加 $250 畀你囉，真係計到盡（如果 Bianca 幫口會追多 $100）',
          },
        ],
      },
      {
        id: 'queena_expose',
        label: '💣 貼相踢爆',
        draftText: '唔好意思，頭先有「朋友」影到你隻碗邊塊 A5 和牛同半杯清酒喎，減肥唔計清酒卡路里？不如照正價計返啦 📸',
        peaceDelta: -22,
        chillDelta: 6,
        flagUpdates: { ceciBetrayed: true, ceciAlly: false },
        disputeUpdates: { queena: 'expose_photo' },
        followUpChat: 'dm_queena',
        followUpMessages: [
          {
            id: 'm5_f_3',
            sender: 'queena',
            time: '00:23',
            text: 'CLS 邊個偷拍我？！Ceci 坐我對面係咪佢！！好啦我俾足正價唔該晒，以後唔好再約我！！',
          },
        ],
      },
    ],
    snapText:
      '食三條菜？你隊咗半支 $1,540 十四代仲偷夾四塊 A5 和牛，當我盲㗎定當全場傻仔？仲話請飲 matcha，你找返 $1,000 先啦酒鬼！',
  },

  // ================= WAVE 3: 00:48 - 01:12 (Battery 12% -> 9%) =================
  {
    id: 'beat_6_jayden_dm',
    wave: 3,
    clock: '00:48',
    battery: 12,
    boscoSober: 58,
    chatId: 'dm_jayden',
    unlockChats: ['main', 'pilates', 'bros', 'japan', 'dm_ceci', 'dm_queena', 'dm_jayden', 'dm_yoyo', 'dm_hayden'],
    unlockCards: ['bianca', 'hayden', 'queena', 'couple'],
    typingCharId: 'jayden',
    notify: {
      chatId: 'dm_jayden',
      title: 'Jayden (帶女男友💘)',
      body: 'Bro 幫幫手唔好喺公海寫我兩份 🙏 總數 $1,400 封頂得唔得',
    },
    messages: [
      {
        id: 'm6_sys',
        type: 'system',
        text: '新私訊解鎖：Jayden、陌生號碼 +852 96XX XXXX、Hayden',
      },
      {
        id: 'm6_1',
        sender: 'jayden',
        time: '00:47',
        text: 'Bro 大事唔妙，我月底交完租戶口得返少少，Yoyo 剛一齊我唔想喺兄弟同女面前丟架 😭',
      },
      {
        id: 'm6_2',
        sender: 'jayden',
        time: '00:48',
        text: '求你千祈唔好喺公海寫明我俾兩份！兩個人總數幫我封頂 $1,400 當幫兄弟一把，下個月我請返你飲嘢！',
      },
    ],
    choices: [
      {
        id: 'jayden_wait_yoyo',
        label: '🤝 幫佢睇睇',
        draftText: '收到 bro，男人老狗要面我明嘅，等我睇下條數點砌唔會太顯眼先覆你啦～',
        peaceDelta: 4,
        chillDelta: 12,
        flagUpdates: {},
        followUpChat: 'dm_jayden',
        followUpMessages: [
          {
            id: 'm6_f_1',
            sender: 'jayden',
            time: '00:49',
            text: '救命恩人 🙏 唔好俾 Yoyo 知我同你講過唔夠錢呀唔該！',
          },
        ],
      },
      {
        id: 'jayden_expose',
        label: '📢 公事公辦',
        draftText: 'Bro 我知你唔想丟架，但個個都要夾錢，我冇辦法喺公海造假幫你遮，照實寫兩份每份實數最公道啦',
        peaceDelta: -10,
        chillDelta: 5,
        flagUpdates: { exposedCouple: true },
        disputeUpdates: { couple: 'expose_real' },
        followUpChat: 'dm_jayden',
        followUpMessages: [
          {
            id: 'm6_f_2',
            sender: 'jayden',
            time: '00:49',
            text: '頂你唔好咁絕喎！好啦到時收錢睇下我幾時過數啦，呢排好忙…',
          },
        ],
      },
    ],
    snapText:
      '喺兄弟谷吹水話「我包底」，轉頭私訊求我封頂 $1,400？窮就唔好帶條女空降充大頭，你嘅面子點解要我銀包幫你找數？',
  },

  {
    id: 'beat_7_yoyo_dm',
    wave: 3,
    clock: '00:57',
    battery: 11,
    boscoSober: 64,
    chatId: 'dm_yoyo',
    unlockChats: ['main', 'pilates', 'bros', 'japan', 'dm_ceci', 'dm_queena', 'dm_jayden', 'dm_yoyo', 'dm_hayden'],
    unlockCards: ['bianca', 'hayden', 'queena', 'couple'],
    typingCharId: 'yoyo',
    notify: {
      chatId: 'dm_yoyo',
      title: '+852 96XX XXXX',
      body: 'Hihi 我係 Yoyo 🎀 我食得好少計 0.5 份，唔好畀 Jayden 知…',
    },
    messages: [
      {
        id: 'm7_1',
        sender: 'yoyo',
        time: '00:56',
        text: 'Hihi～唔好意思咁夜搵你 🥺 我係 Jayden 帶嚟嗰個 Yoyo 呀 🎀',
      },
      {
        id: 'm7_2',
        sender: 'yoyo',
        time: '00:57',
        text: '我唔識壽星所以唔夾佢份喇，加上我隻貓今晚嘔我食得好少，當 0.5 份得唔得呀？我偷偷地 PayMe $250 畀你，千祈唔好畀 Jayden 知呀，佢會覺得好冇面 🙈',
      },
    ],
    choices: [
      {
        id: 'yoyo_secret',
        label: '🤫 暗收$250',
        draftText: '收到 Yoyo！放心我實幫你保密唔會同 Jayden 講～就咁私下收你 $250 當幫幫手啦 🙈',
        peaceDelta: 3,
        chillDelta: 15,
        flagUpdates: { yoyoSecretPay: true },
        disputeUpdates: { couple: 'yoyo_secret' },
        followUpChat: 'dm_yoyo',
        followUpMessages: [
          {
            id: 'm7_f_1',
            sender: 'yoyo',
            time: '00:58',
            text: 'Yayyy 你真係好好人呀 ❤️ 記住我哋兩個嘅小秘密唔好講出去呀！',
          },
        ],
      },
      {
        id: 'yoyo_snitch',
        label: '🐍 通水Jayden',
        draftText: '（轉身截圖 Send 畀 Jayden）Bro 你條女話偷偷俾 $250 費事你冇面喎…咁你自己搞掂晒 $1,950 定點？',
        peaceDelta: -10,
        chillDelta: 4,
        flagUpdates: { snitchedToJayden: true, exposedCouple: false },
        disputeUpdates: { couple: 'snitch_jayden' },
        followUpChat: 'dm_jayden',
        followUpMessages: [
          {
            id: 'm7_f_2',
            sender: 'jayden',
            time: '00:59',
            text: 'CLS 佢搵你？我頂，唔好收佢錢退返畀佢！我俾 $1,950，男人尊嚴唔輸得！！',
          },
        ],
      },
      {
        id: 'yoyo_reject',
        label: '📋 拒絕暗盤',
        draftText: '唔好意思呀 Yoyo，帳單咁多人望住我唔方便收私下暗盤，都係寫明大家實數最穩陣啦～',
        peaceDelta: -6,
        chillDelta: 6,
        flagUpdates: { exposedCouple: true },
        disputeUpdates: { couple: 'expose_real' },
        followUpChat: 'dm_yoyo',
        followUpMessages: [
          {
            id: 'm7_f_3',
            sender: 'yoyo',
            time: '00:59',
            text: '喔…咁你同 Jayden 講囉，我都唔知你地班朋友咁計較嘅 🙃',
          },
        ],
      },
    ],
    snapText:
      '0.5 份仲話唔識壽星唔夾？隻貓嘔關我隻碗咩事？偷偷地過 $250 當乞丐施捨呀？叫你條仔認清現實俾足 $2,000 啦！',
  },

  {
    id: 'beat_8_hayden_dm',
    wave: 3,
    clock: '01:12',
    battery: 9,
    boscoSober: 72,
    chatId: 'dm_hayden',
    unlockChats: ['main', 'pilates', 'bros', 'japan', 'dm_ceci', 'dm_queena', 'dm_jayden', 'dm_yoyo', 'dm_hayden'],
    unlockCards: ['bianca', 'hayden', 'queena', 'couple'],
    typingCharId: 'hayden',
    notify: {
      chatId: 'dm_hayden',
      title: 'Hayden (金融Bro🥩)',
      body: '張單 $8,000 減返 $400 回贈＋里數先公平喎 bro',
    },
    messages: [
      {
        id: 'm8_1',
        sender: 'hayden',
        time: '01:11',
        text: 'Bro 條數計成點呀？我計過你用嗰張卡碌「滾得奢」有 4% 回贈（$320）加 1,600 Asia Miles（值 $80），加埋 $400 著數。',
      },
      {
        id: 'm8_2',
        sender: 'hayden',
        time: '01:12',
        text: '我仲要問你，如果唔減我 $400，咁開瓶費 $300 唔好計落我頭囉。唔好意思做金融慣咗要計清楚 expected return 😎',
      },
    ],
    choices: [
      {
        id: 'hayden_accept',
        label: '🥺 乖乖扣$400',
        draftText: '明白你做金融睇數咁精…好啦你嗰份扣返 $400 先啦，大家唔好傷和氣 🙏',
        peaceDelta: 4,
        chillDelta: 20,
        flagUpdates: {},
        disputeUpdates: { hayden: 'accept_deduct' },
        followUpChat: 'dm_hayden',
        followUpMessages: [
          {
            id: 'm8_f_1',
            sender: 'hayden',
            time: '01:13',
            text: '爽快 bro！btw 正本收據唔好掉住，星期一我可能有用 💼',
          },
        ],
      },
      {
        id: 'hayden_counter',
        label: '🧮 精算反殺',
        draftText: 'Bro 我都幫你計咗：兩碟和牛＋活象拔蚌連加一 $3,256，仲未計支紅酒 $300 開瓶費。用我張卡 4% 抵返你食多咗嗰兩千幾蚊和牛，你係賺咗喎～',
        peaceDelta: -6,
        chillDelta: 5,
        flagUpdates: {},
        disputeUpdates: { hayden: 'counter_kill' },
        followUpChat: 'dm_hayden',
        followUpMessages: [
          {
            id: 'm8_f_2',
            sender: 'hayden',
            time: '01:13',
            text: '…算你狠，今日睇你面子唔計嗰 $400 啦，正本收據留畀我唔好掉。',
          },
        ],
      },
      {
        id: 'hayden_chili_hint',
        label: '🌶️ 辣油遮數',
        draftText: '哎呀張單俾你頭先鍋沙爹辣油彈到矇查查睇唔清添 😂 我再睇睇點樣抹走啲數先覆你啦～',
        peaceDelta: -2,
        chillDelta: 10,
        flagUpdates: {},
        disputeUpdates: { hayden: 'chili_oil' },
        triggerChiliOil: 1,
        followUpChat: 'dm_hayden',
        followUpMessages: [
          {
            id: 'm8_f_3',
            sender: 'hayden',
            time: '01:13',
            text: '痴線唔好整爛張正本呀！我星期一公司要睇正本 Claim 數㗎！唔好再滴污糟佢！！',
          },
        ],
      },
    ],
    snapText:
      '你條 expected return 點唔計下自己吞咗幾多塊和牛象拔蚌？仲想扣我信用卡回贈同 Asia Miles？要唔要順便計埋我幫你碌卡啲精神損失費呀金融 Bro？！',
  },

  // Triggers the Wrong-Group Send QTE between Wave 3 and Wave 4!
  {
    id: 'beat_qte_trap',
    wave: 3,
    type: 'qte_trigger',
    clock: '01:36',
    battery: 8,
    boscoSober: 80,
  },

  // ================= WAVE 4: 02:13 - 02:15 (Battery 6% -> 5%) =================
  {
    id: 'beat_9_bosco_dm',
    wave: 4,
    clock: '02:13',
    battery: 6,
    boscoSober: 88,
    chatId: 'dm_bosco',
    unlockChats: ['main', 'pilates', 'bros', 'japan', 'dm_ceci', 'dm_queena', 'dm_jayden', 'dm_yoyo', 'dm_hayden', 'dm_bosco'],
    unlockCards: ['bianca', 'hayden', 'queena', 'couple', 'bosco'],
    typingCharId: 'bosco',
    notify: {
      chatId: 'dm_bosco',
      title: 'Bosco (扮醉大爺🍺)',
      body: '凌晨 02:13 彈出：Bro 醒返少少，可唔可以幫我減 $300…',
    },
    messages: [
      {
        id: 'm9_sys',
        type: 'system',
        text: '最後一個私訊解鎖：凌晨 02:13，手機電量只剩 6% ⚡',
      },
      {
        id: 'm9_1',
        sender: 'bosco',
        time: '02:13',
        text: 'Bro…我返到屋企頭好痛 😭 好似飲太多斷晒片。呢排搵食艱難，你可唔可以幫我減 $300 當救濟下兄弟？嗰三盒剩菜聽日仲可以做 Lunch…',
      },
      {
        id: 'm9_2_sneaked',
        onlyIfFlag: 'sneakedBosco',
        sender: 'bosco',
        time: '02:13',
        type: 'image',
        evidenceType: 'bosco_calc',
        text: '【酒醒突襲】等等！我好似睇到張草稿多咗 $180 雜費係咩嚟？！',
      },
    ],
    choices: [
      {
        id: 'bosco_deduct',
        label: '🥺 減佢$300',
        draftText: '唉見你咁辛苦又話搵食艱難，好啦減 $300 啦，早啲瞓唔好再飲咁多呀 bro…',
        peaceDelta: 4,
        chillDelta: 20,
        flagUpdates: {},
        disputeUpdates: { bosco: 'deduct_300' },
        followUpChat: 'dm_bosco',
        followUpMessages: [
          {
            id: 'm9_f_1',
            sender: 'bosco',
            time: '02:14',
            text: '多謝 bro，好人一生平安～我瞓先，聽日再睇下幾時過數啦 zzZ',
          },
        ],
      },
      {
        id: 'bosco_hold',
        label: '🧱 企硬唔減',
        draftText: 'Bro 我知你頭暈，但十四代清酒你同 Queena 飲最多，仲打包三盒和牛剩菜，我已經冇叫你加錢，照正價最公道啦',
        peaceDelta: -5,
        chillDelta: 6,
        flagUpdates: {},
        disputeUpdates: { bosco: 'hold_firm' },
        followUpChat: 'dm_bosco',
        followUpMessages: [
          {
            id: 'm9_f_2',
            sender: 'bosco',
            time: '02:14',
            text: '…下？咁冇人情味㗎。好啦出咗單再算啦',
          },
        ],
      },
      {
        id: 'bosco_sneak',
        label: '😈 趁醉塞$180',
        draftText: 'Bro 唔好講錢住，快啲瞓啦！條數已經幫你自動「計好晒」，明早起身睇公海帳單就得啦 😌',
        peaceDelta: -4,
        chillDelta: 4,
        flagUpdates: { sneakedBosco: true },
        disputeUpdates: { bosco: 'sneak_180' },
        followUpChat: 'dm_bosco',
        followUpMessages: [
          {
            id: 'm9_f_3',
            sender: 'bosco',
            time: '02:14',
            text: 'Okok 我合埋眼先…（酒醒進度條仲差少少，希望佢聽朝唔記得計數）',
          },
        ],
      },
    ],
    snapText:
      '斷片？你掃晒三盒和牛剩菜打包嗰陣啲動作快過閃電！凌晨兩點幾扮慘叫我減 $300，當我開善堂定當我係社署呀？！',
  },
];

// Dynamically builds the terrifying mis-sent message for the 4.0s QTE trap
export function buildQteFatalMessage(playerVents = [], shares = {}, flags = {}) {
  if (playerVents.length > 0) {
    const pick = playerVents[playerVents.length - 1];
    return {
      source: 'vent',
      header: '誤傳去 8 人大谷！',
      text: pick,
    };
  }
  const hiddenLines = [
    `【密件草稿】真實拆數備忘（千祈唔好 send 去大谷）`,
    `• Bianca 免單條數：${flags.pushedToHayden ? '推咗畀 Hayden' : '逼大家食'}`,
    `• Queena 假減肥飲酒：實數 $${shares.queena ?? 400}`,
    `• Jayden+Yoyo 扮大方：${flags.yoyoSecretPay ? '收咗私下 $250' : `$${(shares.jayden ?? 0) + (shares.yoyo ?? 0)}`}`,
  ];
  return {
    source: 'draft',
    header: '誤傳標紅拆數草稿！',
    text: hiddenLines.join('\n'),
  };
}
