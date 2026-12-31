import React from 'react';
import { ChevronDown, ChevronUp, AlertTriangle, Send, Droplets, RotateCcw } from 'lucide-react';
import { RECEIPT_ITEMS } from '../utils/accounting';
import { ALL_MEMBER_IDS, getDisplayChar } from '../data/characters';

function SerratedEdge({ flip = false }) {
  return (
    <svg
      viewBox="0 0 360 12"
      preserveAspectRatio="none"
      className={`w-full h-3 block shrink-0 ${flip ? 'rotate-180' : ''}`}
    >
      <path
        d="M0,12 L10,0 L20,12 L30,0 L40,12 L50,0 L60,12 L70,0 L80,12 L90,0 L100,12 L110,0 L120,12 L130,0 L140,12 L150,0 L160,12 L170,0 L180,12 L190,0 L200,12 L210,0 L220,12 L230,0 L240,12 L250,0 L260,12 L270,0 L280,12 L290,0 L300,12 L310,0 L320,12 L330,0 L340,12 L350,0 L360,12 Z"
        fill="#faf7f0"
      />
    </svg>
  );
}

export default function ReceiptDrawer({
  isOpen,
  onToggle,
  hasNewDispute,
  allBeatsDone,
  billState,
  disputes,
  unlockedCards,
  flags,
  chiliOilCount,
  boscoSober,
  smartyWarnings,
  yoyoRevealed,
  onUpdateDispute,
  onDropChiliOil,
  onSelfAbsorbGap,
  onResetSelfAbsorb,
  onSubmitFinalBill,
}) {
  const { shares, yoyoSecretAmount, unbalanced, appliedSelfAbsorb, rawGap, lineLabels } = billState;
  const canSendBill = allBeatsDone && unbalanced === 0;

  return (
    <>
      {/* Backdrop when open (starts below StatusBarHud so Peace & Chill stay visible) */}
      {isOpen && (
        <div
          onClick={onToggle}
          className="absolute inset-x-0 bottom-0 top-[92px] bg-black/65 backdrop-blur-[2px] z-[50] transition-opacity"
        />
      )}

      {/* Docked handle bar (always accessible at bottom) */}
      {!isOpen && (
        <button
          id="btn-receipt-handle"
          type="button"
          onClick={onToggle}
          className={`safe-pb absolute bottom-0 left-0 right-0 z-[48] h-[46px] px-4 flex items-center justify-between text-[12px] font-black tracking-wide border-t transition cursor-pointer active:brightness-95 ${
            allBeatsDone
              ? 'bg-gradient-to-r from-amber-500 via-orange-400 to-amber-500 text-[#1d1103] border-amber-200 anim-handle-glow'
              : hasNewDispute
                ? 'bg-[#2a2216] text-amber-300 border-amber-500/70 anim-handle-glow'
                : 'bg-[#182229] text-slate-200 border-white/15'
          }`}
        >
          <span className="truncate">
            {allBeatsDone
              ? unbalanced === 0
                ? '🧾 帳單已平數！撳上嚟發送至大谷 ▲'
                : `🧾 仲差 $${unbalanced}！撳上嚟做手腳平數 ▲`
              : hasNewDispute
                ? '🧾 帳單出現新爭議！撳上嚟做手腳 ▲'
                : `🧾 熱感紙帳單（未平 ${unbalanced >= 0 ? `+$${unbalanced}` : `-$${Math.abs(unbalanced)}`}）`}
          </span>
          <ChevronUp className="w-4 h-4 shrink-0" />
        </button>
      )}

      {/* Expanded Bottom Sheet Thermal Receipt */}
      <div
        className={`absolute left-0 right-0 bottom-0 z-[55] flex flex-col max-h-[calc(100%-96px)] transition-transform duration-300 ease-out ${
          isOpen ? 'translate-y-0' : 'translate-y-full pointer-events-none'
        }`}
      >
        <div className="px-2">
          <SerratedEdge />
        </div>

        <div className="thermal-paper mx-2 flex-1 min-h-0 flex flex-col relative overflow-hidden shadow-[0_-20px_50px_rgba(0,0,0,0.75)]">
          {/* Dynamic chili oil stains layered over paper */}
          {chiliOilCount >= 1 && (
            <div
              className="oil-stain absolute top-24 right-4 w-36 h-32 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(180,83,9,0.52) 0%, rgba(217,119,6,0.3) 50%, rgba(217,119,6,0) 75%)',
              }}
            />
          )}
          {chiliOilCount >= 2 && (
            <>
              <div
                className="oil-stain absolute top-56 left-6 w-48 h-40 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(153,27,27,0.5) 0%, rgba(194,65,12,0.38) 55%, rgba(194,65,12,0) 78%)',
                }}
              />
              <div
                className="oil-stain absolute bottom-24 right-10 w-44 h-36 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(180,83,9,0.48) 0%, rgba(234,88,12,0.28) 60%, rgba(234,88,12,0) 80%)',
                }}
              />
            </>
          )}

          {/* Header bar */}
          <div className="shrink-0 flex items-center justify-between px-4 py-2.5 border-b border-dashed border-stone-400 relative z-10 bg-[#faf7f0]/90">
            <div>
              <h3 className="text-[15px] font-black tracking-tight text-stone-900">
                滾得奢 PRIVATE HOTPOT
              </h3>
              <p className="font-mono-num text-[10px] text-stone-500">
                CWB VIP ROOM · #HK-8000{chiliOilCount > 0 ? ` · 辣油: ${chiliOilCount} 滴` : ''}
              </p>
            </div>
            <button
              id="btn-close-receipt"
              type="button"
              onClick={onToggle}
              className="p-1.5 rounded-full bg-stone-200/80 text-stone-700 hover:bg-stone-300 cursor-pointer"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Thermal Content */}
          <div className="flex-1 min-h-0 overflow-y-auto slim-scroll px-3.5 py-3 space-y-3 relative z-10">
            {/* Compact itemized bill breakdown */}
            <details className="rounded-lg border border-stone-300/90 bg-white/65 px-2.5 py-2 text-[11px]">
              <summary className="font-bold text-stone-800 cursor-pointer flex items-center justify-between">
                <span>查看正本明細（實付總額）</span>
                <span className="font-mono-num font-black text-stone-900">$8,000.00</span>
              </summary>
              <div className="mt-2 pt-2 border-t border-dashed border-stone-300 space-y-1 text-stone-700">
                {RECEIPT_ITEMS.taxable.map((item) => (
                  <div key={item.name} className="flex justify-between gap-2">
                    <span className="truncate">{item.name}</span>
                    <span className="font-mono-num shrink-0">${item.price}</span>
                  </div>
                ))}
                <div className="flex justify-between font-semibold text-stone-600 pt-1 border-t border-dotted border-stone-300">
                  <span>10% 加一服務費 ($6,700 × 10%)</span>
                  <span className="font-mono-num">$670</span>
                </div>
                {RECEIPT_ITEMS.taxFree.map((item) => (
                  <div key={item.name} className="flex justify-between gap-2 text-amber-900">
                    <span className="truncate">{item.name}（免加一）</span>
                    <span className="font-mono-num shrink-0">${item.price}</span>
                  </div>
                ))}
              </div>
            </details>

            {/* Smarty Warning banner */}
            {smartyWarnings.warnings.length > 0 && (
              <div className="rounded-lg bg-red-100 border border-red-400 px-3 py-2 text-[11px] text-red-900 font-bold space-y-0.5">
                <div className="flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                  <span>精明怪雷達警報！（發送時將大扣和平值）</span>
                </div>
                {smartyWarnings.warnings.map((w) => (
                  <p key={w} className="text-[10.5px] font-semibold">• {w}</p>
                ))}
              </div>
            )}

            {/* 5 Interactive Dispute Cards */}
            <div className="space-y-2.5">
              <div className="text-[11px] font-black tracking-wider text-stone-600 uppercase">
                爭議手腳區
              </div>

              {/* Card 1: Bianca */}
              {unlockedCards.includes('bianca') && (
                <DisputeCard
                  title="1. Bianca 壽星免單 ($1,000) & 切餅費"
                  status={lineLabels.bianca}
                  note="Bianca 免單 $1,000（已含其切餅份額，其餘已平攤）。"
                >
                  <div className="grid grid-cols-2 gap-1.5">
                    <OptBtn
                      active={disputes.bianca === 'split_7'}
                      onClick={() => onUpdateDispute('bianca', 'split_7')}
                      label="7人攤分 (+$143)"
                    />
                    <OptBtn
                      active={disputes.bianca === 'vip_disguise'}
                      onClick={() => onUpdateDispute('bianca', 'vip_disguise')}
                      label="改名VIP雜費"
                    />
                    <OptBtn
                      active={disputes.bianca === 'push_hayden'}
                      disabled={!flags.pushedToHayden}
                      onClick={() => onUpdateDispute('bianca', 'push_hayden')}
                      label={flags.pushedToHayden ? '撥落 Hayden' : '🔒 須聊天室借刀'}
                    />
                    <OptBtn
                      active={disputes.bianca === 'self_absorb'}
                      onClick={() => onUpdateDispute('bianca', 'self_absorb')}
                      label="自己硬食 $1,000"
                    />
                  </div>
                </DisputeCard>
              )}

              {/* Card 2: Hayden */}
              {unlockedCards.includes('hayden') && (
                <DisputeCard
                  title="2. Hayden 開瓶費 ($300) & 里數折現 ($400)"
                  status={lineLabels.hayden}
                  note={
                    chiliOilCount >= 2
                      ? '⚠️ 已經滴咗 2 滴以上辣油，張單穿崩！全員查數兼不可再用辣油遮蓋。'
                      : chiliOilCount === 1
                        ? '已滴 1 滴沙爹辣油遮住回贈數，但 72 小時賣單要講啱藉口！'
                        : '可用「沙爹辣油塗改液」整花佢條回贈要求（1 滴剛剛好，2 滴會爆煲）。'
                  }
                >
                  <div className="grid grid-cols-2 gap-1.5">
                    <OptBtn
                      active={disputes.hayden === 'accept_deduct' || (chiliOilCount >= 2 && disputes.hayden === 'chili_oil')}
                      onClick={() => onUpdateDispute('hayden', 'accept_deduct')}
                      label="乖乖扣 -$400"
                    />
                    <OptBtn
                      active={disputes.hayden === 'counter_kill'}
                      onClick={() => onUpdateDispute('hayden', 'counter_kill')}
                      label="精算反殺免扣"
                    />
                  </div>
                  <button
                    id="btn-drop-chili-oil"
                    type="button"
                    onClick={onDropChiliOil}
                    className={`mt-1.5 w-full py-1.5 px-2.5 rounded-lg border text-[11px] font-extrabold flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer ${
                      chiliOilCount >= 2
                        ? 'bg-red-700 text-white border-red-900'
                        : chiliOilCount === 1
                          ? 'bg-orange-200 text-orange-950 border-orange-500'
                          : 'bg-amber-100 text-amber-950 border-amber-400 hover:bg-amber-200'
                    }`}
                  >
                    <Droplets className="w-3.5 h-3.5" />
                    <span>
                      {chiliOilCount === 0
                        ? '🌶️ 滴 1 滴沙爹辣油塗改液遮數'
                        : chiliOilCount === 1
                          ? '🌶️ 再滴多 1 滴（危險！目前 1 滴）'
                          : `💥 已穿崩（${chiliOilCount} 滴沙爹辣油）`}
                    </span>
                  </button>
                </DisputeCard>
              )}

              {/* Card 3: Queena */}
              {unlockedCards.includes('queena') && (
                <DisputeCard
                  title="3. Queena 十四代清酒 ($1,540) 爭議"
                  status={lineLabels.queena}
                  note={
                    flags.biancaAlly
                      ? '✨ 已獲壽星 Bianca 幫口，陰陽暗示可追回 +$350！'
                      : '佢聲稱減肥只食三條菜，實質飲咗半支清酒兼夾和牛。'
                  }
                >
                  <div className="grid grid-cols-3 gap-1">
                    <OptBtn
                      active={disputes.queena === 'accept_400'}
                      onClick={() => onUpdateDispute('queena', 'accept_400')}
                      label="收 $400"
                    />
                    <OptBtn
                      active={disputes.queena === 'hint_wagyu'}
                      onClick={() => onUpdateDispute('queena', 'hint_wagyu')}
                      label={flags.biancaAlly ? '暗示+$350' : '暗示+$250'}
                    />
                    <OptBtn
                      active={disputes.queena === 'expose_photo'}
                      onClick={() => onUpdateDispute('queena', 'expose_photo')}
                      label="貼相踢爆"
                    />
                  </div>
                </DisputeCard>
              )}

              {/* Card 4: Jayden & Yoyo */}
              {unlockedCards.includes('couple') && (
                <DisputeCard
                  title="4. Jayden ($1,400封頂) & Yoyo ($250私訊)"
                  status={lineLabels.couple}
                  note={
                    yoyoSecretAmount > 0
                      ? '🤫 已暗收 Yoyo 私下過數 $250（唔會出現喺公海帳單上）'
                      : '公海寫實數會激嬲 Jayden 拖數；通水會激發佢男人尊嚴硬食 $1,950。'
                  }
                >
                  <div className="grid grid-cols-3 gap-1">
                    <OptBtn
                      active={disputes.couple === 'yoyo_secret'}
                      onClick={() => onUpdateDispute('couple', 'yoyo_secret')}
                      label="暗收 $250"
                    />
                    <OptBtn
                      active={disputes.couple === 'snitch_jayden'}
                      onClick={() => onUpdateDispute('couple', 'snitch_jayden')}
                      label="通水$1950"
                    />
                    <OptBtn
                      active={disputes.couple === 'expose_real'}
                      onClick={() => onUpdateDispute('couple', 'expose_real')}
                      label="公海實數"
                    />
                  </div>
                </DisputeCard>
              )}

              {/* Card 5: Bosco */}
              {unlockedCards.includes('bosco') && (
                <DisputeCard
                  title="5. Bosco 打包盒 ($80) & 扮斷片"
                  status={lineLabels.bosco}
                  note={`Bosco 目前酒醒進度：${boscoSober}%。偷塞 $180 有機會畀佢酒醒踢爆！`}
                >
                  <div className="grid grid-cols-3 gap-1">
                    <OptBtn
                      active={disputes.bosco === 'sneak_180'}
                      onClick={() => onUpdateDispute('bosco', 'sneak_180')}
                      label="偷塞+$180"
                    />
                    <OptBtn
                      active={disputes.bosco === 'hold_firm'}
                      onClick={() => onUpdateDispute('bosco', 'hold_firm')}
                      label="企硬$1000"
                    />
                    <OptBtn
                      active={disputes.bosco === 'deduct_300'}
                      onClick={() => onUpdateDispute('bosco', 'deduct_300')}
                      label="減 -$300"
                    />
                  </div>
                </DisputeCard>
              )}
            </div>

            {/* Live 8-person split table */}
            <div className="rounded-lg border border-stone-300 bg-white/80 p-2.5">
              <div className="flex items-center justify-between text-[11px] font-black text-stone-700 mb-1.5 pb-1 border-b border-dashed border-stone-300">
                <span>實時 8 人公海應付帳單</span>
                {yoyoSecretAmount > 0 && (
                  <span className="font-mono-num text-stone-500">
                    + 暗盤 ${yoyoSecretAmount}
                  </span>
                )}
              </div>
              <div className="space-y-1 text-[11.5px]">
                {ALL_MEMBER_IDS.map((cid) => {
                  const ch = getDisplayChar(cid, yoyoRevealed);
                  const amt = shares[cid];
                  const isWarn =
                    (cid === 'ceci' && smartyWarnings.ceciOver > 0) ||
                    (cid === 'hayden' && smartyWarnings.haydenOver > 0);
                  return (
                    <div
                      key={cid}
                      className={`flex items-center justify-between px-1.5 py-0.5 rounded ${
                        cid === 'you' ? 'bg-emerald-50 font-bold' : isWarn ? 'bg-red-50 text-red-900 font-bold' : ''
                      }`}
                    >
                      <span className="truncate">
                        {ch.name} <span className="text-[10px] text-stone-500">({ch.tag})</span>
                        {cid === 'yoyo' && yoyoSecretAmount > 0 && (
                          <span className="ml-1 text-[9.5px] text-pink-700 font-bold">[暗付$250]</span>
                        )}
                      </span>
                      <span className="font-mono-num font-bold shrink-0">
                        ${amt.toLocaleString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="safe-pb shrink-0 px-3.5 py-2.5 border-t border-dashed border-stone-400 bg-[#f2ede2] relative z-10 space-y-2">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-bold text-stone-700">未平差額</span>
              <span
                className={`font-mono-num text-[16px] font-black ${
                  unbalanced === 0 ? 'text-emerald-700' : unbalanced > 0 ? 'text-red-700' : 'text-sky-700'
                }`}
              >
                {unbalanced > 0 ? `尚欠 +$${unbalanced}` : unbalanced < 0 ? `收多咗 -$${Math.abs(unbalanced)}` : '$0 已平數 ✓'}
              </span>
            </div>

            {rawGap > 0 && (
              <div className="flex gap-1.5">
                <button
                  id="btn-self-absorb-gap"
                  type="button"
                  onClick={onSelfAbsorbGap}
                  disabled={unbalanced === 0}
                  className={`flex-1 py-2 px-3 rounded-lg text-[11.5px] font-black border transition active:scale-95 cursor-pointer ${
                    unbalanced === 0
                      ? 'bg-stone-200 text-stone-400 border-stone-300 cursor-not-allowed'
                      : 'bg-stone-900 text-amber-300 border-stone-900 hover:bg-stone-800'
                  }`}
                >
                  💸 差額自己硬食 (+${Math.max(0, unbalanced)})
                </button>
                {appliedSelfAbsorb > 0 && (
                  <button
                    id="btn-reset-self-absorb"
                    type="button"
                    onClick={onResetSelfAbsorb}
                    className="px-2.5 py-2 rounded-lg bg-white border border-stone-300 text-stone-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer active:scale-95"
                    title="取消自己硬食"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    還原
                  </button>
                )}
              </div>
            )}

            <button
              id="btn-submit-final-bill"
              type="button"
              disabled={!canSendBill}
              onClick={onSubmitFinalBill}
              className={`w-full py-2.5 px-4 rounded-xl font-black text-[13px] flex items-center justify-center gap-2 transition cursor-pointer ${
                canSendBill
                  ? 'bg-[#00a884] text-[#041410] shadow-lg active:scale-[0.98]'
                  : 'bg-stone-300 text-stone-500 cursor-not-allowed'
              }`}
            >
              <Send className="w-4 h-4" />
              <span>
                {!allBeatsDone
                  ? '完成所有聊天室事件後可發送'
                  : unbalanced !== 0
                    ? `請先將未平差額湊成 $0（目前 ${unbalanced > 0 ? '+' : ''}$${unbalanced}）`
                    : '【發送最終帳單至 8 人大谷】'}
              </span>
            </button>
          </div>
        </div>

        <div className="px-2">
          <SerratedEdge flip />
        </div>
      </div>
    </>
  );
}

function DisputeCard({ title, status, note, children }) {
  return (
    <div className="rounded-xl border border-stone-300 bg-white/85 p-2.5 shadow-sm">
      <div className="flex items-start justify-between gap-2 mb-1">
        <span className="text-[11.5px] font-black text-stone-900 leading-tight">{title}</span>
      </div>
      <div className="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded inline-block mb-1.5">
        {status}
      </div>
      <div className="mb-1.5">{children}</div>
      <p className="text-[10px] text-stone-500 leading-snug">{note}</p>
    </div>
  );
}

function OptBtn({ active, disabled, onClick, label }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`py-1.5 px-1.5 rounded-lg text-[10.5px] font-extrabold border text-center transition active:scale-95 cursor-pointer ${
        disabled
          ? 'bg-stone-100 text-stone-400 border-stone-200 cursor-not-allowed'
          : active
            ? 'bg-stone-900 text-emerald-300 border-stone-900 shadow-sm'
            : 'bg-stone-50 text-stone-700 border-stone-300 hover:bg-stone-100'
      }`}
    >
      {label}
    </button>
  );
}
