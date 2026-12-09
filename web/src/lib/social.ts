/** Liens de partage (sans script tiers) : utilisés par ShareLinks, testés unitairement. */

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
