// Renders a crisp 1080 x 1920 (9:16) oil-stained receipt × screenshot battle card PNG
import { ALL_OTHER_IDS, CHARACTERS } from '../data/characters';

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const chars = Array.from(text);
  const lines = [];
  let line = '';
  for (const ch of chars) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      lines.push(line);
      line = ch;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawJaggedEdge(ctx, x, y, width, teeth, height, up = true) {
  const step = width / teeth;
  ctx.beginPath();
  ctx.moveTo(x, y);
  for (let i = 0; i < teeth; i += 1) {
    const mx = x + step * (i + 0.5);
    const nx = x + step * (i + 1);
    ctx.lineTo(mx, up ? y - height : y + height);
    ctx.lineTo(nx, y);
  }
  ctx.closePath();
  ctx.fill();
}

export async function generateBattleCardDataUrl({
  ending,
  netCost,
  totalCollected,
  receiptSaleFee,
  peace,
  maxChill,
  chiliOilCount,
  sins,
  unlockedCount,
}) {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Deep midnight WhatsApp gradient backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#07111e');
  bg.addColorStop(0.5, '#0b141a');
  bg.addColorStop(1, '#040812');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle accent glow behind card
  const glow = ctx.createRadialGradient(W / 2, 420, 60, W / 2, 420, 560);
  glow.addColorStop(0, `${ending.color}44`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, 1000);

  // Top fake WhatsApp status header
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 28px "Inter", "Noto Sans TC", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('02:15', 70, 76);
  ctx.textAlign = 'right';
  ctx.fillText('5G · ⚡ 5%', W - 70, 76);

  // Title banner
  ctx.textAlign = 'center';
  ctx.fillStyle = ending.color;
  ctx.font = '800 30px "Inter", "Noto Sans TC", sans-serif';
  ctx.fillText(`結局 ${ending.code} · 已收集 ${unlockedCount} / 6`, W / 2, 165);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 54px "Noto Sans TC", sans-serif';
  ctx.fillText('$8,000 地獄 AA 制', W / 2, 238);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '700 34px "Noto Sans TC", sans-serif';
  ctx.fillText('人緣王拆數修羅場 · 官方戰報', W / 2, 290);

  // Oil-stained thermal receipt body
  const rx = 86;
  const ry = 350;
  const rw = W - 172;
  const rh = 1355;

  ctx.fillStyle = '#faf7f0';
  ctx.fillRect(rx, ry, rw, rh);
  drawJaggedEdge(ctx, rx, ry, rw, 28, 22, true);
  drawJaggedEdge(ctx, rx, ry + rh, rw, 28, 22, false);

  // Satay chili oil splatters scaled to chiliOilCount
  const stains = [
    { x: rx + 130, y: ry + 260, r: 85, alpha: 0.14 },
    { x: rx + rw - 110, y: ry + 780, r: 105, alpha: 0.16 },
  ];
  if (chiliOilCount >= 1) {
    stains.push({ x: rx + rw - 170, y: ry + 190, r: 130, alpha: 0.28 });
    stains.push({ x: rx + 210, y: ry + 640, r: 90, alpha: 0.22 });
  }
  if (chiliOilCount >= 2) {
    stains.push({ x: rx + rw / 2, y: ry + 480, r: 220, alpha: 0.32 });
    stains.push({ x: rx + 170, y: ry + 1020, r: 140, alpha: 0.26 });
  }
  for (const s of stains) {
    const sg = ctx.createRadialGradient(s.x, s.y, s.r * 0.15, s.x, s.y, s.r);
    sg.addColorStop(0, `rgba(194, 65, 12, ${s.alpha})`);
    sg.addColorStop(0.55, `rgba(217, 119, 6, ${s.alpha * 0.7})`);
    sg.addColorStop(1, 'rgba(217, 119, 6, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Receipt store header
  ctx.fillStyle = '#1c1917';
  ctx.textAlign = 'center';
  ctx.font = '900 42px "Noto Sans TC", sans-serif';
  ctx.fillText('滾得奢 PRIVATE HOTPOT', W / 2, ry + 86);
  ctx.fillStyle = '#57534e';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText('CWB VIP ROOM · TOTAL $8,000.00', W / 2, ry + 128);

  // Dashed divider
  ctx.strokeStyle = '#a8a29e';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.moveTo(rx + 48, ry + 166);
  ctx.lineTo(rx + rw - 48, ry + 166);
  ctx.stroke();
  ctx.setLineDash([]);

  // Ending title stamp
  drawRoundedRect(ctx, rx + 70, ry + 206, rw - 140, 122, 18);
  ctx.fillStyle = '#1c1917';
  ctx.fill();

  ctx.fillStyle = ending.color;
  ctx.font = '800 28px "Noto Sans TC", sans-serif';
  ctx.fillText('獲得毒舌稱號', W / 2, ry + 252);
  ctx.fillStyle = '#faf7f0';
  ctx.font = '900 44px "Noto Sans TC", sans-serif';
  ctx.fillText(ending.snarkyTitle, W / 2, ry + 304);

  // Net Profit / Net Loss Big Metric
  const deltaFromFair = 1000 - netCost; // >0 means saved/profited vs $1,000 fair share
  const isGain = deltaFromFair >= 0;
  ctx.fillStyle = '#57534e';
  ctx.font = '700 28px "Noto Sans TC", sans-serif';
  ctx.fillText('最終淨支出 vs 公平價 ($1,000)', W / 2, ry + 402);

  ctx.fillStyle = isGain ? '#059669' : '#dc2626';
  ctx.font = '900 108px "JetBrains Mono", monospace';
  ctx.fillText(`$${Math.round(netCost).toLocaleString()}`, W / 2, ry + 516);

  ctx.font = '800 34px "Noto Sans TC", sans-serif';
  ctx.fillText(
    isGain
      ? netCost <= 0
        ? `🔥 倒賺 +$${Math.abs(Math.round(netCost)).toLocaleString()}！頂級精算`
        : `✅ 比公平價慳咗 $${Math.round(deltaFromFair).toLocaleString()}`
      : `💀 比公平價硬蝕 -$${Math.abs(Math.round(deltaFromFair)).toLocaleString()}`,
    W / 2,
    ry + 576
  );

  // Ending Name
  ctx.fillStyle = '#1c1917';
  ctx.font = '900 36px "Noto Sans TC", sans-serif';
  ctx.fillText(`《${ending.name}》`, W / 2, ry + 650);

  // Divider
  ctx.strokeStyle = '#a8a29e';
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 10]);
  ctx.beginPath();
  ctx.moveTo(rx + 48, ry + 694);
  ctx.lineTo(rx + rw - 48, ry + 694);
  ctx.stroke();
  ctx.setLineDash([]);

  // 3 Butterfly Effect Sins
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9a3412';
  ctx.font = '900 30px "Noto Sans TC", sans-serif';
  ctx.fillText('本局蝴蝶效應罪狀 / 戰績', rx + 56, ry + 754);

  let cursorY = ry + 812;
  sins.slice(0, 3).forEach((sin, idx) => {
    ctx.fillStyle = '#1c1917';
    ctx.font = '700 30px "Noto Sans TC", sans-serif';
    const lines = wrapText(ctx, `${idx + 1}. ${sin}`, rw - 116);
    lines.forEach((line) => {
      ctx.fillText(line, rx + 56, cursorY);
      cursorY += 42;
    });
    cursorY += 18;
  });

  // Mini stat bar
  const statY = ry + 1055;
  drawRoundedRect(ctx, rx + 48, statY, rw - 96, 128, 16);
  ctx.fillStyle = '#efeae0';
  ctx.fill();

  const stats = [
    { label: '已收總額', val: `$${Math.round(totalCollected)}` },
    { label: '賣單費', val: `$${Math.round(receiptSaleFee)}` },
    { label: '和平值', val: `${Math.round(peace)}` },
    { label: '最高心寒', val: `${Math.round(maxChill)}%` },
  ];
  const colW = (rw - 96) / 4;
  ctx.textAlign = 'center';
  stats.forEach((st, i) => {
    const cx = rx + 48 + colW * i + colW / 2;
    ctx.fillStyle = '#78716c';
    ctx.font = '700 22px "Noto Sans TC", sans-serif';
    ctx.fillText(st.label, cx, statY + 46);
    ctx.fillStyle = '#1c1917';
    ctx.font = '800 30px "JetBrains Mono", monospace';
    ctx.fillText(st.val, cx, statY + 94);
  });

  // 7 suspect anime portrait avatars (cached unique loads)
  const avatarUrls = Array.from(new Set(ALL_OTHER_IDS.map((id) => CHARACTERS[id].avatarImg).filter(Boolean)));
  const loadedMap = {};
  await Promise.all(
    avatarUrls.map(async (u) => {
      loadedMap[u] = await loadImage(u);
    })
  );

  const avY = ry + 1252;
  const avR = 34;
  const spacing = 62;
  const startX = W / 2 - ((ALL_OTHER_IDS.length - 1) * spacing) / 2;

  ctx.textAlign = 'center';
  ctx.fillStyle = '#78716c';
  ctx.font = '800 18px "Noto Sans TC", sans-serif';
  ctx.fillText('今夜 7 位找數疑犯', W / 2, ry + 1206);

  ALL_OTHER_IDS.forEach((cid, i) => {
    const ch = CHARACTERS[cid];
    const cx = startX + i * spacing;
    const im = loadedMap[ch.avatarImg];
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, avY, avR, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = ch.bg || '#1e293b';
    ctx.fill();
    ctx.clip();
    if (im && ch.cropBox) {
      const [bx, by, bw, bh] = ch.cropBox;
      ctx.drawImage(
        im,
        im.width * bx,
        im.height * by,
        im.width * bw,
        im.height * bh,
        cx - avR,
        avY - avR,
        avR * 2,
        avR * 2
      );
    }
    ctx.restore();
    ctx.strokeStyle = '#faf7f0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, avY, avR, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Faux thermal barcode
  const bcY = ry + 1300;
  let bx = rx + 110;
  ctx.fillStyle = '#1c1917';
  for (let i = 0; i < 64; i += 1) {
    const w = (i * 7 + chiliOilCount * 3) % 4 === 0 ? 8 : (i % 3 === 0 ? 4 : 2);
    ctx.fillRect(bx, bcY, w, 32);
    bx += w + ((i * 3) % 5) + 3;
    if (bx > rx + rw - 110) break;
  }

  // Footer watermark
  ctx.textAlign = 'center';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 26px "Noto Sans TC", sans-serif';
  ctx.fillText('截圖挑戰你班偽閨蜜 · SplitEasy 地獄修羅場', W / 2, 1790);

  return canvas.toDataURL('image/png');
}

export async function downloadBattleCardPng(params) {
  const dataUrl = await generateBattleCardDataUrl(params);
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `hell-aa-8000-${params.ending.id}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return dataUrl;
}
