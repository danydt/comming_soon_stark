import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'
import type { Media } from '@/payload-types'

import { Container, MediaImage } from './primitives'

/**
 * En-tête des pages de liste et de détail.
 * - Avec photo : ouverture immersive, photo plein cadre, voile sombre, titre en blanc
 *   (comme l'accueil, en moins haut). Le fil d'Ariane est posé en haut de la photo.
 * - Sans photo : bandeau chaud, titre en grand (pages légales, contenu sans image).
 * `before` reçoit le fil d'Ariane, `aside` un élément placé au-dessus du titre (icône du secteur…),
 * `children` un élément placé sous l'introduction (bouton…).
 */
export function PageHeader({
  eyebrow,
  title,
  intro,
  image,
  before,
  aside,
  children,
}: {
  eyebrow?: string | null
  title: string
  intro?: string | null
  image?: number | Media | null
  before?: ReactNode
  aside?: ReactNode
  children?: ReactNode
}) {
  const hasImage = Boolean(image && typeof image === 'object' && image.url)

  if (!hasImage) {
    return (
      <div className="bg-surface-warm">
        {before}
        <Container className={cn('pb-14 sm:pb-20', before ? 'pt-4' : 'pt-12 sm:pt-20')}>
          <div className="max-w-3xl">
            {aside}
            {eyebrow && <p className="eyebrow mb-4 text-[0.8125rem] sm:text-sm">{eyebrow}</p>}
            <h1 className="display text-[clamp(2.25rem,6.5vw,4.25rem)]">{title}</h1>
            {intro && <p className="lede mt-6 text-[#333]">{intro}</p>}
          </div>
          {children}
        </Container>
      </div>
    )
  }

  return (
    <div className="relative isolate flex min-h-[64svh] items-end overflow-hidden bg-brand-black text-white sm:min-h-[70svh]">
      <MediaImage
        media={image}
        size="hero"
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover object-[center_30%]"
      />
      <div aria-hidden="true" className="photo-scrim absolute inset-0 -z-10" />
      {before && (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-b from-black/55 to-transparent"
          />
          {/* Fil d'Ariane en blanc sur la photo. */}
          <div className="absolute inset-x-0 top-0 [&_[aria-current]]:text-white [&_a:hover]:text-white [&_ol]:text-white/85">
            {before}
          </div>
        </>
      )}
      <Container className="w-full pt-32 pb-12 sm:pb-16 lg:pb-20">
        <div className="max-w-3xl [&_.eyebrow]:text-[#e6e6e6]">
          {aside}
          {eyebrow && <p className="eyebrow mb-4 text-[0.8125rem] sm:text-sm">{eyebrow}</p>}
          <h1 className="display text-[clamp(2.25rem,6.5vw,4.5rem)]">{title}</h1>
          {intro && <p className="lede mt-6 max-w-2xl text-[#f2f2f2]">{intro}</p>}
          {children}
        </div>
      </Container>
    </div>
  )
}
