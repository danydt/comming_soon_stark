# CLAUDE.md — Fondation Stark Hold Solutions (fondationstarkhold.org)

Site bilingue FR/EN d'une ASBL congolaise (RDC). Brief complet : `PROMPT-CLAUDE-CODE.md`. Travail **par phases**, avec validation du client à la fin de chaque phase.

## État des phases

| Phase | Objet | État |
|---|---|---|
| 0 | Page de lancement `coming-soon/` (LWS) | **Validée** le 12/11/2026 |
| 1 | Mise en place Next.js + Payload + Supabase (`web/`) | **Validée** le 12/11/2026 |
| 2 | Modèle de contenu et seed | **Validée** le 12/11/2026 |
| 3 | Front-end | **Validée** le 21/11/2026 |
| 4 | Conversion (don, contact, WhatsApp) | **Validée** le 21/11/2026 |
| 5 | SEO, performance, mise en production | En cours (branche `feat/phase-5-seo-prod`) |

## Hébergement

- **Page de lancement** (`coming-soon/`) : déposée **à la main** dans le gestionnaire de fichiers **LWS** (Apache). Pas sur Vercel. Configuration serveur dans `.htaccess`.
- **Site principal** (phases 1 à 5, dossier `web/`) : **Vercel** (Root Directory = `web`) + **un seul projet Supabase** (Postgres via le pooler, Storage S3). Données de test pendant le dev, remise à zéro au passage en prod (phase 5). Bascule du domaine le 20/11/2026 : seuls A et CNAME `www` changent, **jamais les MX**. Procédure dans `coming-soon/README.md`.

## Structure

```
docs/contenu-source.md     SEULE source de vérité pour le contenu
docs/captures/phase-N/     captures et rapports Lighthouse de chaque phase
brand/                     logo source JPEG, svg/ (logos vectorisés), png/ (favicons, OG), compare-logo.png
photos/                    photos de l'hôpital (sources 1280×960)
coming-soon/               page de lancement statique (HTML/CSS/JS en scripts classiques, aucune dépendance)
tools/                     outillage de dev (jamais déployé) : logo, polices, rendus PNG, tests Playwright
web/                       site principal Next.js 16 + Payload 3 (voir web/README.md)
  src/app/(frontend)/[locale]/  pages publiques /fr, /en
  src/app/(payload)/            admin (/admin) et API Payload
  src/access/ collections/ lib/ i18n/ scripts/ migrations/ components/{ui,site,admin}
  src/proxy.ts                  redirection / → /fr|/en (Next 16 : ex-middleware)
  messages/{fr,en}.json         textes d'interface next-intl
dist/                      archives générées (ignoré par git)
```

## Commandes du site (depuis `web/`)

`pnpm dev` · `pnpm build` · `pnpm lint` · `pnpm format` · `pnpm typecheck` · `pnpm test:unit` (Vitest) · `pnpm test:e2e` (Playwright, .env requis) · `pnpm generate:types` · `pnpm generate:importmap` · `pnpm migrate:create <nom>` · `pnpm migrate:prod` (pooler session 5432) · `pnpm seed:admin` · `pnpm seed` (contenu initial, idempotent, ~5 min) · `pnpm e2e:cleanup` (supprime les demandes « E2E », lancé après `test:e2e`) · `pnpm db:push` (après un changement de modèle) · `pnpm check:supabase`. Détails : `web/README.md`.

## Commandes de la page de lancement (depuis `tools/`)

| Commande | Effet |
|---|---|
| `pnpm install` | Dépendances de l'outillage (opentype.js, Fontsource, Playwright, Lighthouse) |
| `pnpm serve:cs` | Sert `coming-soon/` sur http://localhost:4173 (gzip, `no-cache`) |
| `pnpm test:cs` | Tests Playwright de la page + captures dans `docs/captures/phase-0/` |
| `pnpm logo` | Régénère les SVG (`brand/svg`, `coming-soon/assets/logo`) et le logo en ligne de `index.html` |
| `pnpm fonts` | Copie les woff2 Fontsource dans `coming-soon/assets/fonts` |
| `pnpm assets` | Rend favicons PNG (32/180/512) et `og-default.png` (1200×630) |
| `pnpm zip:cs` | Construit `dist/coming-soon.zip` à extraire à la racine web LWS |
| `pnpm map` | Régénère la carte SVG des provinces (`web/src/components/site/drc-map-data.ts`) |

