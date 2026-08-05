/**
 * Generate short A/B preview clips for Indonesian male voice alternatives.
 * Usage: npm run tts:previews
 */
import { mkdir, writeFile, readFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const VOICES = [
  {
    slug: '1-calm-indonesian-narrator',
    id: '5df72f90f18746e68347b13b54b7570e',
    label: 'Calm Indonesian Narrator',
  },
  {
    slug: '2-penyiar-pria-informatif',
    id: '5ddafbeee5234e54894c171ed5d34817',
    label: 'Penyiar Pria Informatif',
  },
  {
    slug: '3-pria-muda-jelas',
    id: 'a819cf68dbeb4a5a991954250bd5ab24',
    label: 'Pria Muda Jelas',
  },
];

const PREVIEW_TEXT =
  'Hi, I am a senior product designer at Hypefast. I work on B2B SaaS, operational apps, and internal platforms.';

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

  const outDir = path.join(root, 'public', 'audio', 'voice-previews');
  await mkdir(outDir, { recursive: true });

  let ok = 0;
  for (const voice of VOICES) {
    process.stdout.write(`${voice.slug}… `);
    const response = await fetch('https://api.fish.audio/v1/tts', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        model: 's2.1-pro-free',
      },
      body: JSON.stringify({
        text: PREVIEW_TEXT,
        format: 'mp3',
        normalize: true,
        reference_id: voice.id,
      }),
    });

    if (!response.ok) {
      console.log(`FAIL ${response.status} ${(await response.text()).slice(0, 120)}`);
      continue;
    }

    const file = path.join(outDir, `${voice.slug}.mp3`);
    await writeFile(file, Buffer.from(await response.arrayBuffer()));
    console.log(`OK → ${path.relative(root, file)}`);
    console.log(`   ${voice.label}: set FISH_VOICE_ID=${voice.id}`);
    ok += 1;
  }

  if (ok === 0) {
    console.error('\nNo previews generated. Check FISH_API_KEY');
    process.exit(1);
  }

  console.log(`\nDone ${ok}/${VOICES.length}. Open http://localhost:5175/audio/voice-previews/`);
}

main();
