/**
 * Hybrid home cards and the Study Case list share one order.
 * Merchanto and D2C have no published Sanity post, so those rows stay visible without a link.
 */

export interface WorkEntry {
  id: string;
  title: string;
  listMeta: string;
  homeMeta?: string;
  summary?: string;
  pinned?: boolean;
  /** In-app page id. Omitted when no real post exists. */
  page?: string;
  onHome?: boolean;
}

export const MELAKA_SLUG = 'designing-and-building-melaka-internal-tools-after-2-years-on-retool';

export const WORK_ENTRIES: WorkEntry[] = [
  {
    id: 'melaka',
    title: 'Melaka Internal Platform',
    homeMeta: 'Owned platform · About $4,000/year saved',
    listMeta: 'Project · Owned platform · About $4,000/year saved',
    summary:
      'Designed and built the catalog workflow after two years on Retool. Research, UI, and AI-assisted build I still own.',
    pinned: true,
    page: `cms-post:${MELAKA_SLUG}`,
    onHome: true,
  },
  {
    id: 'merchanto',
    title: 'Merchanto design system',
    homeMeta: 'Hypefast · Design systems',
    listMeta: 'Hypefast · Design systems',
    summary:
      'Shared components and patterns for internal and brand surfaces, so teams ship consistent UI faster.',
    onHome: true,
  },
  {
    id: 'd2c',
    title: 'D2C brand websites',
    homeMeta: '0→1 · Storefront UX',
    listMeta: '0→1 · Storefront UX',
    summary:
      'Three mobile-responsive brand sites from scratch. Clearer checkout and micro-interactions, shared with marketing and distribution.',
    onHome: true,
  },
  {
    id: 'aligning-ui',
    title: 'Aligning UI to user expectations',
    listMeta: 'Writing · Conversion',
    page: 'cms-post:aligning-ui-to-user-expectations-to-increase-conversion-rate',
  },
  {
    id: 'ghostty',
    title: 'Ghostty: terminal as design workflow',
    listMeta: 'Writing · Toolsmithing',
    page: 'cms-post:ghostty-terminal-new-experience',
  },
];

export const HOME_WORK = WORK_ENTRIES.filter((entry) => entry.onHome);
