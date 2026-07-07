export const normalizeText = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s']/g, "")
    .replace(/\s+/g, " ");

export const levenshteinDistance = (left: string, right: string) => {
  const a = normalizeText(left);
  const b = normalizeText(right);
  const dp = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));

  for (let i = 0; i <= a.length; i += 1) dp[i][0] = i;
  for (let j = 0; j <= b.length; j += 1) dp[0][j] = j;

  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }

  return dp[a.length][b.length];
};

export const pronunciationScore = (expected: string, recognized: string) => {
  const target = normalizeText(expected);
  const spoken = normalizeText(recognized);
  if (!target || !spoken) return 0;
  const longest = Math.max(target.length, spoken.length);
  const distance = levenshteinDistance(target, spoken);
  return Math.max(0, Math.round((1 - distance / longest) * 100));
};
