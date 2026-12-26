// Compact inline illustrations keep the study screen usable offline.
export function City() {
  return <svg viewBox="0 0 410 270" className="city" aria-hidden="true" fill="none">
    <defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stopColor="#ffe7b9"/><stop offset="1" stopColor="#ffac91"/></linearGradient>
      <linearGradient id="water" x2="0" y2="1"><stop stopColor="#ada8f6"/><stop offset="1" stopColor="#d3d6ff"/></linearGradient>
      <pattern id="bricks" patternUnits="userSpaceOnUse" width="10" height="16">
        <path d="M2 15V5q3-7 6 0v10" fill="#6355c0"/><path d="M3 14V6q2-5 4 0v8" fill="#ffdd95"/>
      </pattern>
      <g id="spire"><path fill="#5549a7" d="M0 36V15L4 0l4 15v21"/><path stroke="#b494ea" strokeWidth="2" d="M3 17v14"/></g>
    </defs>
    <circle cx="236" cy="148" r="102" fill="url(#sky)"/>
    <g fill="#fff" opacity=".85"><path d="M43 130q1-8 15-8 10-23 32-9 18-7 23 8 18-1 20 9M133 59q5-11 21-9 12-27 32-6 15-4 19 9 10-2 15 6M324 85q4-12 20-9 15-27 30-5 13-3 18 9h18v5"/></g>
    <path d="M36 210h374v60H10" fill="url(#water)"/>
    <path d="M13 210h8v-34h10v12h18v-23h18v-12h10v38h14v-25h19v10h26v-28h18v23h12v-13h27v-32h9v17h12v-6h13v20h93v-27h26v10h12v-38l12-24 6 58h8v-32h26v106" fill="#b2adea"/>
    <g stroke="#776bc7"><circle cx="124" cy="152" r="47" strokeWidth="3"/><circle cx="124" cy="152" r="43"/>
      {Array.from({length:16},(_,i)=><g key={i} transform={`rotate(${i*22.5} 124 152)`}><path d="M124 152v-46"/><rect x="118" y="101" width="12" height="7" rx="3.5" fill="#7166c3"/></g>)}
      <path d="M97 215l27-63 24 63" strokeWidth="5"/><circle cx="124" cy="152" r="6" fill="#564d9c"/>
    </g>
    <path fill="#8977d3" d="M170 191v-27h20v-11h54v6h56v-10h110v57H170z"/>
    <path fill="url(#bricks)" d="M191 161h219v40H191z"/>
    {[184,213,225,310,322,348,374,388,400].map(x=><use key={x} href="#spire" x={x} y="131"/>)}
    <path d="M248 201V87h42v114" fill="#e5a26c"/>
    <path fill="#c37e66" d="M276 91h14v110h-14z"/>
    <path d="M246 81h46L279 58l-10-44-9 44z" fill="#463d8d"/>
    <path d="M268 26v50h-17l11-19z" fill="#7565c7"/>
    <path d="M269 6v18m-10 31h20m-24 8h28" stroke="#483a89" strokeWidth="3"/>
    <path d="M244 78h49v49h-49z" fill="#524590"/>
    <path d="M247 81h43v42h-43z" fill="#fac580"/>
    <circle cx="268.5" cy="102" r="17" fill="#fff7d8" stroke="#54458a" strokeWidth="3"/>
    <path stroke="#54458a" strokeWidth="3" strokeLinecap="round" d="M269 90v12l8 4"/>
    <path d="M245 132h48m-48 46h48m-48 6h48" stroke="#5c4c97" strokeWidth="4"/>
    {[252,260,268,276,284].map(x=><path key={x} d={`M${x} 138v34`} stroke="#77558a" strokeWidth="4"/>)}
    <path fill="#524694" fillRule="evenodd" d="M34 206h376v37h-10c-1-33-74-33-76 0h-15c-3-33-78-33-79 0h-13c-3-33-73-33-75 0h-14c-1-33-65-33-65 0H34Z"/>
    <path stroke="#7261c1" strokeWidth="6" d="M34 205h376"/>
    <path stroke="#f5eeff" strokeWidth="3" strokeLinecap="round" d="M151 237h34m60-7h32m-19 8h39m56 9h56m-310-2h35m63 5h43m-30 8h56m29-9h24"/>
    <g transform="translate(163 166)">
      <rect width="69" height="35" rx="6" fill="#f45d55"/><rect width="57" height="9" x="6" y="5" fill="#463b81"/><path d="M5 17h58" stroke="#ffe6ce" strokeWidth="3"/>
      <rect x="5" y="21" width="45" height="9" fill="#493e84"/><path d="M55 22h8v12h-8z" fill="#fff3c9"/>
      {[15,26,37,48].map(x=><path key={x} stroke="#f45d55" strokeWidth="2" d={`M${x} 4v28`}/>)}
      {[14, 50].map(x=><circle key={x} cx={x} cy="35" r="5" fill="#3e3367"/>)}
    </g>
    <path d="M335 270q-10-20 19-29 0-17 23-17-2-25 16-30-16-11-9-24 2-11 19-10l7-16v126M40 270q-4-24 14-29 2-20 21-26-12-23 9-34 12-4 16 13 21-1 19 21 16 3 16 19 27-2 26 21 22-1 28 15" fill="#7263c7"/>
    <path d="M0 270v-37q6-21 29-10 0-17 21-16 20 2 16 24 29-9 32 17 23-3 30 22m245 0q-2-16 18-24-11-26 19-32v56" fill="#5047a5"/>
    <path stroke="#51468f" strokeWidth="2.6" strokeLinecap="round" d="M202 90q7 0 9 5 2-6 9-7m96-43q6-1 10 4 1-6 8-9m-4 26q6-1 10 3 3-6 8-7"/>
    <path stroke="#8178d6" strokeDasharray="3 6" strokeWidth="2" d="M48 74q48-2 53-28t-18-19q-17 6-4 18t62-18"/>
    <path fill="#6659c8" d="m131 21 44-9-22 29-4-14z"/><path d="m149 27 26-15-21 19" fill="#f7f5ff"/>
  </svg>;
}

