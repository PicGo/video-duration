import type { VideoContext } from './types';

// WMV/ASF parsing (usually head only).
export function parseWmv({ head }: VideoContext): number {
  // File Properties Object GUID (16 bytes).
  // 8CABDCA1-A947-11CF-8EE4-00C00C205365
  const filePropGuid = Buffer.from([
    0xa1, 0xdc, 0xab, 0x8c, 0x47, 0xa9, 0xcf, 0x11,
    0x8e, 0xe4, 0x00, 0xc0, 0x0c, 0x20, 0x53, 0x65,
  ]);

  const idx = head.indexOf(filePropGuid);
  if (idx === -1) return 0;

  // ASF File Properties Object offsets (relative to the GUID start):
  // Header (24 bytes) + Data Offsets:
  // +40: Play Duration (8 bytes) -> idx + 64
  // +48: Send Duration (8 bytes) -> idx + 72
  // +56: Preroll (8 bytes)       -> idx + 80  <-- FIXED: Was 88
  const playDurationOffset = idx + 64;
  const sendDurationOffset = idx + 72;
  const prerollOffset = idx + 80;

  // Ensure buffer is safe
  if (prerollOffset + 8 > head.length) return 0;

  try {
    const playDuration = head.readBigUInt64LE(playDurationOffset);
    const sendDuration = head.readBigUInt64LE(sendDurationOffset);
    const prerollMs = head.readBigUInt64LE(prerollOffset);

    // Convert Preroll to 100-nanosecond units (1 ms = 10,000 units)
    const preroll100ns = prerollMs * 10000n;
    
    let finalDuration = playDuration;

    // Logic Fix:
    // 1. If PlayDuration is 0, fallback to SendDuration.
    // 2. If PlayDuration is roughly equal to SendDuration (diff < preroll), 
    //    it means PlayDuration INCLUDES the preroll (common in FFmpeg encoded WMVs).
    //    We must subtract preroll to get the actual content duration.
    // 3. If PlayDuration is significantly smaller than SendDuration, 
    //    it means it's already the "pure" content duration.
    
    if (finalDuration === 0n) {
      finalDuration = sendDuration;
      // Always subtract preroll from SendDuration
      if (finalDuration > preroll100ns) finalDuration -= preroll100ns;
    } else {
      // Check if PlayDuration is "raw" (includes preroll)
      const diff = sendDuration > playDuration ? sendDuration - playDuration : 0n;
      
      // If the difference is negligible (less than half of preroll), 
      // assume PlayDuration includes preroll.
      if (diff < (preroll100ns / 2n)) {
         if (finalDuration > preroll100ns) finalDuration -= preroll100ns;
      }
    }

    // 100ns -> seconds
    return Math.floor(Number(finalDuration) / 10000000);
  } catch {
    return 0;
  }
}
