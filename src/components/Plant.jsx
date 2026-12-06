// Cây trồng SVG qua 4 giai đoạn: 0 Hạt, 1 Mầm, 2 Đang lớn, 3 Thu hoạch.
const Leaf = ({ d, fill = '#6fb345' }) => <path d={d} fill={fill} stroke="#3f7d2a" strokeWidth="1.5" strokeLinejoin="round" />;

function Ready({ crop }) {
  if (crop === 'carrot')
    return (
      <g>
        <Leaf d="M50 62 C44 46 38 38 34 30 C44 34 50 44 50 62Z" />
        <Leaf d="M50 62 C50 44 52 34 52 22 C58 34 56 46 50 62Z" fill="#8bcf55" />
        <Leaf d="M50 62 C56 48 62 40 68 34 C66 46 58 54 50 62Z" />
        <path d="M38 62 Q50 58 62 62 L52 86 Q50 90 48 86Z" fill="#f28c28" stroke="#b85c0c" strokeWidth="1.8" />
        <path d="M43 68h7M46 75h6" stroke="#b85c0c" strokeWidth="1.4" strokeLinecap="round" />
      </g>
    );
  if (crop === 'tomato')
    return (
      <g>
        <path d="M50 80 V34" stroke="#3f7d2a" strokeWidth="3" />
        <Leaf d="M50 50 C38 50 30 42 28 34 C40 34 48 40 50 50Z" />
        <Leaf d="M50 42 C62 42 70 34 72 26 C60 26 52 32 50 42Z" fill="#8bcf55" />
        <Leaf d="M50 66 C62 66 70 60 74 52 C62 50 54 56 50 66Z" />
        {[[36, 58], [62, 44], [56, 70], [42, 40]].map(([x, y], i) => (
          <g key={i}><circle cx={x} cy={y} r="7.5" fill="#e5483b" stroke="#a82a1f" strokeWidth="1.5" /><circle cx={x - 2.5} cy={y - 2.5} r="1.8" fill="#ffb3a8" /><path d={`M${x - 3} ${y - 7} l3 2 3 -2`} stroke="#3f7d2a" strokeWidth="1.6" fill="none" /></g>
        ))}
      </g>
    );
  return (
    <g>
      <path d="M50 84 V30" stroke="#3f7d2a" strokeWidth="3.5" />
      <Leaf d="M50 66 C38 66 30 58 28 50 C40 50 48 56 50 66Z" />
      <Leaf d="M50 56 C62 56 70 48 72 40 C60 40 52 46 50 56Z" fill="#8bcf55" />
      <g>
        {Array.from({ length: 12 }).map((_, i) => (
          <ellipse key={i} cx="50" cy="16" rx="4.5" ry="9" fill="#f6c234" stroke="#c98d12" strokeWidth="1.2" transform={`rotate(${i * 30} 50 26)`} />
        ))}
        <circle cx="50" cy="26" r="8" fill="#7a4a1e" stroke="#4d2c0f" strokeWidth="1.5" />
      </g>
    </g>
  );
}

export default function Plant({ crop, stage }) {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
      {stage === 0 && (
        <g>
          <ellipse cx="50" cy="78" rx="16" ry="6" fill="#7a5134" />
          {[[44, 76], [52, 74], [56, 79]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="2.6" ry="1.8" fill="#e9c58f" />)}
        </g>
      )}
      {stage === 1 && (
        <g className="sway">
          <path d="M50 82 V64" stroke="#3f7d2a" strokeWidth="3" strokeLinecap="round" />
          <Leaf d="M50 66 C42 66 36 60 35 54 C43 54 49 58 50 66Z" />
          <Leaf d="M50 64 C58 64 64 58 66 52 C58 52 51 56 50 64Z" fill="#8bcf55" />
        </g>
      )}
      {stage === 2 && (
        <g className="sway">
          <path d="M50 84 V46" stroke="#3f7d2a" strokeWidth="3" strokeLinecap="round" />
          <Leaf d="M50 74 C40 74 32 68 30 60 C40 60 48 66 50 74Z" />
          <Leaf d="M50 66 C60 66 68 60 70 52 C60 52 52 58 50 66Z" fill="#8bcf55" />
          <Leaf d="M50 56 C42 56 36 50 35 44 C43 44 49 48 50 56Z" fill="#8bcf55" />
          <Leaf d="M50 50 C58 50 63 44 64 38 C57 38 51 42 50 50Z" />
        </g>
      )}
      {stage === 3 && (
        <g>
          <g className="sway"><Ready crop={crop} /></g>
          <path className="sparkle" d="M82 20 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z" fill="#fff6a8" />
          <path className="sparkle" style={{ animationDelay: '.6s' }} d="M18 34 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5z" fill="#fff6a8" />
        </g>
      )}
    </svg>
  );
}
