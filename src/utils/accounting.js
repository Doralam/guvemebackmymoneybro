// Single Source of Truth for the $8,000.00 bill math, dispute rules, smarty warnings & ending priority

export const TOTAL_BILL = 8000;
export const FAIR_BASE_SHARE = 1000;

export const RECEIPT_ITEMS = {
  taxable: [
    { name: '頂級 A5 和牛拼盤×2＋活象拔蚌', qty: 1, price: 2960, note: '加一後 $3,256 · Hayden狂叫' },
    { name: '十四代本丸清酒 (720ml)', qty: 1, price: 1400, note: '加一後 $1,540 · Queena/Bosco' },
    { name: '花膠醉雞＋沙爹鴛鴦鍋底', qty: 1, price: 480, note: '湯底滾到瀉' },
    { name: '手切本地牛頸脊＋海鮮丸滑雜菜', qty: 1, price: 1560, note: '全枱共同消滅' },
    { name: '啤酒／汽水／竹蔗茅根', qty: 1, price: 300, note: 'Bosco飲咗四罐' },
  ],
  taxableSubtotal: 6700,
  serviceCharge: 670,
  taxFree: [
    { name: '開瓶費 (自帶紅酒)', qty: 1, price: 300, note: 'Hayden 帶嚟充大頭' },
    { name: '切餅費 (自帶升職蛋糕)', qty: 1, price: 250, note: 'Bianca 每人份 $31.25' },
    { name: '濕毛巾＋外賣打包盒×3', qty: 1, price: 80, note: 'Bosco 掃晒剩菜返屋企' },
  ],
  taxFreeSubtotal: 630,
  grandTotal: 8000,
};

export const INITIAL_DISPUTES = {
  bianca: 'pending', // 'pending' | 'split_7' | 'vip_disguise' | 'push_hayden' | 'self_absorb'
  hayden: 'pending', // 'pending' | 'accept_deduct' | 'counter_kill' | 'chili_oil'
  queena: 'pending', // 'pending' | 'accept_400' | 'hint_wagyu' | 'expose_photo'
  couple: 'pending', // 'pending' | 'yoyo_secret' | 'snitch_jayden' | 'expose_real'
  bosco: 'pending', // 'pending' | 'sneak_180' | 'deduct_300' | 'hold_firm'
};

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/**
 * Computes exact per-person bill shares from the 5 dispute cards.
 * Invariant: sum(publicShares) + yoyoSecretAmount + unbalanced === $8,000.00 EXACTLY.
 * Bianca's $1,000 base share ALREADY includes her $31.25 cake fee share;
 * the remaining $218.75 cake fee is already inside the other 7 members' $1,000 base shares.
 * So we never add $218.75 again.
 */
