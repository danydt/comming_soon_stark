import { z } from 'zod/mini'

import { CONTACT_SUBJECTS, CURRENCIES, SUPPORT_AREAS, SUPPORT_TYPES, TIME_SLOTS } from './options'

/**
 * Validation des formulaires, partagée entre le navigateur et la Server Action.
 * Les messages d'erreur sont des **codes** (`required`, `phone`…), traduits côté interface
 * avec next-intl (`forms.errors.<code>`).
 * `zod/mini` (API fonctionnelle) plutôt que `zod` : ~30 Ko gzip de moins dans le navigateur (D35).
 */

export const MESSAGE_MAX = { donation: 1000, contact: 2000 } as const

/**
 * Met un numéro au format international. Préfixe +243 (RDC) par défaut :
 * `0812 345 678` → `+243812345678`, `00 33 6…` → `+336…`, `+1 202…` inchangé.
 * Renvoie `null` si le résultat n'a pas la forme d'un numéro E.164.
 */
export function normalizePhone(raw: string): string | null {
  const compact = raw.trim().replace(/[\s.\-()/]/g, '')
  if (!compact) return null
  let phone: string
  if (compact.startsWith('+')) phone = compact
  else if (compact.startsWith('00')) phone = `+${compact.slice(2)}`
  else if (compact.startsWith('243') && compact.length === 12) phone = `+${compact}`
  else if (compact.startsWith('0')) phone = `+243${compact.slice(1)}`
  else phone = `+243${compact}`
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) return null
  // Numéros congolais : 9 chiffres après l'indicatif.
  if (phone.startsWith('+243') && !/^\+243\d{9}$/.test(phone)) return null
  return phone
}

/** Montant saisi librement : « 1 000 », « 250,50 »… Vide → `undefined`. */
export function parseAmount(raw: unknown): number | undefined {
  if (typeof raw !== 'string') return raw === undefined || raw === null ? undefined : NaN
  const compact = raw.replace(/[\s  ]/g, '').replace(',', '.')
  if (!compact) return undefined
  return /^\d+(\.\d{1,2})?$/.test(compact) ? Number(compact) : NaN
}

const emptyToUndefined = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? undefined : v)

/** Équivalent de `z.preprocess` (absent de zod/mini) : nettoie la valeur avant validation. */
const preprocess = <T extends z.ZodMiniType>(fn: (v: unknown) => unknown, schema: T) =>
  z.pipe(z.transform(fn), schema)

const name = z
  .string({ error: 'required' })
  .check(z.trim(), z.minLength(2, { error: 'required' }), z.maxLength(120, { error: 'tooLong' }))

const phone = z.pipe(
  z.string({ error: 'required' }).check(z.trim(), z.minLength(1, { error: 'required' })),
  z.transform((value: string, ctx) => {
    const normalized = normalizePhone(value)
    if (!normalized) {
      ctx.issues.push({ code: 'custom', message: 'phone', input: value })
      return z.NEVER
    }
    return normalized
  }),
)

const optionalPhone = preprocess(emptyToUndefined, z.optional(phone))

const email = z.pipe(
  z
    .string({ error: 'required' })
    .check(z.trim(), z.minLength(1, { error: 'required' }), z.maxLength(200, { error: 'tooLong' })),
  z.email({ error: 'email' }),
)

const optionalEmail = preprocess(emptyToUndefined, z.optional(email))

const optionalText = (max: number) =>
  preprocess(
    emptyToUndefined,
    z.optional(z.string().check(z.trim(), z.maxLength(max, { error: 'tooLong' }))),
  )

const consent = z.literal('on', { error: 'consent' })

const choice = <T extends readonly [string, ...string[]]>(values: T) =>
  z.enum(values, { error: 'required' })

const optionalChoice = <T extends readonly [string, ...string[]]>(values: T) =>
  preprocess(emptyToUndefined, z.optional(z.enum(values, { error: 'required' })))

/** Contexte transmis par des champs cachés (jamais saisi par le visiteur). */
const context = {
  locale: z.catch(z.enum(['fr', 'en']), 'fr'),
  sourcePage: z.catch(
    z.optional(z.string().check(z.trim(), z.maxLength(300), z.regex(/^\/[^\s]*$/))),
    undefined,
  ),
}

export const donationSchema = z.pipe(
  z.object({
    name,
    phone,
    email: optionalEmail,
    supportType: choice(SUPPORT_TYPES),
    area: optionalChoice(SUPPORT_AREAS),
    amount: preprocess(
      parseAmount,
      z.optional(
        z
          .number({ error: 'amount' })
          .check(z.positive({ error: 'amount' }), z.lte(1_000_000_000, { error: 'amount' })),
      ),
    ),
    currency: optionalChoice(CURRENCIES),
    timeSlot: optionalChoice(TIME_SLOTS),
    message: optionalText(MESSAGE_MAX.donation),
    consent,
    ...context,
  }),
  // Une devise n'a de sens qu'avec un montant ; par défaut, le dollar.
  z.transform(({ currency, ...data }) => ({
    ...data,
    currency: data.amount === undefined ? undefined : (currency ?? 'USD'),
  })),
)

export const contactSchema = z.object({
  name,
  email,
  phone: optionalPhone,
  organization: optionalText(160),
  subject: choice(CONTACT_SUBJECTS),
  product: optionalText(200),
  message: z
    .string({ error: 'required' })
    .check(
      z.trim(),
      z.minLength(10, { error: 'messageShort' }),
      z.maxLength(MESSAGE_MAX.contact, { error: 'tooLong' }),
    ),
  consent,
  ...context,
})

export type DonationInput = z.output<typeof donationSchema>
export type ContactInput = z.output<typeof contactSchema>

export type FieldErrors = Partial<Record<string, string>>

/** Premier code d'erreur par champ (`{ phone: 'phone', consent: 'consent' }`). */
export function fieldErrors(error: {
  issues: readonly { path: readonly PropertyKey[]; message: string }[]
}): FieldErrors {
  const out: FieldErrors = {}
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form')
    out[key] ??= issue.message
  }
  return out
}
