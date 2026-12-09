/**
 * Captures de la phase 5 (partage, réseaux, images de partage, SEO) dans docs/captures/phase-5/.
 * Le site doit tourner (BASE_URL, par défaut http://localhost:3000).
 *
 *   node captures/phase-5.mjs            (depuis tools/)
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { chromium } from '@playwright/test'

const here = dirname(fileURLToPath(import.meta.url))
const out = join(here, '..', '..', 'docs', 'captures', 'phase-5')
mkdirSync(out, { recursive: true })

const BASE = process.env.BASE_URL ?? 'http://localhost:3000'
const PROJECT = '/fr/realisations/fistules-hgr-muya'

const browser = await chromium.launch()
try {
  for (const [vp, size] of [
    ['desktop', { width: 1366, height: 900 }],
    ['mobile', { width: 360, height: 780 }],
  ]) {
    const context = await browser.newContext({
      viewport: size,
      reducedMotion: 'reduce',
    })
    const page = await context.newPage()
    await page.goto(BASE + PROJECT, {
      waitUntil: 'networkidle',
      timeout: 240_000,
    })
    const share = page.locator('[data-share]').locator('xpath=..')
    await share.scrollIntoViewIfNeeded()
    await share.screenshot({ path: join(out, `partage-${vp}.png`) })
    console.log('✓', `partage-${vp}.png`)
    await context.close()
  }

  // Images de partage générées (/og) : une par type de contenu.
  const page = await browser.newPage()
  for (const [name, query] of [
    ['og-secteur', 'title=Santé&eyebrow=Secteur'],
    [
      'og-realisation',
      'title=Réparation des fistules et suivi post-opératoire — HGR Muya&eyebrow=Réalisation',
    ],
  ]) {
    const res = await page.request.get(
      `${BASE}/og?${new URLSearchParams(Object.fromEntries(new URLSearchParams(query)))}`,
    )
    writeFileSync(join(out, `${name}.png`), await res.body())
    console.log('✓', `${name}.png`)
  }

  // Extraits texte : robots.txt, début du sitemap, JSON-LD d'une réalisation.
  writeFileSync(
    join(out, 'robots.txt'),
    await (await page.request.get(`${BASE}/robots.txt`)).text(),
  )
  const sitemap = await (await page.request.get(`${BASE}/sitemap.xml`)).text()
  writeFileSync(join(out, 'sitemap.xml'), sitemap)
  await page.goto(BASE + PROJECT, { waitUntil: 'networkidle' })
  const ld = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((els) => els.map((el) => JSON.parse(el.textContent ?? '{}')))
  writeFileSync(join(out, 'jsonld-realisation.json'), JSON.stringify(ld, null, 2))
  console.log('✓ robots.txt, sitemap.xml, jsonld-realisation.json')
} finally {
  await browser.close()
}
