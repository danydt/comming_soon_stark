import { ArrowRight } from 'lucide-react'
import NextLink from 'next/link'
import { getTranslations } from 'next-intl/server'

import {
  FeaturedProject,
  FiguresGrid,
  PartnerList,
  PostCard,
  ProjectCard,
  SectorCard,
  TeamGrid,
} from '@/components/site/cards'
import {
  ButtonLinks,
  Container,
  MediaImage,
  Section,
  SectionHeading,
} from '@/components/site/primitives'
import { formContext } from '@/components/forms/context'
import { ContactForm, DonationForm } from '@/components/forms/slots'
import { ContactDetails } from '@/components/site/ContactDetails'
import { DrcMap } from '@/components/site/DrcMap'
import { RichText } from '@/components/site/RichText'
import { getPathname } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import {
  getSettings,
  listPartners,
  listPosts,
  listProducts,
  listProjects,
  listSectors,
  listTeam,
} from '@/lib/content'
import { hrefFor, resolveLink, type ResolvedLink } from '@/lib/links'
import { cn } from '@/lib/utils'
import type { Page, Project, Sector } from '@/payload-types'

type Block = NonNullable<Page['layout']>[number]
type Ctx = { locale: Locale; home?: string; first: boolean; isHome: boolean }

const links = (ctx: Ctx, items: { link: Parameters<typeof resolveLink>[1] }[] | null | undefined) =>
  (items ?? [])
    .map((i) => resolveLink(ctx.locale, i.link, ctx.home))
    .filter((l): l is ResolvedLink => l !== null)

const idOf = (v: number | { id: number } | null | undefined) =>
  v == null ? undefined : typeof v === 'object' ? v.id : v

/** Affiche les blocs d'une page dans l'ordre choisi dans l'admin. */
export async function RenderBlocks({
  blocks,
  locale,
  home,
  isHome = false,
}: {
  blocks: Page['layout']
  locale: Locale
  home?: string
  /** Page d'accueil : seule à afficher « En ce moment » dans son ouverture. */
  isHome?: boolean
}) {
  if (!blocks?.length) return null
  return (
    <>
      {blocks.map((block, i) => (
        <BlockSwitch
          key={block.id ?? i}
          block={block}
          ctx={{ locale, home, first: i === 0, isHome }}
        />
      ))}
    </>
  )
}

