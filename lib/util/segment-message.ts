export type Highlight = { start: number; end: number; label: string };

export type Segment = { text: string; bold: boolean; highlight: string | null };

// Like WhatsApp, the text inside the asterisks can't start or end with a space ("5 * 3" stays plain).
const BOLD = /\*(\S(?:[^*\n]*\S)?)\*/g;

/**
 * Splits an assembled message into display segments. `*bold*` renders bold without its
 * asterisks, as WhatsApp does. Highlight ranges are in body coordinates (the guard checks
 * the body only), so `bodyOffset` shifts them onto the full message.
 */
export function segmentMessage(message: string, highlights: Highlight[] = [], bodyOffset = 0): Segment[] {
  const hidden = new Array<boolean>(message.length).fill(false);
  const bold = new Array<boolean>(message.length).fill(false);
  const mark = new Array<string | null>(message.length).fill(null);

  for (const m of message.matchAll(BOLD)) {
    const start = m.index;
    const end = start + m[0].length;
    hidden[start] = true;
    hidden[end - 1] = true;
    for (let i = start + 1; i < end - 1; i++) bold[i] = true;
  }
  for (const h of highlights) {
    const from = Math.max(0, bodyOffset + h.start);
    const to = Math.min(message.length, bodyOffset + h.end);
    for (let i = from; i < to; i++) mark[i] = h.label;
  }

  const segments: Segment[] = [];
  for (let i = 0; i < message.length; i++) {
    if (hidden[i]) continue;
    const last = segments.at(-1);
    if (last && last.bold === bold[i] && last.highlight === mark[i]) last.text += message[i];
    else segments.push({ text: message[i], bold: bold[i], highlight: mark[i] });
  }
  return segments;
}
