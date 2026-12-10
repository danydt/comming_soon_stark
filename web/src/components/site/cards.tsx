import { ArrowRight, MapPin } from 'lucide-react'
import NextLink from 'next/link'
import { getTranslations } from 'next-intl/server'

import type { Locale } from '@/i18n/routing'
import { hrefFor } from '@/lib/links'
import { PROVINCES } from '@/lib/provinces'
import { cn } from '@/lib/utils'
import type { Partner, Post, Product, Project, Sector, Team } from '@/payload-types'

import { MediaImage, SectorIcon, initials } from './primitives'

export const provinceName = (value: string, locale: Locale) =>
  PROVINCES.find((p) => p.value === value)?.[locale] ?? value

export function formatAmount(locale: Locale, value: number, currency: string) {
  return new Intl.NumberFormat(locale === 'fr' ? 'fr-FR' : 'en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatDate(locale: Locale, iso: string) {
  return new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(iso))
}

const cardBase =
  'group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface transition-shadow hover:shadow-[0_8px_30px_rgba(12,12,12,0.08)]'

/** Lien qui couvre toute la carte (un seul lien par carte, accessible). */
const stretched = "after:absolute after:inset-0 after:content-['']"

/* ----------------------------------------------------------------- Secteur */

export function SectorCard({
  sector,
  locale,
  wide = false,
}: {
  sector: Sector
  locale: Locale
  wide?: boolean
}) {
  const hasImage = Boolean(sector.coverImage && typeof sector.coverImage === 'object')
  // Grande carte : photo (ou fond sombre et pictogramme en filigrane), texte blanc en bas.
  return (
    <article
      className={cn(
        'group relative isolate flex h-full min-h-80 flex-col justify-end overflow-hidden rounded-[var(--radius-card)] bg-brand-black p-6 text-white sm:aspect-[4/5] sm:min-h-0 sm:p-7',
        wide && 'lg:aspect-auto',
      )}
    >
      {hasImage ? (
        <MediaImage
          media={sector.coverImage}
          size="card"
          fill
          sizes={
            wide
              ? '(min-width: 1024px) 66vw, (min-width: 640px) 50vw, 100vw'
              : '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'
          }
          className="-z-20 object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <SectorIcon
          name={sector.icon}
          className="absolute -top-6 -right-6 -z-20 size-56 text-white/[0.07] transition-transform duration-500 group-hover:scale-105"
        />
      )}
      <div aria-hidden="true" className="photo-scrim absolute inset-0 -z-10" />
      <span className="mb-auto inline-flex size-12 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/25">
        <SectorIcon name={sector.icon} className="size-6" />
      </span>
      <h3 className="mt-10 text-2xl">
        <NextLink
          href={hrefFor(locale, 'sectors', sector.slug)}
          className={cn(stretched, 'rounded-sm')}
        >
          {sector.title}
        </NextLink>
      </h3>
      <p className={cn('mt-3 text-[0.9375rem] text-[#e6e6e6]', wide && 'lg:max-w-md')}>
        {sector.tagline}
      </p>
      <ArrowRight
        aria-hidden="true"
        className="mt-5 size-5 text-white transition-transform group-hover:translate-x-1"
      />
    </article>
  )
}

/* ----------------------------------------------------------------- Projet */

