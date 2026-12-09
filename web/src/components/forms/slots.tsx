import type { ComponentProps } from 'react'

import { ContactForm } from './ContactForm'
import { DonationForm } from './DonationForm'

/**
 * Enveloppes serveur des formulaires, importées dynamiquement par RenderBlocks (`next/dynamic`).
 * Next ne découpe pas un composant client importé dynamiquement par un composant serveur, mais
 * il découpe les composants clients enfants d'un composant serveur importé dynamiquement : zod
 * et le code des formulaires ne partent ainsi que sur les pages qui ont un formulaire (D35).
 */
export function ContactFormSlot(props: ComponentProps<typeof ContactForm>) {
  return <ContactForm {...props} />
}

export function DonationFormSlot(props: ComponentProps<typeof DonationForm>) {
  return <DonationForm {...props} />
}
