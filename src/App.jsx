import { useCallback, useEffect, useRef, useState } from 'react';
import { LESSONS, VOCAB } from './data/lessons.js';
import { load, save, defaultState, rollDay, todayKey, QUEST_GOALS } from './lib/storage.js';
import { sfx, unlockAudio, setSfxEnabled } from './lib/sfx.js';
import { CROPS, STAGE_NAMES, REWARDS } from './lib/game.js';
import { Sprite, SPRITES, CROP_SPRITE, STAGE_SPRITE, Sign } from './components/Pixel.jsx';
import { Ground, NoticeBoard, SeedStall, Well, Diner, Decor, pos } from './components/Village.jsx';
import WordCard from './components/WordCard.jsx';
import VocabSheet from './components/VocabSheet.jsx';
import { Coin, Drop, Seed, Flame, Basket, Gear } from './components/Icons.jsx';

// Vị trí trên bản đồ (đơn vị 100 x 150)
const PLOT_X = [37, 57, 77];
const PLOT_Y = [10, 31, 52];
const PLOT_W = 18;
const PLOT_H = 19;
const SPOTS = { home: [24, 78], well: [17, 63], stall: [20, 42], board: [19, 14], diner: [46, 116] };
import ListeningModal from './components/ListeningModal.jsx';
import ShadowingModal from './components/ShadowingModal.jsx';
import ReflexModal from './components/ReflexModal.jsx';
import SeedSheet from './components/SeedSheet.jsx';
import SettingsSheet from './components/SettingsSheet.jsx';

const yesterdayKey = () => { const d = new Date(); d.setDate(d.getDate() - 1); return todayKey(d); };

