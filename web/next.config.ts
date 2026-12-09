import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

const dev = process.env.NODE_ENV !== 'production'

/**
 * Politique de sécurité du contenu (CSP) du site public, sans nonce : un nonce rendrait toutes
 * les pages dynamiques (plus de rendu statique ni de cache CDN), d'où 'unsafe-inline' pour les
 * scripts d'hydratation de Next. Les autres directives restent strictes : aucune origine tierce
 * pour les scripts, images de Supabase uniquement, carte OpenStreetMap seule iframe autorisée.
 */
const siteCsp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''} https://va.vercel-scripts.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.supabase.co",
  "font-src 'self'",
  `connect-src 'self' https://vitals.vercel-insights.com${dev ? ' ws:' : ''}`,
  'frame-src https://www.openstreetmap.org',
  "frame-ancestors 'none'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  ...(dev ? [] : ['upgrade-insecure-requests']),
].join('; ')

/** Administration Payload : interface riche (éditeur, aperçus) → CSP allégée, mais jamais encadrable. */
const adminCsp = [
  "frame-ancestors 'self'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
].join('; ')

const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  },
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    // Médias servis par Supabase Storage (bucket public) ou, en dev sans S3, par Payload.
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co', pathname: '/storage/v1/object/public/**' },
    ],
    localPatterns: [{ pathname: '/api/media/file/**' }, { pathname: '/brand/**' }],
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }
    return webpackConfig
  },
  // Fichiers lus à l'exécution par la route /og (polices et logo des images de partage).
  outputFileTracingIncludes: {
    '/og': ['./src/assets/og/**', './public/brand/logo-mark.svg'],
  },
  async headers() {
    return [
      // L'administration ne doit jamais être indexée (robots.txt ne suffit pas : une page
      // interdite au robot peut quand même apparaître dans les résultats si elle est liée).
      { source: '/:path*', headers: securityHeaders },
      {
        source: '/((?!admin|api).*)',
        headers: [{ key: 'Content-Security-Policy', value: siteCsp }],
      },
      {
        source: '/admin/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: adminCsp },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
    ]
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

const config = withPayload(withNextIntl(nextConfig), { devBundleServerPackages: false })
const withPayloadHeaders = config.headers

/**
 * Payload pose `Accept-CH`, `Vary` et `Critical-CH: Sec-CH-Prefers-Color-Scheme` sur toutes les
 * adresses (thème clair/sombre de l'admin). `Critical-CH` fait **rejouer chaque requête** par
 * Chrome (~0,7 s de LCP en plus) et `Vary` fragmente le cache CDN : limités à /admin (D42).
 */
export default {
  ...config,
  async headers() {
    const rules = (await withPayloadHeaders?.()) ?? []
    return rules.map((rule) =>
      rule.source === '/:path*' && rule.headers.some((h) => h.key === 'Critical-CH')
        ? { ...rule, source: '/admin/:path*' }
        : rule,
    )
  },
} satisfies NextConfig
