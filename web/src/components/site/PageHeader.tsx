import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'
import type { Media } from '@/payload-types'

import { Container, MediaImage } from './primitives'

/**
 * En-tête des pages de liste et de détail.
 * - Avec photo : photo pleine largeur, puis carte blanche qui la chevauche (titre h1, introduction).
 * - Sans photo : bandeau chaud, titre en grand.
 * `before` reçoit le fil d'Ariane, `aside` un élément placé au-dessus du titre (icône du secteur…).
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
  const text = (
    <>
      {aside}
      {eyebrow && <p className="eyebrow mb-4 text-[0.8125rem] sm:text-sm">{eyebrow}</p>}
      <h1 className="display text-[clamp(2.25rem,6.5vw,4.25rem)]">{title}</h1>
      {intro && <p className="lede mt-6 text-[#333]">{intro}</p>}
    </>
  )

  if (!hasImage) {
    return (
      <div className="bg-surface-warm">
        {before}
        <Container className={cn('pb-14 sm:pb-20', before ? 'pt-4' : 'pt-12 sm:pt-20')}>
          <div className="max-w-3xl">{text}</div>
          {children}
        </Container>
      </div>
    )
  }

  return (
    <div className="bg-surface-warm pb-14 sm:pb-20">
      <div className="relative h-[46svh] min-h-72 overflow-hidden bg-brand-black sm:h-[58svh] lg:h-[64svh]">
        <MediaImage
          media={image}
          size="hero"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </div>
      <Container>
        <div className="relative -mt-24 max-w-3xl rounded-[var(--radius-card)] bg-surface p-6 shadow-[0_20px_60px_rgba(12,12,12,0.12)] sm:-mt-32 sm:p-10 lg:p-12">
          {before && <div className="-mx-4 -mt-4 mb-2 sm:-mx-6 lg:-mx-8">{before}</div>}
          {text}
        </div>
        {children}
      </Container>
    </div>
  )
}