export async function ProjectCard({ project, locale }: { project: Project; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'projects' })
  const sector = typeof project.sector === 'object' ? project.sector : null
  const count = project.beneficiaries?.count
  return (
    <article className={cardBase}>
      {project.coverImage && typeof project.coverImage === 'object' && (
        <div className="relative aspect-[16/10] overflow-hidden bg-surface-warm">
          <MediaImage
            media={project.coverImage}
            size="card"
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col p-6">
        <p className="eyebrow mb-2 text-xs">
          {project.featured ? t('featured') : (sector?.title ?? '')}
        </p>
        <h3 className="text-lg leading-snug">
          <NextLink
            href={hrefFor(locale, 'projects', project.slug)}
            className={cn(stretched, 'rounded-sm group-hover:text-brand-red')}
          >
            {project.title}
          </NextLink>
        </h3>
        <p className="mt-3 line-clamp-3 text-[0.9375rem] text-text-muted">{project.summary}</p>
        <dl className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-5 text-sm">
          <div className="flex items-center gap-1.5">
            <dt className="sr-only">{t('location')}</dt>
            <MapPin aria-hidden="true" className="size-4 text-brand-grey" />
            <dd>{project.location}</dd>
          </div>
          {typeof count === 'number' && (
            <div>
              <dt className="sr-only">{t('cases', { count })}</dt>
              <dd className="font-semibold">
                {t(
                  project.beneficiaries?.unit === 'beneficiaries'
                    ? 'beneficiaries'
                    : project.beneficiaries?.unit === 'sensitized'
                      ? 'sensitized'
                      : 'cases',
                  { count },
                )}
              </dd>
            </div>
          )}
        </dl>
      </div>
    </article>
  )
}

/* ------------------------------------------------------------- Actualité */

/** `featured` : grande carte horizontale (« À la une » de l'accueil). */
export async function PostCard({
  post,
  locale,
  featured = false,
}: {
  post: Post
  locale: Locale
  featured?: boolean
}) {
  const t = await getTranslations({ locale, namespace: 'posts' })
  return (
    <article className={cn(cardBase, featured && 'lg:flex-row')}>
      {post.coverImage && typeof post.coverImage === 'object' && (
        <div
          className={cn(
            'relative aspect-[16/10] overflow-hidden bg-surface-warm',
            featured && 'lg:aspect-auto lg:min-h-96 lg:w-3/5 lg:shrink-0',
          )}
        >
          <MediaImage
            media={post.coverImage}
            size={featured ? 'hero' : 'card'}
            fill
            sizes={
              featured
                ? '(min-width: 1024px) 60vw, 100vw'
                : '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'
            }
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      )}
      <div
        className={cn('flex flex-1 flex-col p-6', featured && 'sm:p-8 lg:justify-center lg:p-10')}
      >
        <p className="eyebrow mb-2 text-xs">
          {t(`categories.${post.category}`)} ·{' '}
          <time dateTime={post.publishedAt}>{formatDate(locale, post.publishedAt)}</time>
        </p>
        <h3 className={featured ? 'text-2xl leading-tight sm:text-3xl' : 'text-lg leading-snug'}>
          <NextLink
            href={hrefFor(locale, 'posts', post.slug)}
            className={cn(stretched, 'rounded-sm group-hover:text-brand-red')}
          >
            {post.title}
          </NextLink>
        </h3>
        <p
          className={cn(
            'mt-3 text-text-muted',
            featured ? 'text-base sm:text-lg' : 'line-clamp-3 text-[0.9375rem]',
          )}
        >
          {post.excerpt}
        </p>
        {featured && (
          <p
            aria-hidden="true"
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-red"
          >
            {t('readMore')} <ArrowRight className="size-4" />
          </p>
        )}
      </div>
    </article>
  )
}

/* ---------------------------------------------------------------- Produit */

export async function ProductCard({ product, locale }: { product: Product; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'products' })
  const brand = typeof product.brand === 'object' ? product.brand : null
  const photo = product.photos?.[0]
  return (
    <article className={cardBase}>
      <div className="relative aspect-square bg-surface-warm">
        {photo && typeof photo === 'object' && (
          <MediaImage
            media={photo}
            size="card"
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-contain p-4"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="eyebrow mb-2 text-xs">{t(`categories.${product.category}`)}</p>
        <h3 className="text-lg leading-snug">
          <NextLink
            href={hrefFor(locale, 'products', product.slug)}
            className={cn(stretched, 'rounded-sm group-hover:text-brand-red')}
          >
            {product.name}
          </NextLink>
        </h3>
        {brand && <p className="mt-1 text-sm text-text-muted">{brand.name}</p>}
        <p className="mt-auto pt-4">
          <AvailabilityBadge
            value={product.availability}
            label={t(`availability.${product.availability}`)}
          />
        </p>
      </div>
    </article>
  )
}

export function AvailabilityBadge({ value, label }: { value: string; label: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold',
        value === 'available' && 'bg-[#e8f3e9] text-success',
        value === 'on-order' && 'bg-[#fbf0e0] text-warning',
        value === 'unavailable' && 'bg-surface-warm text-text-muted',
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  )
}

/* ----------------------------------------------------------------- Équipe */

export async function TeamGrid({ members, locale }: { members: Team[]; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'team' })
  if (!members.length) return null
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {members.map((m) => (
        <li key={m.id} className="rounded-[var(--radius-card)] border border-line bg-surface p-6">
          <div className="mb-4 size-20 overflow-hidden rounded-full bg-surface-warm">
            {m.photo && typeof m.photo === 'object' ? (
              <MediaImage
                media={m.photo}
                size="thumbnail"
                sizes="80px"
                className="size-full object-cover"
              />
            ) : (
              <span
                role="img"
                aria-label={t('initials', { name: m.name })}
                className="flex size-full items-center justify-center font-heading text-2xl font-extrabold text-brand-red"
              >
                {initials(m.name)}
              </span>
            )}
          </div>
          <h3 className="text-lg leading-snug">{m.name}</h3>
          <p className="mt-1 text-sm font-semibold text-brand-red">{m.role}</p>
          {m.bio && <p className="mt-3 text-sm text-text-muted">{m.bio}</p>}
          {(m.training || m.experience) && (
            <dl className="mt-3 space-y-1 text-sm">
              {m.training && (
                <div>
                  <dt className="inline font-semibold">{t('training')} : </dt>
                  <dd className="inline text-text-muted">{m.training}</dd>
                </div>
              )}
              {m.experience && (
                <div>
                  <dt className="inline font-semibold">{t('experience')} : </dt>
                  <dd className="inline text-text-muted">{m.experience}</dd>
                </div>
              )}
            </dl>
          )}
        </li>
      ))}
    </ul>
  )
}

/* ------------------------------------------------------------ Partenaires */

