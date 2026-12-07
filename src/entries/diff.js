// Comparación de versiones palabra por palabra (LCS).
// Para textos muy largos compara por párrafos para no bloquear el navegador.

function lcsDiff(a, b) {
  const n = a.length;
  const m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const out = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      out.push({ op: '=', text: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      out.push({ op: '-', text: a[i++] });
    } else {
      out.push({ op: '+', text: b[j++] });
    }
  }
  while (i < n) out.push({ op: '-', text: a[i++] });
  while (j < m) out.push({ op: '+', text: b[j++] });
  // une fragmentos consecutivos del mismo tipo
  return out.reduce((acc, p) => {
    const last = acc[acc.length - 1];
    if (last && last.op === p.op) last.text += p.text;
    else acc.push({ ...p });
    return acc;
  }, []);
}

/** Devuelve [{op:'='|'+'|'-', text}] para pasar del texto `before` al `after`. */
export function diffText(before = '', after = '') {
  const words = (s) => s.match(/\s+|[^\s]+/g) || [];
  let a = words(before);
  let b = words(after);
  if (a.length * b.length > 2_500_000) {
    a = before.split(/(\n\s*\n)/);
    b = after.split(/(\n\s*\n)/);
  }
  return lcsDiff(a, b);
}
