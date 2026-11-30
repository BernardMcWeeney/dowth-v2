import type { SiteSettings } from 'emdash';

export const SITE_URL = 'https://dowth.ie';
export const SITE_EMAIL = 'hello@dowth.ie';

export function publicOrigin(url: URL) {
  return import.meta.env.DEV ? url.origin : SITE_URL;
}

export function resolveSiteIdentity(settings: Partial<SiteSettings> | undefined) {
  return {
    siteTitle: settings?.title?.trim() || 'Dowth',
    siteTagline: settings?.tagline?.trim() ?? '',
    siteLogo: settings?.logo?.url ? settings.logo : null,
    titleSeparator: settings?.seo?.titleSeparator?.trim() || '–',
  };
}
