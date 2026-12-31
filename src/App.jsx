import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PhoneFrame from './components/PhoneFrame';
import IntroSequence from './components/IntroSequence';
import StatusBarHud from './components/StatusBarHud';
import NotificationBanner from './components/NotificationBanner';
import ChatWorkspace from './components/ChatWorkspace';
import ReceiptDrawer from './components/ReceiptDrawer';
import WrongGroupQte from './components/WrongGroupQte';
import PayMeBossFight from './components/PayMeBossFight';
import EndingCinema from './components/EndingCinema';
import BattleReportCard from './components/BattleReportCard';

import { STORY_BEATS, buildQteFatalMessage } from './data/script';
import { CHAT_ROOMS } from './data/characters';
import { ENDINGS, buildButterflyEpilogues } from './data/endings';
import {
  INITIAL_DISPUTES,
  calculateBillState,
  evaluateEnding,
  getSmartyWarnings,
} from './utils/accounting';
import {
  cleanupAudio,
  isMuted,
  playChiliSizzle,
  playGlassCrack,
  playMessageSent,
  playStampSlam,
  playWhatsAppDing,
  resumeAudioIfNeeded,
  setAtmosphere,
  setMuted,
  unlockAudio,
  vibrate,
} from './utils/audio';
import {
  countUnlockedEndings,
  loadEndingCollection,
  resetAllPlayerMemory,
  saveUnlockedEnding,
} from './utils/storage';

const INITIAL_FLAGS = {
  pushedToHayden: false,
  biancaAlly: false,
  ceciAlly: false,
  ceciBetrayed: false,
  yoyoSecretPay: false,
  snitchedToJayden: false,
  exposedCouple: false,
  sneakedBosco: false,
  chaseMethod: '',
};

const EMPTY_MESSAGES = {
  main: [],
  pilates: [],
  bros: [],
  japan: [],
  dm_ceci: [],
  dm_queena: [],
  dm_jayden: [],
  dm_yoyo: [],
  dm_hayden: [],
  dm_bosco: [],
};

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

