import { existsSync } from 'fs';
import { resolve } from 'path';
import { getVideoDuration } from './index';

const args = process.argv.slice(2);

if (args.length === 0 || args.includes('-h') || args.includes('--help')) {
  console.log('Usage: video-duration <file>');
  console.log('');
  console.log('Example:');
  console.log('  video-duration ./video.mp4');
  process.exit(0);
}

const inputPath = args[0];
const filePath = resolve(process.cwd(), inputPath);

if (!existsSync(filePath)) {
  console.error(`File not found: ${filePath}`);
  process.exit(1);
}

(async () => {
  const result = await getVideoDuration(filePath);
  console.log(`duration: ${result.duration}s`);
  console.log(`size: ${result.size}`);
})().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
