import { Mail, MessageCircle } from 'lucide-react'
import { getTranslations } from 'next-intl/server'

import type { Locale } from '@/i18n/routing'
import { serverURL } from '@/lib/env'

import type { SiteSetting } from '@/payload-types'

/**
 * Réseaux sociaux de la fondation et boutons de partage.
 * Liens simples, rendus côté serveur : aucun script ni pixel tiers (vie privée, 3G).
 * lucide 1.x ne fournit plus les logos de marques : monogrammes texte, sans dépendance.
 */

export type SocialItem = { url: string; label: string; mark: string }

/** Comptes renseignés dans Réglages (une URL vide masque le réseau). */
export function socialItems(settings: SiteSetting): SocialItem[] {
  return [
    { url: settings.facebookUrl, label: 'Facebook', mark: 'f' },
    { url: settings.linkedinUrl, label: 'LinkedIn', mark: 'in' },
    { url: settings.xUrl, label: 'X', mark: 'X' },
  ].filter((s): s is SocialItem => Boolean(s.url))
}

const TONES = {
  dark: { link: 'hover:bg-white/10', mark: 'border-white/40' },
  light: { link: 'text-brand-black hover:bg-surface-warm', mark: 'border-line' },
}

export function SocialLinks({
  items,
  label,
  newTab,
  tone = 'light',
  className = '',
}: {
  items: SocialItem[]
  label: string
  newTab: string
  tone?: keyof typeof TONES
  className?: string
}) {
  if (items.length === 0) return null
  const styles = TONES[tone]
  return (
    <ul aria-label={label} className={`flex gap-1 ${className}`}>
      {items.map(({ url, label: name, mark }) => (
        <li key={name}>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${name} ${newTab}`}
            className={`inline-flex size-11 items-center justify-center rounded-md ${styles.link}`}
          >
            <span
              aria-hidden="true"
              className={`inline-flex size-8 items-center justify-center rounded-full border text-sm font-semibold ${styles.mark}`}
            >
              {mark}
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}

/** Adresses de partage natives de chaque réseau (aucun script). */
export function shareTargets(url: string, title: string) {
  const u = encodeURIComponent(url)
  const t = encodeURIComponent(title)
  return [
    { id: 'whatsapp', name: 'WhatsApp', href: `https://wa.me/?text=${t}%20${u}` },
    { id: 'facebook', name: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    {
      id: 'linkedin',
      name: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
    },
    { id: 'x', name: 'X', href: `https://x.com/intent/post?text=${t}&url=${u}` },
    { id: 'email', name: 'E-mail', href: `mailto:?subject=${t}&body=${u}` },
  ] as const
}

// X : le nom du réseau est déjà la lettre, pas de monogramme en double.
const MARKS: Record<string, string> = { facebook: 'f', linkedin: 'in', x: '' }

/** Boutons de partage d'un contenu (`path` : adresse relative de la page dans la langue). */
export async function ShareLinks({
  locale,
  path,
  title,
}: {
  locale: Locale
  path: string
  title: string
}) {
  const t = await getTranslations({ locale, namespace: 'common' })
  return (
    <section aria-labelledby="partage" className="mt-12 border-t border-line pt-6">
      <h2 id="partage" className="eyebrow mb-3 text-[0.8125rem]">
        {t('share.title')}
      </h2>
      <ul className="flex flex-wrap gap-2" data-share>
        {shareTargets(`${serverURL()}${path}`, title).map(({ id, name, href }) => {
          const email = id === 'email'
          return (
            <li key={id}>
              <a
                href={href}
                {...(email
                  ? {}
                  : {
                      target: '_blank',
                      rel: 'noopener noreferrer',
                      'aria-label': `${t('share.on', { network: name })} ${t('newTab')}`,
                    })}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold hover:border-brand-black"
              >
                {(id === 'whatsapp' || email || MARKS[id]) && (
                  <span aria-hidden="true" className="inline-flex w-5 justify-center">
                    {id === 'whatsapp' ? (
                      <MessageCircle className="size-4" />
                    ) : email ? (
                      <Mail className="size-4" />
                    ) : (
                      MARKS[id]
                    )}
                  </span>
                )}
                {email ? t('share.email') : name}
              </a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
