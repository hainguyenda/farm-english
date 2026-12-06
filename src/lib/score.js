// So khớp câu nói với câu mẫu: chuẩn hóa + LCS để tô xanh/đỏ từng từ.
const CONTRACTIONS = {
  "i'm": 'i am', "you're": 'you are', "we're": 'we are', "they're": 'they are', "he's": 'he is', "she's": 'she is',
  "it's": 'it is', "that's": 'that is', "what's": 'what is', "there's": 'there is', "let's": 'let us',
  "i'll": 'i will', "you'll": 'you will', "we'll": 'we will', "they'll": 'they will', "she'll": 'she will', "he'll": 'he will',
  "i'd": 'i would', "you'd": 'you would', "we'd": 'we would', "i've": 'i have', "you've": 'you have', "we've": 'we have',
  "can't": 'can not', cannot: 'can not', "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "won't": 'will not',
  "isn't": 'is not', "aren't": 'are not', "wasn't": 'was not', "couldn't": 'could not', "wouldn't": 'would not', "shouldn't": 'should not',
  "haven't": 'have not', "hasn't": 'has not',
};
const NUMBERS = { 0: 'zero', 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten', 11: 'eleven', 12: 'twelve', 20: 'twenty', 30: 'thirty' };

export function normWord(w) {
  return w.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9']/g, '');
}

export function tokens(text) {
  const out = [];
  for (const raw of text.replace(/[’‘]/g, "'").split(/\s+/)) {
    const w = normWord(raw);
    if (!w) continue;
    const expanded = CONTRACTIONS[w] || (NUMBERS[w] ?? w);
    out.push(...String(expanded).split(' '));
  }
  return out;
}

// Trả về { words: [{ text, ok }], score: 0..1 } – words là các từ hiển thị của câu mẫu.
export function compareSpeech(target, spoken) {
  const display = target.split(/\s+/).filter(Boolean);
  // mỗi từ hiển thị -> danh sách token chuẩn hóa
  const groups = display.map((d) => tokens(d));
  const flat = [];
  groups.forEach((g, gi) => g.forEach((t) => flat.push({ t, gi })));
  const said = tokens(spoken || '');
  const n = flat.length, m = said.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      dp[i][j] = flat[i].t === said[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const matched = new Array(n).fill(false);
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (flat[i].t === said[j]) { matched[i] = true; i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  const words = display.map((text, gi) => {
    const idx = flat.map((f, k) => (f.gi === gi ? k : -1)).filter((k) => k >= 0);
    return { text, ok: idx.length > 0 && idx.every((k) => matched[k]) };
  });
  const score = n ? matched.filter(Boolean).length / n : 0;
  return { words, score };
}
