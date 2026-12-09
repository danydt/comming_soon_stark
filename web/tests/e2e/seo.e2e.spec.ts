import { expect, test } from '@playwright/test'

/** Phase 5 : référencement, partage et en-têtes de sécurité. */

const PROJECT = '/fr/realisations/fistules-hgr-muya'

test('sitemap.xml : pages des deux langues avec leurs équivalents hreflang', async ({
  request,
}) => {
  const res = await request.get('/sitemap.xml')
  expect(res.status()).toBe(200)
  const xml = await res.text()
  expect(xml).toContain('<loc>http')
  expect(xml).toMatch(/<loc>[^<]*\/fr\/secteurs\/sante<\/loc>/)
  expect(xml).toMatch(/hreflang="en" href="[^"]*\/en\/sectors\/health"/)
  expect(xml).toContain('hreflang="x-default"')
  // Ni l'administration ni la page d'accueil en double (/fr/accueil).
  expect(xml).not.toContain('/admin')
  expect(xml).not.toContain('/fr/accueil')
})

test('robots.txt : administration et API interdites, sitemap annoncé', async ({ request }) => {
  const txt = await (await request.get('/robots.txt')).text()
  expect(txt).toContain('Disallow: /admin')
  expect(txt).toContain('Disallow: /api/')
  expect(txt).not.toContain('Disallow: /og')
  expect(txt).toMatch(/Sitemap: .*\/sitemap\.xml/)
})

test('en-têtes de sécurité sur le site, noindex sur l’administration', async ({ request }) => {
  const site = await request.get('/fr', { maxRedirects: 0 })
  const h = site.headers()
  expect(h['strict-transport-security']).toContain('max-age=')
  expect(h['x-content-type-options']).toBe('nosniff')
  expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin')
  expect(h['permissions-policy']).toContain('camera=()')
  expect(h['content-security-policy']).toContain("frame-ancestors 'none'")
  expect(h['content-security-policy']).toContain("object-src 'none'")
  // Indices client de l'admin Payload : Critical-CH ferait rejouer chaque requête (D42).
  expect(h['critical-ch']).toBeUndefined()
  expect(h['x-powered-by']).toBeUndefined()

  const admin = await request.get('/admin', { maxRedirects: 0 })
  expect(admin.headers()['x-robots-tag']).toContain('noindex')
  expect(admin.headers()['content-security-policy']).not.toContain("default-src 'self'")
})

test('JSON-LD : fondation et fil d’Ariane sur une réalisation', async ({ page }) => {
  await page.goto(PROJECT)
  const blocks = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((els) => els.map((el) => JSON.parse(el.textContent ?? '{}')))
  const types = blocks.map((b) => b['@type'])
  expect(types).toContain('NGO')
  expect(types).toContain('BreadcrumbList')
  const crumbs = blocks.find((b) => b['@type'] === 'BreadcrumbList')
  expect(crumbs.itemListElement[0].item).toMatch(/\/fr$/)
})

test('partage : liens natifs sans script, ouverts dans un nouvel onglet', async ({ page }) => {
  await page.goto(PROJECT)
  const links = page.locator('[data-share] a')
  await expect(links).toHaveCount(5)
  const facebook = page.getByRole('link', { name: /Partager sur Facebook/ })
  await expect(facebook).toHaveAttribute('href', /facebook\.com\/sharer\/sharer\.php\?u=http/)
  await expect(facebook).toHaveAttribute('target', '_blank')
  await expect(facebook).toHaveAttribute('rel', /noopener/)
  await expect(page.getByRole('link', { name: 'Envoyer par e-mail' })).toHaveAttribute(
    'href',
    /^mailto:\?subject=/,
  )
})

test('image de partage générée quand le contenu n’a pas d’image', async ({ request }) => {
  const res = await request.get('/og?title=Test&eyebrow=Secteur')
  expect(res.status()).toBe(200)
  expect(res.headers()['content-type']).toContain('image/png')
})
