import type { MetadataRoute } from 'next'

import { getPathname } from '@/i18n/navigation'
import { routing, type AppPathname, type Locale } from '@/i18n/routing'
import { getSettings, listForSitemap } from '@/lib/content'
import { serverURL } from '@/lib/env'
import { hrefFor } from '@/lib/links'

/**
 * sitemap.xml multilingue : une entrée par page et par langue, avec les adresses équivalentes
 * (`xhtml:link hreflang`, x-default = français). Contenu publié uniquement ; mis à jour avec le
 * cache de lecture (étiquettes des collections, D20/D26).
 */
export const revalidate = 3600

const LISTINGS: AppPathname[] = ['/', '/secteurs', '/realisations', '/produits', '/actualites']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = serverURL()
  const abs = (path: string) => `${base}${path}`
  const entries: MetadataRoute.Sitemap = []

  const push = (paths: Record<Locale, string>, lastModified?: string, priority = 0.6) => {
    const languages = {
      ...Object.fromEntries(routing.locales.map((l) => [l, abs(paths[l])])),
      'x-default': abs(paths[routing.defaultLocale]),
    }
    for (const locale of routing.locales)
      entries.push({
        url: abs(paths[locale]),
        lastModified,
        priority,
        alternates: { languages },
      })
  }

  for (const href of LISTINGS)
    push(
      Object.fromEntries(
        routing.locales.map((l) => [l, getPathname({ locale: l, href })]),
      ) as Record<Locale, string>,
      undefined,
      href === '/' ? 1 : 0.8,
    )

  const home = (await getSettings('fr')).homePage
  const homeSlug = typeof home === 'object' && home ? home.slug : undefined

  for (const collection of ['pages', 'sectors', 'projects', 'products', 'posts'] as const) {
    for (const doc of await listForSitemap(collection)) {
      if (collection === 'pages' && doc.slugs.fr === homeSlug) continue
      push(
        Object.fromEntries(
          routing.locales.map((l) => [l, hrefFor(l, collection, doc.slugs[l])]),
        ) as Record<Locale, string>,
        doc.updatedAt,
        collection === 'sectors' ? 0.8 : 0.6,
      )
    }
  }
  return entries
}
