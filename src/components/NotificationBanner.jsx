import React from 'react';
import { MessageCircle } from 'lucide-react';
import { CharacterAvatar } from './CharacterAvatar';
import { getChatSenderAvatarId } from '../data/characters';

export default function NotificationBanner({ notification, yoyoRevealed = false, onTap, onDismiss }) {
  if (!notification) return null;
  const avatarId = notification.senderId || getChatSenderAvatarId(notification.chatId);

  return (
    <button
      id="whatsapp-toast-banner"
      type="button"
      onClick={() => onTap(notification.chatId)}
      className="anim-toast-drop absolute top-[94px] left-3 right-3 z-[80] flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-[#1f2c34]/95 backdrop-blur-md border border-white/15 shadow-[0_14px_34px_rgba(0,0,0,0.65)] text-left cursor-pointer active:scale-[0.98] transition"
    >
      <div className="relative shrink-0">
        <CharacterAvatar charId={avatarId} size={38} yoyoRevealed={yoyoRevealed} />
        <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#00a884] border border-[#1f2c34] flex items-center justify-center shadow">
          <MessageCircle className="w-2.5 h-2.5 text-white fill-white/25" />
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-bold text-white truncate">{notification.title}</span>
          <span className="text-[10px] text-emerald-400 font-semibold shrink-0">而家</span>
        </div>
        <p className="text-[11.5px] text-slate-300 truncate mt-0.5">{notification.body}</p>
      </div>
      <span
        onClick={(e) => {
          e.stopPropagation();
          onDismiss();
        }}
        className="text-[11px] text-slate-400 px-1.5 py-1 hover:text-white"
      >
        ✕
      </span>
    </button>
  );
}
