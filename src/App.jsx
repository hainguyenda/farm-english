import { useCallback, useEffect, useRef, useState } from 'react';
import { LESSONS } from './data/lessons.js';
import { DECOR } from './data/step2.js';
import { unitToLegacy, UNITS_BY_BAND, UNIT_BY_ID } from './content/index.js';
import { buildPlan, rebuildPlan, planProgress, currentUnit, sessionSummary, nextOffset } from './engine/lessonEngine.js';
import ConversationSheet from './components/ConversationSheet.jsx';
import { recordConversation } from './engine/analytics.js';
import { applyAttempt, englishLevel, farmLevel } from './engine/profile.js';
import { newCard, review } from './engine/srs.js';
import { applyPlacement } from './engine/placement.js';
import { buildDailyReport } from './engine/report.js';
import { bandStart } from './engine/cefr.js';
import Onboarding from './components/learn/Onboarding.jsx';
import PlacementTest from './components/learn/PlacementTest.jsx';
import SessionSheet from './components/learn/SessionSheet.jsx';
import ProgressSheet from './components/learn/ProgressSheet.jsx';
import { hasAI, generateLesson } from './lib/ai.js';
import { load, save, defaultState, rollDay, migrate, todayKey, QUEST_GOALS } from './lib/storage.js';
import { sfx, unlockAudio, setSfxEnabled } from './lib/sfx.js';
import { CROPS, STAGE_NAMES, REWARDS } from './lib/game.js';
import { Sprite, SPRITES, CROP_SPRITE, STAGE_SPRITE, Sign } from './components/Pixel.jsx';
import { Ground, NoticeBoard, SeedStall, Well, Diner, Decor, pos } from './components/Village.jsx';
import WordCard from './components/WordCard.jsx';
import VocabSheet from './components/VocabSheet.jsx';
import { Coin, Drop, Seed, Flame, Basket, Gear, Mic } from './components/Icons.jsx';

// Vị trí trên bản đồ (đơn vị 100 x 150)
const PLOT_X = [37, 57, 77];
const PLOT_Y = [10, 31, 52];
const PLOT_W = 18;
const PLOT_H = 19;
const SPOTS = { home: [24, 78], well: [17, 63], stall: [20, 42], board: [19, 14], diner: [46, 116], diary: [14, 98] };
import ListeningModal from './components/ListeningModal.jsx';
import ShadowingModal from './components/ShadowingModal.jsx';
import ReflexModal from './components/ReflexModal.jsx';
import SeedSheet from './components/SeedSheet.jsx';
import SettingsSheet from './components/SettingsSheet.jsx';
import ReadingModal from './components/ReadingModal.jsx';
import WritingModal from './components/WritingModal.jsx';

const yesterdayKey = () => { const d = new Date(); d.setDate(d.getDate() - 1); return todayKey(d); };

