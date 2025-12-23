// Helper: check a buffer signature.
export function checkSignature(buffer: Buffer, hexSig: number[], offset: number = 0): boolean {
  if (buffer.length < offset + hexSig.length) return false;
  for (let i = 0; i < hexSig.length; i++) {
    if (buffer[offset + i] !== hexSig[i]) return false;
  }
  return true;
}
