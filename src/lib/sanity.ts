import { createClient } from '@sanity/client';
import imageUrlBuilder from '@sanity/image-url';
import type { SanityImageSource } from '@sanity/image-url';

const projectId = import.meta.env.VITE_SANITY_PROJECT_ID;
const dataset = import.meta.env.VITE_SANITY_DATASET;
const apiVersion = import.meta.env.VITE_SANITY_API_VERSION || '2025-01-01';

export const hasSanityConfig = Boolean(projectId && dataset);

export const sanityClient = hasSanityConfig
  ? createClient({
      projectId,
      dataset,
      apiVersion,
      // CDN is faster for public reads (featured card, post lists).
      useCdn: true,
    })
  : null;

const builder = sanityClient ? imageUrlBuilder(sanityClient) : null;

export const urlFor = (source: SanityImageSource) => {
  if (!builder) return null;
  return builder.image(source);
};

const proxyFetch = async <T>(query: string, params: Record<string, unknown>): Promise<T> => {
  const response = await fetch('/api/sanity-query', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ query, params }),
  });
  const payload = await response.json() as { result?: T; error?: unknown };
  if (!response.ok || payload.error) {
    throw new Error('Sanity proxy failed');
  }
  return payload.result as T;
};

// Preview hosts are not on the Sanity CORS allow-list, so the browser fetch throws.
export const sanityFetch = async <T>(query: string, params: Record<string, unknown> = {}): Promise<T> => {
  if (sanityClient) {
    try {
      return await sanityClient.fetch<T>(query, params);
    } catch {
      // Fall through to the same-origin proxy.
    }
  }
  return proxyFetch<T>(query, params);
};
