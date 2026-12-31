import React, { useEffect, useRef, useState } from 'react';
import { Send, ArrowRight, CheckCheck, Beer } from 'lucide-react';
import { CHAT_ROOMS, ALL_OTHER_IDS, getDisplayChar } from '../data/characters';
import { CharacterAvatar, EvidencePhoto } from './CharacterAvatar';
import { playSnapCharge, playUiTap, vibrate } from '../utils/audio';

const HOLD_DURATION_MS = 1500;

function glitchMix(fakeText, realText, progress) {
  const targetLen = Math.max(fakeText.length, realText.length);
  const cutoff = Math.floor(progress * targetLen);
  const chars = Array.from(realText);
  const fakeChars = Array.from(fakeText);
  const glitched = [];
  for (let i = 0; i < Math.min(targetLen, chars.length + 6); i += 1) {
    if (i < cutoff && i < chars.length) {
      glitched.push(chars[i]);
    } else if (i < fakeChars.length) {
      glitched.push(fakeChars[i]);
    }
  }
  return glitched.join('');
}

export default function ChatWorkspace({
  unlockedChats,
  activeChatId,
  onSelectChat,
  messagesByChat,
  unreadByChat,
  typingInfo,
  activeBeat,
  pendingChatId,
  chill,
  boscoSober,
  yoyoRevealed,
  onSendChoice,
  onSnapTruth,
  allBeatsDone,
  onOpenReceipt,
  showNuke = false,
  onNuke,
}) {
  const room = CHAT_ROOMS[activeChatId] || CHAT_ROOMS.main;
  const messages = messagesByChat[activeChatId] || [];
  const isActionableHere = Boolean(activeBeat && activeBeat.chatId === activeChatId);

  const [selectedChoice, setSelectedChoice] = useState(null);
  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);

  const holdStartRef = useRef(0);
  const rafRef = useRef(null);
  const lastSoundTickRef = useRef(0);
  const endOfListRef = useRef(null);
  const snapFiredRef = useRef(false);

  const snapReady = chill >= 70 && isActionableHere;

  // Reset draft whenever active beat or chat changes
  useEffect(() => {
    setSelectedChoice(null);
    cancelHold();
  }, [activeBeat?.id, activeChatId]);

  useEffect(() => {
    endOfListRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, typingInfo?.chatId, activeChatId]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  function cancelHold() {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setIsHolding(false);
    setHoldProgress(0);
    snapFiredRef.current = false;
  }

  function startHold(e) {
    if (!selectedChoice && !snapReady) return;
    if (!snapReady) return; // normal tap handles non-snap sending
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // ignore unsupported pointer capture
    }
    snapFiredRef.current = false;
    holdStartRef.current = performance.now();
    lastSoundTickRef.current = 0;
    setIsHolding(true);

    const step = (now) => {
      const elapsed = now - holdStartRef.current;
      const p = Math.min(1, elapsed / HOLD_DURATION_MS);
      setHoldProgress(p);

      if (elapsed - lastSoundTickRef.current > 180) {
        lastSoundTickRef.current = elapsed;
        playSnapCharge(p);
        vibrate(14 + Math.floor(p * 26));
      }

      if (p >= 1 && !snapFiredRef.current) {
        snapFiredRef.current = true;
        cancelHold();
        const textToFire = activeBeat?.snapText || '我唔忍啦，全部自己找數！';
        onSnapTruth(textToFire);
        return;
      }
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
  }

  function endHold(e) {
    if (!snapReady) return;
    e.preventDefault();
    try {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    } catch {
      // ignore
    }
    const fired = snapFiredRef.current;
    const elapsed = performance.now() - holdStartRef.current;
    cancelHold();
    if (!fired && elapsed < HOLD_DURATION_MS && selectedChoice) {
      onSendChoice(selectedChoice);
      setSelectedChoice(null);
    }
  }

  function handleSimpleSend() {
    if (!selectedChoice) return;
    onSendChoice(selectedChoice);
    setSelectedChoice(null);
  }

  const composerText = isHolding && activeBeat
    ? glitchMix(selectedChoice?.draftText || '其實我都係想大家開心…', activeBeat.snapText, holdProgress)
    : selectedChoice?.draftText || '';

  const radius = 19;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="flex-1 min-h-0 flex flex-col relative">
      {/* Chat Switcher Bar */}
      <div className="shrink-0 bg-[#111b21] border-b border-white/10 px-2 py-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {unlockedChats.map((chatId) => {
          const r = CHAT_ROOMS[chatId];
          const isActive = chatId === activeChatId;
          const unread = unreadByChat[chatId] || 0;
          const needsReply = pendingChatId === chatId;
          const shortLabel = chatId === 'dm_yoyo' && yoyoRevealed ? r.revealedShortTitle : r.shortTitle;

          return (
            <button
              key={chatId}
              id={`chat-tab-${chatId}`}
              type="button"
              onClick={() => {
                playUiTap();
                onSelectChat(chatId);
              }}
              className={`shrink-0 relative flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11.5px] font-bold border transition active:scale-95 cursor-pointer ${
                isActive
                  ? 'bg-[#00a884] text-[#041410] border-emerald-300/60 shadow-sm'
                  : needsReply
                    ? 'bg-amber-500/20 text-amber-200 border-amber-400/60'
                    : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
              }`}
            >
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: isActive ? '#041410' : r.badgeColor }}
              />
              <span>{shortLabel}</span>
              {unread > 0 && !isActive && (
                <span className="min-w-[16px] h-[16px] px-1 rounded-full bg-rose-500 text-white text-[9.5px] font-black flex items-center justify-center">
                  {unread}
                </span>
              )}
              {needsReply && !isActive && unread === 0 && (
                <span className="w-2 h-2 rounded-full bg-amber-400 anim-blink-red" />
              )}
            </button>
          );
        })}
      </div>

      {/* Sticky Presence Avatar Strip (在場頭像條) */}
      <div className="shrink-0 bg-[#182229]/95 border-b border-white/10 px-3 py-1.5">
        <div className="flex items-center justify-between mb-1">
          <div className="min-w-0">
            <h2 className="text-[12.5px] font-extrabold text-white truncate">
              {activeChatId === 'dm_yoyo' && yoyoRevealed ? room.revealedTitle : room.title}
            </h2>
          </div>
          {typingInfo?.chatId === activeChatId && (
            <div className="shrink-0 flex items-center gap-1 text-[10.5px] font-semibold text-emerald-400">
              <span>{getDisplayChar(typingInfo.charId, yoyoRevealed).name} 正在輸入</span>
              <span className="flex gap-0.5">
                <i className="w-1 h-1 rounded-full bg-emerald-400 typing-dot" />
                <i className="w-1 h-1 rounded-full bg-emerald-400 typing-dot" />
                <i className="w-1 h-1 rounded-full bg-emerald-400 typing-dot" />
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {ALL_OTHER_IDS.map((cid) => {
            const present = room.members.includes(cid);
            const ch = getDisplayChar(cid, yoyoRevealed);
            return (
              <div key={cid} className="flex flex-col items-center shrink-0 w-[44px]">
                <div className="relative">
                  <CharacterAvatar charId={cid} size={26} yoyoRevealed={yoyoRevealed} dimmed={!present} />
                  {present && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 border border-[#182229]" />
                  )}
                </div>
                <span
                  className={`text-[8.5px] leading-tight mt-0.5 truncate max-w-full font-semibold ${
                    present ? 'text-slate-200' : 'text-slate-500'
                  }`}
                >
                  {present ? ch.presenceLabel || ch.name.split(' ')[0] : '唔喺谷'}
                </span>
              </div>
            );
          })}
        </div>

        {/* Bosco sobering progress bar shown in bros or dm_bosco */}
        {(activeChatId === 'bros' || activeChatId === 'dm_bosco') && (
          <div className="mt-1.5 pt-1.5 border-t border-white/5 flex items-center gap-2">
            <Beer className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span className="text-[10px] font-bold text-sky-300 shrink-0">Bosco 酒醒進度</span>
            <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${boscoSober}%`,
                  background: boscoSober >= 80 ? '#f87171' : '#38bdf8',
                }}
              />
            </div>
            <span className="font-mono-num text-[10px] font-bold text-sky-200">{boscoSober}%</span>
          </div>
        )}
      </div>

      {/* Chat message feed wrapper (nuke button lives strictly inside here, above composer) */}
      <div className="flex-1 min-h-0 relative flex flex-col">
        <div
          className={`flex-1 min-h-0 overflow-y-auto slim-scroll wa-wallpaper px-3 pt-3 space-y-2.5 ${
            showNuke ? 'pb-14' : 'pb-3'
          }`}
        >
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-6 text-slate-500 text-xs">
              <p className="mb-1">呢個聊天室暫時靜雞雞…</p>
              <p>睇下上面閃動嘅谷有冇新是非 👀</p>
            </div>
          ) : (
            messages.map((msg) => {
              if (msg.type === 'system') {
                return (
                  <div key={msg.id} className="flex justify-center my-1">
                    <div className="max-w-[92%] px-3 py-1 rounded-lg bg-[#182229]/90 border border-white/10 text-[10.5px] text-amber-200/90 text-center leading-snug shadow-sm">
                      {msg.text}
                    </div>
                  </div>
                );
              }

              if (msg.type === 'recalled') {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="px-3 py-1.5 rounded-xl bg-[#005c4b]/55 border border-emerald-400/20 text-[11.5px] italic text-slate-300">
                      {msg.text}
                    </div>
                  </div>
                );
              }

              const isMe = msg.sender === 'you';
              const sender = getDisplayChar(msg.sender, yoyoRevealed);

              if (isMe) {
                const tickColor = msg.ticks === 'gray' ? '#94a3b8' : '#53BDEB';
                return (
                  <div key={msg.id} className="flex justify-end anim-msg-pop">
                    <div
                      className={`max-w-[84%] rounded-2xl rounded-tr-sm px-3 py-2 shadow-md ${
                        msg.isSnap
                          ? 'bg-gradient-to-br from-red-700 to-rose-800 border border-red-400/50 text-white'
                          : 'bg-[#005c4b] text-[#e9edef]'
                      }`}
                    >
                      {msg.type === 'image' && msg.evidenceType && (
                        <EvidencePhoto type={msg.evidenceType} />
                      )}
                      <p className="text-[13px] leading-[1.45] whitespace-pre-wrap">{msg.text}</p>
                      <div className="flex items-center justify-end gap-1 mt-1 text-[9.5px] text-emerald-100/75">
                        <span className="font-mono-num">{msg.time}</span>
                        <CheckCheck className="w-3.5 h-3.5" style={{ color: tickColor }} />
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="flex items-start gap-2 anim-msg-pop">
                  <CharacterAvatar charId={msg.sender} size={30} yoyoRevealed={yoyoRevealed} className="mt-0.5" />
                  <div className="max-w-[80%] rounded-2xl rounded-tl-sm bg-[#202c33] border border-white/5 px-3 py-2 shadow-md">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-[11px] font-extrabold" style={{ color: sender.color }}>
                        {sender.name}
                      </span>
                      <span className="text-[9.5px] px-1.5 py-[1px] rounded bg-white/8 text-slate-300 font-semibold">
                        {sender.tag}
                      </span>
                    </div>
                    {msg.type === 'image' && msg.evidenceType && <EvidencePhoto type={msg.evidenceType} />}
                    <p className="text-[13px] text-[#e9edef] leading-[1.45] whitespace-pre-wrap">{msg.text}</p>
                    <div className="text-right text-[9.5px] text-slate-400 mt-1 font-mono-num">{msg.time}</div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={endOfListRef} className="h-2" />
        </div>

        {/* Nuclear flip button confined inside chat feed pane — physically cannot cover reply options */}
        {showNuke && onNuke && (
          <button
            id="btn-nuke-flip"
            type="button"
            onClick={onNuke}
            className="anim-pulse-crimson absolute right-3 bottom-2.5 z-[25] px-3 py-1.5 rounded-full bg-gradient-to-r from-red-700 to-rose-600 border border-red-300/60 text-white text-[11.5px] font-black tracking-wide flex items-center gap-1 shadow-xl active:scale-90 transition cursor-pointer"
          >
            <span>💣 核爆攬炒</span>
          </button>
        )}
      </div>

      {/* Composer + Quick Reply Pills + Hold 1.5s Snap Truth */}
      <div
        className="shrink-0 bg-[#111b21] border-t border-white/10 px-2.5 pt-2"
        style={{ paddingBottom: 'calc(52px + env(safe-area-inset-bottom, 0px))' }}
      >
        {allBeatsDone ? (
          <button
            id="btn-jump-final-receipt"
            type="button"
            onClick={onOpenReceipt}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-[#1c1003] font-black text-[13px] flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition cursor-pointer"
          >
            <span>🧾 所有風波已爆出！拉開帳單平數發送</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : isActionableHere ? (
          <>
            {/* 4-6 char short quick-reply pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar mb-1.5">
              {activeBeat.choices.map((ch) => {
                const isSel = selectedChoice?.id === ch.id;
                return (
                  <button
                    key={ch.id}
                    id={`choice-${ch.id}`}
                    type="button"
                    onClick={() => {
                      playUiTap();
                      setSelectedChoice(ch);
                    }}
                    className={`shrink-0 px-3 py-1.5 rounded-full text-[12px] font-bold border transition active:scale-95 cursor-pointer ${
                      isSel
                        ? 'bg-emerald-500 text-[#031c15] border-emerald-200 shadow-sm'
                        : 'bg-[#202c33] text-slate-100 border-white/15 hover:border-emerald-400/50'
                    }`}
                  >
                    {ch.label}
                  </button>
                );
              })}
            </div>

            {/* Non-overlapping hold-1.5s snap helper strip */}
            {snapReady && (
              <div className="flex items-center justify-end mb-1">
                <span className="whitespace-nowrap text-[9.5px] font-black text-red-300 bg-red-950/95 border border-red-500/60 px-2 py-0.5 rounded-full shadow">
                  {isHolding ? `爆破中 ${Math.round(holdProgress * 100)}%` : '長撳紅色掣 1.5 秒：唔忍啦'}
                </span>
              </div>
            )}

            {/* Composer box + send / hold-1.5s snap button */}
            <div className="flex items-end gap-2">
              <div
                className={`flex-1 min-h-[42px] max-h-[82px] overflow-y-auto no-scrollbar rounded-2xl px-3 py-2 text-[12.5px] leading-snug border transition ${
                  isHolding
                    ? 'bg-red-950/75 border-red-400 text-red-100 font-bold'
                    : selectedChoice
                      ? 'bg-[#2a3942] border-emerald-500/45 text-white'
                      : 'bg-[#202c33] border-white/10 text-slate-400'
                }`}
              >
                {composerText || '揀上面回覆…'}
              </div>

              <div className="relative shrink-0 flex flex-col items-center">
                <button
                  id="btn-chat-send"
                  type="button"
                  disabled={!selectedChoice && !snapReady}
                  onClick={!snapReady ? handleSimpleSend : undefined}
                  onPointerDown={snapReady ? startHold : undefined}
                  onPointerUp={snapReady ? endHold : undefined}
                  onPointerCancel={snapReady ? cancelHold : undefined}
                  onContextMenu={(e) => e.preventDefault()}
                  className={`relative w-11 h-11 rounded-full flex items-center justify-center transition cursor-pointer ${
                    snapReady
                      ? 'bg-red-600 text-white anim-pulse-crimson active:scale-95'
                      : selectedChoice
                        ? 'bg-[#00a884] text-[#041410] active:scale-90'
                        : 'bg-[#2a3942] text-slate-500 cursor-not-allowed'
                  }`}
                  aria-label="發送訊息"
                >
                  {snapReady && (
                    <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 44 44">
                      <circle
                        cx="22"
                        cy="22"
                        r={radius}
                        stroke="rgba(255,255,255,0.22)"
                        strokeWidth="3"
                        fill="none"
                      />
                      <circle
                        cx="22"
                        cy="22"
                        r={radius}
                        stroke="#fef08a"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        fill="none"
                        strokeDasharray={circumference}
                        strokeDashoffset={circumference * (1 - holdProgress)}
                      />
                    </svg>
                  )}
                  <Send className="w-4 h-4 relative z-10" />
                </button>
              </div>
            </div>
          </>
        ) : pendingChatId ? (
          <button
            id="btn-jump-pending-chat"
            type="button"
            onClick={() => onSelectChat(pendingChatId)}
            className="w-full py-2.5 px-4 rounded-xl bg-amber-500/20 border border-amber-400/60 text-amber-200 text-[12.5px] font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition cursor-pointer"
          >
            <span>有新是非等你覆！跳去「{CHAT_ROOMS[pendingChatId]?.shortTitle}」</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
