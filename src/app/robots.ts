import type { MetadataRoute } from 'next';

/** Rooms and personal lists are private to the browser, so there is nothing there for search engines. */
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/list'] }], sitemap: 'https://reelroom-ashen.vercel.app/sitemap.xml' };
}