export default function App() {
  const [state, setState] = useState(load);
  const [modal, setModal] = useState(null);
  const [fx, setFx] = useState([]);
  const [toast, setToast] = useState('');
  const [watering, setWatering] = useState(-1);
  const [pulseCloud, setPulseCloud] = useState(false);
  const [avatar, setAvatar] = useState({ x: SPOTS.home[0], y: SPOTS.home[1], flip: false, walking: false });
  const walkTimer = useRef(null);
  const lastTap = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
  const toastTimer = useRef(null);

  // Lưu mỗi khi state đổi
  useEffect(() => { save(state); setSfxEnabled(state.settings.sound); }, [state]);

  // Sang ngày mới khi app quay lại foreground
  useEffect(() => {
    const onVis = () => { if (document.visibilityState === 'visible') setState((s) => rollDay(s)); };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // iOS: mở khóa AudioContext + speechSynthesis ở lần chạm đầu tiên; ghi nhớ vị trí chạm cho hiệu ứng
  useEffect(() => {
    let unlocked = false;
    const onDown = (e) => {
      lastTap.current = { x: e.clientX, y: e.clientY };
      if (unlocked) return;
      unlocked = true;
      unlockAudio();
      try {
        const u = new SpeechSynthesisUtterance(' ');
        u.volume = 0;
        window.speechSynthesis?.speak(u);
      } catch { /* ignore */ }
    };
    window.addEventListener('pointerdown', onDown, { capture: true });
    return () => window.removeEventListener('pointerdown', onDown, { capture: true });
  }, []);

  const showToast = (t) => {
    setToast(t);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2600);
  };

  // Nhân vật đi tới vị trí rồi mới thực hiện hành động
  const walkTo = ([x, y], then) => {
    setAvatar((a) => {
      const dist = Math.hypot(x - a.x, y - a.y);
      const ms = Math.min(650, Math.max(160, dist * 9));
      clearTimeout(walkTimer.current);
      walkTimer.current = setTimeout(() => { setAvatar((b) => ({ ...b, walking: false })); then?.(); }, ms);
      return { x, y, flip: x < a.x, walking: true, ms };
    });
  };

  const popFx = useCallback((items, at) => {
    const base = at || lastTap.current;
    const batch = items.map((it, i) => ({ ...it, id: Math.random(), x: base.x + (i - (items.length - 1) / 2) * 56, y: base.y - 10 }));
    setFx((f) => [...f, ...batch]);
    setTimeout(() => setFx((f) => f.filter((x) => !batch.includes(x))), 1400);
  }, []);

  const lesson = LESSONS[state.lessonIndex % LESSONS.length];
  const cursor = state.quest.cursor;
  const listenItem = lesson.listening[cursor.listening % lesson.listening.length];
  const shadowItem = lesson.shadowing[cursor.shadowing % lesson.shadowing.length];
  const reflexItem = lesson.reflex[cursor.reflex % lesson.reflex.length];
  const lang = state.settings.accent;
  const rate = state.settings.rate;
  const forceTyping = state.settings.inputMode === 'typing';
  const setRate = (r) => setState((s) => ({ ...s, settings: { ...s.settings, rate: r } }));

  const bumpQuest = (s, kind) => ({
    ...s,
    quest: { ...s.quest, [kind]: s.quest[kind] + 1, cursor: { ...s.quest.cursor, [kind]: s.quest.cursor[kind] + 1 } },
    stats: { ...s.stats, [kind]: s.stats[kind] + 1 },
  });

  // ---------- Hành động nông trại ----------
  const tapPlot = (i) => {
    sfx('tap');
    walkTo([PLOT_X[i % 3] + PLOT_W / 2 - 3, PLOT_Y[Math.floor(i / 3)] + PLOT_H - 6], () => actPlot(i));
  };
  const actPlot = (i) => {
    const p = state.plots[i];
    if (!p) { setModal({ type: 'seed', mode: 'plant', plot: i }); return; }
    if (p.stage < 3) {
      if (state.water <= 0) {
        showToast('Hết nước! Ra Giếng để luyện nghe & lấy nước 💧');
        setPulseCloud(true); setTimeout(() => setPulseCloud(false), 2400);
        sfx('fail');
        return;
      }
      setState((s) => {
        const plots = [...s.plots];
        plots[i] = { ...plots[i], stage: plots[i].stage + 1 };
        return { ...s, water: s.water - 1, plots };
      });
      setWatering(i); setTimeout(() => setWatering(-1), 900);
      sfx('water'); setTimeout(() => sfx('grow'), 500);
      popFx([{ kind: 'text', text: STAGE_NAMES[p.stage + 1] }]);
      return;
    }
    setModal({ type: 'shadow', plot: i });
  };

  const plant = (crop) => {
    const i = modal.plot;
    setState((s) => {
      const plots = [...s.plots];
      plots[i] = { crop, stage: 0 };
      return { ...s, plots, seeds: { ...s.seeds, [crop]: s.seeds[crop] - 1 } };
    });
    sfx('plant');
    setModal(null);
    showToast('Đã gieo hạt! Chạm vào ô đất để tưới nước 💧');
  };

  const buy = (crop) => {
    if (!crop) { setModal({ type: 'seed', mode: 'shop' }); return; }
    const price = CROPS[crop].seedPrice;
    if (state.gold < price) return;
    setState((s) => ({ ...s, gold: s.gold - price, seeds: { ...s.seeds, [crop]: (s.seeds[crop] || 0) + 1 } }));
    sfx('coin');
    popFx([{ kind: 'seed', n: 1 }]);
  };

  const onListenReward = (water) => {
    setState((s) => ({
      ...s,
      water: s.water + water,
      quest: { ...s.quest, listening: s.quest.listening + 1 },
      stats: { ...s.stats, listening: s.stats.listening + 1 },
    }));
    popFx([{ kind: 'water', n: water }], { x: window.innerWidth / 2, y: window.innerHeight * 0.45 });
  };
  const nextListen = () => {
    setState((s) => ({ ...s, quest: { ...s.quest, cursor: { ...s.quest.cursor, listening: s.quest.cursor.listening + 1 } } }));
    setModal({ type: 'listen', key: Math.random() });
  };

  const onShadowPass = (score) => {
    const i = modal.plot;
    const crop = state.plots[i]?.crop;
    const bonus = score >= 0.9 ? REWARDS.shadowBonusGold : 0;
    const dayWords = VOCAB[state.lessonIndex % VOCAB.length];
    const have = new Set(state.vocab.map((v) => v.w));
    const fresh = dayWords.find((w) => !have.has(w.w));
    const word = fresh || dayWords[state.stats.shadowing % dayWords.length];
    setState((s) => {
      const plots = [...s.plots];
      plots[i] = null;
      const n = bumpQuest(s, 'shadowing');
      return {
        ...n, plots, gold: s.gold + bonus,
        crops: { ...s.crops, [crop]: s.crops[crop] + 1 },
        stats: { ...n.stats, bestScore: Math.max(s.stats.bestScore, score) },
        vocab: fresh ? [...s.vocab, { ...fresh, date: todayKey() }] : s.vocab,
      };
    });
    sfx('coin');
    const el = document.getElementById(`plot-${i}`)?.getBoundingClientRect();
    const at = el ? { x: el.left + el.width / 2, y: el.top + el.height / 3 } : undefined;
    popFx([{ kind: 'crop', crop }, ...(bonus ? [{ kind: 'gold', n: bonus }] : [])], at);
    setModal({ type: 'word', word, crop, isNew: !!fresh });
  };

  const bestCrop = Object.keys(CROPS).filter((c) => state.crops[c] > 0).sort((a, b) => CROPS[b].sellPrice - CROPS[a].sellPrice)[0];

  const onReflexDone = ({ gold, sold }) => {
    setState((s) => {
      const n = bumpQuest(s, 'reflex');
      return { ...n, gold: s.gold + gold, crops: sold ? { ...s.crops, [sold]: s.crops[sold] - 1 } : s.crops };
    });
    setModal(null);
    popFx([{ kind: 'gold', n: gold }], { x: 70, y: window.innerHeight * 0.45 });
  };

  // ---------- Daily Quest ----------
  const q = state.quest;
  const questParts = [
    { k: 'listening', label: 'Nghe', goal: QUEST_GOALS.listening },
    { k: 'shadowing', label: 'Shadow', goal: QUEST_GOALS.shadowing },
    { k: 'reflex', label: 'Phản xạ', goal: QUEST_GOALS.reflex },
  ];
  const questDone = questParts.reduce((a, p) => a + Math.min(q[p.k], p.goal), 0);
  const questTotal = questParts.reduce((a, p) => a + p.goal, 0);
  const questComplete = questDone >= questTotal;

  const claimQuest = () => {
    if (!questComplete || q.claimed) return;
    setState((s) => {
      const today = todayKey();
      const streak = s.lastQuestDate === yesterdayKey() ? s.streak + 1 : s.lastQuestDate === today ? s.streak : 1;
      const bonusCrop = Object.keys(CROPS)[Math.min(2, Math.floor(streak / 3))];
      return {
        ...s,
        gold: s.gold + REWARDS.questBonusGold,
        seeds: { ...s.seeds, [bonusCrop]: s.seeds[bonusCrop] + REWARDS.questBonusSeeds },
        streak,
        lastQuestDate: today,
        quest: { ...s.quest, claimed: true },
      };
    });
    sfx('success');
    popFx([{ kind: 'gold', n: REWARDS.questBonusGold }, { kind: 'seed', n: REWARDS.questBonusSeeds }, { kind: 'streak' }], { x: window.innerWidth / 2, y: 150 });
    showToast('Hoàn thành Daily Quest! Ngày mai sẽ mở bài học mới 🎉');
  };

  // Gợi ý bước tiếp theo
  const hint = (() => {
    if (questComplete && !q.claimed) return 'Daily Quest đã xong – bấm Nhận thưởng!';
    const hasReady = state.plots.some((p) => p?.stage === 3);
    const hasGrowing = state.plots.some((p) => p && p.stage < 3);
    const empty = state.plots.some((p) => !p);
    const seedsLeft = Object.values(state.seeds).some((n) => n > 0);
    if (hasReady) return 'Cây đã chín ✨ – chạm vào để luyện nói & thu hoạch';
    if (bestCrop && q.reflex < QUEST_GOALS.reflex) return 'Có nông sản – mang tới Quán bà Rosie để bán';
    if (hasGrowing && state.water > 0) return 'Chạm ô đất đang trồng để tưới nước 💧';
    if (hasGrowing) return 'Hết nước – ra Giếng luyện nghe để lấy nước';
    if (empty && seedsLeft) return 'Chạm ô đất trống để gieo hạt 🌱';
    if (!seedsLeft) return 'Hết hạt – ghé Shop hạt mua thêm';
    return 'Ra Giếng để luyện nghe';
  })();

  const FxIcon = ({ f }) => {
    if (f.kind === 'water') return <span className="flex items-center gap-1">+{f.n} <Drop s={26} /></span>;
    if (f.kind === 'gold') return <span className="flex items-center gap-1">+{f.n} <Coin s={26} /></span>;
    if (f.kind === 'seed') return <span className="flex items-center gap-1">+{f.n} <Seed s={26} /></span>;
    if (f.kind === 'streak') return <span className="flex items-center gap-1">+1 <Flame s={26} /></span>;
    if (f.kind === 'crop') return <span className="flex items-center gap-1">+1 <Sprite rows={CROP_SPRITE[f.crop]} className="h-9 w-9" /></span>;
    return <span>{f.text}</span>;
  };

  const cropTotal = Object.values(state.crops).reduce((a, b) => a + b, 0);
  const seedTotal = Object.values(state.seeds).reduce((a, b) => a + b, 0);

  return (
    <div className="no-select relative mx-auto flex h-[100dvh] max-w-md flex-col overflow-hidden bg-[#6cbf3f]">
      {/* HUD */}
      <header className="pt-safe z-10 px-3">
        <div className="flex items-center gap-2">
          {[
            [<Coin key="c" />, state.gold],
            [<Drop key="d" />, state.water],
            [<Seed key="s" />, seedTotal],
            [<Basket key="b" />, cropTotal],
            [<Flame key="f" />, state.streak],
          ].map(([icon, v], i) => (
            <div key={i} className="flex h-10 flex-1 items-center justify-center gap-1 rounded-full bg-cream/90 font-extrabold shadow">
              {icon}<span key={v} className="pop">{v}</span>
            </div>
          ))}
          <button aria-label="Cài đặt" onClick={() => setModal({ type: 'settings' })} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cream/90 shadow active:scale-90">
            <Gear />
          </button>
        </div>

        {/* Daily Quest */}
        <div className="mt-2 rounded-2xl bg-cream/90 p-2 shadow">
          <div className="flex items-center justify-between text-xs font-bold">
            <span>Ngày {(state.lessonIndex % LESSONS.length) + 1} · {lesson.topicVi}</span>
            <span>Daily Quest {questDone}/{questTotal}</span>
          </div>
          <div className="mt-1 h-3 overflow-hidden rounded-full bg-[#ecdcbc]">
            <div className="h-full rounded-full bg-gradient-to-r from-leaf-300 to-leaf-500 transition-all duration-500" style={{ width: `${(questDone / questTotal) * 100}%` }} />
          </div>
          <div className="mt-1 flex items-center gap-1 text-[11px] font-bold">
            {questParts.map((p) => (
              <span key={p.k} className={`rounded-full px-2 py-0.5 ${q[p.k] >= p.goal ? 'bg-leaf-500 text-white' : 'bg-[#f1e2c4]'}`}>
                {p.label} {Math.min(q[p.k], p.goal)}/{p.goal}
              </span>
            ))}
            {questComplete && (
              q.claimed
                ? <span className="ml-auto text-leaf-700">✓ Đã nhận</span>
                : <button onClick={claimQuest} className="pop ml-auto min-h-[32px] rounded-full bg-orange-400 px-3 text-white shadow animate-bounce">Nhận thưởng</button>
            )}
          </div>
        </div>
      </header>

      {/* Bản đồ làng */}
      <div className="relative min-h-0 flex-1">
      <main className="absolute inset-0 overflow-y-auto overscroll-contain">
        <div className="relative mx-auto w-full" style={{ aspectRatio: '100 / 150' }}>
          <Ground />
          <Decor />

          <Sign style={{ ...pos(50, 1), transform: 'translateX(-10%)' }}>Ruộng · {lesson.topicVi}</Sign>

          {/* Bảng tin (Bước 2) */}
          <button aria-label="Bảng tin" className="absolute active:scale-95" style={pos(2, 6, 17, 14)} onClick={() => { sfx('tap'); walkTo(SPOTS.board, () => showToast('Bảng tin (luyện Đọc) sẽ mở ở Bước 2 📰')); }}>
            <NoticeBoard />
          </button>
          <Sign style={pos(3, 21)}>Bảng tin</Sign>

          {/* Shop hạt */}
          <button aria-label="Shop hạt giống" className="absolute active:scale-95" style={pos(1, 30, 19, 16)} onClick={() => { sfx('tap'); walkTo(SPOTS.stall, () => setModal({ type: 'seed', mode: 'shop' })); }}>
            <SeedStall />
          </button>
          <Sign style={pos(3, 47)}>Shop hạt</Sign>

          {/* Giếng – Nghe */}
          <button aria-label="Giếng nước – luyện nghe" className={`absolute active:scale-95 ${pulseCloud ? 'animate-bounce' : ''}`} style={pos(3, 54, 13, 14)} onClick={() => { sfx('tap'); walkTo(SPOTS.well, () => setModal({ type: 'listen', key: Math.random() })); }}>
            <Well />
          </button>
          <Sign style={pos(2, 69)} className="!bg-[#2f6fb0]">💧 Giếng · Nghe</Sign>

          {/* Quán bà Rosie – bán hàng */}
          <button aria-label="Quán bà Rosie – bán hàng" className="absolute active:scale-[.97]" style={pos(34, 92, 30, 24)} onClick={() => { sfx('tap'); walkTo(SPOTS.diner, () => setModal({ type: 'reflex' })); }}>
            <Diner />
          </button>
          <Sign style={pos(36, 89)} className="!bg-[#2f8f8a]">Quán bà Rosie · Bán hàng</Sign>
          <button aria-label="Bà Rosie" className="absolute z-[2]" style={pos(54, 108, 6, 8.4)} onClick={() => { sfx('tap'); walkTo(SPOTS.diner, () => setModal({ type: 'reflex' })); }}>
            <Sprite rows={SPRITES.vendor} className="bob h-full w-full" flip />
            {bestCrop && <span className="absolute -top-4 left-1/2 -translate-x-1/2 animate-bounce border-2 border-[#5a3a1e] bg-orange-400 px-1 text-xs font-black text-white">!</span>}
          </button>

          {/* Ô ruộng 3x3, mỗi ô 2x2 cây */}
          {state.plots.map((p, i) => {
            const x = PLOT_X[i % 3];
            const y = PLOT_Y[Math.floor(i / 3)];
            const rows = p ? (p.stage === 3 ? CROP_SPRITE[p.crop] : STAGE_SPRITE[p.stage]) : null;
            return (
              <button
                id={`plot-${i}`}
                key={i}
                onClick={() => tapPlot(i)}
                className={`absolute border-[3px] active:scale-95 transition-transform ${p?.stage === 3 ? 'border-[#ffd95a]' : 'border-[#4d2c0f]'} ${watering === i ? 'bg-[#5e3d24]' : 'bg-[#8a5a36]'}`}
                style={{ ...pos(x, y, PLOT_W, PLOT_H), backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,.14) 0 2px, transparent 2px 7px)', boxShadow: '2px 3px 0 rgba(0,0,0,.25)' }}
                aria-label={p ? `${CROPS[p.crop].name} – ${STAGE_NAMES[p.stage]}` : 'Ô đất trống'}
              >
                {p ? (
                  <div className={`grid h-full w-full grid-cols-2 grid-rows-2 p-[6%] ${p.stage > 0 ? 'sway' : ''}`}>
                    {[0, 1, 2, 3].map((k) => <Sprite key={k} rows={rows} className="h-full w-full" />)}
                  </div>
                ) : (
                  <span className="text-xl font-black text-white/35">+</span>
                )}
                {watering === i && (
                  <div className="pointer-events-none absolute inset-0">
                    {[20, 45, 70].map((dx, k) => (
                      <svg key={dx} className="drop absolute top-0" style={{ left: `${dx}%`, animationDelay: `${k * 0.12}s` }} width="8" height="12" viewBox="0 0 4 6" shapeRendering="crispEdges"><rect x="1" y="0" width="2" height="2" fill="#7cc4f5" /><rect x="0" y="2" width="4" height="3" fill="#4fb3f0" /><rect x="1" y="5" width="2" height="1" fill="#1f7fc0" /></svg>
                    ))}
                  </div>
                )}
                {p?.stage === 3 && <span className="absolute -right-2 -top-3 border-2 border-[#5a3a1e] bg-[#ffd95a] px-1 text-[10px] font-black">🎤</span>}
                {p && p.stage < 3 && (
                  <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap bg-black/45 px-1 text-[9px] font-bold text-white">{STAGE_NAMES[p.stage]}</span>
                )}
              </button>
            );
          })}

          {/* Nhân vật */}
          <div
            className="pointer-events-none absolute z-[4]"
            style={{ ...pos(avatar.x, avatar.y, 6, 8.4), transition: `left ${avatar.ms || 0}ms linear, top ${avatar.ms || 0}ms linear` }}
          >
            <Sprite rows={SPRITES.farmer} className={`h-full w-full ${avatar.walking ? 'bob' : ''}`} flip={avatar.flip} />
            <div className="mx-auto -mt-0.5 h-1 w-3/4 rounded-full bg-black/20" />
          </div>

        </div>
      </main>
      <div className="pointer-events-none absolute inset-x-2 bottom-2 z-[5] mx-auto max-w-sm border-2 border-[#5a3a1e] bg-[#fff7e6]/95 px-2 py-1.5 text-center text-xs font-bold shadow-[2px_2px_0_rgba(0,0,0,.25)]">
        {hint}
      </div>
      </div>

      {/* Thanh công cụ dưới */}
      <nav className="pb-safe z-10 grid grid-cols-4 gap-1.5 whitespace-nowrap border-t-4 border-[#4d2c0f] bg-[#6b4529] px-2 pt-2">
        <button className="btn-blue px-1 text-[13px]" onClick={() => walkTo(SPOTS.well, () => setModal({ type: 'listen', key: Math.random() }))}>💧 Nghe</button>
        <button className="btn-cream px-1 text-[13px]" onClick={() => walkTo(SPOTS.stall, () => setModal({ type: 'seed', mode: 'shop' }))}>🌱 Hạt</button>
        <button className="btn-orange px-1 text-[13px]" onClick={() => walkTo(SPOTS.diner, () => setModal({ type: 'reflex' }))}>🧺 Bán</button>
        <button className="btn-cream px-1 text-[13px]" onClick={() => setModal({ type: 'vocab' })}>📒 Từ {state.vocab.length}</button>
      </nav>

      {/* Hiệu ứng bay lên */}
      {fx.map((f) => (
        <div key={f.id} className="float-up pointer-events-none fixed z-50 rounded-full bg-white/90 px-3 py-1 text-lg font-extrabold shadow-lg" style={{ left: f.x, top: f.y }}>
          <FxIcon f={f} />
        </div>
      ))}

      {toast && (
        <div className="pop fixed inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+80px)] z-50 mx-auto max-w-sm rounded-2xl bg-bark px-4 py-3 text-center font-bold text-cream shadow-xl">{toast}</div>
      )}

      {/* Modals */}
      {modal?.type === 'listen' && (
        <ListeningModal
          key={modal.key}
          item={listenItem}
          index={cursor.listening % lesson.listening.length}
          total={lesson.listening.length}
          lang={lang} rate={rate} onRate={setRate}
          onReward={onListenReward}
          onNext={nextListen}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === 'shadow' && (
        <ShadowingModal
          item={shadowItem}
          crop={state.plots[modal.plot]?.crop}
          lang={lang} rate={rate} onRate={setRate} forceTyping={forceTyping}
          onPass={onShadowPass}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === 'reflex' && (
        <ReflexModal
          item={reflexItem}
          sellCrop={bestCrop}
          lang={lang} rate={rate} onRate={setRate} forceTyping={forceTyping}
          onDone={onReflexDone}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === 'seed' && (
        <SeedSheet mode={modal.mode} seeds={state.seeds} gold={state.gold} onPlant={plant} onBuy={buy} onClose={() => setModal(null)} />
      )}
      {modal?.type === 'word' && (
        <WordCard word={modal.word} crop={modal.crop} isNew={modal.isNew} lang={lang} onNotebook={() => setModal({ type: 'vocab' })} onClose={() => setModal(null)} />
      )}
      {modal?.type === 'vocab' && <VocabSheet vocab={state.vocab} lang={lang} onClose={() => setModal(null)} />}
      {modal?.type === 'settings' && (
        <SettingsSheet
          state={state}
          onSettings={(p) => setState((s) => ({ ...s, settings: { ...s.settings, ...p } }))}
          onImport={(s) => setState(rollDay({ ...defaultState(), ...s }))}
          onReset={() => { setState(defaultState()); setModal(null); }}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
