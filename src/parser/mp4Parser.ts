import type { VideoContext } from './types';

// MP4 / MOV parsing (head or tail).
export function parseMp4({ head, tail }: VideoContext): number {
  const findDuration = (buf: Buffer): number | null => {
    const index = buf.indexOf(Buffer.from('mvhd'));
    if (index === -1) return null;

    const start = index + 16; // mvhd(4) + ver/flag(4) + create(4) + mod(4)
    if (start + 8 > buf.length) return null;

    const timeScale = buf.readUInt32BE(start);
    const durationUnit = buf.readUInt32BE(start + 4);

    if (!timeScale) return 0;
    return Math.floor(durationUnit / timeScale);
  };

  // Prefer the head first.
  const duration = findDuration(head);
  if (duration !== null) return duration;

  // Not in head; search the tail for moov-at-end files.
  const tailDuration = findDuration(tail);
  return tailDuration !== null ? tailDuration : 0;
}