export async function PartnerList({ partners, locale }: { partners: Partner[]; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'partners' })
  if (!partners.length) return null
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {partners.map((p) => {
        const body = (
          <>
            {p.logo && typeof p.logo === 'object' ? (
              <MediaImage
                media={p.logo}
                size="thumbnail"
                sizes="160px"
                className="h-12 w-auto object-contain"
              />
            ) : (
              <span className="font-heading text-lg leading-snug font-extrabold">{p.name}</span>
            )}
            <span className="eyebrow mt-2 block text-[0.6875rem]">{t(`types.${p.type}`)}</span>
          </>
        )
        return (
          <li
            key={p.id}
            className="flex min-h-28 flex-col justify-center rounded-[var(--radius-card)] border border-line bg-surface px-6 py-5"
          >
            {p.url ? (
              <a
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-sm hover:text-brand-red"
              >
                {body}
              </a>
            ) : (
              body
            )}
          </li>
        )
      })}
    </ul>
  )
}

/* --------------------------------------------------------- Chiffres clés */

export function FiguresGrid({
  items,
  dark = false,
}: {
  items: { id?: string | null; value: string; label: string }[]
  dark?: boolean
}) {
  if (!items.length) return null
  return (
    <dl
      className={cn(
        'grid grid-cols-2 gap-x-6 gap-y-10 lg:gap-x-10',
        // Une seule ligne sur grand écran quand il y a 3 ou 5 chiffres (pas de chiffre isolé).
        items.length === 3
          ? 'lg:grid-cols-3'
          : items.length === 5
            ? 'lg:grid-cols-5'
            : 'lg:grid-cols-4',
      )}
    >
      {items.map((f, i) => (
        <div key={f.id ?? i} className="reveal flex flex-col border-t-2 border-brand-red pt-5">
          {/* Le libellé (dt) précède la valeur dans le code, mais la valeur s'affiche en premier. */}
          <dt
            className={cn(
              'order-2 mt-3 text-[0.9375rem] sm:text-base',
              dark ? 'text-[#e6e6e6]' : 'text-text-muted',
            )}
          >
            {f.label}
          </dt>
          <dd className="order-1 font-heading text-[clamp(2.25rem,6vw,4rem)] leading-none font-extrabold tracking-[-0.02em]">
            {f.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/* ------------------------------------------------------------ Projet phare */

export async function FeaturedProject({
  project,
  locale,
  eyebrow,
}: {
  project: Project
  locale: Locale
  eyebrow?: string | null
}) {
  const t = await getTranslations({ locale, namespace: 'projects' })
  const count = project.beneficiaries?.count
  const funders = (project.funders ?? []).filter((f): f is Partner => typeof f === 'object')
  const hasImage = Boolean(project.coverImage && typeof project.coverImage === 'object')
  // Mise en récit : photo pleine largeur, carte blanche qui la recouvre en partie.
  return (
    <section className="relative isolate overflow-hidden bg-brand-black lg:py-28">
      {hasImage && (
        <div className="relative h-[52svh] lg:absolute lg:inset-0 lg:-z-10 lg:h-auto">
          <MediaImage
            media={project.coverImage}
            size="hero"
            fill
            sizes="100vw"
            className="object-cover"
          />
        </div>
      )}
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-0">
        <div
          className={cn(
            'reveal relative max-w-xl rounded-[var(--radius-card)] bg-surface p-6 shadow-[0_20px_60px_rgba(12,12,12,0.25)] sm:p-10',
            hasImage ? '-mt-24 lg:mt-0' : 'mt-16',
          )}
        >
          <p className="eyebrow mb-4 text-[0.8125rem]">{eyebrow || t('featured')}</p>
          <h2 className="headline text-[clamp(1.75rem,4vw,2.75rem)]">{project.title}</h2>
          <p className="mt-5 text-[1.0625rem] text-[#333]">{project.summary}</p>
          <dl className="mt-8 grid gap-5 sm:grid-cols-2">
            {typeof count === 'number' && (
              <div className="border-t-2 border-brand-red pt-3">
                <dt className="sr-only">{t('cases', { count })}</dt>
                <dd className="font-heading text-4xl font-extrabold">{count}</dd>
                <dd className="text-sm text-text-muted">{t('casesLabel')}</dd>
              </div>
            )}
            <div className="border-t-2 border-brand-red pt-3">
              <dt className="text-sm text-text-muted">{t('location')}</dt>
              <dd className="font-semibold">{project.location}</dd>
            </div>
            {funders.length > 0 && (
              <div className="border-t-2 border-brand-red pt-3 sm:col-span-2">
                <dt className="text-sm text-text-muted">{t('funders')}</dt>
                <dd className="font-semibold">{funders.map((f) => f.name).join(', ')}</dd>
              </div>
            )}
          </dl>
          <NextLink
            href={hrefFor(locale, 'projects', project.slug)}
            className="mt-10 inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-brand-red bg-brand-red px-5 py-3 font-semibold text-white hover:border-brand-red-deep hover:bg-brand-red-deep"
          >
            {t('seeProject')}
            <ArrowRight aria-hidden="true" className="size-5" />
          </NextLink>
        </div>
      </div>
    </section>
  )
}
