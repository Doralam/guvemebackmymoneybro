// Renders a crisp 1080 x 1920 (9:16) dark-luxury + oil-stained receipt battle card PNG
// Uses the cropped pure anime illustration (ending.artImage) — zero fake baked-in buttons!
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

function drawImageCover(ctx, img, x, y, w, h) {
  const ir = img.width / img.height;
  const br = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;
  if (ir > br) {
    sw = img.height * br;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / br;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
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

  // Deep midnight luxury backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#070f1d');
  bg.addColorStop(0.45, '#0b141a');
  bg.addColorStop(1, '#04070f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle ending-colored glow behind hero artwork
  const glow = ctx.createRadialGradient(W / 2, 560, 80, W / 2, 560, 620);
  glow.addColorStop(0, `${ending.color}55`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, 1200);

  // Load ending artwork + 7 unique suspect avatar images in parallel
  const avatarUrls = Array.from(new Set(ALL_OTHER_IDS.map((id) => CHARACTERS[id].avatarImg).filter(Boolean)));
  const uniqueUrls = Array.from(new Set([...avatarUrls, ending.artImage].filter(Boolean)));
  const loadedMap = {};
  await Promise.all(
    uniqueUrls.map(async (u) => {
      loadedMap[u] = await loadImage(u);
    })
  );

  // ===== TOP HEADER (y: 55..295) =====
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 26px "Inter", "Noto Sans TC", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('02:15 · 滾得奢 VIP', 72, 82);
  ctx.textAlign = 'right';
  ctx.fillText('5G · ⚡ 5%', W - 72, 82);

  ctx.textAlign = 'center';
  ctx.fillStyle = ending.color;
  ctx.font = '800 30px "Inter", "Noto Sans TC", sans-serif';
  ctx.fillText(`結局 ${ending.code} · 已收集 ${unlockedCount} / 6`, W / 2, 146);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 56px "Noto Sans TC", sans-serif';
  ctx.fillText(`《${ending.name}》`, W / 2, 214);

  // Glowing snarky title badge
  ctx.font = '800 30px "Noto Sans TC", sans-serif';
  const titleW = Math.min(900, ctx.measureText(ending.snarkyTitle).width + 64);
  drawRoundedRect(ctx, W / 2 - titleW / 2, 238, titleW, 52, 26);
  ctx.fillStyle = `${ending.color}28`;
  ctx.fill();
  ctx.strokeStyle = `${ending.color}bb`;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fef3c7';
  ctx.fillText(ending.snarkyTitle, W / 2, 275);

  // ===== CENTER HERO ANIME ILLUSTRATION (x: 68, y: 318, w: 944, h: 630) =====
  const ax = 68;
  const ay = 318;
  const aw = 944;
  const ah = 630;

  ctx.save();
  drawRoundedRect(ctx, ax, ay, aw, ah, 28);
  ctx.clip();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(ax, ay, aw, ah);
  const heroImg = loadedMap[ending.artImage];
  if (heroImg) {
    drawImageCover(ctx, heroImg, ax, ay, aw, ah);
  }
  // Subtle bottom gradient vignette so edge merges luxuriously
  const vig = ctx.createLinearGradient(0, ay + ah - 130, 0, ay + ah);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(ax, ay, aw, ah);
  ctx.restore();

  drawRoundedRect(ctx, ax, ay, aw, ah, 28);
  ctx.strokeStyle = `${ending.color}cc`;
  ctx.lineWidth = 5;
  ctx.stroke();

  // ===== THERMAL RECEIPT / REAL DYNAMIC STATS PANEL (x: 68, y: 974, w: 944, h: 800) =====
  const rx = 68;
  const ry = 974;
  const rw = 944;
  const rh = 800;

  ctx.fillStyle = '#faf7f0';
  ctx.fillRect(rx, ry, rw, rh);
  drawJaggedEdge(ctx, rx, ry, rw, 30, 18, true);
  drawJaggedEdge(ctx, rx, ry + rh, rw, 30, 18, false);

  // Satay chili oil splatters scaled to chiliOilCount
  const stains = [
    { x: rx + 120, y: ry + 180, r: 75, alpha: 0.12 },
    { x: rx + rw - 110, y: ry + 560, r: 90, alpha: 0.14 },
  ];
  if (chiliOilCount >= 1) {
    stains.push({ x: rx + rw - 150, y: ry + 150, r: 120, alpha: 0.28 });
    stains.push({ x: rx + 210, y: ry + 480, r: 85, alpha: 0.2 });
  }
  if (chiliOilCount >= 2) {
    stains.push({ x: rx + rw / 2, y: ry + 320, r: 190, alpha: 0.3 });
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

  // Net cost headline
  const deltaFromFair = 1000 - netCost;
  const isGain = deltaFromFair >= 0;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#57534e';
  ctx.font = '800 24px "Noto Sans TC", sans-serif';
  ctx.fillText('最終淨支出 vs 公平價 ($1,000)', W / 2, ry + 56);

  ctx.fillStyle = isGain ? '#059669' : '#dc2626';
  ctx.font = '900 84px "JetBrains Mono", monospace';
  ctx.fillText(`$${Math.round(netCost).toLocaleString()}`, W / 2, ry + 140);

  ctx.font = '800 28px "Noto Sans TC", sans-serif';
  ctx.fillText(
    isGain
      ? netCost <= 0
        ? `🔥 倒賺 +$${Math.abs(Math.round(netCost)).toLocaleString()}！頂級精算`
        : `✅ 比公平價慳咗 $${Math.round(deltaFromFair).toLocaleString()}`
      : `💀 比公平價硬蝕 -$${Math.abs(Math.round(deltaFromFair)).toLocaleString()}`,
    W / 2,
    ry + 186
  );

  // 4-metric bar
  const statY = ry + 214;
  drawRoundedRect(ctx, rx + 40, statY, rw - 80, 96, 16);
  ctx.fillStyle = '#efeae0';
  ctx.fill();

  const stats = [
    { label: '已收總額', val: `$${Math.round(totalCollected)}` },
    { label: '賣單費', val: `$${Math.round(receiptSaleFee)}` },
    { label: '和平值', val: `${Math.round(peace)}` },
    { label: '最高心寒', val: `${Math.round(maxChill)}%` },
  ];
  const colW = (rw - 80) / 4;
  stats.forEach((st, i) => {
    const cx = rx + 40 + colW * i + colW / 2;
    ctx.fillStyle = '#78716c';
    ctx.font = '700 20px "Noto Sans TC", sans-serif';
    ctx.fillText(st.label, cx, statY + 34);
    ctx.fillStyle = '#1c1917';
    ctx.font = '800 28px "JetBrains Mono", monospace';
    ctx.fillText(st.val, cx, statY + 74);
  });

  // Ending signature quote
  if (ending.quote) {
    ctx.fillStyle = '#1c1917';
    ctx.font = '900 26px "Noto Sans TC", sans-serif';
    const qLines = wrapText(ctx, ending.quote, rw - 96);
    let qy = ry + 356;
    qLines.slice(0, 2).forEach((line) => {
      ctx.fillText(line, W / 2, qy);
      qy += 34;
    });
  }

  // Dashed divider
  ctx.strokeStyle = '#a8a29e';
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 10]);
  ctx.beginPath();
  ctx.moveTo(rx + 40, ry + 412);
  ctx.lineTo(rx + rw - 40, ry + 412);
  ctx.stroke();
  ctx.setLineDash([]);

  // 3 Butterfly Effect Sins
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9a3412';
  ctx.font = '900 24px "Noto Sans TC", sans-serif';
  ctx.fillText('本局蝴蝶效應罪狀 / 戰績', rx + 48, ry + 454);

  let cursorY = ry + 494;
  sins.slice(0, 3).forEach((sin, idx) => {
    ctx.fillStyle = '#1c1917';
    ctx.font = '700 23px "Noto Sans TC", sans-serif';
    const lines = wrapText(ctx, `${idx + 1}. ${sin}`, rw - 96);
    lines.slice(0, 2).forEach((line) => {
      ctx.fillText(line, rx + 48, cursorY);
      cursorY += 32;
    });
    cursorY += 10;
  });

  // 7 suspect circular anime portraits
  const avY = ry + 706;
  const avR = 32;
  const spacing = 64;
  const startX = W / 2 - ((ALL_OTHER_IDS.length - 1) * spacing) / 2;

  ctx.textAlign = 'center';
  ctx.fillStyle = '#78716c';
  ctx.font = '800 18px "Noto Sans TC", sans-serif';
  ctx.fillText('今夜 7 位找數疑犯', W / 2, ry + 662);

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
  const bcY = ry + 754;
  let bx = rx + 110;
  ctx.fillStyle = '#1c1917';
  for (let i = 0; i < 64; i += 1) {
    const w = (i * 7 + chiliOilCount * 3) % 4 === 0 ? 8 : i % 3 === 0 ? 4 : 2;
    ctx.fillRect(bx, bcY, w, 24);
    bx += w + ((i * 3) % 5) + 3;
    if (bx > rx + rw - 110) break;
  }

  // Footer watermark
  ctx.textAlign = 'center';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 24px "Noto Sans TC", sans-serif';
  ctx.fillText('ugivemebackmymoneybro.vercel.app · $8,000 地獄 AA 制', W / 2, 1842);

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
