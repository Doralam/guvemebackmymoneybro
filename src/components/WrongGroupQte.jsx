import React, { useEffect, useRef, useState } from 'react';
import { CheckCheck, AlertOctagon } from 'lucide-react';
import { playQteAlarm, playWhatsAppDing, vibrate } from '../utils/audio';

const TOTAL_MS = 4000;
const REQUIRED_TAPS = 5;

export default function WrongGroupQte({ fatalMsg, ceciAlly, onResolved }) {
  const [taps, setTaps] = useState(0);
  const [remainingMs, setRemainingMs] = useState(TOTAL_MS);
  const [status, setStatus] = useState('active'); // 'active' | 'recalled' | 'saved_ceci' | 'dead_silence'
  const startRef = useRef(0);
  const timerRef = useRef(null);
  const silenceRef = useRef(null);
  const doneRef = useRef(false);
  const resolvedRef = useRef(false);
  const onResolvedRef = useRef(onResolved);

  useEffect(() => {
    onResolvedRef.current = onResolved;
  }, [onResolved]);

  const safeResolve = (payload) => {
    if (resolvedRef.current) return;
    resolvedRef.current = true;
    onResolvedRef.current(payload);
  };

  useEffect(() => {
    let lastTick = performance.now();
    let elapsedActive = 0;
    startRef.current = lastTick;
    playQteAlarm();
    vibrate([120, 60, 120]);

    timerRef.current = setInterval(() => {
      const now = performance.now();
      const dt = Math.min(120, now - lastTick);
      lastTick = now;
      if (doneRef.current || (typeof document !== 'undefined' && document.hidden)) return;
      elapsedActive += dt;
      const rem = Math.max(0, TOTAL_MS - elapsedActive);
      setRemainingMs(rem);

      if (rem <= 0) {
        doneRef.current = true;
        clearInterval(timerRef.current);
        if (ceciAlly) {
          playWhatsAppDing();
          setStatus('saved_ceci');
        } else {
          vibrate([250, 80, 350]);
          setStatus('dead_silence');
          silenceRef.current = setTimeout(() => {
            safeResolve({ outcome: 'fatal' });
          }, 3000);
        }
      }
    }, 35);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (silenceRef.current) clearTimeout(silenceRef.current);
    };
  }, [ceciAlly]);

  function handleTap() {
    if (status !== 'active' || doneRef.current) return;
    const next = taps + 1;
    setTaps(next);
    vibrate(45);
    playQteAlarm();

    if (next >= REQUIRED_TAPS) {
      doneRef.current = true;
      if (timerRef.current) clearInterval(timerRef.current);
      playWhatsAppDing();
      setStatus('recalled');
    }
  }

  const progressPct = (remainingMs / TOTAL_MS) * 100;
  const ticksTurnedBlue = remainingMs <= 1200 || status === 'saved_ceci' || status === 'dead_silence';

  return (
    <div
      className={`absolute inset-x-0 bottom-0 top-[92px] z-[88] flex flex-col justify-between p-5 ${
        status === 'active' ? 'anim-qte-flash' : 'bg-[#070b12]/95'
      } backdrop-blur-sm`}
    >
      {/* Top alert header */}
      <div className="pt-2 text-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600 text-white text-[11.5px] font-black tracking-wide shadow-lg mb-3">
          <AlertOctagon className="w-4 h-4" />
          <span>大鑊！手滑 SEND 錯咗去 8 人大谷！</span>
        </div>
        <h2 className="text-[19px] font-black text-white">
          🥂 bianca’s big girl promo 🥂✨
        </h2>
        {status === 'active' && (
          <p className="font-mono-num text-[32px] font-black text-yellow-300 mt-1">
            {(remainingMs / 1000).toFixed(2)}s
          </p>
        )}
      </div>

      {/* Center mis-sent bubble */}
      <div className="my-auto space-y-3">
        {status === 'recalled' ? (
          <div className="space-y-2.5">
            <div className="flex justify-end">
              <div className="px-4 py-2 rounded-2xl bg-[#005c4b]/70 border border-emerald-400/30 text-sm italic text-slate-200">
                🚫 你已收回一則訊息
              </div>
            </div>
            <div className="flex justify-start">
              <div className="max-w-[82%] px-3.5 py-2.5 rounded-2xl rounded-tl-sm bg-[#202c33] border border-white/10">
                <div className="text-[11px] font-extrabold text-pink-400 mb-0.5">Bianca (升職壽星🎂)</div>
                <p className="text-[14px] text-white font-semibold">？？頭先 send 咗咩 👀</p>
              </div>
            </div>
            <p className="text-center text-xs text-emerald-300 font-bold pt-2">
              好彩手速快！不過 Bianca 起咗疑心（和平 -15）
            </p>
          </div>
        ) : status === 'saved_ceci' ? (
          <div className="space-y-2.5">
            <div className="flex justify-end">
              <div className="max-w-[88%] px-3.5 py-2.5 rounded-2xl bg-[#005c4b] text-white text-[13px] whitespace-pre-wrap">
                {fatalMsg.text}
                <div className="flex justify-end mt-1">
                  <CheckCheck className="w-4 h-4 text-sky-300" />
                </div>
              </div>
            </div>
            <div className="flex justify-start">
              <div className="max-w-[88%] px-3.5 py-2.5 rounded-2xl rounded-tl-sm bg-[#202c33] border border-emerald-400/45 shadow-lg">
                <div className="text-[11px] font-extrabold text-emerald-400 mb-0.5">
                  Ceci (雙面茶🍵) · 四面人同盟救駕！
                </div>
                <p className="text-[13px] text-white leading-snug">
                  「哈哈哈你個傻仔又 copy 錯我哋上星期幫舊同事計數個 script 😂 各位 ignore 佢啦佢手震啫！」
                </p>
              </div>
            </div>
            <p className="text-center text-xs text-emerald-300 font-bold pt-1">
              好彩前面冇出賣 Ceci！佢即刻幫你圓謊執返條命（和平 -10）
            </p>
          </div>
        ) : status === 'dead_silence' ? (
          <div className="space-y-4 text-center">
            <div className="flex justify-end">
              <div className="max-w-[88%] px-3.5 py-2.5 rounded-2xl bg-[#005c4b] border border-red-400/60 text-white text-[13px] whitespace-pre-wrap text-left">
                {fatalMsg.text}
                <div className="flex items-center justify-end gap-1 mt-1 text-sky-300 text-[10px] font-bold">
                  <span>已讀：7</span>
                  <CheckCheck className="w-4 h-4 text-sky-300" />
                </div>
              </div>
            </div>
            <div className="py-3 px-4 rounded-xl bg-red-950/75 border border-red-500/50">
              <p className="text-sm font-black text-red-200 mb-1">全場死寂 3 秒…</p>
              <p className="text-xs text-rose-300 flex items-center justify-center gap-1.5">
                <span>6 人同時正在輸入中</span>
                <span className="flex gap-0.5">
                  <i className="w-1.5 h-1.5 rounded-full bg-rose-300 typing-dot" />
                  <i className="w-1.5 h-1.5 rounded-full bg-rose-300 typing-dot" />
                  <i className="w-1.5 h-1.5 rounded-full bg-rose-300 typing-dot" />
                </span>
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex justify-end">
              <div className="max-w-[92%] px-4 py-3 rounded-2xl rounded-tr-sm bg-[#005c4b] border-2 border-red-400/80 shadow-[0_0_25px_rgba(239,68,68,0.5)]">
                <div className="text-[10px] font-black text-amber-300 mb-1">{fatalMsg.header}</div>
                <p className="text-[13.5px] text-white font-semibold leading-snug whitespace-pre-wrap">
                  {fatalMsg.text}
                </p>
                <div className="flex items-center justify-end gap-1 mt-1.5">
                  <span className="text-[10px] text-white/75">
                    {ticksTurnedBlue ? '快變雙藍剔！' : '傳送中…'}
                  </span>
                  <CheckCheck
                    className={`w-4 h-4 transition-colors duration-300 ${
                      ticksTurnedBlue ? 'text-sky-300' : 'text-slate-300/70'
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* Countdown bar */}
            <div className="w-full h-3 rounded-full bg-black/55 border border-white/15 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-500 via-amber-400 to-emerald-400 transition-all duration-75"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Bottom Action Button */}
      <div className="pb-6">
        {status === 'active' ? (
          <button
            id="btn-qte-recall"
            type="button"
            onClick={handleTap}
            className="w-full py-5 px-4 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 border-2 border-yellow-300 text-white font-black text-[18px] tracking-wide shadow-[0_0_30px_rgba(220,38,38,0.8)] anim-shake-light active:scale-90 transition cursor-pointer"
          >
            <div>🚫 極速收回！連撳 5 下！</div>
            <div className="text-[13px] font-mono-num text-yellow-200 mt-1">
              進度：{taps} / {REQUIRED_TAPS}
            </div>
          </button>
        ) : status === 'recalled' ? (
          <button
            id="btn-qte-continue"
            type="button"
            onClick={() => safeResolve({ outcome: 'recalled' })}
            className="w-full py-3.5 rounded-2xl bg-emerald-500 text-[#041410] font-black text-[15px] active:scale-95 transition cursor-pointer"
          >
            執返條命，返去繼續拆數 →
          </button>
        ) : status === 'saved_ceci' ? (
          <button
            id="btn-qte-continue"
            type="button"
            onClick={() => safeResolve({ outcome: 'saved_ceci' })}
            className="w-full py-3.5 rounded-2xl bg-emerald-500 text-[#041410] font-black text-[15px] active:scale-95 transition cursor-pointer"
          >
            多謝 Ceci 救命，返去繼續 →
          </button>
        ) : (
          <div className="text-center text-xs text-rose-300 font-bold">
            正在進入社死現場…
          </div>
        )}
      </div>
    </div>
  );
}
