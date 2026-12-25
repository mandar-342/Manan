// Compares what the reader said with what is printed, word by word.

const PUNCT = /[\u0964\u0965.,;:!?"'“”‘’()\[\]{}\-–—…]/g;

export function words(text: string): string[] {
  return text.split(/\s+/).filter(Boolean);
}

// Loosens spelling differences that speech-to-text often makes in Indian scripts.
function norm(w: string) {
  return w
    .normalize("NFC")
    .replace(PUNCT, "")
    .replace(/\u093c/g, "") // nukta
    .replace(/[\u0901\u0902]/g, "\u0902") // chandrabindu → anusvara
    .replace(/\u200c|\u200d/g, "")
    .toLowerCase();
}

function similar(a: string, b: string) {
  if (a === b) return true;
  if (!a || !b) return false;
  const m = a.length;
  const n = b.length;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return 1 - prev[n] / Math.max(m, n) >= 0.7;
}

// For each printed word, whether the reader said it. Uses longest common subsequence with fuzzy matching.
export function check(printed: string, said: string): boolean[] {
  const p = words(printed).map(norm);
  const s = words(said).map(norm).filter(Boolean);
  const dp = Array.from({ length: p.length + 1 }, () => new Array<number>(s.length + 1).fill(0));
  for (let i = p.length - 1; i >= 0; i--)
    for (let j = s.length - 1; j >= 0; j--)
      dp[i][j] = similar(p[i], s[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);

  const ok = new Array<boolean>(p.length).fill(false);
  let i = 0;
  let j = 0;
  while (i < p.length && j < s.length) {
    if (similar(p[i], s[j]) && dp[i][j] === dp[i + 1][j + 1] + 1) {
      ok[i] = true;
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  // Bare punctuation counts as read.
  p.forEach((w, k) => {
    if (!w) ok[k] = true;
  });
  return ok;
}