function Badge() {
  return <span className="absolute -right-1 -top-1 z-[3] grid h-6 w-6 place-items-center rounded-full border-2 border-white bg-red-500 text-xs font-extrabold text-white shadow animate-bounce">!</span>;
}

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
  const [generating, setGenerating] = useState(false);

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

  // Nội dung cho các màn hình nông trại lấy từ unit hiện tại của lộ trình (A1 / A2 / B1)
  const { unit: curUnit, track } = currentUnit(state);
  const dayNumber = (state.learn.unitProgress[track] || 0) + 1;
  const aiLesson = state.aiLessons[todayKey()];
  const plan = state.learn.plan?.date === todayKey() ? state.learn.plan : null;
  // Trong ngày, màn hình nông trại giữ chủ đề của buổi học hôm nay (kể cả khi đã xong checkpoint)
  const lesson = aiLesson || unitToLegacy((plan && UNIT_BY_ID[plan.unitId]) || curUnit);
  const prog = planProgress(plan);
  const eng = englishLevel(state.profile);
  const farmLv = farmLevel(state.farm.exp);
  const pendingBlock = (b) => !!plan?.steps.some((x) => x.block === b && !x.done);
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

  const withExp = (s, n) => ({ ...s, farm: { ...s.farm, exp: (s.farm?.exp || 0) + n } });

  // Kế hoạch học hôm nay: tạo khi đã chọn cách bắt đầu, sang ngày mới thì tạo lại
  useEffect(() => {
    if (!state.profile.onboarded) return;
    if (state.learn.plan?.date === todayKey()) return;
    setState((s) => ({ ...s, learn: { ...s.learn, plan: buildPlan(s) } }));
  }, [state.profile.onboarded, state.learn.plan, state.quest.date]);

  // ---------- Learning Engine API (dùng bởi Buổi học / Kiểm tra) ----------
  const recordAttempt = (item, raw, { mode, kind }) => setState((s) => applyAttempt(s, {
    ...raw, itemId: item.id, unitId: item.unitId, skill: item.skill, type: item.exerciseType, difficulty: item.difficulty,
    mode, kind, canDoId: item.canDoId, noSkill: mode === 'placement',
  }));
  const STEP_REWARD = { listening: 'water', speaking: 'gold3', reading: 'gold5', writing: 'gold5', vocab: 'small' };
  const learnApi = {
    onAttempt: recordAttempt,
    onStepDone: (step, info = {}) => {
      const r = info.skipped ? null : STEP_REWARD[step.block];
      setState((s) => {
        const p = s.learn.plan;
        if (!p) return s;
        const steps = p.steps.map((x) => (x.id === step.id ? { ...x, done: true, skipped: !!info.skipped } : x));
        let n = { ...s, learn: { ...s.learn, plan: { ...p, steps } } };
        if (!r) return n;
        n = withExp(n, 5);
        if (r === 'water') n.water += info.correct ? 2 : 1;
        if (r === 'gold3') n.gold += 3;
        if (r === 'gold5') n.gold += 5;
        if (r === 'small') { if (step.type === 'learn') n.seeds = { ...n.seeds, carrot: n.seeds.carrot + 1 }; else n.gold += 1; }
        return n;
      });
      if (!r) return;
      const at = { x: window.innerWidth / 2, y: 120 };
      if (r === 'water') popFx([{ kind: 'water', n: info.correct ? 2 : 1 }], at);
      else if (r === 'small') popFx([step.type === 'learn' ? { kind: 'seed', n: 1 } : { kind: 'gold', n: 1 }], at);
      else popFx([{ kind: 'gold', n: r === 'gold3' ? 3 : 5 }], at);
    },
    onLearnPhrase: (p, correct) => setState((s) => applyAttempt({
      ...s, srs: { ...s.srs, cards: { ...s.srs.cards, [p.id]: review(newCard(p), correct ? 3 : 1) } },
    }, { itemId: p.id, unitId: p.unitId, skill: 'vocabulary', type: 'phrase_learn', difficulty: bandStart(p.band) + 2, mode: 'lesson', kind: 'learn', score: correct ? 1 : 0, correct, input: 'tap', noSkill: true, tags: correct ? [] : ['vocab-meaning'], wrongText: correct ? null : p.en, rightText: p.vi })),
    onCardReviewed: (card, r) => setState((s) => applyAttempt({
      ...s, srs: { ...s.srs, cards: { ...s.srs.cards, [card.id]: review(s.srs.cards[card.id] || card, r.correct ? 3 : r.partial ? 2 : 1) } },
    }, { itemId: card.id, unitId: card.unitId, skill: 'vocabulary', type: 'card_review', difficulty: bandStart(card.band) + 3, mode: 'review', kind: 'card', score: r.score, correct: r.correct, input: r.input, speakSec: r.speakSec, response: r.response, tags: r.correct ? [] : ['vocab-meaning'], wrongText: r.correct ? null : r.response, rightText: card.en })),
    onDuration: (d) => setState((s) => ({ ...s, learn: { ...s.learn, duration: d, plan: rebuildPlan({ ...s, learn: { ...s.learn, duration: d } }, d) } })),
    onCheckpointDone: (results) => {
      setState((s) => {
        const p = s.learn.plan;
        const date = p.date;
        const score = results.length ? results.reduce((a, r) => a + r.score, 0) / results.length : 0;
        const summary = sessionSummary(s.attempts, date);
        const sessions = [...s.learn.adapt.sessions.filter((x) => x.date !== date), summary].slice(-10);
        const offset = nextOffset({ offset: s.learn.adapt.offset, sessions });
        const advance = s.learn.lastAdvance !== date;
        const up = s.learn.unitProgress;
        const unitProgress = advance ? { ...up, [p.track]: (up[p.track] || 0) + 1 } : up;
        let n = withExp({
          ...s,
          learn: { ...s.learn, plan: { ...p, checkpoint: { ...p.checkpoint, done: true, result: { score, results } } }, adapt: { offset, sessions }, unitProgress, lastAdvance: date },
          tests: [...s.tests, { type: 'checkpoint', date, unitId: p.unitId, themeVi: p.themeVi, score, n: results.length }].slice(-50),
        }, 20);
        const units = UNITS_BY_BAND[p.track];
        const nextUnitId = units[unitProgress[p.track] % units.length].id;
        const keep = Object.keys(s.reports).sort().slice(-29);
        n = { ...n, reports: { ...Object.fromEntries(keep.map((k) => [k, s.reports[k]])), [date]: buildDailyReport(n, date, { nextUnitId }) } };
        return n;
      });
      sfx('success');
      showToast('Hoàn thành buổi học hôm nay! Bấm “Nhận thưởng” ở trên 🎉');
    },
    onOpenProgress: () => setModal({ type: 'progress' }),
  };
  const openSession = (block) => { if (plan) setModal({ type: 'session', block, key: Math.random() }); };
  // Công trình trên bản đồ: còn bài trong buổi học -> mở đúng khối; xong rồi -> luyện tự do
  const routeOr = (block, fallback) => (pendingBlock(block) ? openSession(block) : fallback());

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
        return withExp({ ...s, water: s.water - 1, plots }, 1);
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
      return withExp({ ...s, plots, seeds: { ...s.seeds, [crop]: s.seeds[crop] - 1 } }, 2);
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
    // luyện tự do ở Giếng: ghi lại như bài "có thể có trợ giúp" (màn cũ cho xem transcript trước khi trả lời)
    setState((s) => {
      const base = listenItem?.id ? applyAttempt(s, { itemId: listenItem.id, unitId: lesson.unitId, skill: 'listening', type: 'listen_choose', difficulty: listenItem.difficulty ?? 3, mode: 'practice', kind: 'practice', score: 1, correct: true, tries: water >= REWARDS.listeningCorrect ? 1 : 2, input: 'tap', independent: false }) : s;
      return withExp({
      ...base,
      water: s.water + water,
      quest: { ...s.quest, listening: s.quest.listening + 1 },
      stats: { ...s.stats, listening: s.stats.listening + 1 },
    }, 2); });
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
    const dayWords = lesson.vocab?.length ? lesson.vocab : unitToLegacy(curUnit).vocab;
    const have = new Set(state.vocab.map((v) => v.w.toLowerCase()));
    const fresh = dayWords.find((w) => !have.has(w.w.toLowerCase()));
    const word = fresh || dayWords[state.stats.shadowing % dayWords.length];
    setState((s) => {
      const plots = [...s.plots];
      plots[i] = null;
      const n = bumpQuest(s, 'shadowing');
      return withExp({
        ...n, plots, gold: s.gold + bonus,
        crops: { ...s.crops, [crop]: s.crops[crop] + 1 },
        stats: { ...n.stats, bestScore: Math.max(s.stats.bestScore, score) },
        vocab: fresh ? [...s.vocab, { ...fresh, date: todayKey() }] : s.vocab,
      }, 5);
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
      return withExp({ ...n, gold: s.gold + gold, crops: sold ? { ...s.crops, [sold]: s.crops[sold] - 1 } : s.crops }, 5);
    });
    setModal(null);
    popFx([{ kind: 'gold', n: gold }], { x: 70, y: window.innerHeight * 0.45 });
  };

  // ---------- Đọc / Viết / Trang trí ----------
  const onSaveWord = (entry) => {
    setState((s) => (s.vocab.some((v) => v.w.toLowerCase() === entry.w.toLowerCase()) ? s : { ...s, vocab: [...s.vocab, { ...entry, date: todayKey() }] }));
    showToast(`Đã lưu “${entry.w}” vào Kho từ 📒`);
  };
  const onReadingDone = () => {
    setState((s) => ({
      ...s, gold: s.gold + 10, seeds: { ...s.seeds, sunflower: s.seeds.sunflower + 1 },
      quest: { ...s.quest, reading: s.quest.reading + 1 }, stats: { ...s.stats, reading: s.stats.reading + 1 },
    }));
    setModal(null);
    sfx('success');
    popFx([{ kind: 'seed', n: 1 }, { kind: 'gold', n: 10 }], { x: window.innerWidth / 2, y: window.innerHeight * 0.4 });
    showToast('Nhận 1 hạt Hướng dương hiếm 🌻 – gieo để bán giá cao!');
  };
  const onWritingDone = () => {
    setState((s) => ({
      ...s, gold: s.gold + 30,
      quest: { ...s.quest, writing: s.quest.writing + 1 }, stats: { ...s.stats, writing: s.stats.writing + 1 },
    }));
    setModal(null);
    sfx('coin');
    popFx([{ kind: 'gold', n: 30 }], { x: window.innerWidth / 2, y: window.innerHeight * 0.4 });
    showToast('Nhận 30 vàng! Ghé Shop → Trang trí để làm đẹp nông trại 🎀');
  };
  const buyDecor = (d) => {
    if (state.gold < d.price || state.decor[d.id]) return;
    setState((s) => ({ ...s, gold: s.gold - d.price, decor: { ...s.decor, [d.id]: true } }));
    sfx('success');
    showToast(`Đã mua ${d.name}! Xem ngoài bản đồ nhé`);
  };

  // ---------- AI tự sinh bài ----------
  const generateToday = async (silent) => {
    if (!hasAI(state.ai) || generating) return;
    setGenerating(true);
    try {
      const avoid = Object.values(state.aiLessons).map((l) => l.topic).slice(-10).concat(LESSONS.map((l) => l.topic), UNITS_BY_BAND.A1.map((u) => u.theme));
      const l = await generateLesson(state.ai, { level: state.ai.level, topics: state.ai.topics, dayNumber, avoid });
      const today = todayKey();
      setState((s) => {
        const keep = Object.keys(s.aiLessons).sort().slice(-13);
        const aiLessons = Object.fromEntries(keep.map((k) => [k, s.aiLessons[k]]));
        aiLessons[today] = l;
        return { ...s, aiLessons, quest: { ...s.quest, cursor: { listening: 0, shadowing: 0, reflex: 0 } } };
      });
      showToast(`✨ Bài mới: ${l.topicVi || l.topic}`);
    } catch (e) {
      if (!silent) showToast('AI lỗi: ' + e.message);
      else showToast('Không tạo được bài AI – dùng bài có sẵn');
    }
    setGenerating(false);
  };

  // Tự tạo bài AI mỗi ngày mới (khi có key và bật tự động)
  const autoTried = useRef('');
  useEffect(() => {
    const today = todayKey();
    if (!state.ai.auto || !hasAI(state.ai) || state.aiLessons[today] || autoTried.current === today) return;
    autoTried.current = today;
    generateToday(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.quest.date, state.ai.key, state.ai.auto]);

  // ---------- Daily Quest ----------
  const q = state.quest;
  const questParts = [
    { k: 'listening', label: 'Nghe', goal: QUEST_GOALS.listening },
    { k: 'shadowing', label: 'Shadow', goal: QUEST_GOALS.shadowing },
    { k: 'reflex', label: 'Phản xạ', goal: QUEST_GOALS.reflex },
    { k: 'reading', label: 'Đọc', goal: QUEST_GOALS.reading },
    { k: 'writing', label: 'Viết', goal: QUEST_GOALS.writing },
  ];
  // V2: Daily Quest = hoàn thành buổi học hôm nay (các bước + checkpoint cuối buổi)
  const questDone = prog.done;
  const questTotal = prog.total;
  const questComplete = prog.complete;
  void questParts;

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
    showToast('Nhận thưởng Daily Quest! Ngày mai sẽ mở chủ đề mới 🎉');
  };

  // Gợi ý bước tiếp theo
  const hint = (() => {
    if (questComplete && !q.claimed) return 'Daily Quest đã xong – bấm Nhận thưởng!';
    if (plan && !prog.complete && prog.done === 0) return 'Bấm 📘 Học để bắt đầu bài hôm nay 🎯';
    const hasReady = state.plots.some((p) => p?.stage === 3);
    const hasGrowing = state.plots.some((p) => p && p.stage < 3);
    const empty = state.plots.some((p) => !p);
    const seedsLeft = Object.values(state.seeds).some((n) => n > 0);
    if (hasReady) return 'Cây đã chín ✨ – chạm vào để luyện nói & thu hoạch';
    if (plan && !prog.complete) return prog.stepsDone ? 'Làm Checkpoint cuối buổi trong 📘 Học 🏁' : `Bài hôm nay: ${prog.done}/${prog.total} – bấm 📘 Học để tiếp tục`;
    if (bestCrop && q.reflex < QUEST_GOALS.reflex) return 'Có nông sản – mang tới Quán bà Rosie để bán';
    if (hasGrowing && state.water > 0) return 'Chạm ô đất đang trồng để tưới nước 💧';
    if (hasGrowing) return 'Hết nước – ra Giếng luyện nghe để lấy nước';
    if (empty && seedsLeft) return 'Chạm ô đất trống để gieo hạt 🌱';
    if (q.reading < 1) return 'Ghé Bảng tin đọc tin để nhận hạt hiếm 🌻';
    if (q.writing < 1) return 'Viết Nhật ký 3 câu để nhận 30 vàng 📔';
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

        {/* Daily Quest = buổi học hôm nay */}
        <div className="mt-2 rounded-2xl bg-cream/90 p-2 shadow">
          <div className="flex items-center justify-between gap-2 text-xs font-bold">
            <span className="truncate">{plan ? `${plan.themeVi}` : `Ngày ${dayNumber} · ${lesson.topicVi}`}{lesson.ai ? ' ✨' : ''}{generating ? ' · đang tạo bài AI…' : ''}</span>
            <span className="shrink-0">Quest {questDone}/{questTotal || '–'}</span>
          </div>
          <div className="mt-1 h-3 overflow-hidden rounded-full bg-[#ecdcbc]">
            <div className="h-full rounded-full bg-gradient-to-r from-leaf-300 to-leaf-500 transition-all duration-500" style={{ width: `${questTotal ? (questDone / questTotal) * 100 : 0}%` }} />
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-1 text-[11px] font-bold">
            <button onClick={() => setModal({ type: 'progress' })} className="rounded-full bg-sky-100 px-2 py-0.5 text-sky-800" aria-label="Trình độ tiếng Anh – xem tiến bộ">
              🇬🇧 {eng.label}{eng.status === 'self' ? ' · tự chọn' : eng.status === 'estimated' ? ' · ước tính' : ''}
            </button>
            <span className="rounded-full bg-[#f1e2c4] px-2 py-0.5">🏡 Farm Lv {farmLv.level}</span>
            {plan && !questComplete && (
              <button onClick={() => openSession(null)} className="ml-auto min-h-[32px] rounded-full bg-leaf-500 px-3 text-white shadow">{prog.done ? 'Học tiếp ▶' : 'Bắt đầu ▶'}</button>
            )}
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
          <button aria-label="Bảng tin" className="absolute active:scale-95" style={pos(2, 6, 17, 14)} onClick={() => { sfx('tap'); walkTo(SPOTS.board, () => routeOr('reading', () => setModal({ type: 'reading' }))); }}>
            {pendingBlock('reading') && <Badge />}
            <NoticeBoard />
          </button>
          <Sign style={pos(3, 21)}>Bảng tin</Sign>

          {/* Shop hạt */}
          <button aria-label="Shop hạt giống" className="absolute active:scale-95" style={pos(1, 30, 19, 16)} onClick={() => { sfx('tap'); walkTo(SPOTS.stall, () => setModal({ type: 'seed', mode: 'shop' })); }}>
            <SeedStall />
          </button>
          <Sign style={pos(3, 47)}>Shop hạt</Sign>

          {/* Giếng – Nghe */}
          <button aria-label="Giếng nước – luyện nghe" className={`absolute active:scale-95 ${pulseCloud ? 'animate-bounce' : ''}`} style={pos(3, 54, 13, 14)} onClick={() => { sfx('tap'); walkTo(SPOTS.well, () => routeOr('listening', () => setModal({ type: 'listen', key: Math.random() }))); }}>
            {pendingBlock('listening') && <Badge />}
            <Well />
          </button>
          <Sign style={pos(2, 69)} className="!bg-[#2f6fb0]">💧 Giếng · Nghe</Sign>

          {/* Nhật ký – Viết */}
          <button aria-label="Nhật ký – luyện viết" className="absolute active:scale-95" style={pos(3, 91, 10, 10)} onClick={() => { sfx('tap'); walkTo(SPOTS.diary, () => routeOr('writing', () => setModal({ type: 'writing' }))); }}>
            {pendingBlock('writing') && <Badge />}
            <Sprite rows={SPRITES.diary} className="h-full w-full" />
            {q.writing < 1 && <span className="absolute -right-1 -top-2 animate-bounce border-2 border-[#5a3a1e] bg-[#ffd95a] px-1 text-[10px] font-black">✎</span>}
          </button>
          <Sign style={pos(1, 102)} className="!bg-[#7a4aa8]">📔 Nhật ký · Viết</Sign>
          {q.reading < 1 && <span className="pointer-events-none absolute z-[3] animate-bounce border-2 border-[#5a3a1e] bg-[#ffd95a] px-1 text-[10px] font-black" style={pos(16, 4)}>!</span>}

          {/* Đồ trang trí đã mua */}
          {DECOR.filter((d) => state.decor[d.id] && d.id !== 'lantern').map((d) => (
            <div key={d.id} className="pointer-events-none absolute z-[2]" style={pos(d.x, d.y, d.w, d.h)}>
              <Sprite rows={SPRITES[d.id]} className={`h-full w-full ${d.id === 'cat' || d.id === 'dog' ? 'bob' : ''}`} />
            </div>
          ))}
          {state.decor.lantern && [31, 64.5].map((x) => (
            <div key={x} className="pointer-events-none absolute z-[2]" style={pos(x, 103, 3, 9)}><Sprite rows={SPRITES.lantern} className="h-full w-full" /></div>
          ))}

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
      <nav className="farm-nav pb-safe z-10 grid grid-cols-6 gap-1 whitespace-nowrap border-t-4 border-[#4d2c0f] bg-[#6b4529] px-1.5 pt-2">
        <button className="btn-blue relative" onClick={() => (plan ? openSession(null) : setModal({ type: 'listen', key: Math.random() }))}>
          <span>📘</span>Học{plan && !questComplete && <i className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-red-500" />}
        </button>
        <button className="btn bg-[#176e69] text-white" onClick={() => setModal({ type: 'conversation' })}><Mic s={21} />Nói AI</button>
        <button className="btn-cream" onClick={() => walkTo(SPOTS.stall, () => setModal({ type: 'seed', mode: 'shop' }))}><span>🌱</span>Hạt</button>
        <button className="btn-orange" onClick={() => walkTo(SPOTS.diner, () => setModal({ type: 'reflex' }))}><span>🧺</span>Bán</button>
        <button className="btn-cream" onClick={() => setModal({ type: 'vocab' })}><span>📒</span>Từ</button>
        <button className="btn-cream" onClick={() => setModal({ type: 'progress' })}><span>📊</span>Tiến bộ</button>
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
      {modal?.type === 'conversation' && (
        <ConversationSheet ai={state.ai} band={eng.band} lang={lang} rate={rate} onRate={setRate}
          forceTyping={forceTyping} onTurn={(seconds) => setState((s) => recordConversation(s, seconds))}
          onClose={() => setModal(null)} />
      )}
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
          ai={state.ai} level={state.ai.level}
          onDone={onReflexDone}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === 'seed' && (
        <SeedSheet mode={modal.mode} seeds={state.seeds} gold={state.gold} decor={state.decor} onPlant={plant} onBuy={buy} onBuyDecor={buyDecor} onClose={() => setModal(null)} />
      )}
      {modal?.type === 'word' && (
        <WordCard word={modal.word} crop={modal.crop} isNew={modal.isNew} lang={lang} onNotebook={() => setModal({ type: 'vocab' })} onClose={() => setModal(null)} />
      )}
      {modal?.type === 'reading' && lesson.reading && (
        <ReadingModal
          item={lesson.reading} lang={lang} rate={rate} ai={state.ai}
          savedWords={new Set(state.vocab.map((v) => v.w.toLowerCase()))}
          done={q.reading >= QUEST_GOALS.reading}
          onSaveWord={onSaveWord} onComplete={onReadingDone} onClose={() => setModal(null)}
        />
      )}
      {modal?.type === 'writing' && lesson.writing && (
        <WritingModal
          item={lesson.writing} lang={lang} ai={state.ai} level={state.ai.level}
          done={q.writing >= QUEST_GOALS.writing}
          onComplete={onWritingDone} onClose={() => setModal(null)}
        />
      )}
      {modal?.type === 'session' && plan && (
        <SessionSheet
          key={modal.key}
          state={state} lang={lang} rate={rate} forceTyping={forceTyping}
          startBlock={modal.block} api={learnApi}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === 'progress' && (
        <ProgressSheet state={state} onPlacement={() => setModal({ type: 'placement' })} onClose={() => setModal(null)} />
      )}
      {modal?.type === 'placement' && (
        <PlacementTest
          lang={lang}
          onAttempt={(item, raw) => recordAttempt(item, raw, { mode: 'placement', kind: 'placement' })}
          onFinish={(result) => { setState((s) => applyPlacement(s, result)); setModal(null); showToast('Đã lưu kết quả ước tính – bắt đầu bài hôm nay nhé!'); }}
          onClose={() => setModal(null)}
        />
      )}
      {!state.profile.onboarded && modal?.type !== 'placement' && (
        <Onboarding
          migrated={!!state.migratedFrom}
          onBeginner={() => setState((s) => ({ ...s, profile: { ...s.profile, onboarded: true, startChoice: 'beginner', english: { band: 'A1', source: 'self', date: todayKey() } } }))}
          onTrial={() => setState((s) => ({ ...s, profile: { ...s.profile, onboarded: true, startChoice: 'trial', english: { band: 'A1', source: 'self', date: todayKey() } } }))}
          onPlacement={() => setModal({ type: 'placement' })}
        />
      )}
      {modal?.type === 'vocab' && <VocabSheet vocab={state.vocab} lang={lang} onClose={() => setModal(null)} />}
      {modal?.type === 'settings' && (
        <SettingsSheet
          state={state} lesson={lesson} dayNumber={dayNumber} generating={generating}
          onAI={(p) => setState((s) => ({ ...s, ai: { ...s.ai, ...p } }))}
          onGenerate={() => generateToday(false)}
          onLearn={(p) => setState((s) => { const n = { ...s, learn: { ...s.learn, ...p } }; return n.learn.plan ? { ...n, learn: { ...n.learn, plan: rebuildPlan(n, n.learn.duration) } } : n; })}
          onSettings={(p) => setState((s) => ({ ...s, settings: { ...s.settings, ...p } }))}
          onImport={(s) => setState(rollDay(migrate(s)))}
          onReset={() => { setState(defaultState()); setModal(null); }}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
