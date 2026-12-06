import { useCallback, useEffect, useRef, useState } from 'react';
import { LESSONS } from './data/lessons.js';
import { load, save, defaultState, rollDay, todayKey, QUEST_GOALS } from './lib/storage.js';
import { sfx, unlockAudio, setSfxEnabled } from './lib/sfx.js';
import { CROPS, STAGE_NAMES, REWARDS } from './lib/game.js';
import Plant from './components/Plant.jsx';
import { RainCloud, Farmer, Barn, Fence, Sun } from './components/Scene.jsx';
import { Coin, Drop, Seed, Flame, Basket, Gear } from './components/Icons.jsx';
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
    const p = state.plots[i];
    sfx('tap');
    if (!p) { setModal({ type: 'seed', mode: 'plant', plot: i }); return; }
    if (p.stage < 3) {
      if (state.water <= 0) {
        showToast('Hết nước! Chạm vào đám mây ☁️ để nghe & lấy nước');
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
    setState((s) => {
      const plots = [...s.plots];
      plots[i] = null;
      const n = bumpQuest(s, 'shadowing');
      return { ...n, plots, gold: s.gold + bonus, crops: { ...s.crops, [crop]: s.crops[crop] + 1 }, stats: { ...n.stats, bestScore: Math.max(s.stats.bestScore, score) } };
    });
    setModal(null);
    sfx('coin');
    const el = document.getElementById(`plot-${i}`)?.getBoundingClientRect();
    const at = el ? { x: el.left + el.width / 2, y: el.top + el.height / 3 } : undefined;
    popFx([{ kind: 'crop', crop }, ...(bonus ? [{ kind: 'gold', n: bonus }] : [])], at);
    showToast(`Thu hoạch 1 ${CROPS[crop].name}! Mang bán cho bà Rosie 🧺`);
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
    if (bestCrop && q.reflex < QUEST_GOALS.reflex) return 'Có nông sản – chạm bà Rosie để bán hàng';
    if (hasGrowing && state.water > 0) return 'Chạm ô đất đang trồng để tưới nước 💧';
    if (hasGrowing) return 'Chạm đám mây ☁️ để nghe & lấy nước';
    if (empty && seedsLeft) return 'Chạm ô đất trống để gieo hạt 🌱';
    if (!seedsLeft) return 'Hết hạt – vào Cửa hàng mua thêm';
    return 'Chạm đám mây ☁️ để luyện nghe';
  })();

  const FxIcon = ({ f }) => {
    if (f.kind === 'water') return <span className="flex items-center gap-1">+{f.n} <Drop s={26} /></span>;
    if (f.kind === 'gold') return <span className="flex items-center gap-1">+{f.n} <Coin s={26} /></span>;
    if (f.kind === 'seed') return <span className="flex items-center gap-1">+{f.n} <Seed s={26} /></span>;
    if (f.kind === 'streak') return <span className="flex items-center gap-1">+1 <Flame s={26} /></span>;
    if (f.kind === 'crop') return <span className="flex items-center gap-1">+1 <span className="inline-block h-10 w-10"><Plant crop={f.crop} stage={3} /></span></span>;
    return <span>{f.text}</span>;
  };

  const cropTotal = Object.values(state.crops).reduce((a, b) => a + b, 0);
  const seedTotal = Object.values(state.seeds).reduce((a, b) => a + b, 0);

  return (
    <div className="no-select relative mx-auto flex h-[100dvh] max-w-md flex-col overflow-hidden bg-gradient-to-b from-[#8fd3f4] via-[#bfe8f7] to-[#bfe8f7]">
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

      {/* Bầu trời */}
      <section className="relative h-[24%] min-h-[150px] shrink-0">
        <div className="absolute right-4 top-1 h-12 w-12"><Sun /></div>
        <button
          aria-label="Mây mưa – luyện nghe"
          onClick={() => { sfx('tap'); setModal({ type: 'listen', key: Math.random() }); }}
          className={`absolute left-3 top-1 h-[92px] w-[130px] active:scale-95 ${pulseCloud ? 'animate-bounce' : ''}`}
        >
          <RainCloud raining={pulseCloud || modal?.type === 'listen'} />
          <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-sky-500 px-2 py-0.5 text-[11px] font-bold text-white shadow">Nghe → 💧</span>
        </button>
        <div className="absolute bottom-0 right-3 h-[80px] w-[96px]"><Barn /></div>
        <button
          aria-label="Bà Rosie – bán hàng"
          onClick={() => { sfx('tap'); setModal({ type: 'reflex' }); }}
          className="absolute bottom-[-6px] left-[46%] h-[92px] w-[66px] -translate-x-1/2 active:scale-95"
        >
          <Farmer />
          {bestCrop && <span className="absolute -top-3 left-1/2 -translate-x-1/2 animate-bounce rounded-full bg-orange-400 px-2 text-sm font-extrabold text-white shadow">!</span>}
        </button>
      </section>

      {/* Cánh đồng */}
      <main className="relative flex min-h-0 flex-1 flex-col bg-gradient-to-b from-[#8fd16a] to-[#6fb345] px-3 pt-1">
        <div className="pointer-events-none absolute inset-x-0 -top-6 h-8"><Fence /></div>
        <div className="relative z-[1] mt-3 rounded-2xl bg-white/80 px-3 py-2 text-center text-sm font-bold shadow">{hint}</div>
        <div className="flex min-h-0 flex-1 items-center justify-center py-2">
          <div className="grid aspect-square h-full max-h-[100%] w-auto max-w-full grid-cols-3 gap-2 rounded-3xl bg-[#7aa54c] p-2 shadow-inner">
            {state.plots.map((p, i) => (
              <button
                id={`plot-${i}`}
                key={i}
                onClick={() => tapPlot(i)}
                className={`relative aspect-square rounded-2xl border-b-[6px] border-[#6b4529] active:scale-95 transition-transform ${watering === i ? 'bg-[#7a5134]' : 'bg-[#9a6a43]'}`}
                style={{ backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,.06) 0 4px, transparent 4px 12px)' }}
                aria-label={p ? `${CROPS[p.crop].name} – ${STAGE_NAMES[p.stage]}` : 'Ô đất trống'}
              >
                {p ? <div className="absolute inset-1"><Plant crop={p.crop} stage={p.stage} /></div> : <span className="text-2xl font-black text-white/40">+</span>}
                {watering === i && (
                  <div className="pointer-events-none absolute inset-0">
                    {[20, 45, 70].map((x, k) => (
                      <svg key={x} className="drop absolute top-0" style={{ left: `${x}%`, animationDelay: `${k * 0.12}s` }} width="10" height="14" viewBox="0 0 10 14"><path d="M5 0 C3 5 0 7 0 10 a5 4 0 0010 0 C10 7 7 5 5 0z" fill="#4fb3f0" /></svg>
                    ))}
                  </div>
                )}
                {p && (
                  <span className={`absolute bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-1.5 text-[10px] font-bold ${p.stage === 3 ? 'bg-yellow-300 text-bark' : 'bg-black/30 text-white'}`}>
                    {p.stage === 3 ? '🎤 Thu hoạch' : STAGE_NAMES[p.stage]}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </main>

      {/* Thanh công cụ dưới */}
      <nav className="pb-safe z-10 grid grid-cols-3 gap-2 whitespace-nowrap bg-[#6b4529] px-3 pt-2">
        <button className="btn-blue text-sm" onClick={() => setModal({ type: 'listen', key: Math.random() })}>☁️ Nghe</button>
        <button className="btn-cream text-sm" onClick={() => setModal({ type: 'seed', mode: 'shop' })}>🌱 Hạt</button>
        <button className="btn-orange text-sm" onClick={() => setModal({ type: 'reflex' })}>🧺 Bán hàng</button>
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
