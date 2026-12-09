import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { ImageResponse } from 'next/og'

/**
 * Image de partage (Open Graph, 1200 × 630) générée aux couleurs de la charte, utilisée quand
 * un contenu n'a pas d'image : `/og?title=…&eyebrow=…`. Les textes sont tronqués ; la réponse
 * est mise en cache par le CDN (une image par couple titre/sur-titre).
 * Polices en woff (next/og ne lit pas le woff2), servies depuis src/assets/og (licence OFL).
 */

const SIZE = { width: 1200, height: 630 }
const assets = join(process.cwd(), 'src', 'assets', 'og')

const load = (file: string) => readFile(join(assets, file))

const clip = (value: string | null, max: number) => {
  const text = (value ?? '').replace(/\s+/g, ' ').trim()
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const title = clip(searchParams.get('title'), 110) || 'Fondation Stark Hold Solutions'
  const eyebrow = clip(searchParams.get('eyebrow'), 40)

  const [slab, josefin, inter, logo] = await Promise.all([
    load('roboto-slab-latin-800-normal.woff'),
    load('josefin-sans-latin-300-normal.woff'),
    load('inter-latin-600-normal.woff'),
    readFile(join(process.cwd(), 'public', 'brand', 'logo-mark.svg')),
  ])
  const logoSrc = `data:image/svg+xml;base64,${logo.toString('base64')}`
  const titleSize = title.length > 70 ? 56 : title.length > 40 ? 66 : 78

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        background: '#F5F3F0',
        color: '#0C0C0C',
      }}
    >
      <div style={{ width: 18, height: '100%', background: '#C00000', display: 'flex' }} />
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 80px 56px 72px',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- rendu next/og, pas une page */}
        <img src={logoSrc} width={66} height={81} alt="" />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {eyebrow && (
            <div
              style={{
                fontFamily: 'Josefin Sans',
                fontSize: 26,
                letterSpacing: '0.3em',
                textTransform: 'uppercase',
                color: '#595959',
                marginBottom: 22,
              }}
            >
              {eyebrow}
            </div>
          )}
          <div
            style={{
              fontFamily: 'Roboto Slab',
              fontSize: titleSize,
              lineHeight: 1.08,
              letterSpacing: '-0.015em',
            }}
          >
            {title}
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: 'Inter',
            fontSize: 24,
            color: '#595959',
          }}
        >
          <span>Fondation Stark Hold Solutions</span>
          <span style={{ color: '#C00000' }}>fondationstarkhold.org</span>
        </div>
      </div>
    </div>,
    {
      ...SIZE,
      fonts: [
        { name: 'Roboto Slab', data: slab, weight: 800, style: 'normal' },
        { name: 'Josefin Sans', data: josefin, weight: 300, style: 'normal' },
        { name: 'Inter', data: inter, weight: 600, style: 'normal' },
      ],
      headers: {
        'Cache-Control': 'public, max-age=86400, s-maxage=2592000, stale-while-revalidate=86400',
      },
    },
  )
}
