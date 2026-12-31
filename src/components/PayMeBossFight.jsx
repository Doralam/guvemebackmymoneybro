import React, { useEffect, useRef, useState } from 'react';
import { Banknote, Clock, Heart, MessageSquareWarning, Receipt, Bomb, CheckCircle2 } from 'lucide-react';
import { CharacterAvatar } from './CharacterAvatar';
import { playPayMeCoin, playWhatsAppDing, playGlassCrack, vibrate } from '../utils/audio';

export default function PayMeBossFight({
  billState,
  flags,
  chiliOilCount,
  peace,
  chill,
  onPeaceDeltaChange,
  onComplete,
}) {
  const { shares, yoyoSecretAmount } = billState;
  const [stage, setStage] = useState('splash'); // 'splash' | 'round1' | 'round2' | 'round3' | 'excuse_oil' | 'temptation' | 'done'
  const [collected, setCollected] = useState(0);
  const [paidCount, setPaidCount] = useState(0);
  const [receiptSaleFee, setReceiptSaleFee] = useState(0);
  const [soldReceipt, setSoldReceipt] = useState(false);
  const [chaseMethod, setChaseMethod] = useState('');
  const [peaceDelta, setPeaceDelta] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [temptMs, setTemptMs] = useState(3000);
  const temptRef = useRef(null);
  const timeoutsRef = useRef([]);
  const finalRef = useRef(false);
  const busyRef = useRef(false);
  const latestRef = useRef({
    collected: 0,
    receiptSaleFee: 0,
    soldReceipt: false,
    chaseMethod: '',
    peaceDelta: 0,
  });

  useEffect(() => {
    latestRef.current = { collected, receiptSaleFee, soldReceipt, chaseMethod, peaceDelta };
  }, [collected, receiptSaleFee, soldReceipt, chaseMethod, peaceDelta]);

  useEffect(() => {
    onPeaceDeltaChange?.(peaceDelta);
  }, [peaceDelta, onPeaceDeltaChange]);

  useEffect(() => {
    busyRef.current = false;
  }, [stage]);

  const scheduleBoss = (fn, delay) => {
    const id = setTimeout(fn, delay);
    timeoutsRef.current.push(id);
    return id;
  };

  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach((id) => clearTimeout(id));
      timeoutsRef.current = [];
      if (temptRef.current) clearInterval(temptRef.current);
    };
  }, []);

  // Base instant payers: Bianca (if >0), Ceci, Jayden/Yoyo (unless exposedCouple), Yoyo secret
  const instantBase =
    (shares.bianca || 0) +
    (shares.ceci || 0) +
    (flags.exposedCouple ? 0 : (shares.jayden || 0)) +
    (flags.exposedCouple ? 0 : (shares.yoyo || 0)) +
    (yoyoSecretAmount || 0);

  const queenaOwed = shares.queena || 0;
  const queenaShaved = queenaOwed > 500 ? Math.max(0, queenaOwed - 8) : Math.max(0, queenaOwed - 35);
  const queenaNote =
    queenaOwed > 500
      ? `佢抹走咗尾數，淨係轉咗 $${queenaShaved}（差 $${queenaOwed - queenaShaved}）`
      : `佢淨係轉咗 $${queenaShaved}，備註寫「扣返上個月杯 Matcha $35 ❤️」`;

  const haydenSalePrice = flags.pushedToHayden ? 500 : 300;
  const boscoOwed = (shares.bosco || 0) + (flags.exposedCouple ? (shares.jayden || 0) + (shares.yoyo || 0) : 0);
  const haydenOwed = shares.hayden || 0;

  useEffect(() => {
    const t = setTimeout(() => {
      playWhatsAppDing();
      setCollected(instantBase);
      // Include exempt Bianca as settled (1 + 1 + (exposedCouple ? 0 : 2)) -> 4/7 or 2/7
      const instantPeople = 1 + 1 + (flags.exposedCouple ? 0 : 2);
      setPaidCount(instantPeople);
      setStage('round1');
    }, 1500);
    return () => clearTimeout(t);
  }, []);

  // Final 3-second temptation timer
  useEffect(() => {
    if (stage !== 'temptation') return undefined;
    finalRef.current = false;
    const start = performance.now();
    playGlassCrack();
    temptRef.current = setInterval(() => {
      if (finalRef.current) return;
      const rem = Math.max(0, 3000 - (performance.now() - start));
      setTemptMs(rem);
      if (rem <= 0) {
        clearInterval(temptRef.current);
        const cur = latestRef.current;
        finishRun(false, cur.collected, cur.receiptSaleFee, cur.soldReceipt, cur.chaseMethod, cur.peaceDelta);
      }
    }, 40);
    return () => {
      if (temptRef.current) clearInterval(temptRef.current);
    };
  }, [stage]);

  function finishRun(postPayNuke, overrideCollected, overrideFee, overrideSold, overrideChase, overridePeaceDelta) {
    if (finalRef.current) return;
    if (temptRef.current) clearInterval(temptRef.current);
    finalRef.current = true;
    const cur = latestRef.current;
    const finalCollected = overrideCollected ?? cur.collected;
    const finalFee = overrideFee ?? cur.receiptSaleFee;
    const finalSold = overrideSold ?? cur.soldReceipt;
    const finalChase = overrideChase ?? cur.chaseMethod;
    const finalPeaceDelta = overridePeaceDelta ?? cur.peaceDelta;
    const netCost = Math.round(8000 - finalCollected - finalFee);
    onComplete({
      totalCollected: finalCollected,
      receiptSaleFee: finalFee,
      soldReceiptToHayden: finalSold,
      chaseMethod: finalChase,
      peaceDelta: finalPeaceDelta,
      triggeredPostPayNuke: postPayNuke,
      netCost,
    });
  }

  function handleRound1(chaseTail) {
    if (busyRef.current || stage !== 'round1') return;
    busyRef.current = true;
    playPayMeCoin();
    vibrate(40);
    const gain = chaseTail ? queenaOwed : queenaShaved;
    const dp = chaseTail ? -8 : 0;
    setCollected((c) => c + gain);
    setPaidCount((n) => Math.min(7, n + 1));
    setPeaceDelta((p) => p + dp);
    setFeedback(
      chaseTail
        ? `你秒追尾數成功！Queena 黑面補返 $${queenaOwed - queenaShaved}（和平 -8）`
        : `你忍氣吞聲算數，袋咗 $${queenaShaved}。`
    );
    scheduleBoss(() => {
      setFeedback('');
      setStage('round2');
    }, 950);
  }

  function handleRound2(method) {
    if (busyRef.current || stage !== 'round2') return;
    busyRef.current = true;
    playPayMeCoin();
    vibrate(50);
    setChaseMethod(method);
    const dp = method === 'public_tag' ? -10 : -4;
    setCollected((c) => c + boscoOwed);
    setPaidCount((n) => Math.min(7, n + (flags.exposedCouple ? 3 : 1)));
    setPeaceDelta((p) => p + dp);
    setFeedback(
      method === 'public_tag'
        ? `公海 @Tag 公開處刑！${flags.exposedCouple ? 'Bosco 同 Jayden ' : 'Bosco '}即刻秒轉 $${boscoOwed}！`
        : `凌晨 1 點 Like 兩年前舊相太恐怖…佢嚇到即刻秒過 $${boscoOwed}！`
    );
    scheduleBoss(() => {
      setFeedback('');
      setStage('round3');
    }, 1050);
  }

  function proceedAfterRound3(fee, sold, dp, note) {
    if (sold) {
      playPayMeCoin();
      vibrate([50, 40, 80]);
    } else {
      playWhatsAppDing();
    }
    const nextCollected = collected + haydenOwed;
    const nextPeaceDelta = peaceDelta + dp;
    setCollected(nextCollected);
    setPaidCount(7);
    setReceiptSaleFee(fee);
    setSoldReceipt(sold);
    setPeaceDelta(nextPeaceDelta);
    latestRef.current = {
      collected: nextCollected,
      receiptSaleFee: fee,
      soldReceipt: sold,
      chaseMethod,
      peaceDelta: nextPeaceDelta,
    };
    setFeedback(note);

    scheduleBoss(() => {
      const finalPeace = Math.max(0, peace + nextPeaceDelta);
      setFeedback('');
      if (finalPeace > 0 && chill >= 60) {
        setStage('temptation');
      } else {
        finishRun(false, nextCollected, fee, sold, chaseMethod, nextPeaceDelta);
      }
    }, 1150);
  }

  function handleRound3(action) {
    if (busyRef.current || stage !== 'round3') return;
    busyRef.current = true;
    if (action === 'free') {
      proceedAfterRound3(0, false, 6, `你免費影咗正本畀 Hayden，佢過返 $${haydenOwed}（和平 +6）`);
      return;
    }
    // Sell receipt
    if (chiliOilCount >= 2) {
      proceedAfterRound3(
        0,
        false,
        -6,
        `💥 兩滴以上辣油整爛張單！Finance 拒收，賣單失敗（照收佢原本 $${haydenOwed}）`
      );
      return;
    }
    if (chiliOilCount === 1) {
      setStage('excuse_oil');
      return;
    }
    proceedAfterRound3(
      haydenSalePrice,
      true,
      -5,
      `💰 成交！Hayden 急住 Claim 公司數，爽手過埋 $${haydenSalePrice} 賣單費！`
    );
  }

  function handleOilExcuse(goodExcuse) {
    if (busyRef.current || stage !== 'excuse_oil') return;
    busyRef.current = true;
    if (goodExcuse) {
      proceedAfterRound3(
        haydenSalePrice,
        true,
        -4,
        `「侍應上湯彈到」口術成功！成功袋埋 $${haydenSalePrice} 賣單費！`
      );
    } else {
      proceedAfterRound3(
        0,
        false,
        -12,
        `口術穿崩！Hayden 話你搞鬼唔肯買單（只收返原本 $${haydenOwed}）`
      );
    }
  }

  if (stage === 'splash') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#060b14] text-center px-8">
        <Clock className="w-12 h-12 text-amber-400 mb-4 animate-pulse" />
        <div className="text-[11px] font-bold tracking-[0.2em] text-amber-400/80 uppercase mb-2">
          72 Hours Later
        </div>
        <h2 className="text-2xl font-black text-white mb-2">3 日後 · 星期一 11:42 AM</h2>
        <p className="text-sm text-slate-400">帳單已經 Send 咗出去…<br />正式進入 PayMe 追數修羅場！</p>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#08101c] text-slate-100 overflow-hidden relative">
      {/* Top Progress Bar (sits cleanly below persistent StatusBarHud) */}
      <div className="shrink-0 px-4 py-2.5 bg-[#101927] border-b border-white/10">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 mb-1">
          <span>星期一 11:42 AM · 72 小時追數戰</span>
          <span className="text-emerald-400 font-mono-num">{paidCount} / 7 已過數</span>
        </div>
        <div className="flex items-baseline justify-between">
          <div className="text-[12px] text-slate-300">已收回（目標 $7,000+）</div>
          <div className="font-mono-num text-[22px] font-black text-emerald-300">
            ${collected.toLocaleString()}
            {receiptSaleFee > 0 && (
              <span className="text-xs text-amber-300 ml-1.5">+賣單${receiptSaleFee}</span>
            )}
          </div>
        </div>
        <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden mt-2">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-amber-400 transition-all duration-500"
            style={{ width: `${Math.min(100, (collected / 7500) * 100)}%` }}
          />
        </div>
      </div>

      {/* Center Stage Card */}
      <div className="flex-1 flex flex-col justify-center px-4 py-5 overflow-y-auto slim-scroll">
        {feedback ? (
          <div className="rounded-2xl bg-emerald-950/60 border border-emerald-400/45 p-5 text-center space-y-2 anim-msg-pop">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
            <p className="text-[15px] font-extrabold text-white leading-snug">{feedback}</p>
          </div>
        ) : stage === 'round1' ? (
          <div className="rounded-2xl bg-[#142033] border border-white/10 p-5 space-y-4 anim-msg-pop">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-amber-400 text-[12px] font-black">
                <Banknote className="w-4 h-4" />
                <span>第 1 關：Queena 動態過數</span>
              </div>
              <CharacterAvatar charId="queena" size={38} yoyoRevealed className="ring-2 ring-pink-400/60" />
            </div>
            <div className="rounded-xl bg-[#0b1320] border border-pink-400/30 p-3.5 text-center">
              <div className="text-[11px] text-slate-400 mb-1">PayMe 入數通知（應付 ${queenaOwed}）</div>
              <div className="font-mono-num text-[34px] font-black text-pink-300">
                +${queenaShaved}
              </div>
              <p className="text-[12px] text-slate-200 mt-1.5 leading-snug">{queenaNote}</p>
            </div>
            <div className="grid grid-cols-1 gap-2">
              <button
                id="btn-boss-r1-accept"
                type="button"
                onClick={() => handleRound1(false)}
                className="w-full py-3 rounded-xl bg-white/10 border border-white/15 text-slate-100 font-bold text-[13.5px] active:scale-95 transition cursor-pointer"
              >
                😮‍💨 算啦唔爭嗰少少（實袋 ${queenaShaved}）
              </button>
              <button
                id="btn-boss-r1-chase"
                type="button"
                onClick={() => handleRound1(true)}
                className="w-full py-3 rounded-xl bg-amber-500 text-[#1d1103] font-black text-[13.5px] active:scale-95 transition cursor-pointer"
              >
                🔥 秒追尾數「唔好意思差少少喎」（收足 ${queenaOwed}，和平 -8）
              </button>
            </div>
          </div>
        ) : stage === 'round2' ? (
          <div className="rounded-2xl bg-[#142033] border border-white/10 p-5 space-y-4 anim-msg-pop">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sky-400 text-[12px] font-black">
                <MessageSquareWarning className="w-4 h-4" />
                <span>第 2 關：已讀不回 48 小時</span>
              </div>
              <div className="flex items-center -space-x-2 shrink-0">
                <CharacterAvatar charId="bosco" size={34} yoyoRevealed className="ring-2 ring-sky-400/60" />
                {flags.exposedCouple && (
                  <>
                    <CharacterAvatar charId="jayden" size={34} yoyoRevealed className="ring-2 ring-orange-400/60" />
                    <CharacterAvatar charId="yoyo" size={34} yoyoRevealed className="ring-2 ring-pink-300/60" />
                  </>
                )}
              </div>
            </div>
            <div className="rounded-xl bg-[#0b1320] border border-sky-400/30 p-4 space-y-1.5">
              <p className="text-[14px] font-black text-white">
                {flags.exposedCouple
                  ? 'Bosco 同 Jayden（加埋 Yoyo）齊齊潛水 48 小時！'
                  : 'Bosco 已讀不回 48 小時，仲喺 IG 睇緊 Story！'}
              </p>
              <p className="text-[12px] text-slate-300">
                拖住總數 <span className="font-mono-num font-bold text-amber-300">${boscoOwed}</span> 未過數，你打算點追？
              </p>
            </div>
            <div className="grid grid-cols-1 gap-2">
              <button
                id="btn-boss-r2-tag"
                type="button"
                onClick={() => handleRound2('public_tag')}
                className="w-full py-3 rounded-xl bg-sky-500 text-[#051824] font-black text-[13px] active:scale-95 transition cursor-pointer"
              >
                📢 大谷溫柔 @Tag 公開處刑（和平 -10）
              </button>
              <button
                id="btn-boss-r2-ig"
                type="button"
                onClick={() => handleRound2('ig_like')}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-600 to-amber-500 text-white font-black text-[13px] active:scale-95 transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Heart className="w-4 h-4" />
                <span>凌晨 1 點 Like 兩年前 IG 舊相無聲施壓</span>
              </button>
            </div>
          </div>
        ) : stage === 'round3' ? (
          <div className="rounded-2xl bg-[#142033] border border-white/10 p-5 space-y-4 anim-msg-pop">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-emerald-400 text-[12px] font-black">
                <Receipt className="w-4 h-4" />
                <span>第 3 關：Hayden 追正本收據 Claim 公司數</span>
              </div>
              <CharacterAvatar charId="hayden" size={38} yoyoRevealed className="ring-2 ring-blue-400/60" />
            </div>
            <div className="rounded-xl bg-[#0b1320] border border-emerald-400/30 p-4 space-y-2">
              <div className="flex items-center gap-2">
                <CharacterAvatar charId="hayden" size={26} yoyoRevealed />
                <div className="text-[11px] font-bold text-blue-300">Hayden (金融Bro🥩) 私訊</div>
              </div>
              <p className="text-[13px] text-slate-100 leading-snug">
                「Bro，張 $8,000 正本收據喺唔喺你度？我老細話可以俾我 Claim 客飯錢，影張靚相／交正本畀我呀！」
              </p>
              {flags.pushedToHayden && (
                <p className="text-[11px] text-amber-300 font-bold">
                  🔥 因你前面借刀撥數落佢度，佢宜家更急買單，賣單費可抬價至 $500！
                </p>
              )}
              {chiliOilCount >= 2 && (
                <p className="text-[11px] text-red-400 font-bold">
                  ⚠️ 警告：你滴咗 {chiliOilCount} 滴沙爹辣油，張單爛晒恐無法賣單！
                </p>
              )}
            </div>
            <div className="grid grid-cols-1 gap-2">
              <button
                id="btn-boss-r3-free"
                type="button"
                onClick={() => handleRound3('free')}
                className="w-full py-3 rounded-xl bg-white/10 border border-white/15 text-slate-100 font-bold text-[13px] active:scale-95 transition cursor-pointer"
              >
                😇 免費影畀佢當做順水人情（$0，和平 +6）
              </button>
              <button
                id="btn-boss-r3-sell"
                type="button"
                onClick={() => handleRound3('sell')}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-[#031c15] font-black text-[13.5px] active:scale-95 transition cursor-pointer"
              >
                💰 反殺賣單！開價 ${haydenSalePrice} 轉讓正本
              </button>
            </div>
          </div>
        ) : stage === 'excuse_oil' ? (
          <div className="rounded-2xl bg-[#1f1612] border border-orange-500/60 p-5 space-y-4 anim-msg-pop">
            <div className="flex items-center gap-2.5">
              <CharacterAvatar charId="hayden" size={40} yoyoRevealed className="ring-2 ring-orange-400/70" />
              <h3 className="text-[15px] font-black text-orange-300 leading-snug">
                🌶️ Hayden 發現正本上有 1 滴沙爹辣油！
              </h3>
            </div>
            <p className="text-[13px] text-slate-200 leading-snug">
              「CLS 點解 $400 嗰行有個橙色辣油印嘅？我點交畀 Finance 呀？！」
            </p>
            <div className="grid grid-cols-1 gap-2">
              <button
                id="btn-oil-excuse-good"
                type="button"
                onClick={() => handleOilExcuse(true)}
                className="w-full py-3 rounded-xl bg-orange-500 text-[#1c0f02] font-black text-[13px] active:scale-95 transition cursor-pointer"
              >
                「滾得奢侍應上湯手滑彈到㗎！仲睇到 $8,000」
              </button>
              <button
                id="btn-oil-excuse-bad"
                type="button"
                onClick={() => handleOilExcuse(false)}
                className="w-full py-3 rounded-xl bg-white/10 border border-white/15 text-slate-300 font-bold text-[13px] active:scale-95 transition cursor-pointer"
              >
                「我…唔小心當佢塗改液用咗 😅」
              </button>
            </div>
          </div>
        ) : stage === 'temptation' ? (
          <div className="rounded-2xl bg-gradient-to-b from-[#2b0f13] to-[#0a0f18] border-2 border-amber-400/80 p-5 text-center space-y-4 shadow-[0_0_40px_rgba(245,158,11,0.35)]">
            <div className="text-[11px] font-black tracking-[0.18em] text-amber-300 uppercase">
              終極誘惑 · 隱藏神結局
            </div>
            <div className="font-mono-num text-[38px] font-black text-yellow-300">
              {(temptMs / 1000).toFixed(2)}s
            </div>
            <p className="text-[13px] text-slate-200 leading-relaxed">
              7 個人嘅錢 <span className="text-emerald-300 font-black">已經全部穩袋！</span>
              <br />
              你電話簿入面齊晒三個私谷背刺截圖……
            </p>
            <button
              id="btn-final-temptation-nuke"
              type="button"
              onClick={() => {
                playGlassCrack();
                vibrate([100, 50, 200]);
                finishRun(true);
              }}
              className="w-full py-4 px-3 rounded-2xl bg-gradient-to-r from-amber-500 via-red-600 to-rose-600 border-2 border-yellow-200 text-white font-black text-[14px] leading-snug anim-pulse-gold-red cursor-pointer"
            >
              <Bomb className="w-5 h-5 inline mr-1 -mt-0.5" />
              錢已落袋！一鍵轉發 3 個私谷截圖去大谷再退谷！
            </button>
            <button
              id="btn-final-stay-peace"
              type="button"
              onClick={() => finishRun(false)}
              className="text-xs text-slate-400 underline py-1 cursor-pointer"
            >
              算啦，體面收科
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
