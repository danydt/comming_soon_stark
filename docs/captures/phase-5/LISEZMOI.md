# Phase 5 — captures et mesures

- `partage-*.png` : boutons de partage (réalisation), ordinateur et mobile.
- `og-*.png` : images de partage générées (`/og`) quand un contenu n'a pas de photo.
- `robots.txt`, `sitemap.xml`, `jsonld-realisation.json` : sorties réelles du site (dev local).
- `lighthouse/` : rapports Lighthouse mobile (build de production local, `cpuSlowdownMultiplier=1`, D6).

## Lighthouse (09/12/2026, prod locale, mobile)

Trois passages par page après un passage de chauffe (cache d'images). Le `benchmarkIndex` de la
machine a varié de **248 à 1068** pendant la mesure (autres processus) : le score suit directement
le temps processeur disponible. Les rapports conservés sont ceux du passage le moins perturbé.

| Page | Performance (3 passages) | benchmarkIndex | LCP | TBT | Accessibilité · Bonnes pratiques · SEO |
|---|---|---|---|---|---|
| Accueil | 88 · 72 · 76 | 549 · 254 · 252 | 2,3 à 3,5 s | 190 à 1 182 ms | 100 · 100 · 100 |
| Santé | 69 · **94** · 75 | 248 · 1017 · 251 | 2,3 à 3,0 s | 15 à 1 550 ms | 100 · 100 · 100 |
| Contact | 92 · **100** · 82 | 264 · 1068 · 260 | 0,8 s | 17 à 671 ms | 100 · 100 · 100 |

JavaScript chargé à l'ouverture (gzip, `tools/captures/js-weight.mjs`) : **147 Ko** sur l'accueil,
Contact et Nous soutenir, 145 Ko sur Santé et les réalisations (budget 150 Ko). Le formulaire
(~20 Ko) est chargé ensuite, seulement sur les pages qui en ont un. Phase 4 : 182 Ko partout.

Référence après mise en ligne : PageSpeed Insights (D6), à relancer sur l'URL Vercel.
