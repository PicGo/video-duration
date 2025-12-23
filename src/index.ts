import { promises as fs } from 'fs';
import { parseAvi } from './parser/aviParser';
import { parseMkvWebm } from './parser/mkvWebmParser';
import { parseMp4 } from './parser/mp4Parser';
import { parseWmv } from './parser/wmvParser';
import type { VideoContext } from './parser/types';
import { checkSignature } from './utils';

/**
 * Comprehensive video duration reader.
 * Strategy: scan both head and tail to handle metadata-at-end layouts.
 * Supports: MP4, MOV, MKV, WebM, AVI, WMV.
 */
export async function getVideoDuration(
  filePath: string,
): Promise<{ duration: number; size: number }> {
  let handle: fs.FileHandle | null = null;
  let fileSize = 0;
  // Scan window size: 128KB.
  // Large enough to cover most headers and to find `moov` or EBML info in the tail.
  const SCAN_SIZE = 128 * 1024;

  try {
    handle = await fs.open(filePath, 'r');
    const stat = await handle.stat();
    fileSize = stat.size;

    // --- 1. Read head ---
    const headSize = Math.min(SCAN_SIZE, fileSize);
    const headBuffer = Buffer.alloc(headSize);
    await handle.read(headBuffer, 0, headSize, 0);

    // --- 2. Read tail (if the file is large enough) ---
    let tailBuffer = Buffer.alloc(0);
    if (fileSize > SCAN_SIZE) {
      // Avoid overlap; if the file is only slightly larger than SCAN_SIZE the tail may overlap, but it doesn't affect parsing.
      const tailReadSize = Math.min(SCAN_SIZE, fileSize - SCAN_SIZE);
      tailBuffer = Buffer.alloc(tailReadSize);
      await handle.read(tailBuffer, 0, tailReadSize, fileSize - tailReadSize);
    }

    // Combine head and tail into a context object.
    const context: VideoContext = { head: headBuffer, tail: tailBuffer, fileSize };

    // --- 3. Detect format and parse ---

    // MP4 / MOV
    if (
      checkSignature(headBuffer, [0x66, 0x74, 0x79, 0x70], 4) || // ftyp at +4
      headBuffer.indexOf(Buffer.from('mvhd')) !== -1 ||
      tailBuffer.indexOf(Buffer.from('mvhd')) !== -1
    ) {
      return { duration: parseMp4(context), size: fileSize };
    }

    // MKV / WebM (EBML)
    if (
      headBuffer.includes(Buffer.from([0x1a, 0x45, 0xdf, 0xa3])) ||
      headBuffer.includes(Buffer.from('matroska')) ||
      headBuffer.includes(Buffer.from('webm'))
    ) {
      return { duration: parseMkvWebm(context), size: fileSize };
    }

    // AVI (RIFF)
    if (headBuffer.indexOf(Buffer.from('RIFF')) === 0 && headBuffer.indexOf(Buffer.from('AVI ')) !== -1) {
      return { duration: parseAvi(context), size: fileSize };
    }

    // WMV (ASF)
    if (headBuffer.includes(Buffer.from([0x30, 0x26, 0xb2, 0x75]))) {
      return { duration: parseWmv(context), size: fileSize };
    }

    return { duration: 0, size: fileSize };
  } catch (e) {
    // In production you may want to throw; here we return zero duration and best-known size.
    // console.error(`[VideoSniffer] Error parsing ${filePath}:`, e);
    return { duration: 0, size: fileSize };
  } finally {
    if (handle) await handle.close();
  }
}
