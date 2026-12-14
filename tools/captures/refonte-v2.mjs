/**
 * Captures pleine page de la refonte v2 dans docs/captures/refonte-v2/.
 * Le site doit tourner (BASE_URL, par défaut http://localhost:3000).
 *
 *   node captures/refonte-v2.mjs            (depuis tools/)
 */
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { chromium } from '@playwright/test'

const here = dirname(fileURLToPath(import.meta.url))
const out = join(here, '..', '..', 'docs', 'captures', 'refonte-v2')
mkdirSync(out, { recursive: true })

const BASE = process.env.BASE_URL ?? 'http://localhost:3000'
const PAGES = [
  ['accueil', '/fr'],
  ['secteurs', '/fr/secteurs'],
  ['sante', '/fr/secteurs/sante'],
  ['agriculture', '/fr/secteurs/agriculture'],
  ['realisation', '/fr/realisations/fistules-hgr-muya'],
  ['a-propos', '/fr/a-propos'],
  ['actualite-masa', '/fr/actualites/briefing-relais-communautaires-masa'],
  ['realisation-masa', '/fr/realisations/campagne-fistules-hgr-masa'],
]

const browser = await chromium.launch()
try {
  for (const [vp, size] of [
    ['desktop', { width: 1366, height: 900 }],
    ['mobile', { width: 375, height: 812 }],
  ]) {
    // Mouvement réduit : les apparitions au défilement sont affichées d'emblée sur la capture.
    const context = await browser.newContext({ viewport: size, reducedMotion: 'reduce' })
    const page = await context.newPage()
    for (const [name, path] of PAGES) {
      const res = await page.goto(BASE + path, { waitUntil: 'networkidle', timeout: 240_000 })
      if (!res?.ok()) {
        console.warn('✗', path, res?.status())
        continue
      }
      await page.screenshot({ path: join(out, `${name}-${vp}.png`), fullPage: true })
      console.log('✓', `${name}-${vp}.png`)
    }
    await context.close()
  }
} finally {
  await browser.close()
}