Lighthouse : `CHROME_PATH=".../chrome.exe" npx lighthouse http://localhost:4173/ --form-factor=mobile --throttling.cpuSlowdownMultiplier=1`. Voir la décision D6 plus bas.

## Charte (design tokens)

`--brand-red #C00000` (CTA, accents) · `--brand-red-deep #8B0000` (survol) · `--brand-black #0C0C0C` · `--brand-grey #8A8A8A` (décor et grands textes uniquement) · `--text-muted #595959` (petit texte secondaire, AA) · `--surface #FFF` · `--surface-warm #F5F3F0` · `--success #2E7D32` · `--warning #B26A00`.
Polices : Roboto Slab 800 (titres), Josefin Sans 300 en capitales et `letter-spacing 0.3em` (sur-titres), Inter 400/600 (texte). Le rouge reste un accent, jamais un fond de section.

## Règles de contenu (non négociables)

- N'inventer **aucun** chiffre, nom, date ou témoignage. S'il manque une information, mettre `[À FOURNIR : …]` et la lister dans le résumé de phase.
- Ne publier ni montant ni information marqués « non publiés », ni les coordonnées personnelles des dirigeants. Fistula Foundation : partenaire publiable depuis le 10/12/2026 (accord confirmé par le client), ses montants restent non publiés.
- Périmètre v1 : Santé, Agriculture, Élevage, Pêche & pisciculture, Intrants piscicoles. Génie civil, affaires sociales, environnement et gouvernance sont hors périmètre, mais le modèle doit permettre de les ajouter.
- Pas de paiement en ligne, pas de panier.
- Microcopie d'interface (boutons, messages préremplis) : rédigée par nous, et signalée au client.

## Conventions

- Commits en Conventional Commits, petits et clairs.
- TypeScript strict à partir de la phase 1, sans `any` non justifié. Types Payload générés.
- Accessibilité : AA, focus visibles, cibles tactiles ≥ 44 px, `prefers-reduced-motion` respecté.
- En cas de doute de version ou de doc : vérifier la doc officielle à jour et noter la décision ci-dessous.

## Décisions

