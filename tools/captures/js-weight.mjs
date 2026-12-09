// Poids du JavaScript client (gzip) chargé par chaque page : `node captures/js-weight.mjs [base] [chemins…]`.
// Lit les <script src> de la page servie (build de prod), les télécharge et additionne leur taille gzip.
import { gzipSync } from 'node:zlib'

const base = process.argv[2] ?? 'http://localhost:3100'
const paths = process.argv.slice(3).length
  ? process.argv.slice(3)
  : ['/fr', '/fr/secteurs/sante', '/fr/contact', '/fr/nous-soutenir', '/fr/realisations']

const cache = new Map()
async function gz(url) {
  if (!cache.has(url)) {
    const buf = Buffer.from(await (await fetch(url)).arrayBuffer())
    cache.set(url, gzipSync(buf, { level: 9 }).length)
  }
  return cache.get(url)
}

for (const path of paths) {
  const html = await (await fetch(base + path)).text()
  // Le polyfill « noModule » n’est pas chargé par les navigateurs récents : exclu.
  const srcs = [
    ...new Set(
      [...html.matchAll(/<script(?![^>]*noModule)[^>]+src="([^"]+)"/g)].map((m) => m[1]),
    ),
  ]
  const inline = [...html.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/g)]
    .map((m) => m[1])
    .join('')
  let total = 0
  for (const src of srcs) total += await gz(new URL(src.replace(/&amp;/g, '&'), base).href)
  const inlineGz = gzipSync(Buffer.from(inline)).length
  console.log(
    `${path.padEnd(24)} ${(total / 1024).toFixed(1).padStart(6)} Ko (${srcs.length} fichiers) + ${(inlineGz / 1024).toFixed(1)} Ko en ligne`,
  )
}
