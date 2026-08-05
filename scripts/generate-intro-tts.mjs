/**
 * Generate public/audio/intro.mp3 via Fish Audio (for production static hosting).
 * Usage: npm run tts:intro
 */
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_VOICE_ID = 'a819cf68dbeb4a5a991954250bd5ab24'; // Pria Muda Jelas

async function loadEnvValue(key) {
  if (process.env[key]) return process.env[key];
  try {
    const envFile = await readFile(path.join(root, '.env'), 'utf8');
    const line = envFile.split('\n').find((row) => row.startsWith(`${key}=`));
    if (!line) return '';
    return line.slice(`${key}=`.length).trim().replace(/^["']|["']$/g, '');
  } catch {
    return '';
  }
}

async function main() {
  const apiKey = await loadEnvValue('FISH_API_KEY');
  if (!apiKey) {
    console.error('Missing FISH_API_KEY in .env');
    process.exit(1);
  }

  const voiceId = (await loadEnvValue('FISH_VOICE_ID')) || DEFAULT_VOICE_ID;
  const { text } = JSON.parse(
    await readFile(path.join(root, 'src/lib/introCopy.json'), 'utf8'),
  );

  const response = await fetch('https://api.fish.audio/v1/tts', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      model: 's2.1-pro-free',
    },
    body: JSON.stringify({
      text,
      format: 'mp3',
      normalize: true,
      reference_id: voiceId,
    }),
  });

  if (!response.ok) {
    console.error('Fish Audio error:', response.status, await response.text());
    process.exit(1);
  }

  const outDir = path.join(root, 'public', 'audio');
  const outFile = path.join(outDir, 'intro.mp3');
  await mkdir(outDir, { recursive: true });
  await writeFile(outFile, Buffer.from(await response.arrayBuffer()));
  console.log(`Wrote ${path.relative(root, outFile)} (voice ${voiceId})`);
}

main();