export default function App() {
  const [phase, setPhase] = useState('intro'); // 'intro' | 'playing' | 'qte' | 'boss72h' | 'ending_cinema' | 'report_card'
  const [muted, setMutedState] = useState(() => isMuted());
  const [collection, setCollection] = useState(() => loadEndingCollection());
  const [galleryMode, setGalleryMode] = useState(false);

  // Core HUD stats
  const [peace, setPeace] = useState(100);
  const [bossPeaceDelta, setBossPeaceDelta] = useState(0);
  const [showHudGuide, setShowHudGuide] = useState(true);
  const [chill, setChill] = useState(0);
  const [maxChill, setMaxChill] = useState(0);
  const [clock, setClock] = useState('23:30');
  const [battery, setBattery] = useState(22);
  const [boscoSober, setBoscoSober] = useState(15);

  // Chats & story progression
  const [unlockedChats, setUnlockedChats] = useState(['main']);
  const [activeChatId, setActiveChatId] = useState('main');
  const [messagesByChat, setMessagesByChat] = useState(EMPTY_MESSAGES);
  const [unreadByChat, setUnreadByChat] = useState({});
  const [typingInfo, setTypingInfo] = useState(null);
  const [beatIndex, setBeatIndex] = useState(0);
  const [beatReady, setBeatReady] = useState(false);
  const [toast, setToast] = useState(null);
  const [yoyoRevealed, setYoyoRevealed] = useState(false);

  // Bill & disputes (single source of truth)
  const [disputes, setDisputes] = useState(INITIAL_DISPUTES);
  const [unlockedCards, setUnlockedCards] = useState(['bianca']);
  const [chiliOilCount, setChiliOilCount] = useState(0);
  const [manualSelfAbsorb, setManualSelfAbsorb] = useState(0);
  const [selfAbsorbChillApplied, setSelfAbsorbChillApplied] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [hasNewDispute, setHasNewDispute] = useState(false);

  // Hidden story flags & vents for QTE
  const [flags, setFlags] = useState(INITIAL_FLAGS);
  const [playerVents, setPlayerVents] = useState([]);
  const [qteMsg, setQteMsg] = useState(null);

  // Juice / FX flags
  const [shaking, setShaking] = useState(false);
  const [hardShake, setHardShake] = useState(false);
  const [cracked, setCracked] = useState(false);
  const [nukeConfirm, setNukeConfirm] = useState(false);
  const [hudSlamming, setHudSlamming] = useState(false);
  const [showStartStamp, setShowStartStamp] = useState(false);

  // Ending & report state
  const [activeEndingId, setActiveEndingId] = useState('fake_best_actor');
  const [replayEndingId, setReplayEndingId] = useState(null);
  const [runSummary, setRunSummary] = useState({
    netCost: 1000,
    totalCollected: 0,
    receiptSaleFee: 0,
    soldReceiptToHayden: false,
  });

  const timersRef = useRef([]);
  const activeChatRef = useRef(activeChatId);
  const peaceRef = useRef(peace);
  const phaseRef = useRef(phase);

  useEffect(() => {
    activeChatRef.current = activeChatId;
  }, [activeChatId]);

  useEffect(() => {
    peaceRef.current = peace;
  }, [peace]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const schedule = useCallback((fn, delay) => {
    const id = setTimeout(fn, delay);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearAllTimers();
      cleanupAudio();
    };
  }, [clearAllTimers]);

  useEffect(() => {
    const onGesture = () => resumeAudioIfNeeded();
    window.addEventListener('pointerup', onGesture, { passive: true });
    window.addEventListener('touchend', onGesture, { passive: true });
    window.addEventListener('click', onGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerup', onGesture);
      window.removeEventListener('touchend', onGesture);
      window.removeEventListener('click', onGesture);
    };
  }, []);

  // Track max chill cleanly without nested state updaters
  useEffect(() => {
    setMaxChill((m) => Math.max(m, chill));
  }, [chill]);

  // Dynamic heartbeat / tinnitus atmosphere tied to chill%
  useEffect(() => {
    setAtmosphere(chill, phase === 'playing' || phase === 'qte');
  }, [chill, phase]);

  // Computed live bill state (only active/unlocked dispute cards apply)
  const billState = useMemo(
    () => calculateBillState(disputes, manualSelfAbsorb, flags, chiliOilCount, unlockedCards),
    [disputes, manualSelfAbsorb, flags, chiliOilCount, unlockedCards]
  );

  const smartyWarnings = useMemo(
    () => getSmartyWarnings(billState.shares, flags),
    [billState.shares, flags]
  );

  const currentBeat = STORY_BEATS[beatIndex] || null;
  const allBeatsDone = beatIndex >= STORY_BEATS.length;
  const playableBeat =
    phase === 'playing' && beatReady && currentBeat && currentBeat.type !== 'qte_trigger'
      ? currentBeat
      : null;

  const unlockedCount = countUnlockedEndings(collection);

  const handleEnableAudio = useCallback(() => {
    setMuted(false);
    setMutedState(false);
    unlockAudio({ playConfirm: true });
  }, []);

  const handleToggleMute = useCallback(() => {
    setMutedState((prev) => {
      const next = !prev;
      setMuted(next);
      if (!next) {
        unlockAudio({ playConfirm: true });
      }
      return next;
    });
  }, []);

  const bumpChill = useCallback((delta) => {
    if (!delta) return;
    setChill((prev) => clamp(prev + delta, 0, 100));
  }, []);

  const showToast = useCallback(
    (notification) => {
      if (!notification) return;
      setToast(notification);
      schedule(() => {
        setToast((cur) => (cur?.title === notification.title && cur?.body === notification.body ? null : cur));
      }, 4200);
    },
    [schedule]
  );

  const appendMessages = useCallback((chatId, newMsgs) => {
    if (!newMsgs || newMsgs.length === 0) return;
    setMessagesByChat((prev) => {
      const existingIds = new Set((prev[chatId] || []).map((m) => m.id));
      const unique = newMsgs.filter((m) => !existingIds.has(m.id));
      if (unique.length === 0) return prev;
      return {
        ...prev,
        [chatId]: [...(prev[chatId] || []), ...unique],
      };
    });
    if (chatId !== activeChatRef.current) {
      setUnreadByChat((prev) => ({
        ...prev,
        [chatId]: (prev[chatId] || 0) + newMsgs.length,
      }));
    }
  }, []);

  const triggerEnding = useCallback(
    (endingId, summaryOverride = null) => {
      clearAllTimers();
      setAtmosphere(0, false);
      setReceiptOpen(false);
      setToast(null);
      setNukeConfirm(false);
      setTypingInfo(null);
      setHardShake(false);
      setShaking(false);
      setCracked(false);

      const summary = summaryOverride || {
        netCost: endingId === 'threads_nuke' || endingId === 'social_death' ? 8000 : billState.shares.you,
        totalCollected:
          endingId === 'threads_nuke' || endingId === 'social_death'
            ? 0
            : Math.max(0, 8000 - billState.shares.you),
        receiptSaleFee: 0,
        soldReceiptToHayden: false,
      };

      setRunSummary(summary);
      setActiveEndingId(endingId);
      setBossPeaceDelta(0);
      const updated = saveUnlockedEnding(endingId, { netCost: summary.netCost });
      setCollection(updated);
      setGalleryMode(false);
      setReplayEndingId(null);
      setPhase('ending_cinema');
    },
    [clearAllTimers, billState.shares.you]
  );

  const applyPeaceDelta = useCallback(
    (delta) => {
      if (!delta) return;
      const next = clamp(peaceRef.current + delta, 0, 100);
      peaceRef.current = next;
      setPeace(next);
      if (next <= 0 && (phaseRef.current === 'playing' || phaseRef.current === 'qte')) {
        schedule(() => {
          triggerEnding('social_death', {
            netCost: 8000,
            totalCollected: 0,
            receiptSaleFee: 0,
            soldReceiptToHayden: false,
          });
        }, 650);
      }
    },
    [schedule, triggerEnding]
  );

  const loadBeatIntoChat = useCallback(
    (index, latestFlags = flags, options = {}) => {
      const beat = STORY_BEATS[index];
      if (!beat) {
        setClock('02:15');
        setBattery(5);
        setBoscoSober(96);
        setHasNewDispute(true);
        return;
      }

      setClock(beat.clock);
      setBattery(beat.battery);
      setBoscoSober(beat.boscoSober);
      setBeatReady(false);

      if (beat.type === 'qte_trigger') {
        const fatal = buildQteFatalMessage(playerVents, billState.shares, latestFlags);
        setQteMsg(fatal);
        setShaking(true);
        schedule(() => setShaking(false), 500);
        setPhase('qte');
        return;
      }

      if (beat.unlockChats) {
        setUnlockedChats((prev) => Array.from(new Set([...prev, ...beat.unlockChats])));
      }
      if (beat.unlockCards) {
        setUnlockedCards((prev) => {
          const merged = Array.from(new Set([...prev, ...beat.unlockCards]));
          if (merged.length > prev.length) setHasNewDispute(true);
          return merged;
        });
      }
      if (beat.chatId === 'dm_yoyo') {
        setYoyoRevealed(true);
      }

      const visibleMsgs = (beat.messages || []).filter((m) => {
        if (m.id === 'm0_sys') return false;
        if (m.onlyIfFlag) return Boolean(latestFlags[m.onlyIfFlag]);
        return true;
      });

      const deliverBeat = () => {
        setTypingInfo(null);
        appendMessages(beat.chatId, visibleMsgs);
        setBeatReady(true);
        playWhatsAppDing();
        vibrate(25);
        if (beat.chatId !== activeChatRef.current && beat.notify) {
          showToast(beat.notify);
        }
      };

      const typingDelay = options.typingDelay ?? 480;
      if (typingDelay <= 0) {
        deliverBeat();
        return;
      }

      if (beat.typingCharId) {
        setTypingInfo({ chatId: beat.chatId, charId: beat.typingCharId });
      }

      schedule(deliverBeat, typingDelay);
    },
    [flags, playerVents, billState.shares, appendMessages, showToast, schedule]
  );

  // Full clean game reset
  const resetGameState = useCallback(() => {
    clearAllTimers();
    setAtmosphere(0, false);
    peaceRef.current = 100;
    setPeace(100);
    setBossPeaceDelta(0);
    setShowHudGuide(true);
    setChill(0);
    setMaxChill(0);
    setClock('23:30');
    setBattery(22);
    setBoscoSober(15);
    setUnlockedChats(['main']);
    setActiveChatId('main');
    setMessagesByChat(EMPTY_MESSAGES);
    setUnreadByChat({});
    setTypingInfo(null);
    setBeatIndex(0);
    setBeatReady(false);
    setToast(null);
    setYoyoRevealed(false);
    setDisputes(INITIAL_DISPUTES);
    setUnlockedCards(['bianca']);
    setChiliOilCount(0);
    setManualSelfAbsorb(0);
    setSelfAbsorbChillApplied(false);
    setReceiptOpen(false);
    setHasNewDispute(false);
    setFlags(INITIAL_FLAGS);
    setPlayerVents([]);
    setQteMsg(null);
    setShaking(false);
    setHardShake(false);
    setCracked(false);
    setNukeConfirm(false);
    setHudSlamming(false);
    setShowStartStamp(false);
    setGalleryMode(false);
    setReplayEndingId(null);
  }, [clearAllTimers]);

  // Seamless handoff from 4-stage IntroSequence into Beat 0 of the main game
  const handleIntroComplete = ({ skipped, openingChoice, preMessages }) => {
    clearAllTimers();
    setMessagesByChat({
      ...EMPTY_MESSAGES,
      main: preMessages || [],
    });
    setActiveChatId('main');
    setClock('23:31');
    setBattery(22);
    setBoscoSober(15);
    setBeatIndex(0);
    setBeatReady(false);

    if (openingChoice?.peaceDelta) {
      setPeace((p) => clamp(p + openingChoice.peaceDelta, 0, 100));
    }
    if (openingChoice?.chillDelta) {
      bumpChill(openingChoice.chillDelta);
    }

    phaseRef.current = 'playing';
    setPhase('playing');
    setTypingInfo({ chatId: 'main', charId: 'bianca' });

    if (!skipped) {
      setHudSlamming(true);
      setShowStartStamp(true);
      setHardShake(true);
      playStampSlam();
      vibrate([60, 30, 90]);

      schedule(() => setHardShake(false), 420);
      schedule(() => setHudSlamming(false), 550);
      schedule(() => setShowStartStamp(false), 1250);
    }

    const beat0At = skipped ? 480 : 1200;
    const pilatesAt = beat0At + 1500;
    const japanAt = pilatesAt + 3100;

    // Fire Beat 0 (Bianca birthday-exempt reply flows straight under player's $8,000 message)
    schedule(() => {
      if (phaseRef.current !== 'playing') return;
      loadBeatIntoChat(0, INITIAL_FLAGS, { typingDelay: 0 });
    }, beat0At);

    // Private group #1 (pilates) pops 1.5s after Bianca's reply
    schedule(() => {
      if (phaseRef.current !== 'playing') return;
      setUnlockedChats((prev) => Array.from(new Set([...prev, 'pilates'])));
      appendMessages('pilates', [
        {
          id: 'teaser_pilates_0',
          sender: 'ceci',
          time: '23:32',
          text: '喂你哋見到頭先張單未……我真係頂 Bianca 唔順 👀',
        },
      ]);
      playWhatsAppDing();
      if (activeChatRef.current !== 'pilates') {
        showToast({
          chatId: 'pilates',
          title: '🧘🏻‍♀️ pilates & matcha 🍵',
          body: 'Ceci：喂你哋見到頭先張單未……我真係頂 Bianca 唔順 👀',
        });
      }
    }, pilatesAt);

    // Private group #2 (japan) pops 3.1s after pilates
    schedule(() => {
      if (phaseRef.current !== 'playing') return;
      setUnlockedChats((prev) => Array.from(new Set([...prev, 'japan'])));
      appendMessages('japan', [
        {
          id: 'teaser_japan_0',
          sender: 'bianca',
          time: '23:33',
          text: 'Btw 陣間唔好喺大谷講呀，Queena 頭先飲清酒飲到好似開水喉咁…',
        },
      ]);
      if (phaseRef.current === 'playing' && activeChatRef.current !== 'japan') {
        playWhatsAppDing();
        showToast({
          chatId: 'japan',
          title: '去日本未 🇯🇵✈️',
          body: 'Bianca：Queena 頭先飲清酒飲到好似開水喉咁…',
        });
      }
    }, japanAt);
  };

  const handleSelectChat = (chatId) => {
    setActiveChatId(chatId);
    setUnreadByChat((prev) => ({ ...prev, [chatId]: 0 }));
    if (toast?.chatId === chatId) setToast(null);
  };

  // Player sends one of the quick-reply hypocritical messages
  const handleSendChoice = (choice) => {
    if (!playableBeat) return;
    playMessageSent();
    vibrate(18);
    setBeatReady(false);

    const outMsg = {
      id: `out_${playableBeat.id}_${choice.id}`,
      sender: 'you',
      time: clock,
      text: choice.draftText,
    };
    appendMessages(playableBeat.chatId, [outMsg]);

    // Merge story flags
    const nextFlags = { ...flags, ...(choice.flagUpdates || {}) };
    setFlags(nextFlags);

    // Record player's snarky vent for dynamic QTE
    if (choice.ventText) {
      setPlayerVents((prev) => [...prev, choice.ventText]);
    }

    // Sync disputes (Single Source of Truth)
    if (choice.disputeUpdates) {
      setDisputes((prev) => ({ ...prev, ...choice.disputeUpdates }));
      setManualSelfAbsorb(0);
      setHasNewDispute(true);
    }

    if (choice.triggerChiliOil) {
      playChiliSizzle();
      setChiliOilCount((c) => c + choice.triggerChiliOil);
    }

    // Apply stats
    applyPeaceDelta(choice.peaceDelta || 0);
    bumpChill(choice.chillDelta || 0);

    // Post follow-up reaction messages
    const followChat = choice.followUpChat || playableBeat.chatId;
    if (choice.followUpMessages && choice.followUpMessages.length > 0) {
      schedule(() => {
        setUnlockedChats((prev) => (prev.includes(followChat) ? prev : [...prev, followChat]));
        appendMessages(followChat, choice.followUpMessages);
        playWhatsAppDing();
        if (followChat !== activeChatRef.current) {
          const first = choice.followUpMessages[0];
          showToast({
            chatId: followChat,
            title: CHAT_ROOMS[followChat]?.title || '新訊息',
            body: first.text,
          });
        }
      }, 620);
    }

    // Advance beat
    const nextIndex = beatIndex + 1;
    setBeatIndex(nextIndex);
    if (nextIndex < STORY_BEATS.length) {
      const delay = STORY_BEATS[nextIndex].type === 'qte_trigger' ? 1400 : 1250;
      schedule(() => {
        if (phaseRef.current === 'playing' && peaceRef.current > 0) {
          loadBeatIntoChat(nextIndex, nextFlags);
        }
      }, delay);
    } else {
      schedule(() => {
        setClock('02:15');
        setBattery(5);
        setBoscoSober(96);
        setHasNewDispute(true);
        showToast({
          chatId: activeChatRef.current,
          title: '🧾 所有爭議已爆出！',
          body: '撳開底部「油漬熱感紙帳單」平數到 $0 先可以發送！',
        });
      }, 1050);
    }
  };

  // Hold 1.5s Snap Truth爆發 -> triggers instant Ending ②
  const handleSnapTruth = (snapText) => {
    playGlassCrack();
    vibrate([120, 40, 220]);
    setCracked(true);
    setHardShake(true);
    schedule(() => setHardShake(false), 280);
    if (playableBeat) {
      appendMessages(playableBeat.chatId, [
        {
          id: `snap_${playableBeat.id}`,
          sender: 'you',
          time: clock,
          isSnap: true,
          text: snapText,
        },
      ]);
    }
    schedule(() => {
      triggerEnding('threads_nuke', {
        netCost: 8000,
        totalCollected: 0,
        receiptSaleFee: 0,
        soldReceiptToHayden: false,
      });
    }, 1350);
  };

  // Bottom drawer dispute changes (synced back into flags where relevant)
  const handleUpdateDispute = (card, value) => {
    vibrate(14);
    setDisputes((prev) => ({ ...prev, [card]: value }));
    setManualSelfAbsorb(0);

    if (card === 'bianca') {
      setFlags((f) => ({
        ...f,
        biancaAlly: value === 'self_absorb',
        pushedToHayden: value === 'push_hayden' ? true : f.pushedToHayden,
      }));
    } else if (card === 'queena') {
      if (value === 'expose_photo') {
        setFlags((f) => ({ ...f, ceciBetrayed: true, ceciAlly: false }));
      }
    } else if (card === 'couple') {
      setFlags((f) => ({
        ...f,
        yoyoSecretPay: value === 'yoyo_secret',
        snitchedToJayden: value === 'snitch_jayden',
        exposedCouple: value === 'expose_real',
      }));
    } else if (card === 'bosco') {
      setFlags((f) => ({ ...f, sneakedBosco: value === 'sneak_180' }));
    }
  };

  const handleDropChiliOil = () => {
    playChiliSizzle();
    vibrate([30, 30, 50]);
    const next = chiliOilCount + 1;
    setChiliOilCount(next);

    if (next === 1) {
      setDisputes((d) => ({ ...d, hayden: 'chili_oil' }));
      setManualSelfAbsorb(0);
    } else if (next >= 2) {
      setDisputes((d) => ({ ...d, hayden: 'accept_deduct' }));
      setManualSelfAbsorb(0);
      setShaking(true);
      schedule(() => setShaking(false), 450);
      applyPeaceDelta(-25);
      bumpChill(18);
      appendMessages('main', [
        {
          id: `oil_sys_${next}`,
          type: 'system',
          text: `🚨 沙爹辣油滴咗 ${next} 滴！張熱感紙紅到變符紙，全員即時啟動查數模式！`,
        },
        {
          id: `oil_hayden_${next}`,
          sender: 'hayden',
          time: clock,
          text: 'CLS 你係咪特登倒碗沙爹落張正本度？我點交畀 Finance 呀！全員一齊對數啦唔好搞小動作！！',
        },
        {
          id: `oil_ceci_${next}`,
          sender: 'ceci',
          time: clock,
          text: '嘩張單爛到咁真係有啲可疑 👀 快啲逐行影原圖出嚟對清楚！',
        },
      ]);
      playWhatsAppDing();
      showToast({
        chatId: 'main',
        title: '🚨 全員查數爆發！',
        body: '張單滴咗 2 滴以上辣油穿崩，和平 -25、心寒 +18%！',
      });
    }
  };

  const handleSelfAbsorbGap = () => {
    if (billState.unbalanced <= 0) return;
    vibrate(25);
    setManualSelfAbsorb((prev) => prev + billState.unbalanced);
    if (!selfAbsorbChillApplied) {
      setSelfAbsorbChillApplied(true);
      bumpChill(12);
    }
  };

  const handleSubmitFinalBill = () => {
    if (!allBeatsDone || billState.unbalanced !== 0) return;
    playMessageSent();
    vibrate([40, 30, 60]);
    setReceiptOpen(false);
    setBossPeaceDelta(0);

    // Apply smarty-pants overcharge penalty if Ceci or Hayden overcharged > $30
    const penalty = smartyWarnings.totalPenalty;
    const nextPeace = clamp(peace - penalty, 0, 100);
    peaceRef.current = nextPeace;
    setPeace(nextPeace);
    if (nextPeace <= 0) {
      triggerEnding('social_death', {
        netCost: 8000,
        totalCollected: 0,
        receiptSaleFee: 0,
        soldReceiptToHayden: false,
      });
      return;
    }

    // Enter 72h PayMe Boss Fight
    setPhase('boss72h');
  };

  // QTE resolution
  const handleQteResolved = ({ outcome }) => {
    if (outcome === 'fatal') {
      triggerEnding('social_death', {
        netCost: 8000,
        totalCollected: 0,
        receiptSaleFee: 0,
        soldReceiptToHayden: false,
      });
      return;
    }

    if (outcome === 'recalled') {
      appendMessages('main', [
        { id: 'qte_rec_sys', type: 'recalled', text: '🚫 你已收回一則訊息' },
        { id: 'qte_rec_bia', sender: 'bianca', time: '01:36', text: '？？頭先 send 咗咩 👀' },
      ]);
      applyPeaceDelta(-15);
      bumpChill(12);
    } else if (outcome === 'saved_ceci') {
      appendMessages('main', [
        {
          id: 'qte_ceci_save',
          sender: 'ceci',
          time: '01:37',
          text: '哈哈哈你個傻仔又 copy 錯舊 script 😂 各位 ignore 佢啦佢手震！',
        },
      ]);
      applyPeaceDelta(-10);
      bumpChill(8);
    }

    setPhase('playing');
    const nextIdx = beatIndex + 1;
    setBeatIndex(nextIdx);
    schedule(() => {
      if (phaseRef.current === 'playing' && peaceRef.current > 0) {
        loadBeatIntoChat(nextIdx, flags);
      }
    }, 800);
  };

  // 72h Boss Fight complete -> evaluate exact ending priority
  const handleBossComplete = (result) => {
    const finalPeace = clamp(peace + (result.peaceDelta || 0), 0, 100);
    peaceRef.current = finalPeace;
    setPeace(finalPeace);
    setBossPeaceDelta(0);
    const updatedFlags = { ...flags, chaseMethod: result.chaseMethod || '' };
    setFlags(updatedFlags);

    const endingId = evaluateEnding({
      triggeredPostPayNuke: result.triggeredPostPayNuke,
      triggeredEarlyNuke: false,
      qteFailedFatal: false,
      peace: finalPeace,
      soldReceiptToHayden: result.soldReceiptToHayden,
      netCost: result.netCost,
    });

    triggerEnding(endingId, {
      netCost: result.netCost,
      totalCollected: result.totalCollected,
      receiptSaleFee: result.receiptSaleFee,
      soldReceiptToHayden: result.soldReceiptToHayden,
    });
  };

  const handleResetMemory = useCallback(() => {
    const cleared = resetAllPlayerMemory();
    setCollection(cleared);
    setGalleryMode(true);
    setReplayEndingId(null);
  }, []);

  // Butterfly effect epilogues & 3 sins
  const butterflyData = useMemo(
    () =>
      buildButterflyEpilogues(
        flags,
        chiliOilCount,
        runSummary.netCost,
        runSummary.receiptSaleFee
      ),
    [flags, chiliOilCount, runSummary.netCost, runSummary.receiptSaleFee]
  );

  const activeEnding = ENDINGS[activeEndingId] || ENDINGS.fake_best_actor;

  return (
    <PhoneFrame
      chill={chill}
      isOpening={phase === 'intro'}
      shaking={shaking}
      hardShake={hardShake}
      cracked={cracked}
      muted={muted}
    >
      {/* 4-Stage Cinematic Interactive Intro Sequence */}
      {phase === 'intro' && (
        <IntroSequence
          onComplete={handleIntroComplete}
          unlockedCount={unlockedCount}
          muted={muted}
          onToggleMute={handleToggleMute}
          onEnableAudio={handleEnableAudio}
          onOpenGallery={() => {
            const firstUnlocked = Object.keys(collection)[0] || 'fake_best_actor';
            setActiveEndingId(firstUnlocked);
            setGalleryMode(true);
            setPhase('report_card');
          }}
        />
      )}

      {/* Always-visible Peace & Chill HUD across ALL active gameplay phases */}
      {(phase === 'playing' || phase === 'qte' || phase === 'boss72h') && (
        <StatusBarHud
          clock={phase === 'boss72h' ? '11:42' : clock}
          battery={phase === 'boss72h' ? 84 : battery}
          unbalanced={billState.unbalanced}
          peace={phase === 'boss72h' ? clamp(peace + bossPeaceDelta, 0, 100) : peace}
          chill={chill}
          muted={muted}
          onToggleMute={handleToggleMute}
          onOpenReceipt={() => {
            setReceiptOpen(true);
            setHasNewDispute(false);
          }}
          canOpenReceipt={phase === 'playing'}
          billSent={phase === 'boss72h'}
          showGuideTip={phase === 'playing' && showHudGuide}
          onDismissGuideTip={() => setShowHudGuide(false)}
          slamIn={hudSlamming}
        />
      )}

      {/* Main Game Shell */}
      {(phase === 'playing' || phase === 'qte') && (
        <>
          {/* Tilted arcade opening stamp overlay */}
          {showStartStamp && (
            <div className="pointer-events-none absolute inset-0 z-[84] flex items-center justify-center">
              <div className="anim-stamp-slam px-6 py-3 rounded-xl border-[4px] border-red-400 bg-gradient-to-br from-red-900/95 via-rose-800/95 to-amber-900/90 shadow-[0_0_40px_rgba(220,38,38,0.85)]">
                <div className="text-[11px] font-black tracking-[0.28em] text-amber-300 text-center uppercase">
                  GAME START · $8,000
                </div>
                <div className="text-[32px] font-black tracking-wider text-white leading-tight drop-shadow">
                  修羅場開始！
                </div>
              </div>
            </div>
          )}

          <NotificationBanner
            notification={toast}
            yoyoRevealed={yoyoRevealed}
            onTap={handleSelectChat}
            onDismiss={() => setToast(null)}
          />

          <ChatWorkspace
            unlockedChats={unlockedChats}
            activeChatId={activeChatId}
            onSelectChat={handleSelectChat}
            messagesByChat={messagesByChat}
            unreadByChat={unreadByChat}
            typingInfo={typingInfo}
            activeBeat={playableBeat}
            pendingChatId={playableBeat?.chatId || null}
            chill={chill}
            boscoSober={boscoSober}
            yoyoRevealed={yoyoRevealed}
            onSendChoice={(choice) => {
              setShowHudGuide(false);
              handleSendChoice(choice);
            }}
            onSnapTruth={handleSnapTruth}
            allBeatsDone={allBeatsDone}
            onOpenReceipt={() => {
              setReceiptOpen(true);
              setHasNewDispute(false);
            }}
            showNuke={phase === 'playing' && chill >= 80 && !receiptOpen}
            onNuke={() => setNukeConfirm(true)}
          />

          <ReceiptDrawer
            isOpen={receiptOpen}
            onToggle={() => {
              setReceiptOpen((o) => {
                if (!o) setHasNewDispute(false);
                return !o;
              });
            }}
            hasNewDispute={hasNewDispute}
            allBeatsDone={allBeatsDone}
            billState={billState}
            disputes={disputes}
            unlockedCards={unlockedCards}
            flags={flags}
            chiliOilCount={chiliOilCount}
            boscoSober={boscoSober}
            smartyWarnings={smartyWarnings}
            yoyoRevealed={yoyoRevealed}
            onUpdateDispute={handleUpdateDispute}
            onDropChiliOil={handleDropChiliOil}
            onSelfAbsorbGap={handleSelfAbsorbGap}
            onResetSelfAbsorb={() => setManualSelfAbsorb(0)}
            onSubmitFinalBill={handleSubmitFinalBill}
          />

          {/* Nuclear button confirmation modal */}
          {nukeConfirm && (
            <div className="absolute inset-0 z-[82] bg-black/75 backdrop-blur-sm flex items-center justify-center p-5">
              <div className="w-full rounded-2xl bg-[#1a0a0c] border-2 border-red-500 p-5 text-center space-y-3 shadow-2xl">
                <h3 className="text-lg font-black text-red-400">💣 確定要而家核爆攬炒？</h3>
                <p className="text-xs text-slate-200 leading-relaxed">
                  你仲未收齊 <span className="font-mono-num text-amber-300 font-bold">$8,000</span> 卡數！
                  <br />
                  而家反枱雖然好爽，但佢哋隨時集體走數要你硬食！
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setNukeConfirm(false)}
                    className="py-2.5 rounded-xl bg-white/10 text-slate-200 text-xs font-bold cursor-pointer"
                  >
                    忍一忍收齊錢先
                  </button>
                  <button
                    id="btn-confirm-nuke"
                    type="button"
                    onClick={() => {
                      playGlassCrack();
                      vibrate([150, 50, 220]);
                      setCracked(true);
                      setHardShake(true);
                      schedule(() => setHardShake(false), 280);
                      schedule(() => {
                        triggerEnding('threads_nuke', {
                          netCost: 8000,
                          totalCollected: 0,
                          receiptSaleFee: 0,
                          soldReceiptToHayden: false,
                        });
                      }, 450);
                    }}
                    className="py-2.5 rounded-xl bg-red-600 text-white text-xs font-black cursor-pointer"
                  >
                    唔理啦！即刻炸！
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Wrong-group 4.0s QTE overlay */}
          {phase === 'qte' && qteMsg && (
            <WrongGroupQte
              fatalMsg={qteMsg}
              ceciAlly={flags.ceciAlly && !flags.ceciBetrayed}
              onResolved={handleQteResolved}
            />
          )}
        </>
      )}

      {/* 72-hour PayMe Chase Boss Fight */}
      {phase === 'boss72h' && (
        <PayMeBossFight
          billState={billState}
          flags={flags}
          chiliOilCount={chiliOilCount}
          peace={peace}
          chill={chill}
          onPeaceDeltaChange={setBossPeaceDelta}
          onComplete={handleBossComplete}
        />
      )}

      {/* Motion Comic Ending Cinema */}
      {phase === 'ending_cinema' && (
        <EndingCinema
          ending={replayEndingId ? ENDINGS[replayEndingId] || activeEnding : activeEnding}
          epilogues={
            !replayEndingId || replayEndingId === activeEndingId ? butterflyData.epilogues : []
          }
          onFinish={() => {
            setReplayEndingId(null);
            setPhase('report_card');
          }}
        />
      )}

      {/* 9:16 Shareable Battle Report Card + 2x3 Visual Endings Gallery */}
      {phase === 'report_card' && (
        <BattleReportCard
          ending={activeEnding}
          actualRunEndingId={galleryMode ? null : activeEndingId}
          netCost={galleryMode ? (collection[activeEndingId]?.lastNetCost ?? 1000) : runSummary.netCost}
          totalCollected={runSummary.totalCollected}
          receiptSaleFee={runSummary.receiptSaleFee}
          peace={peace}
          maxChill={maxChill}
          chiliOilCount={chiliOilCount}
          sins={butterflyData.sins}
          collection={collection}
          onWatchEnding={(eid) => {
            setReplayEndingId(eid);
            setPhase('ending_cinema');
          }}
          onResetMemory={handleResetMemory}
          onReplay={() => {
            resetGameState();
            setPhase('intro');
          }}
        />
      )}
    </PhoneFrame>
  );
}
