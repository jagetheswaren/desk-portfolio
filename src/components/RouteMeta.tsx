import { useEffect } from 'react';

export interface RouteMetaProps {
  title: string;
  description: string;
  /** Pass true on 404 or private/error states so crawlers do not index them. */
  noIndex?: boolean;
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function syncCanonical(noIndex: boolean) {
  const existing = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  const host = window.location.hostname;
  const isLocal = host === 'localhost' || host === '127.0.0.1';
  if (noIndex || isLocal) {
    existing?.remove();
    return;
  }
  const href = `${window.location.origin}${window.location.pathname}`;
  const link = existing ?? document.createElement('link');
  link.rel = 'canonical';
  link.href = href;
  if (!existing) document.head.appendChild(link);
}

/**
 * Updates document title, SEO / Open Graph / Twitter metadata, and canonical URL
 * per route without external dependencies or invented production domains.
 */
export function RouteMeta({ title, description, noIndex = false }: RouteMetaProps) {
  useEffect(() => {
    document.title = title;
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');
    syncCanonical(noIndex);
  }, [title, description, noIndex]);

  return null;
}
