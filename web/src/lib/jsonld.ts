import type { Locale } from '@/i18n/routing'
import type { Brand, Media, Post, Product, SiteSetting } from '@/payload-types'

/**
 * Données structurées schema.org (JSON-LD) : la fondation (NGO) sur toutes les pages, le fil
 * d'Ariane, les actualités (Article) et les produits (Product, sans prix : pas de vente en ligne).
 * Aucune donnée inventée : seuls les champs renseignés dans l'administration sont repris.
 */

type Thing = Record<string, unknown>

const absolute = (base: string, url: string) => (/^https?:\/\//.test(url) ? url : `${base}${url}`)

function imageUrl(base: string, image: number | Media | null | undefined): string | undefined {
  if (!image || typeof image !== 'object' || !image.url) return undefined
  return absolute(base, image.sizes?.hero?.url ?? image.url)
}

/** Identifiant stable de la fondation, référencé par les articles et les produits. */
export const orgId = (base: string) => `${base}/#organization`

export function organizationLd(settings: SiteSetting, locale: Locale, base: string): Thing {
  const sameAs = [settings.facebookUrl, settings.linkedinUrl, settings.xUrl].filter(
    (url): url is string => Boolean(url),
  )
  return {
    '@context': 'https://schema.org',
    '@type': 'NGO',
    '@id': orgId(base),
    name: settings.name,
    ...(settings.shortName ? { alternateName: settings.shortName } : {}),
    slogan: settings.tagline,
    url: `${base}/${locale}`,
    logo: `${base}/apple-icon.png`,
    image: `${base}/brand/og-default.png`,
    telephone: settings.phone,
    email: settings.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings.headOffice,
      addressCountry: 'CD',
    },
    ...(sameAs.length ? { sameAs } : {}),
  }
}

export function breadcrumbLd(items: { href?: string; label: string }[], base: string): Thing {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.label,
      // Le dernier élément (page courante) peut omettre l'adresse.
      ...(item.href ? { item: absolute(base, item.href) } : {}),
    })),
  }
}

export function articleLd(post: Post, url: string, locale: Locale, base: string): Thing {
  const image = imageUrl(base, post.coverImage)
  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: post.title,
    description: post.excerpt,
    inLanguage: locale,
    mainEntityOfPage: url,
    url,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    ...(image ? { image: [image] } : {}),
    author: post.author
      ? { '@type': 'Person', name: post.author }
      : { '@type': 'Organization', '@id': orgId(base) },
    publisher: { '@id': orgId(base) },
  }
}

export function productLd(product: Product, url: string, base: string): Thing {
  const images = (product.photos ?? [])
    .map((photo) => imageUrl(base, photo))
    .filter((u): u is string => Boolean(u))
  const brand = product.brand && typeof product.brand === 'object' ? (product.brand as Brand) : null
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    url,
    ...(product.excerpt ? { description: product.excerpt } : {}),
    ...(images.length ? { image: images } : {}),
    ...(brand ? { brand: { '@type': 'Brand', name: brand.name } } : {}),
    ...(product.specs?.length
      ? {
          additionalProperty: product.specs.map((s) => ({
            '@type': 'PropertyValue',
            name: s.label,
            value: s.value,
          })),
        }
      : {}),
  }
}

/** Sérialise pour une balise <script> : « < » échappé pour qu'aucun texte ne ferme la balise. */
export const serializeLd = (data: Thing | Thing[]) => JSON.stringify(data).replace(/</g, '\\u003c')
