// Share utilities for the game link and 9:16 PNG battle report cards
import { generateBattleCardDataUrl } from './cardCanvas';

export const GAME_SHARE_URL = 'https://ugivemebackmymoneybro.vercel.app/';

async function copyTextToClipboard(text) {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to textarea fallback
  }

  try {
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.opacity = '0';
    el.style.pointerEvents = 'none';
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

function dataUrlToFile(dataUrl, filename) {
  const parts = dataUrl.split(',');
  const mimeMatch = parts[0].match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/png';
  const binary = atob(parts[1]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new File([bytes], filename, { type: mime });
}

export async function shareGameLink({
  title = '$8,000 地獄 AA 制：人緣王拆數修羅場',
  text = '銅鑼灣 VIP 房埋單 $8,000，全員扮醉走數！入嚟睇下你撐唔撐到收返卡數 🍲💸',
} = {}) {
  const fullText = `${text}\n${GAME_SHARE_URL}`;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      await navigator.share({ title, text: fullText });
      return { ok: true, method: 'share' };
    }
  } catch (err) {
    if (err?.name === 'AbortError') {
      return { ok: false, method: 'cancelled' };
    }
  }

  const copied = await copyTextToClipboard(fullText);
  return { ok: copied, method: copied ? 'clipboard' : 'failed' };
}

export async function shareBattleReport({ ending, netCost, cardParams }) {
  const title = `$8,000 地獄 AA 制｜結局${ending.code}《${ending.name}》`;
  const roundedCost = Math.round(netCost);
  const costLabel =
    roundedCost <= 0
      ? `倒賺 +$${Math.abs(roundedCost).toLocaleString()}`
      : `最終淨支出 $${roundedCost.toLocaleString()}`;
  const text = `我喺《$8,000 地獄 AA 制》打出結局${ending.code}《${ending.name}》（${ending.snarkyTitle}），${costLabel}！夠膽就入嚟挑戰你班偽閨蜜 👇`;
  const fullText = `${text}\n${GAME_SHARE_URL}`;

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      const dataUrl = await generateBattleCardDataUrl(cardParams);
      const file = dataUrlToFile(dataUrl, `hell-aa-8000-${ending.id}.png`);
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title,
          text: fullText,
        });
        return { ok: true, method: 'share_file' };
      }

      await navigator.share({ title, text: fullText });
      return { ok: true, method: 'share' };
    }
  } catch (err) {
    if (err?.name === 'AbortError') {
      return { ok: false, method: 'cancelled' };
    }
  }

  const copied = await copyTextToClipboard(fullText);
  return { ok: copied, method: copied ? 'clipboard' : 'failed' };
}