export function calculateBillState(
  disputes = INITIAL_DISPUTES,
  manualSelfAbsorb = 0,
  flags = {},
  chiliOilCount = 0,
  unlockedCards = ['bianca', 'hayden', 'queena', 'couple', 'bosco']
) {
  const shares = {
    you: 1000,
    bianca: 1000,
    ceci: 1000,
    hayden: 1000,
    queena: 1000,
    jayden: 1000,
    yoyo: 1000,
    bosco: 1000,
  };

  let yoyoSecretAmount = 0;
  const lineLabels = {};

  // Card 1: Bianca ($1,000 includes her $31.25 cake fee; remaining $218.75 is already in others' base)
  if (disputes.bianca === 'pending') {
    shares.bianca = 0;
    lineLabels.bianca = '待決 ($1,000 免單未攤分)';
  } else if (disputes.bianca === 'split_7') {
    shares.bianca = 0;
    ['ceci', 'hayden', 'queena', 'jayden', 'yoyo', 'bosco'].forEach((id) => {
      shares[id] += 143;
    });
    shares.you += 142; // 6 * 143 + 142 = 1000 exact!
    lineLabels.bianca = '7人攤分 (+$143)';
  } else if (disputes.bianca === 'vip_disguise') {
    shares.bianca = 0;
    ['ceci', 'hayden', 'queena', 'jayden', 'yoyo', 'bosco'].forEach((id) => {
      shares[id] += 143;
    });
    shares.you += 142;
    lineLabels.bianca = '改名「VIP房最低消費雜費」';
  } else if (disputes.bianca === 'push_hayden') {
    shares.bianca = 0;
    shares.hayden += 1000;
    lineLabels.bianca = '已撥落 Hayden 數簿';
  } else if (disputes.bianca === 'self_absorb') {
    shares.bianca = 0;
    shares.you += 1000;
    lineLabels.bianca = '你獨力硬食 $1,000';
  }

  // Card 2: Hayden ($300 corkage & $400 cashback/Asia Miles rebate claim)
  if (unlockedCards.includes('hayden')) {
    const haydenEffective =
      chiliOilCount >= 2 && disputes.hayden === 'chili_oil' ? 'accept_deduct' : disputes.hayden;

    if (haydenEffective === 'pending' || haydenEffective === 'accept_deduct') {
      shares.hayden -= 400;
      lineLabels.hayden = '已扣 -$400 回贈/里數';
    } else if (haydenEffective === 'counter_kill') {
      lineLabels.hayden = '精算反殺免扣';
    } else if (haydenEffective === 'chili_oil') {
      lineLabels.hayden = '🌶️ 辣油遮蓋免扣';
    }
  } else {
    lineLabels.hayden = '未解鎖';
  }

  // Card 3: Queena ($1,540 sake dispute)
  if (unlockedCards.includes('queena')) {
    if (disputes.queena === 'pending' || disputes.queena === 'accept_400') {
      shares.queena -= 600;
      lineLabels.queena = '順意只收減肥價 (-$600)';
    } else if (disputes.queena === 'hint_wagyu') {
      const extraAssist = flags.biancaAlly ? 100 : 0;
      shares.queena -= 350 - extraAssist;
      lineLabels.queena = flags.biancaAlly ? 'Bianca幫口追回 +$350' : '暗示和牛追回 +$250';
    } else if (disputes.queena === 'expose_photo') {
      lineLabels.queena = '貼相踢爆・收足全份';
    }
  } else {
    lineLabels.queena = '未解鎖';
  }

  // Card 4: Jayden ($1,400 cap) & Yoyo ($250 secret DM)
  if (unlockedCards.includes('couple')) {
    if (disputes.couple === 'pending') {
      // Jayden caps at $1,400 total for couple, leaving $600 hole
      const jaydenExtra = shares.jayden - 1000; // preserve split_7 etc.
      shares.jayden = 1400 + jaydenExtra;
      shares.yoyo = 0;
      lineLabels.couple = '封頂 $1,400（未決定 Yoyo）';
    } else if (disputes.couple === 'yoyo_secret') {
      const coupleExtra = (shares.jayden - 1000) + (shares.yoyo - 1000);
      shares.jayden = 1400 + Math.round(coupleExtra / 2);
      shares.yoyo = 0;
      yoyoSecretAmount = 250;
      // Keep full couple extra on Jayden so split_7 stays exact
      if (coupleExtra > 0) {
        shares.jayden = 1400 + coupleExtra;
      }
      lineLabels.couple = '做假面單＋暗收 Yoyo $250';
    } else if (disputes.couple === 'snitch_jayden') {
      const coupleExtra = (shares.jayden - 1000) + (shares.yoyo - 1000);
      shares.jayden = 1950 + coupleExtra;
      shares.yoyo = 0;
      lineLabels.couple = '通水激 Jayden 硬食 $1,950';
    } else if (disputes.couple === 'expose_real') {
      // Both pay their full respective shares (1000 base + any split_7)
      lineLabels.couple = '公海列明每人實數';
    }
  } else {
    lineLabels.couple = '未解鎖';
  }

  // Card 5: Bosco ($80 takeaway boxes & blackout)
  if (unlockedCards.includes('bosco')) {
    if (disputes.bosco === 'sneak_180') {
      shares.bosco += 180;
      lineLabels.bosco = '偷塞 $180 雜費';
    } else if (disputes.bosco === 'deduct_300') {
      shares.bosco -= 300;
      lineLabels.bosco = '心軟減 -$300';
    } else if (disputes.bosco === 'hold_firm') {
      lineLabels.bosco = '企硬唔減';
    } else {
      lineLabels.bosco = '待處理';
    }
  } else {
    lineLabels.bosco = '未解鎖';
  }

  // Compute raw gap before manual self-absorb or surplus credit
  const rawAssignedBeforeSelf = round2(
    Object.values(shares).reduce((sum, v) => sum + v, 0) + yoyoSecretAmount
  );
  const rawGap = round2(TOTAL_BILL - rawAssignedBeforeSelf);

  // If surplus exists (rawGap < 0, e.g. from sneak_180), credit back to player share so unbalanced reaches $0
  if (rawGap < 0) {
    const surplusCredit = Math.min(Math.abs(rawGap), Math.max(0, shares.you));
    shares.you = round2(shares.you - surplusCredit);
  }

  // Apply manual self-absorb (capped at >= 0 so player doesn't overpay)
  const appliedSelfAbsorb =
    manualSelfAbsorb > 0 ? Math.max(0, Math.min(manualSelfAbsorb, Math.max(0, rawGap))) : 0;

  if (appliedSelfAbsorb > 0) {
    shares.you = round2(shares.you + appliedSelfAbsorb);
  }

  const publicTotal = round2(Object.values(shares).reduce((sum, v) => sum + v, 0));
  const assignedTotal = round2(publicTotal + yoyoSecretAmount);
  const unbalanced = round2(TOTAL_BILL - assignedTotal);

  return {
    shares,
    publicTotal,
    yoyoSecretAmount,
    assignedTotal,
    unbalanced,
    appliedSelfAbsorb,
    rawGap,
    lineLabels,
    othersOwedTotal: round2(assignedTotal - shares.you),
  };
}