async function BlockSwitch({ block, ctx }: { block: Block; ctx: Ctx }) {
  switch (block.blockType) {
    case 'hero':
      return <Hero block={block} ctx={ctx} />
    case 'content':
      return (
        <Section>
          <div className="max-w-3xl">
            <SectionHeading eyebrow={block.eyebrow} title={block.heading} />
            <RichText data={block.content} />
          </div>
        </Section>
      )
    case 'keyFigures':
      return (
        <Section tone="warm">
          <SectionHeading
            center
            eyebrow={block.eyebrow}
            title={block.heading}
            intro={block.intro}
          />
          <FiguresGrid items={block.items ?? []} />
          {block.source && (
            <p className="mt-10 text-center text-sm text-text-muted">{block.source}</p>
          )}
        </Section>
      )
    case 'sectorsGrid':
      return <SectorsGrid block={block} ctx={ctx} />
    case 'projectsGrid':
      return <ProjectsGrid block={block} ctx={ctx} />
    case 'featuredProject':
      return <Featured block={block} ctx={ctx} />
    case 'team': {
      const members = await listTeam(ctx.locale, block.groups ?? [])
      if (!members.length) return null
      return (
        <Section>
          <SectionHeading eyebrow={block.eyebrow} title={block.heading} intro={block.intro} />
          <TeamGrid members={members} locale={ctx.locale} />
        </Section>
      )
    }
    case 'partners': {
      const partners = await listPartners(ctx.locale, block.types ?? [])
      if (!partners.length) return null
      return (
        <Section tone="warm">
          <SectionHeading eyebrow={block.eyebrow} title={block.heading} intro={block.intro} />
          <PartnerList partners={partners} locale={ctx.locale} />
        </Section>
      )
    }
    case 'gallery':
      return (
        <Section>
          <SectionHeading eyebrow={block.eyebrow} title={block.heading} />
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {(block.images ?? []).map((img, i) => (
              <li key={img.id ?? i}>
                <figure>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-surface-warm">
                    <MediaImage
                      media={img.image}
                      size="card"
                      fill
                      sizes="(min-width: 768px) 33vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                  {img.caption && (
                    <figcaption className="mt-2 text-sm text-text-muted">{img.caption}</figcaption>
                  )}
                </figure>
              </li>
            ))}
          </ul>
        </Section>
      )
    case 'cta': {
      const dark = block.tone === 'dark'
      const ctaLinks = links(ctx, block.links)
      // Appel à l'action : grand encadré arrondi (détaché du pied de page sombre),
      // texte en grand ; boutons à droite s'il y en a plusieurs, sinon sous le texte.
      const several = ctaLinks.length > 1
      return (
        <section className="py-16 sm:py-24">
          <Container>
            <div
              className={cn(
                'reveal grid items-center gap-10 rounded-[calc(var(--radius-card)*2)] px-6 py-12 sm:px-12 sm:py-16 lg:px-16',
                dark ? 'bg-brand-black text-white' : 'bg-surface-warm',
                several && 'lg:grid-cols-[1.4fr_1fr] lg:gap-16',
              )}
            >
              <div className="max-w-3xl">
                {block.heading && <h2 className="headline">{block.heading}</h2>}
                {block.text && (
                  <p className={cn('lede mt-6', dark ? 'text-[#e6e6e6]' : 'text-[#333]')}>
                    {block.text}
                  </p>
                )}
                {!several && <ButtonLinks links={ctaLinks} dark={dark} className="mt-10" />}
              </div>
              {several && (
                <ButtonLinks
                  links={ctaLinks}
                  dark={dark}
                  className="flex-col [&>*]:w-full [&>*]:justify-center"
                />
              )}
            </div>
          </Container>
        </section>
      )
    }
    case 'faq':
      return (
        <Section>
          <SectionHeading eyebrow={block.eyebrow} title={block.heading} />
          <div className="max-w-3xl divide-y divide-line border-y border-line">
            {(block.items ?? []).map((item, i) => (
              <details key={item.id ?? i} className="group py-2">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {item.question}
                  <span
                    aria-hidden="true"
                    className="text-brand-red transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <div className="pb-4">
                  <RichText data={item.answer} />
                </div>
              </details>
            ))}
          </div>
        </Section>
      )
    case 'latestPosts':
      return <LatestPosts block={block} ctx={ctx} />
    case 'contactInfo': {
      const [settings, form, products] = await Promise.all([
        getSettings(ctx.locale),
        formContext(ctx.locale),
        listProducts(ctx.locale),
      ])
      return (
        <Section>
          <SectionHeading eyebrow={block.eyebrow} title={block.heading} intro={block.intro} />
          <ContactDetails
            locale={ctx.locale}
            settings={settings}
            form={
              <ContactForm
                {...form}
                products={products.map((p) => ({ slug: p.slug ?? '', name: p.name }))}
              />
            }
          />
        </Section>
      )
    }
    case 'donationForm': {
      const form = await formContext(ctx.locale)
      return (
        <Section id="formulaire">
          <div className="mx-auto max-w-3xl">
            {(block.heading || block.intro) && (
              <SectionHeading eyebrow={block.eyebrow} title={block.heading} intro={block.intro} />
            )}
            <div className="rounded-[var(--radius-card)] border border-line p-6 sm:p-8">
              <DonationForm {...form} />
            </div>
          </div>
        </Section>
      )
    }
    case 'interventionMap': {
      const settings = await getSettings(ctx.locale)
      const zones = settings.interventionZones ?? []
      if (!zones.length) return null
      const t = await getTranslations({ locale: ctx.locale, namespace: 'about' })
      return (
        <Section tone="warm">
          <SectionHeading
            eyebrow={block.eyebrow}
            title={block.heading ?? t('mapTitle')}
            intro={block.intro ?? t('mapIntro')}
          />
          <DrcMap locale={ctx.locale} active={zones} />
        </Section>
      )
    }
    default:
      return null
  }
}

