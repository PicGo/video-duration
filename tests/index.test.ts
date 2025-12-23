import { promises as fs } from 'fs';
import { fileURLToPath } from 'url';
import { expect, test } from 'vitest';
import { getVideoDuration } from '../src';

const fixtures = [
  { label: 'mp4', fileName: 'test.mp4', expectedDuration: 3 },
  { label: 'mov', fileName: 'test.mov', expectedDuration: 3 },
  { label: 'mkv', fileName: 'test.mkv', expectedDuration: 3 },
  { label: 'avi', fileName: 'test.avi', expectedDuration: 3 },
  { label: 'wmv', fileName: 'test.wmv', expectedDuration: 3 },
];

for (const fixture of fixtures) {
  test(`parses ${fixture.label} duration`, async () => {
    const filePath = fileURLToPath(new URL(`./${fixture.fileName}`, import.meta.url));
    const stat = await fs.stat(filePath);
    const result = await getVideoDuration(filePath);
    console.log(filePath)
    expect(result.duration).toBe(fixture.expectedDuration);
    expect(result.size).toBe(stat.size);
  });
}
