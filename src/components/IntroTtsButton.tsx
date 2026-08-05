import { useEffect, useRef, useState } from 'react';
import { ThinkingOrb } from 'thinking-orbs';
import { INTRO_TTS_TEXT } from '../lib/introCopy';

type PlayState = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

const STATIC_INTRO_AUDIO = '/audio/intro.mp3';

async function fetchLiveTtsBlob() {
  const response = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: INTRO_TTS_TEXT }),
  });

  if (!response.ok) {
    let detail = `HTTP ${response.status}`;
    try {
      const payload = await response.json() as { error?: string; detail?: string };
      detail = payload.detail || payload.error || detail;
    } catch {
      // ignore parse errors
    }
    throw new Error(detail);
  }

  return response.blob();
}

async function staticIntroExists() {
  try {
    const response = await fetch(STATIC_INTRO_AUDIO, { method: 'HEAD' });
    return response.ok;
  } catch {
    return false;
  }
}

export default function IntroTtsButton() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cacheRef = useRef<string | null>(null);
  const [playState, setPlayState] = useState<PlayState>('idle');
  const [errorDetail, setErrorDetail] = useState('');

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'none';
    audioRef.current = audio;
    const cache = cacheRef;

    const onPlaying = () => setPlayState('playing');
    const onPause = () => {
      if (!audio.ended) setPlayState('paused');
    };
    const onEnded = () => setPlayState('idle');
    const onError = () => {
      setPlayState('error');
      setErrorDetail('Audio failed to play');
    };

    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);

    return () => {
      audio.pause();
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
      const cachedUrl = cache.current;
      if (cachedUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(cachedUrl);
      }
      audioRef.current = null;
    };
  }, []);

  const resolveAudioUrl = async () => {
    if (cacheRef.current) return cacheRef.current;

    // Prefer shipped MP3 so play starts immediately.
    if (await staticIntroExists()) {
      cacheRef.current = STATIC_INTRO_AUDIO;
      return STATIC_INTRO_AUDIO;
    }

    try {
      const blob = await fetchLiveTtsBlob();
      const objectUrl = URL.createObjectURL(blob);
      cacheRef.current = objectUrl;
      return objectUrl;
    } catch (liveError) {
      throw liveError instanceof Error ? liveError : new Error('TTS unavailable');
    }
  };

  const handleClick = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (playState === 'playing') {
      audio.pause();
      return;
    }

    if (playState === 'paused' && audio.src) {
      try {
        await audio.play();
      } catch {
        setPlayState('error');
        setErrorDetail('Browser blocked audio playback');
      }
      return;
    }

    setPlayState('loading');
    setErrorDetail('');
    try {
      const url = await resolveAudioUrl();
      audio.src = url;
      audio.load();
      await audio.play();
    } catch (error) {
      cacheRef.current = null;
      setPlayState('error');
      setErrorDetail(error instanceof Error ? error.message : 'TTS failed');
    }
  };

  const label =
    playState === 'loading' ? 'Loading audio'
      : playState === 'playing' ? 'Pause intro audio'
        : playState === 'error' ? `Retry intro audio${errorDetail ? `: ${errorDetail}` : ''}`
          : 'Play intro audio';

  return (
    <button
      type="button"
      className={`intro-tts-button intro-tts-button--${playState}`}
      onClick={handleClick}
      aria-label={label}
      title={label}
      disabled={playState === 'loading'}
    >
      <span className="sr-only">{label}</span>
      {playState === 'loading' ? (
        <span className="intro-tts-spinner" aria-hidden="true" />
      ) : playState === 'playing' ? (
        <span className="intro-tts-orb" aria-hidden="true">
          <ThinkingOrb
            state="composing"
            size={64}
            theme="dark"
            aria-hidden
          />
        </span>
      ) : (
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path d="M8 5.5v13l11-6.5-11-6.5z" fill="currentColor" />
        </svg>
      )}
    </button>
  );
}