export function SkillArt({ index }) {
  const colors = [['#447fec','#a4d9ff'],['#e67349','#ffba82'],['#1d9988','#8de1c8'],['#8657d3','#d7bafa']][index];
  return <svg width="66" height="66" viewBox="0 0 64 64" fill={colors[1]} stroke={colors[0]} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <g transform={`rotate(${index%2?12:-10} 32 32)`}>
      {[
        <g key="h"><path d="M9 37v-6a23 23 0 0146 0v6" strokeWidth="7" fill="none"/><rect x="6" y="30" width="16" height="25" rx="7"/><rect x="42" y="30" width="16" height="25" rx="7"/><path stroke="#fff" d="M12 37v9m36-9v9"/></g>,
        <g key="m"><rect x="20" y="4" width="24" height="37" rx="12"/><path d="M13 30a19 19 0 0038 0M32 49v9m-10 0h20M21 19h7m-7 8h7m8-8h7m-7 8h7" fill="none" strokeWidth="4"/></g>,
        <g key="b"><path d="M5 13q15-3 27 5 12-8 27-5v39q-15-3-27 4-12-7-27-4Z"/><path d="M10 9q12-2 22 5 10-7 22-5v37q-10-2-22 5-12-7-22-5Z" fill="#fff"/><path d="M32 15v35M16 20l10 2m-10 6 10 2m12-8 10-2m-10 10 10-2"/></g>,
        <g key="w"><path fill="#fff" d="M10 9h35v46H10z"/><path d="M16 20h15m-15 8h11m-11 8h6"/><path d="m31 36 19-29q4-4 10 6L40 42l-13 7z"/><path d="m31 36 9 6M47 13l9 6"/></g>
      ][index]}
    </g>
  </svg>;
}
