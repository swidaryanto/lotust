/**
 * List Fish Audio public voices (Indonesian / SEA).
 * Usage: npm run tts:voices
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function loadFishKey() {
  if (process.env.FISH_API_KEY) return process.env.FISH_API_KEY;
  const envFile = await readFile(path.join(root, '.env'), 'utf8');
  const line = envFile.split('\n').find((row) => row.startsWith('FISH_API_KEY='));
  if (!line) return '';
  return line.slice('FISH_API_KEY='.length).trim().replace(/^["']|["']$/g, '');
}

async function listVoices(apiKey, query) {
  const url = new URL('https://api.fish.audio/model');
  url.searchParams.set('page_size', '20');
  url.searchParams.set('page_number', '1');
  if (query.title) url.searchParams.set('title', query.title);
  if (query.language) url.searchParams.append('language', query.language);

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  if (!response.ok) {
    throw new Error(`${response.status} ${await response.text()}`);
  }
  return response.json();
}

async function main() {
  const apiKey = await loadFishKey();
  if (!apiKey) {
    console.error('Missing FISH_API_KEY');
    process.exit(1);
  }

  const searches = [
    { title: 'indonesia', language: 'id' },
    { title: 'indonesian', language: 'id' },
    { title: 'jakarta', language: 'id' },
    { language: 'id' },
    { title: 'asian male' },
  ];

  for (const query of searches) {
    const page = await listVoices(apiKey, query);
    console.log('\n===', JSON.stringify(query), `total=${page.total ?? page.items?.length ?? 0}`, '===');
    for (const voice of (page.items || []).slice(0, 8)) {
      const id = voice._id || voice.id;
      const langs = Array.isArray(voice.languages) ? voice.languages.join(',') : '';
      console.log(`${id}\t${voice.title || voice.name || ''}\t[${langs}]`);
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
