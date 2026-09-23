import type { Connect, Plugin } from 'vite';
import { loadEnv } from 'vite';
import introCopy from './src/lib/introCopy.json';

/** Default Fish Audio public voice: Pria Muda Jelas (Indonesian male). */
const DEFAULT_FISH_VOICE_ID = 'a819cf68dbeb4a5a991954250bd5ab24';

const INTRO_TTS_TEXT = introCopy.text;

async function readJsonBody(req: Connect.IncomingMessage): Promise<{ text?: string }> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  if (chunks.length === 0) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as { text?: string };
  } catch {
    return {};
  }
}

function createTtsMiddleware(apiKey: string, voiceId: string): Connect.NextHandleFunction {
  return async (req, res) => {
    if (req.method === 'OPTIONS') {
      res.statusCode = 204;
      res.end();
      return;
    }

    if (req.method !== 'POST') {
      res.statusCode = 405;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Method not allowed' }));
      return;
    }

    if (!apiKey) {
      res.statusCode = 503;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'FISH_API_KEY is not configured' }));
      return;
    }

    try {
      const body = await readJsonBody(req);
      const text = (body.text || INTRO_TTS_TEXT).trim();
      if (!text) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: 'Missing text' }));
        return;
      }

      const fishResponse = await fetch('https://api.fish.audio/v1/tts', {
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

      if (!fishResponse.ok) {
        const errText = await fishResponse.text();
        res.statusCode = fishResponse.status;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({
          error: 'Fish Audio TTS failed',
          detail: errText.slice(0, 400),
        }));
        return;
      }

      const audio = Buffer.from(await fishResponse.arrayBuffer());
      res.statusCode = 200;
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Cache-Control', 'no-store');
      res.end(audio);
    } catch (error) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({
        error: 'TTS proxy error',
        detail: error instanceof Error ? error.message : 'Unknown error',
      }));
    }
  };
}

export function fishTtsApiPlugin(): Plugin {
  return {
    name: 'fish-tts-api',
    configureServer(server) {
      const env = loadEnv(server.config.mode, server.config.envDir || process.cwd(), '');
      const voiceId = env.FISH_VOICE_ID || DEFAULT_FISH_VOICE_ID;
      server.middlewares.use('/api/tts', createTtsMiddleware(env.FISH_API_KEY || '', voiceId));
    },
    configurePreviewServer(server) {
      const env = loadEnv(server.config.mode, server.config.envDir || process.cwd(), '');
      const voiceId = env.FISH_VOICE_ID || DEFAULT_FISH_VOICE_ID;
      server.middlewares.use('/api/tts', createTtsMiddleware(env.FISH_API_KEY || '', voiceId));
    },
  };
}
