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

/**
 * Updates document title and core SEO / Open Graph / Twitter metadata per route
 * without external head-management dependencies.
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
  }, [title, description, noIndex]);

  return null;
}
