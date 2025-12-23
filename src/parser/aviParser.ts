import type { VideoContext } from './types';

// AVI parsing (usually head only).
export function parseAvi({ head }: VideoContext): number {
  const index = head.indexOf(Buffer.from('avih'));
  if (index === -1) return 0;

  // Skip ID(4) + Size(4) = 8.
  const start = index + 8;

  // Bounds check: ensure we can read TotalFrames (start + 16 + 4).
  if (start + 20 > head.length) return 0;

  try {
    const microSecPerFrame = head.readUInt32LE(start);
    const totalFrames = head.readUInt32LE(start + 16);

    if (microSecPerFrame > 0 && totalFrames > 0) {
      // microSecPerFrame is in microseconds (1e-6 seconds).
      return Math.floor((microSecPerFrame * totalFrames) / 1000000);
    }
  } catch {
    return 0;
  }
  return 0;
}
