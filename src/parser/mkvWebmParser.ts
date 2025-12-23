import type { VideoContext } from './types';

// MKV / WebM parsing (head only).
export function parseMkvWebm({ head }: VideoContext): number {
  // Helper: parse EBML VINT for element sizes.
  const readVint = (buf: Buffer, offset: number): { width: number; value: number } | null => {
    if (offset >= buf.length) return null;
    const b = buf[offset];
    let width = 0;
    let mask = 0;

    if ((b & 0x80) === 0x80) {
      width = 1;
      mask = 0x7f;
    } else if ((b & 0x40) === 0x40) {
      width = 2;
      mask = 0x3f;
    } else if ((b & 0x20) === 0x20) {
      width = 3;
      mask = 0x1f;
    } else if ((b & 0x10) === 0x10) {
      width = 4;
      mask = 0x0f;
    } else {
      return null;
    }

    if (offset + width > buf.length) return null;

    let value = b & mask;
    for (let i = 1; i < width; i++) {
      value = (value << 8) | buf[offset + i];
    }
    return { width, value };
  };

  // 1) Find TimecodeScale (ID: 0x2AD7B1). Default is 1,000,000 (1ms).
  let timecodeScale = 1000000;
  const scaleIdx = head.indexOf(Buffer.from([0x2a, 0xd7, 0xb1]));

  if (scaleIdx !== -1) {
    // ID(3 bytes) + Size(VINT) + Value
    const sizeVint = readVint(head, scaleIdx + 3);
    if (sizeVint) {
      const valStart = scaleIdx + 3 + sizeVint.width;
      const valSize = sizeVint.value;
      // TimecodeScale is an unsigned int, usually 3 or 4 bytes.
      if (valStart + valSize <= head.length) {
        const val = head.readUIntBE(valStart, valSize);
        if (val > 0) timecodeScale = val;
      }
    }
  }

  // 2) Find Duration (ID: 0x4489). It's a float in the Info segment.
  let duration = 0;
  let offset = 0;

  while (true) {
    const idx = head.indexOf(Buffer.from([0x44, 0x89]), offset);
    if (idx === -1) break;

    // ID(2 bytes) + Size(VINT) + Value
    const sizeVint = readVint(head, idx + 2);

    if (sizeVint) {
      const valStart = idx + 2 + sizeVint.width;
      const valSize = sizeVint.value;

      if (valStart + valSize <= head.length) {
        // Only 4 (float) and 8 (double) byte durations are valid.
        if (valSize === 4) {
          duration = head.readFloatBE(valStart);
          break;
        } else if (valSize === 8) {
          duration = head.readDoubleBE(valStart);
          break;
        }
      }
    }
    offset = idx + 2; // Continue searching.
  }

  if (duration > 0) {
    // Duration is in TimecodeScale units: seconds = Duration * TimecodeScale / 1e9.
    return Math.floor((duration * timecodeScale) / 1000000000);
  }

  return 0;
}