- **D1 — Logo vectorisé.** La géométrie du « S » est relevée au pixel sur le JPEG (parallélogrammes, pli, reflets courbes). La police du mot « StarkHold » n'est pas identifiée : le texte est converti en tracés à partir de **Roboto Slab 900**, légèrement agrandi et espacé pour couvrir la même emprise. Le résultat est proche, pas identique. Le slogan utilise Josefin Sans 300. Si le fichier vectoriel d'origine ou la police exacte sont fournis, relancer `pnpm logo` après adaptation.
- **D2 — Polices auto-hébergées** (woff2 latin de Fontsource, licence OFL), plutôt que le CDN Google : pas de CSS bloquant, pas de tiers, meilleur sur la 3G.
- **D3 — Langue de la page de lancement.** Le français est choisi pour `fr`, mais aussi pour `ln`, `sw`, `kg` et `lu` (langues de RDC), et quand la langue est inconnue. L'anglais est choisi sinon.
- **D4 — `?now=`** n'est actif que sur `localhost`, `127.0.0.1`, `[::1]` et `file://`. Un test vérifie qu'il est ignoré sur le domaine de production.
- **D5 — Cache LWS.** HTML, CSS et JS sont en `no-cache` (revalidation à chaque visite), pour que la bascule du 20/11 soit immédiate. Les URL inconnues sont redirigées en 302 vers `/`.
- **D6 — Lighthouse en local.** La machine de dev a un `benchmarkIndex` d'environ 250. Le ralentissement par défaut (×4) simulerait alors un appareil 4 fois plus lent qu'un mobile d'entrée de gamme et donnerait un score de 74 qui ne reflète pas la page. On utilise donc `cpuSlowdownMultiplier=1`, conformément à la doc Lighthouse pour les machines lentes. Mesure de référence après mise en ligne : PageSpeed Insights.
- **D7 — DNS Vercel.** Les valeurs A et CNAME sont propres à chaque projet : les relever dans Vercel → Settings → Domains (doc vérifiée le 11/11/2026).
- **D8 — pnpm 12** est installé globalement (corepack absent de Node 26).
- **D9 — Scripts classiques sur la page de lancement.** Les ES modules sont bloqués par Chrome quand `index.html` est ouvert directement (`file://`) : le compte à rebours et le switch FR/EN ne tournaient pas. `i18n.js` expose `window.FSHS_I18N` et `main.js` est un IIFE, chargés tous deux en `defer`. Ça marche en ligne comme en local. Écart assumé avec le brief (« ES modules »).
- **D10 — Charte et switch FR/EN validés par le client** sur la page de lancement : les reprendre tels quels pour le site principal (tokens, polices, sélecteur FR | EN souligné en rouge, `aria-pressed`).
- **D11 — Versions du site.** Next.js **16.4.6** et Payload **3.93.0**, dont le peer accepte `next >=16.3.3 <17`, vérifié sur npm le 12/11/2026. React 19.2, Node ≥ 24.22 (exigé par Payload). Le squelette vient de `create-payload-app` (template blank), nettoyé : pas de Docker.
- **D12 — `proxy.ts`.** Next 16 renomme `middleware.ts` en `proxy.ts`, et next-intl 4 le prend en charge (doc vérifiée). Le matcher exclut `api`, `admin`, `_next`, `_vercel` et les fichiers.
- **D13 — Un seul Supabase.** `push` actif en dev seulement (`NODE_ENV=development`, désactivable avec `PAYLOAD_DB_PUSH=false`). Pas de `payload migrate` dans le build Vercel avant la phase 5. En phase 5 : remise à zéro, migration initiale, `migrate:prod` (pooler session 5432), puis seed réel.
- **D14 — Schéma `payload`.** `schemaName: 'payload'` est marqué « expérimental » dans la doc Payload. PostgREST n'expose que les schémas listés dans *Exposed schemas* (`public`, `graphql_public`). La vérification se fait avec `pnpm check:supabase`, qui attend PGRST106 avec la clé anon.
- **D15 — Médias.** Supabase Storage via S3 (`forcePathStyle`), bucket public `media`. Les URLs publiques Supabase sont générées par `generateFileURL` et `disablePayloadAccessControl`, et servies via `next/image` (`remotePatterns *.supabase.co`). Envois côté serveur limités à 4,5 Mo par Vercel. Sans `S3_ENDPOINT`, les fichiers vont sur le disque local, en dev uniquement.
- **D16 — E-mail.** `EMAIL_PROVIDER` vaut resend, smtp ou console. À défaut, le choix est automatique selon `RESEND_API_KEY` ou `SMTP_HOST`, sinon console (logs Payload).
- **D17 — Sélecteur de langue du site.** Même rendu que la page de lancement (D10), mais avec des **liens** vers la page équivalente (`aria-current`), et non des boutons `aria-pressed`, car on change d'URL. Le cookie `NEXT_LOCALE` mémorise le choix.
- **D18 — Connexion admin.** `maxLoginAttempts: 5` et `lockTime: 15 min` sont posés dès la phase 1 (exigence de la phase 5). Admin Payload en français uniquement (`supportedLanguages: { fr }`).
- **D19 — Projet Supabase.** Région eu-west-1 (Irlande). Pooler `aws-1-eu-west-1.pooler.supabase.com` (le préfixe `aws-0` ne connaît pas ce projet). Mot de passe URL-encodé dans les `DATABASE_URI*`. Bucket public `stark_hold` (`S3_BUCKET`). Le CDN Supabase garde une image supprimée quelques minutes en cache.
- **D20 — Revalidation (Next 16).** Hooks `afterChange`/`afterDelete` → `revalidateTag(tag, 'max')` (second argument obligatoire en Next 16, doc locale `node_modules/next/dist/docs`). Étiquettes : `<collection>:<locale>`, `<collection>:<locale>:<slug>`, `global:<slug>:<locale>` (`src/lib/revalidate.ts`), à poser côté front en phase 3. Une modification en FR invalide aussi l'EN (langue de repli). Un brouillon ne déclenche rien ; la dépublication si. Désactivé pendant le seed (`context.disableRevalidate`).
- **D21 — Slugs.** `slugField` de Payload (marqué « expérimental ») avec `localized: true`, notre `slugify` sans accents et l'index unique désactivé : l'unicité est vérifiée **par langue** par validation (`src/fields/slug.ts`), ce qui autorise `contact` en FR et en EN. Payload ne valide pas les brouillons : deux brouillons peuvent partager un slug, mais la publication du second est refusée.
- **D22 — Montants des projets.** Groupe `amount` protégé par un accès en lecture au niveau du champ (`amountVisible`) : l'API publique ne renvoie le montant que si « Afficher le montant » est coché. Montants des projets santé 6 à 11 affichés (validé par le client) ; hors périmètre et Fistula Foundation : non affichés / absents.
- **D23 — Seed.** `pnpm seed` (`src/scripts/seed`) : clé de rapprochement = slug FR (médias : nom de fichier), écriture FR puis EN en reprenant les `id` des lignes de tableaux et de blocs (sinon l'écriture EN recréerait les lignes et viderait le FR). `payload run` quitte au chargement du module : le seed attend `main()` au niveau du module. Provinces des projets santé déduites des lieux, à confirmer par le client.
- **D24 — Adresses localisées.** `pathnames` next-intl : dossiers `app/` en français (`/secteurs`, `/realisations`, `/produits`, `/actualites`), réécrits en anglais (`/sectors`, `/projects`, `/products`, `/news`). Slugs traduits par contenu ; le sélecteur FR | EN et le hreflang pointent vers le slug de l'autre langue (`detailAlternates`, `src/lib/page.ts`). La page d'accueil n'a qu'une adresse (`/fr/accueil` → `/fr`, 308). Filtres en paramètres neutres (`?sector=`, `?province=`, `?category=`, `?brand=`, `?page=`).
- **D25 — Matcher du proxy.** Dans une chaîne JS, l'antislash du motif des fichiers doit être doublé (`.*\\..*` dans le code) ; sinon le proxy ne s'exécute que sur `/` (bogue présent depuis la phase 1, corrigé en phase 3).
- **D26 — Cache de lecture.** `unstable_cache` étiqueté (`src/lib/content.ts`), invalidé par les hooks de D20. Pas de `cacheComponents` (encore expérimental avec Payload). En dev, pas de cache persistant (le seed ne revalide rien) : `React.cache` par requête.
- **D27 — Push du schéma.** Via le pooler, le push Drizzle à chaque recompilation du dev prend plusieurs minutes : `PAYLOAD_DB_PUSH=false` dans `.env`, et `pnpm db:push` après une modification du modèle.
- **D28 — Carte des provinces.** `tools/map/build-map.mjs` (`pnpm map` dans `tools/`) projette et simplifie les contours geoBoundaries gbOpen COD ADM1 (OpenStreetMap / Wambacher, **licence ODbL 1.0**, attribution affichée sous la carte) en SVG statique (`drc-map-data.ts`, ~34 Ko, aucun JavaScript). Provinces actives = Réglages → Zones d'intervention.
- **D29 — Page Contact.** Réglages → « Page Contact » : cible des boutons « Nous contacter » et « Demander un devis » (`?produit=<slug>`, repris par le formulaire en phase 4). Carte OpenStreetMap intégrée seulement si latitude et longitude sont saisies ; sinon lien de recherche.

- **D30 — JavaScript client (budget 150 Ko gzip).** Pas de `NextIntlClientProvider` (tous les textes sont rendus côté serveur ; le menu mobile reçoit ses libellés en props). Pas de `createNavigation` : `getPathname` maison dans `src/i18n/navigation.ts` (le `Link` client de next-intl embarquait `intl-messageformat`), liens en `next/link` ou `<a>`. Pas de `cn`/tailwind-merge dans les composants client. `alternateLinks: false` (hreflang posé par page via les métadonnées, sinon en double dans l'en-tête HTTP `Link`). Images LCP : `loading="eager"` + `fetchPriority="high"` (`priority` obsolète en Next 16). Mesure phase 3 (prod locale, mobile) : 147 Ko, perf 82 à 89, accessibilité, bonnes pratiques et SEO à 100.
- **D31 — Conversion (phase 4, revue avec le client).** Le bouton permanent est **« Faire un don »** (en-tête sur ordinateur, barre collante sur mobile), vers la page **Nous soutenir** (Réglages → « Page Nous soutenir », absente du menu). Pas de paiement en ligne : le formulaire de la page (bloc « Formulaire de don ») sert à **être rappelé pour organiser son don** → collection `donation-requests` (montant envisagé facultatif, USD/CDF, jamais publié). La page Contact a un vrai formulaire de contact (`contact-messages`), qui reçoit aussi les demandes de devis (`?produit=<slug>`, sujet « Produits & devis »). Pas de modale : le Dialog shadcn du brief n'est donc pas utilisé.
- **D32 — Formulaires.** Validation zod partagée navigateur/serveur (`src/lib/forms/schemas.ts`, erreurs en codes traduits `forms.errors.*`), Server Actions (`src/lib/forms/actions.ts`), création en `overrideAccess` (API publique fermée en lecture et en création). Téléphone : +243 par défaut, E.164, sans bibliothèque. Textes passés en props depuis le serveur (`formContext`, pas de provider client, D30). Anti-spam : champ piège `website`, jeton horodaté signé HMAC **demandé au montage** (pages statiques) avec délai minimum de 3 s, limite de 5 envois/heure par **empreinte HMAC de l'IP** (`x-forwarded-for`, réécrit par Vercel), tous formulaires confondus. Un échec d'e-mail est journalisé sans annuler la demande. Export CSV : `@payloadcms/plugin-import-export` (téléchargement direct, sans enregistrement ni file de tâches, `ipHash` exclu). Lien du consentement : Réglages → « Page Confidentialité ».
- **D33 — « Discuter avec nous ».** `CHAT_PROVIDER` (défaut `whatsapp`) choisit le lanceur (`src/components/chat`, interface `ChatProvider`) ; WhatsApp est un simple lien `wa.me` rendu côté serveur (aucun JavaScript), placé au-dessus de la barre « Faire un don » sur mobile. Crisp/Tawk.to : à ajouter comme nouveaux fournisseurs, sans refonte.
- **D34 — À traiter en phase 5 (relevé en phase 4, sans optimiser maintenant).** (1) JS client passé de 147 à **182 Ko** gzip sur toutes les pages (zod et formulaires), au-dessus du budget de 150 Ko (D30) : ne charger zod et les formulaires que sur les pages qui en ont, ou alléger (zod/mini). (2) **Cache de données Next** : le seed désactive la revalidation (D20) ; en local, `.next/cache` garde d'anciens réglages d'un build à l'autre → vider `.next/cache/fetch-cache` avant un build de mesure. En production, purger le Data Cache Vercel après le seed réel. Mesure phase 4 (prod locale, mobile) : Nous soutenir 92, Contact 94, Accueil 75 à 95 selon les passages ; accessibilité, bonnes pratiques et SEO à 100.
- **D35 — JavaScript client (phase 5).** Formulaires chargés par `next/dynamic` **côté client** (`src/components/forms/slots.tsx`) : toutes les pages de contenu partagent la route de `RenderBlocks`, et un import direct (ou un `dynamic` côté serveur, essayé sans effet) envoyait zod partout. Validation en **`zod/mini`** (API fonctionnelle, `preprocess` remplacé par `pipe(transform, …)`), mêmes règles et mêmes tests. Mesure : `node captures/js-weight.mjs` dans `tools/` (somme gzip des `<script src>` d'une page servie, polyfill `noModule` exclu car ignoré des navigateurs récents). Mesure phase 5 (prod locale) : **147 Ko** à l'ouverture sur l'accueil (182 Ko en phase 4), 145 Ko sans formulaire ; le formulaire (~20 Ko) suit sur les pages concernées. Polices : Roboto Slab 800 seul (le 900 n'était pas utilisé), Josefin Sans non préchargée. Lighthouse mobile très dépendant de la charge de la machine (benchmarkIndex 248 à 1068 pendant la mesure) : Santé 94, Contact 100, Accueil 88 au passage le moins perturbé ; accessibilité, bonnes pratiques, SEO à 100. Détail : `docs/captures/phase-5/LISEZMOI.md`.
- **D36 — Migrations en production.** Migration initiale versionnée (`src/migrations/20261209_031218_initial`). Script `vercel-build` : `migrate:prod` **seulement si `VERCEL_ENV=production`** (les Preview partagent l'unique base), puis `build` ; un échec de migration fait échouer le déploiement. `pnpm db:reset` exige `RESET_CONFIRM=fondationstarkhold.org`, supprime les médias via Payload (fichiers du bucket compris), supprime le schéma `payload` puis le **recrée vide** (la migration crée les tables, pas le schéma).
- **D37 — En-têtes de sécurité.** HSTS 2 ans (sans `preload`), `nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` restrictive. **CSP sans nonce** : un nonce rendrait toutes les pages dynamiques (plus de SSG ni de cache CDN) ; d'où `script-src 'self' 'unsafe-inline'`, mais rien de tiers hors Vercel Insights, images `*.supabase.co`, seule iframe `www.openstreetmap.org`, `frame-ancestors 'none'`, `form-action 'self'`. `/admin` : CSP allégée (`frame-ancestors 'self'`, `form-action`, `base-uri`, `object-src`) et `X-Robots-Tag: noindex`. `/api` sans CSP (JSON).
- **D38 — Référencement.** `sitemap.xml` statique revalidé toutes les heures (`listForSitemap`, `locale: 'all'`, contenu publié, accueil sans doublon `/fr/accueil`, `xhtml:link` hreflang + x-default). `robots.txt` : `/admin` et `/api/` interdits, `/og` autorisé (lu par les réseaux sociaux). JSON-LD (`src/lib/jsonld.ts`) : `NGO` avec `@id` stable dans `SiteShell`, `BreadcrumbList` dans le composant `Breadcrumb`, `NewsArticle` (actualités), `Product` **sans `offers` ni prix** ; « < » échappé. Seuls les champs renseignés sont repris (rien d'inventé).
- **D39 — Réseaux sociaux et partage.** Liens Facebook / LinkedIn / X depuis Réglages : pied de page, menu mobile et en-tête à partir de `xl` (place insuffisante en dessous). Boutons de partage en **liens natifs** (WhatsApp, Facebook, LinkedIn, X, e-mail, `src/lib/social.ts`), sans script ni pixel tiers, sur les actualités et les réalisations. Monogrammes texte (lucide 1.x n'a plus de logos de marques).
- **D40 — Mesure d'audience.** `@vercel/analytics` 2.0.1 et `@vercel/speed-insights` 2.1.1, rendus seulement si `VERCEL=1` (jamais en local ni pendant Lighthouse). Sans cookie : pas de bandeau ; la politique de confidentialité (seed) le mentionne.
- **D41 — Pause Supabase.** Le 09/12/2026, le projet (offre gratuite) était en pause après plusieurs jours sans activité : DNS du projet supprimé, tout le site en 500. Réactivé par le client. Pour la production : offre **Pro** recommandée (check-list README, section 7).
- **D42 — En-têtes de Payload.** `withPayload` pose `Accept-CH`, `Vary` et `Critical-CH: Sec-CH-Prefers-Color-Scheme` sur **toutes** les adresses (thème de l'admin). `Critical-CH` fait rejouer chaque requête par Chrome (Lighthouse : « redirects », 650 à 810 ms de LCP) et `Vary` fragmente le cache CDN. `next.config.ts` enveloppe `headers()` pour limiter cette règle à `/admin/:path*`. À revérifier à chaque mise à jour de Payload (test e2e `seo.e2e.spec.ts`). `poweredByHeader: false`.
- **D43 — Formulaire avant hydratation.** Les `<form>` reçoivent aussi `action={formAction}` (action serveur de `useActionState`) en plus de `onSubmit` : un envoi avant le chargement du JavaScript (D35) part en **POST** vers l'action serveur, jamais en GET natif, qui mettait les champs saisis (nom, téléphone…) dans l'adresse. Sans jeton anti-spam, le serveur refuse l'envoi proprement. Les tests e2e attendent le jeton (`waitForToken`) avant d'envoyer ; un test vérifie l'envoi sans JavaScript.
- **D44 — Refonte v2 (branche `feat/refonte-v2`).** Demandée par le client après la v1 : mise en scène éditoriale inspirée d'un grand site d'ONG (sans reprise de ses textes, images ni identité), charte D10 conservée, contenu et modèle inchangés. Ouverture photo plein écran, chiffres en très grand, cartes secteurs en photo, projet phare en récit, en-têtes photo + carte qui chevauche. Apparition au défilement en CSS pur (`animation-timeline: view()`, aucun JS, `prefers-reduced-motion` respecté). Merge à la main après validation. Détail et images candidates : `docs/refonte-v2.md`.
- **D45 — Campagne de Masa et « À la une ».** Le 10/12/2026, le client confirme les accords (personnes photographiées, Fistula Foundation) : la réalisation n°12 du contenu source devient la campagne de sensibilisation de l'HGR Masa (01–12/12/2026), avec une actualité liée ; 7 photos brutes de la séance (`photos/masa-2026-*.jpeg`, sans bandeau) dans le seed, les affiches WhatsApp ne sont pas utilisées. Accueil : bandeau **« En ce moment »** dans l'ouverture (dernière actualité de moins de 90 jours, automatique) et bloc Actualités placé juste après l'ouverture, titré « À la une », la plus récente en grande carte. Aucun champ ajouté au modèle (pas de migration).
- **D46 — Intros photo des pages internes (branche `feat/intros-photo`).** Demande du client : de l'immersion, des visages qui sourient (esprit des portraits de la Fistula Foundation, sans reprise de leurs images). `PageHeader` avec photo = ouverture plein cadre, voile sombre, titre en blanc, fil d'Ariane en blanc sur la photo ; le bandeau clair ne reste qu'en repli (pages légales). Pages de liste : Réglages → onglet « En-têtes des pages » (`sectorsHeader`, `projectsHeader`, `postsHeader`, `productsHeader`, migration `20261214_151539_intros_photo`). « En ce moment » sur l'accueil seulement (`isHome` de `RenderBlocks`) ; ouverture des autres pages moins haute (64–70 svh). 12 illustrations **Unsplash** (licence Unsplash, crédits dans `photos/illustrations/CREDITS.md`), texte alternatif « Illustration : … » : elles ne représentent jamais nos bénéficiaires ni nos équipes, à remplacer par de vraies photos dès que possible. Le seed attend jusqu'à 30 s qu'un fichier envoyé soit servi.
- **D47 — Branches et mise en production (14/12/2026).** Toute évolution part d'une branche `feat/…`, est fusionnée dans **`dev`**, testée (typage, lint, tests unitaires, build, e2e), puis `dev` est fusionnée dans **`main`** et poussée : Vercel déploie `main` en production. Le registre des migrations de la base ne contenait que le marqueur « dev » (base construite par push) : la question interactive de `payload migrate` faisait échouer chaque déploiement de production (le site était resté en phase 4). Corrigé avec l'accord du client : marqueur retiré, migrations `initial` et `intros_photo` marquées comme passées après vérification (185 tables, 1 272 colonnes identiques). **Désormais : plus de `db:push` sur cette base**, tout changement de modèle passe par `pnpm migrate:create` puis `migrate:prod`. Après un seed (revalidation désactivée), purger le cache de données Vercel (tags `global:site-settings:<langue>`, `<collection>:<langue>`). Les déploiements Preview échouent tant que les variables d'environnement ne sont pas cochées pour « Preview » dans Vercel.
