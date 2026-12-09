import createMiddleware from 'next-intl/middleware'

import { routing } from './i18n/routing'

// Next.js 16 : « proxy.ts » remplace « middleware.ts ».
export default createMiddleware(routing)

export const config = {
  // Exclut l'administration et l'API Payload, les images de partage (/og), les fichiers internes
  // de Next/Vercel et les fichiers statiques (dont sitemap.xml et robots.txt).
  // Antislash doublé : dans une chaîne JS, « \. » devient « . » et le motif exclurait presque tout.
  matcher: '/((?!api|admin|og(?:$|/)|_next|_vercel|.*\\..*).*)',
}
