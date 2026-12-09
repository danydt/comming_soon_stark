import type { MetadataRoute } from 'next'

import { serverURL } from '@/lib/env'

/** robots.txt : tout le site public, sauf l'administration et l'API (les images /og restent lisibles par les réseaux sociaux). */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] }],
    sitemap: `${serverURL()}/sitemap.xml`,
    host: serverURL(),
  }
}
