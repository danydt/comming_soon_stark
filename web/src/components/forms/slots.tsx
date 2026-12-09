'use client'

import dynamic from 'next/dynamic'

/**
 * Formulaires chargés à la demande (D35). Toutes les pages de contenu partagent la même route
 * (RenderBlocks) : importés directement, zod et les formulaires partiraient sur chacune. Un
 * `next/dynamic` côté client les place dans un fichier à part, demandé seulement par les pages
 * qui affichent un formulaire ; le rendu serveur (HTML complet) est conservé.
 */
export const ContactForm = dynamic(() => import('./ContactForm').then((m) => m.ContactForm))
export const DonationForm = dynamic(() => import('./DonationForm').then((m) => m.DonationForm))
