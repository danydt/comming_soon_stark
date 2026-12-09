import { serializeLd } from '@/lib/jsonld'

/** Balise JSON-LD (données structurées schema.org), rendue côté serveur. */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return (
    <script
      type="application/ld+json"
      // Contenu sérialisé par serializeLd (« < » échappé) : pas d'injection de balise possible.
      dangerouslySetInnerHTML={{ __html: serializeLd(data) }}
    />
  )
}