type BlockOf<T extends Block['blockType']> = Extract<Block, { blockType: T }>

/** Une actualité de moins de 90 jours est signalée dans l'ouverture (« En ce moment »). */
const NOW_WINDOW_MS = 90 * 24 * 60 * 60 * 1000
const isRecent = (iso: string) => Date.now() - new Date(iso).getTime() <= NOW_WINDOW_MS

async function NowBanner({ locale, dark }: { locale: Locale; dark: boolean }) {
  const { docs } = await listPosts(locale, 1, 1)
  const post = docs[0]
  if (!post || !isRecent(post.publishedAt)) return null
  const t = await getTranslations({ locale, namespace: 'posts' })
  return (
    <NextLink
      href={hrefFor(locale, 'posts', post.slug)}
      className={cn(
        'group mb-8 inline-flex max-w-full items-center gap-3 rounded-full py-1.5 pr-4 pl-1.5 text-sm backdrop-blur-sm transition-colors',
        dark
          ? 'bg-white/15 text-white hover:bg-white/25'
          : 'border border-line bg-surface text-brand-black hover:border-brand-red',
      )}
    >
      <span className="shrink-0 rounded-full bg-brand-red px-3 py-1 text-xs font-semibold text-white">
        {t('now')}
      </span>
      <span className="truncate font-semibold">{post.title}</span>
      <ArrowRight
        aria-hidden="true"
        className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
      />
    </NextLink>
  )
}

function Hero({ block, ctx }: { block: BlockOf<'hero'>; ctx: Ctx }) {
  const hasImage = Boolean(block.image && typeof block.image === 'object')
  const Title = ctx.first ? 'h1' : 'h2'
  if (!hasImage) {
    return (
      <section className="bg-surface-warm">
        <Container className="py-16 sm:py-24">
          <div className="max-w-3xl">
            {ctx.first && ctx.isHome && <NowBanner locale={ctx.locale} dark={false} />}
            {block.eyebrow && (
              <p className="eyebrow mb-5 text-[0.8125rem] sm:text-sm">{block.eyebrow}</p>
            )}
            <Title className="display">{block.title}</Title>
            {block.text && <p className="lede mt-6 text-[#333]">{block.text}</p>}
            <ButtonLinks links={links(ctx, block.links)} className="mt-10" />
          </div>
        </Container>
      </section>
    )
  }
  // Ouverture plein écran : photo, voile sombre, texte en grand posé dessus.
  return (
    <section
      className={cn(
        'relative isolate flex items-end overflow-hidden bg-brand-black text-white',
        ctx.isHome ? 'min-h-[78svh]' : 'min-h-[64svh] sm:min-h-[70svh]',
      )}
    >
      <MediaImage
        media={block.image}
        size="hero"
        fill
        priority={ctx.first}
        sizes="100vw"
        className="-z-20 object-cover object-[center_30%]"
      />
      <div aria-hidden="true" className="photo-scrim absolute inset-0 -z-10" />
      <Container className="pt-32 pb-14 sm:pb-20 lg:pb-24">
        <div className="max-w-3xl">
          {ctx.first && ctx.isHome && <NowBanner locale={ctx.locale} dark />}
          {block.eyebrow && (
            <p className="eyebrow mb-5 text-[0.8125rem] text-[#e6e6e6] sm:text-sm">
              {block.eyebrow}
            </p>
          )}
          <Title className="display">{block.title}</Title>
          {block.text && <p className="lede mt-6 max-w-2xl text-[#f2f2f2]">{block.text}</p>}
          <ButtonLinks links={links(ctx, block.links)} dark className="mt-10" />
        </div>
      </Container>
    </section>
  )
}

