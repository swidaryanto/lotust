// Lab projects. Each one gets a row on the lab index and a short detail
// page at ?p=<slug>. Facts come from each project's README; keep them true.

export type Status = 'Shipped' | 'Live' | 'Prototype' | 'Local tool'

export interface Project {
  slug: string
  name: string
  /** One line: what it does. */
  summary: string
  kind: string
  status: Status
  /** Optional link, e.g. a live demo. Leave out when there is none yet. */
  link?: { label: string; href: string }
  /** Detail page: what it does, as short bullets. */
  features: string[]
  /** Detail page: how it's built, as short bullets. */
  build: string[]
}

export const PROJECTS: Project[] = [
  {
    slug: 'tomat',
    name: 'Tomat',
    summary:
      'A Pomodoro timer in the menu bar. Each theme draws the timer as a small piece of hardware: an amp, a stopwatch, a radio.',
    kind: 'Mac app',
    status: 'Shipped',
    features: [
      'Pomodoro cycle: 25 min focus, 5 min break, 15 min long break after every 4th focus. All adjustable.',
      'Task list with a time box per task. Ticking one off moves the timer to the next.',
      'Focus mode folds the list into a "Now / Up next" strip, or a compact mini strip.',
      'A notch strip on the top edge shows the current task and time, over full-screen apps too.',
      'Overtime keeps counting, so you can keep or discard the extra minutes.',
      'Six themes: Midnight, Graphite, Graphite Light, LED, Radio and Stopwatch. ⌃⌥Space starts and pauses from anywhere.',
    ],
    build: [
      'Native Swift with SwiftUI and AppKit, no Dock icon.',
      'Unit tests for the timer, the side tab and the notch strip.',
      'A snapshot flag renders every theme and Settings page to PNG, so I review the UI without clicking around.',
      'A separate sandboxed build target for the App Store.',
    ],
  },
  {
    slug: 'mdtoppt',
    name: 'mdtoppt',
    summary: 'Turns Markdown into slides with a live preview, themes, speaker notes and PPTX export.',
    kind: 'Web app',
    status: 'Live',
    link: { label: 'Open mdtoppt', href: 'https://emditoppt.vercel.app/' },
    features: [
      'Live slide preview while you type Markdown. A line with --- starts a new slide.',
      'Layouts: title, two-column, quote, image-left and full-bleed.',
      'Speaker notes inside :::notes blocks.',
      'Six themes: warm, hypepedia, spruce, cobalt, clay and nocturne.',
      'Export to PowerPoint (.pptx), PDF, Markdown or a session file.',
    ],
    build: [
      'Web app with PptxGenJS for the PowerPoint export.',
      'Your session is kept in the browser and in the URL (theme and slide), so a link reopens where you were.',
      'Deployed on Vercel.',
    ],
  },
  {
    slug: 'font-playground',
    name: 'Font Playground',
    summary:
      'Pairs Google Fonts on a real article, not a specimen line, then copies the CSS for exactly what you used.',
    kind: 'Web app',
    status: 'Prototype',
    features: [
      'Live preview on a real article with seven style levels, from eyebrow to caption.',
      'The full Google Fonts catalogue, about 1,900 families.',
      'Only the weights a family really ships are offered and loaded.',
      'Per-style controls for family, weight, size, leading, tracking and alignment.',
      'Body font suggestions based on the heading font, then one click to copy the CSS.',
    ],
    build: [
      'Next.js (App Router), React and CSS Modules. No UI libraries.',
      'Font metadata from Fontsource; fonts load on demand from the Google Fonts API.',
      'Design-tool shortcuts: V to select a style, T to edit text in place.',
    ],
  },
  {
    slug: 'audio-to-text',
    name: 'Audio to Text',
    summary:
      'Transcribes Indonesian interview recordings on my Mac, with speaker labels. No audio leaves the machine.',
    kind: 'Web app, runs offline',
    status: 'Local tool',
    features: [
      'Upload an interview, get a true verbatim and a clean verbatim transcript.',
      'Speakers are detected from their voices and matched to the names you type.',
      'A glossary helps names and terms come out spelled right.',
      'Fix any line, reorder speakers, then download.',
    ],
    build: [
      'Runs fully on my Mac: ffmpeg cleans the audio, Whisper large-v3 with Silero VAD transcribes.',
      'Speaker detection with on-device voice models takes about a minute per 25-minute file.',
      'Clean verbatim is made from the same pass by removing fillers, stutters and false starts.',
    ],
  },
  {
    slug: 'ilo',
    name: 'Ilo',
    summary:
      'A journal organised by the hour of the day, so you can find what you were thinking at 9am or midnight.',
    kind: 'Web app',
    status: 'Prototype',
    features: [
      'Each hour of the day has its own space. The current hour is in focus, the rest are softened.',
      'Auto-saves as you type. Arrow keys move between hours.',
      'Tag each entry with a mood to see patterns over time.',
      'List and calendar views, dark and light theme.',
      'No account needed. Sign in with Google to sync.',
    ],
    build: ['Web app with Supabase for sync and Google sign-in.'],
  },
]

export const findProject = (slug: string | null) => PROJECTS.find((p) => p.slug === slug)
