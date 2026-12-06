// Icon SVG tự vẽ (không dùng ảnh ngoài).
export const Coin = ({ s = 22 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#f6c234" stroke="#c98d12" strokeWidth="2" /><circle cx="12" cy="12" r="6" fill="none" stroke="#e0a91f" strokeWidth="1.6" /><path d="M12 8.5l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z" fill="#fff3b0" /></svg>
);
export const Drop = ({ s = 22 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M12 2C9 7 5 10.5 5 15a7 7 0 0014 0c0-4.5-4-8-7-13z" fill="#4fb3f0" stroke="#1f7fc0" strokeWidth="1.8" /><ellipse cx="9.5" cy="14" rx="1.5" ry="2.5" fill="#bfe6ff" /></svg>
);
export const Seed = ({ s = 22, color = '#b07a3f' }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M4 20c0-8 6-14 16-16-1 10-7 16-16 16z" fill="#8bcf55" stroke="#3f7d2a" strokeWidth="1.6" /><ellipse cx="9" cy="15" rx="3" ry="4" fill={color} stroke="#6b4529" strokeWidth="1.4" /></svg>
);
export const Flame = ({ s = 22 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-6 1-9z" fill="#ff8a3d" stroke="#d4561a" strokeWidth="1.6" /><path d="M12 13c1 1.5 2.5 2.5 2.5 4.5a2.5 2.5 0 01-5 0c0-1.5 1.5-2.5 2.5-4.5z" fill="#ffd95a" /></svg>
);
export const Basket = ({ s = 22 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M3 10h18l-2 10H5L3 10z" fill="#c98a4b" stroke="#6b4529" strokeWidth="1.6" /><path d="M7 10l4-6M17 10l-4-6" stroke="#6b4529" strokeWidth="1.8" strokeLinecap="round" /><path d="M6 14h12M7 17h10" stroke="#8a5a2e" strokeWidth="1.2" /></svg>
);
export const Gear = ({ s = 24 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M12 8.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7z" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M19.4 13a7.6 7.6 0 000-2l2-1.5-2-3.4-2.3.9a7.5 7.5 0 00-1.7-1L15 3h-4l-.4 2.5a7.5 7.5 0 00-1.7 1l-2.3-.9-2 3.4L6.6 11a7.6 7.6 0 000 2l-2 1.5 2 3.4 2.3-.9a7.5 7.5 0 001.7 1L11 21h4l.4-2.5a7.5 7.5 0 001.7-1l2.3.9 2-3.4-2-1.5z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
);
export const Mic = ({ s = 34 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><rect x="8.5" y="2" width="7" height="12" rx="3.5" fill="currentColor" /><path d="M5 11a7 7 0 0014 0M12 18v4M8.5 22h7" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
);
export const Speaker = ({ s = 28 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" /><path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
);
export const Close = ({ s = 22 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg>
);