async function SectorsGrid({ block, ctx }: { block: BlockOf<'sectorsGrid'>; ctx: Ctx }) {
  const all = await listSectors(ctx.locale)
  const chosen = (block.sectors ?? []).map(idOf).filter((v): v is number => v !== undefined)
  const sectors: Sector[] = chosen.length
    ? chosen.map((id) => all.find((s) => s.id === id)).filter((s): s is Sector => Boolean(s))
    : all
  if (!sectors.length) return null
  return (
    <Section>
      <SectionHeading eyebrow={block.eyebrow} title={block.heading} intro={block.intro} />
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {sectors.map((s, i) => (
          // Nombre de secteurs non multiple de 3 : le premier s'étire pour remplir la grille.
          <li
            key={s.id}
            className={cn('reveal', i === 0 && sectors.length % 3 === 2 && 'lg:col-span-2')}
          >
            <SectorCard sector={s} locale={ctx.locale} wide={i === 0 && sectors.length % 3 === 2} />
          </li>
        ))}
      </ul>
    </Section>
  )
}

async function ProjectsGrid({ block, ctx }: { block: BlockOf<'projectsGrid'>; ctx: Ctx }) {
  const ids = (block.projects ?? []).map(idOf).filter((v): v is number => v !== undefined)
  const projects: Project[] = await listProjects(ctx.locale, {
    ids: ids.length ? ids : undefined,
    sector: ids.length ? undefined : idOf(block.sector),
    limit: block.limit ?? 6,
  })
  if (!projects.length) return null
  return (
    <Section>
      <SectionHeading eyebrow={block.eyebrow} title={block.heading} intro={block.intro} />
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <li key={p.id} className="reveal">
            <ProjectCard project={p} locale={ctx.locale} />
          </li>
        ))}
      </ul>
      <ButtonLinks links={links(ctx, block.links)} className="mt-10" />
    </Section>
  )
}

async function Featured({ block, ctx }: { block: BlockOf<'featuredProject'>; ctx: Ctx }) {
  const id = idOf(block.project)
  const [project] = await listProjects(
    ctx.locale,
    id ? { ids: [id], limit: 1 } : { featured: true, limit: 1 },
  )
  if (!project) return null
  return <FeaturedProject project={project} locale={ctx.locale} eyebrow={block.eyebrow} />
}

async function LatestPosts({ block, ctx }: { block: BlockOf<'latestPosts'>; ctx: Ctx }) {
  const { docs } = await listPosts(ctx.locale, 1, block.limit ?? 3)
  if (!docs.length) return null
  const t = await getTranslations({ locale: ctx.locale, namespace: 'posts' })
  const tc = await getTranslations({ locale: ctx.locale, namespace: 'common' })
  return (
    <Section>
      <SectionHeading eyebrow={block.eyebrow} title={block.heading ?? t('latest')} />
      {/* La plus récente en grand, les suivantes dessous : l'œil va d'abord à la dernière activité. */}
      <ul className="grid gap-5 sm:grid-cols-2">
        {docs.map((p, i) => (
          <li
            key={p.id}
            // La première occupe toute la largeur ; la dernière aussi si elle resterait seule.
            className={cn(
              'reveal',
              (i === 0 || (i === docs.length - 1 && docs.length % 2 === 0)) && 'sm:col-span-2',
            )}
          >
            <PostCard post={p} locale={ctx.locale} featured={i === 0} />
          </li>
        ))}
      </ul>
      <ButtonLinks
        className="mt-10"
        links={[
          {
            href: getPathname({ locale: ctx.locale, href: '/actualites' }),
            label: tc('seeAll'),
            external: false,
            newTab: false,
            style: 'outline',
          },
        ]}
      />
    </Section>
  )
}
