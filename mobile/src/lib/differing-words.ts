/** The part where two readings of a line differ: "Riya 12/20 good", "Riya 17/20 good" → "12/20", "17/20". */
export function differingWords(a: string, b: string): [string, string] {
  const x = a.trim().split(/\s+/);
  const y = b.trim().split(/\s+/);
  let start = 0;
  while (start < Math.min(x.length, y.length) - 1 && x[start] === y[start]) start++;
  let end = 0;
  while (end < Math.min(x.length, y.length) - start - 1 && x[x.length - 1 - end] === y[y.length - 1 - end]) end++;
  return [x.slice(start, x.length - end).join(" "), y.slice(start, y.length - end).join(" ")];
}
