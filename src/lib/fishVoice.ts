/** Default Fish Audio public voice: Pria Muda Jelas (Indonesian male). */
export const DEFAULT_FISH_VOICE_ID = 'a819cf68dbeb4a5a991954250bd5ab24';

/**
 * Indonesian male voice A/B options (swap FISH_VOICE_ID in .env, then npm run tts:intro).
 */
export const FISH_VOICE_ALTERNATIVES = [
  {
    id: '5df72f90f18746e68347b13b54b7570e',
    name: 'Calm Indonesian Narrator',
    note: 'Bahasa Indonesia narrator, also handles English',
  },
  {
    id: '5ddafbeee5234e54894c171ed5d34817',
    name: 'Penyiar Pria Informatif',
    note: 'Indonesian male broadcaster, id + en',
  },
  {
    id: 'a819cf68dbeb4a5a991954250bd5ab24',
    name: 'Pria Muda Jelas',
    note: 'Young clear Indonesian male (~20s–30s)',
  },
] as const;
