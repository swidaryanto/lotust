// Lab experiments. Each one gets a row on the lab index and a quiet page
// at ?e=<slug>. Keep the page to a title and one short line.

export interface Experiment {
  slug: string
  name: string
  /** One line under the title. */
  summary: string
}

export const EXPERIMENTS: Experiment[] = [
  {
    slug: 'runner',
    name: 'Runner',
    summary: 'A pixel trail runner. Lawu, 7K.',
  },
]

export const findExperiment = (slug: string | null) => EXPERIMENTS.find((e) => e.slug === slug)