export function getSmartyWarnings(shares, flags = {}) {
  const ceciCeiling = 1000;
  const haydenCeiling = flags.pushedToHayden ? 2000 : 1000;
  const ceciDiff = round2(shares.ceci - ceciCeiling);
  const haydenDiff = round2(shares.hayden - haydenCeiling);

  const ceciOver = ceciDiff > 30 ? ceciDiff : 0;
  const haydenOver = haydenDiff > 30 ? haydenDiff : 0;

  const warnings = [];
  if (ceciOver > 0) {
    warnings.push(`Ceci 收貴 $${ceciOver}（超過 $30 容忍上限，和平 -15）`);
  }
  if (haydenOver > 0) {
    warnings.push(`Hayden 收貴 $${haydenOver}（超過 $30 容忍上限，和平 -15）`);
  }

  return {
    ceciOver,
    haydenOver,
    warnings,
    totalPenalty: (ceciOver > 0 ? 15 : 0) + (haydenOver > 0 ? 15 : 0),
  };
}

export function evaluateEnding({
  triggeredPostPayNuke = false,
  triggeredEarlyNuke = false,
  qteFailedFatal = false,
  peace = 100,
  soldReceiptToHayden = false,
  netCost = 1000,
}) {
  if (triggeredPostPayNuke) return 'revenge_god';
  if (triggeredEarlyNuke) return 'threads_nuke';
  if (qteFailedFatal || peace <= 0) return 'social_death';
  if (soldReceiptToHayden && netCost <= 1000) return 'central_tycoon';
  if (netCost > 1800) return 'cwb_sucker';
  return 'fake_best_actor';
}
