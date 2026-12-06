// Phần cảnh nền: mây mưa (Nghe), NPC khách hàng (Bán hàng), chuồng trại, hàng rào.
export function RainCloud({ raining }) {
  return (
    <svg viewBox="0 0 120 90" className="w-full h-full overflow-visible">
      <g className="drift">
        <ellipse cx="60" cy="40" rx="44" ry="20" fill="#ffffff" />
        <circle cx="40" cy="32" r="18" fill="#ffffff" />
        <circle cx="68" cy="24" r="22" fill="#ffffff" />
        <circle cx="88" cy="36" r="14" fill="#ffffff" />
        <ellipse cx="60" cy="50" rx="44" ry="8" fill="#dbeefa" />
        <circle cx="50" cy="38" r="2.5" fill="#5a3a22" />
        <circle cx="70" cy="38" r="2.5" fill="#5a3a22" />
        <path d="M55 45 q5 4 10 0" stroke="#5a3a22" strokeWidth="2" fill="none" strokeLinecap="round" />
        <circle cx="45" cy="44" r="3" fill="#ffb7c5" opacity=".7" />
        <circle cx="75" cy="44" r="3" fill="#ffb7c5" opacity=".7" />
        {raining && [30, 50, 70, 90].map((x, i) => (
          <path key={x} className="drop" style={{ animationDelay: `${i * 0.18}s` }} d={`M${x} 58 q-3 6 0 8 q3 -2 0 -8z`} fill="#4fb3f0" />
        ))}
      </g>
    </svg>
  );
}

export function Farmer() {
  // NPC khách hàng – bà Rosie
  return (
    <svg viewBox="0 0 80 110" className="w-full h-full">
      <g className="bob">
        <ellipse cx="40" cy="106" rx="20" ry="4" fill="rgba(0,0,0,.15)" />
        <path d="M22 104 L26 66 Q40 58 54 66 L58 104Z" fill="#7cb7e8" stroke="#3d7ab0" strokeWidth="2" />
        <path d="M30 70 h20 v20 h-20z" fill="#fff7e6" stroke="#d9c39a" strokeWidth="1.5" />
        <circle cx="40" cy="44" r="17" fill="#ffd9b8" stroke="#c98d6b" strokeWidth="2" />
        <path d="M23 42 Q24 26 40 26 Q56 26 57 42 Q50 34 40 34 Q30 34 23 42Z" fill="#a45a2a" />
        <ellipse cx="40" cy="27" rx="27" ry="6" fill="#f3d27a" stroke="#c49a3a" strokeWidth="2" />
        <path d="M27 27 Q28 12 40 12 Q52 12 53 27Z" fill="#f3d27a" stroke="#c49a3a" strokeWidth="2" />
        <path d="M27 23 h26" stroke="#e5483b" strokeWidth="3" />
        <circle cx="34" cy="45" r="2.2" fill="#3b2416" />
        <circle cx="46" cy="45" r="2.2" fill="#3b2416" />
        <path d="M36 51 q4 3 8 0" stroke="#3b2416" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <circle cx="30" cy="50" r="3" fill="#ffaaa0" opacity=".7" />
        <circle cx="50" cy="50" r="3" fill="#ffaaa0" opacity=".7" />
      </g>
    </svg>
  );
}

export function Barn() {
  return (
    <svg viewBox="0 0 120 100" className="w-full h-full">
      <path d="M10 45 L60 10 L110 45Z" fill="#b8453a" stroke="#7a2a22" strokeWidth="3" strokeLinejoin="round" />
      <rect x="18" y="42" width="84" height="54" fill="#d9574a" stroke="#7a2a22" strokeWidth="3" />
      <rect x="44" y="58" width="32" height="38" fill="#fff7e6" stroke="#7a2a22" strokeWidth="3" />
      <path d="M44 58 L76 96 M76 58 L44 96" stroke="#d9574a" strokeWidth="4" />
      <circle cx="60" cy="32" r="7" fill="#fff7e6" stroke="#7a2a22" strokeWidth="2.5" />
    </svg>
  );
}

export function Fence() {
  return (
    <svg viewBox="0 0 400 40" preserveAspectRatio="none" className="w-full h-full">
      <rect x="0" y="12" width="400" height="6" fill="#e0b27a" />
      <rect x="0" y="26" width="400" height="6" fill="#e0b27a" />
      {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M${6 + i * 29} 40 V6 l6 -5 6 5 V40z`} fill="#f1c993" stroke="#b9854a" strokeWidth="1.5" />)}
    </svg>
  );
}

export function Sun() {
  return (
    <svg viewBox="0 0 60 60" className="w-full h-full">
      <g style={{ transformOrigin: '30px 30px', animation: 'spin 30s linear infinite' }}>
        {Array.from({ length: 8 }).map((_, i) => <rect key={i} x="28" y="2" width="4" height="9" rx="2" fill="#ffd95a" transform={`rotate(${i * 45} 30 30)`} />)}
      </g>
      <circle cx="30" cy="30" r="14" fill="#ffd95a" stroke="#f2b632" strokeWidth="2" />
    </svg>
  );
}
