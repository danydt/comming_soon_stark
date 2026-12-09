import { describe, expect, it } from 'vitest'

import { articleLd, breadcrumbLd, organizationLd, productLd, serializeLd } from '@/lib/jsonld'
import { shareTargets } from '@/lib/social'
import type { Post, Product, SiteSetting } from '@/payload-types'

const base = 'https://fondationstarkhold.org'

const settings = {
  id: 1,
  name: 'Fondation Stark Hold Solutions',
  shortName: 'FSHS',
  tagline: 'Aller plus loin ensemble',
  homePage: 1,
  phone: '+243 904 947 476',
  email: 'contact@fondationstarkhold.org',
  headOffice: 'Kinshasa, RD Congo',
  whatsappNumber: '+243904947476',
  whatsappMessage: 'Bonjour',
  facebookUrl: 'https://facebook.com/fshs',
  linkedinUrl: '',
  xUrl: null,
} as SiteSetting

describe('JSON-LD', () => {
  it('décrit la fondation (NGO) avec seulement les réseaux renseignés', () => {
    const ld = organizationLd(settings, 'fr', base)
    expect(ld).toMatchObject({
      '@type': 'NGO',
      '@id': `${base}/#organization`,
      url: `${base}/fr`,
      address: { addressCountry: 'CD' },
      sameAs: ['https://facebook.com/fshs'],
    })
  })

  it('omet sameAs quand aucun réseau n’est renseigné', () => {
    const ld = organizationLd({ ...settings, facebookUrl: null }, 'en', base)
    expect(ld).not.toHaveProperty('sameAs')
  })

  it('fil d’Ariane : positions et adresses absolues, page courante sans adresse', () => {
    const ld = breadcrumbLd([{ href: '/fr', label: 'Accueil' }, { label: 'Santé' }], base)
    expect(ld.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${base}/fr` },
      { '@type': 'ListItem', position: 2, name: 'Santé' },
    ])
  })

  it('article : auteur, dates et éditeur', () => {
    const post = {
      title: 'Titre',
      excerpt: 'Résumé',
      publishedAt: '2026-11-01T00:00:00.000Z',
      updatedAt: '2026-11-02T00:00:00.000Z',
      author: 'Équipe FSHS',
      coverImage: { url: '/api/media/file/a.jpg', alt: '' },
    } as unknown as Post
    expect(articleLd(post, `${base}/fr/actualites/titre`, 'fr', base)).toMatchObject({
      '@type': 'NewsArticle',
      datePublished: '2026-11-01T00:00:00.000Z',
      image: [`${base}/api/media/file/a.jpg`],
      author: { '@type': 'Person', name: 'Équipe FSHS' },
      publisher: { '@id': `${base}/#organization` },
    })
  })

  it('produit : marque et caractéristiques, jamais de prix ni d’offre', () => {
    const product = {
      name: 'Aliment 3 mm',
      brand: { name: 'Marque' },
      specs: [{ label: 'Protéines', value: '32 %' }],
      photos: [],
    } as unknown as Product
    const ld = productLd(product, `${base}/fr/produits/aliment`, base)
    expect(ld).toMatchObject({ '@type': 'Product', brand: { name: 'Marque' } })
    expect(ld).not.toHaveProperty('offers')
    expect(JSON.stringify(ld)).not.toMatch(/price/i)
  })

  it('échappe « < » pour qu’aucun texte ne ferme la balise script', () => {
    expect(serializeLd({ name: '</script><script>alert(1)</script>' })).not.toContain('<')
  })
})

describe('Partage', () => {
  it('encode le titre et l’adresse pour chaque réseau', () => {
    const targets = shareTargets(`${base}/fr/realisations/a?b=1`, 'Santé & co')
    expect(targets.map((t) => t.id)).toEqual(['whatsapp', 'facebook', 'linkedin', 'x', 'email'])
    for (const t of targets) {
      expect(t.href).toContain(encodeURIComponent(`${base}/fr/realisations/a?b=1`))
      expect(t.href).not.toContain(' ')
    }
    expect(targets.find((t) => t.id === 'x')?.href).toContain('text=Sant%C3%A9%20%26%20co')
  })
})
