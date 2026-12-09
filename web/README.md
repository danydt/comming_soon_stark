# Site FSHS — Next.js + Payload CMS

Site bilingue (FR/EN) de la **Fondation Stark Hold Solutions**. Le contenu est géré dans Payload CMS (`/admin`).

- **Application** : Next.js 16 (App Router), Payload 3, TypeScript strict, Tailwind CSS v4, next-intl.
- **Hébergement** : **Vercel** pour l'application, **Supabase** pour la base Postgres et le stockage des médias.

## Sommaire

1. [Installation locale](#1-installation-locale)
2. [Créer le projet Supabase](#2-créer-le-projet-supabase)
3. [Variables d'environnement](#3-variables-denvironnement)
4. [Base de données et migrations](#4-base-de-données-et-migrations)
5. [Déployer sur Vercel](#5-déployer-sur-vercel)
6. [Commandes](#6-commandes)
7. [Mise en production (check-list)](#7-mise-en-production-check-list)

---

## 1. Installation locale

Prérequis : **Node.js 24** ou plus, et **pnpm 10** ou plus (`npm i -g pnpm`).

```bash
cd web
pnpm install
cp .env.example .env      # puis remplir .env (voir sections 2 et 3)
pnpm dev                  # http://localhost:3000  → redirige vers /fr ou /en
pnpm seed:admin           # crée le premier administrateur (ADMIN_EMAIL / ADMIN_PASSWORD)
pnpm seed                 # charge le contenu initial FR/EN (idempotent, ~5 min)
```

L'administration se trouve sur http://localhost:3000/admin.

## 2. Créer le projet Supabase

Le site utilise **un seul projet Supabase**. Pendant le développement, la base contient des données de test. Elle sera remise à zéro au passage en production : voir la section 4.

1. Sur https://supabase.com/dashboard, cliquez sur **New project**.
   - Nom : `fshs` ; région : **Europe (Frankfurt)**, la plus proche de Kinshasa parmi les régions proposées.
   - Notez le **mot de passe de la base** : il sert dans les URLs de connexion.
2. Récupérez les **URLs de connexion** avec le bouton **Connect**, en haut du tableau de bord, puis l'onglet **Connection string**.
   - **Transaction pooler** (port **6543**) → `DATABASE_URI`. C'est la connexion utilisée par le site sur Vercel.
   - **Session pooler** (port **5432**) → `DATABASE_URI_MIGRATIONS`. Elle sert aux migrations.
   - Remplacez `[YOUR-PASSWORD]` par le mot de passe de la base, **sans les crochets**.
   - Si le mot de passe contient des caractères spéciaux, encodez-les : `/` → `%2F`, `@` → `%40`, `:` → `%3A`, `#` → `%23`, `?` → `%3F`, `%` → `%25`. Sinon l'URL est illisible (`Invalid URL`). Plus simple : générer un mot de passe uniquement alphanumérique.
   - Le préfixe de l'hôte du pooler (`aws-0-…` ou `aws-1-…`) dépend du projet : copiez-le tel quel depuis **Connect**, ne le devinez pas.
   - Pourquoi passer par le pooler : la connexion directe de Supabase est en IPv6, ce que les fonctions serverless de Vercel ne supportent pas.
3. Récupérez la **clé API** dans **Project Settings → API**.
   - `Project URL` → `SUPABASE_URL`.
   - Clé `anon` `public` → `SUPABASE_ANON_KEY`. Elle sert seulement à la vérification `pnpm check:supabase`.
   - Ne copiez **jamais** la clé `service_role` dans ce projet.
4. Créez le **bucket des médias** dans **Storage → New bucket**.
   - Nom : `media` par défaut, à cocher **Public bucket**. Un autre nom est possible (ici `stark_hold`) : le reporter dans `S3_BUCKET`.
   - Un bucket **privé** accepte les envois mais son URL publique répond `Bucket not found` (404) : les images ne s'afficheraient pas sur le site.
5. Générez les **clés S3** dans **Storage → Settings → S3 Connection**.
   - Notez l'`Endpoint` (→ `S3_ENDPOINT`) et la `Region` (→ `S3_REGION`).
   - Sous **S3 Access Keys**, cliquez sur **New access key**, puis notez `Access key ID` (→ `S3_ACCESS_KEY_ID`) et `Secret access key` (→ `S3_SECRET_ACCESS_KEY`).
6. Vérifiez que l'API REST n'expose pas les tables. Les tables Payload sont dans un schéma dédié, `payload`. L'API REST générée par Supabase (PostgREST) n'expose que les schémas listés dans **Project Settings → API → Exposed schemas**, par défaut `public` et `graphql_public`. **N'y ajoutez jamais `payload`.** Après le premier lancement (`pnpm dev`) :
   ```bash
   pnpm check:supabase
   ```
   Le script doit afficher deux ✓.

## 3. Variables d'environnement

La liste complète et commentée est dans [`.env.example`](.env.example). L'essentiel :

| Variable                     | Rôle                                                                                                                                  |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SERVER_URL`     | URL publique du site (`https://fondationstarkhold.org` en production)                                                                 |
| `PAYLOAD_SECRET`             | Secret aléatoire de 32 caractères ou plus. Générez-le avec `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `DATABASE_URI`               | Pooler en mode transaction (port 6543)                                                                                                |
| `DATABASE_URI_MIGRATIONS`    | Pooler en mode session (port 5432)                                                                                                    |
| `S3_*`, `SUPABASE_URL`       | Stockage des médias (bucket `media`)                                                                                                  |
| `RESEND_API_KEY` ou `SMTP_*` | Envoi des e-mails. Sans configuration, les e-mails s'affichent dans la console                                                        |
| `ADMIN_*`                    | Premier administrateur (`pnpm seed:admin`)                                                                                            |

> **Médias en local sans S3** : laissez `S3_ENDPOINT` vide et les fichiers seront écrits dans `web/media/`. C'est interdit en production, où le site refuse de démarrer.
>
> **Taille des fichiers** : Vercel limite les envois à **4,5 Mo par requête**. Compressez les photos avant de les envoyer dans l'admin ; Payload génère ensuite les tailles d'affichage en WebP.

## 4. Base de données et migrations

Le site n'utilise qu'une seule base. Son mode de gestion change au passage en production.

**Phases 1 à 4 (développement)**

- `pnpm dev` synchronise automatiquement le schéma (`push`) dans la base Supabase.
- Le build Vercel ne lance **pas** de migrations.

**Passage en production** : voir la [check-list de la section 7](#7-mise-en-production-check-list). La migration initiale est déjà versionnée (`src/migrations/`).

**Ensuite (production)**

- Toute modification du modèle passe par `pnpm migrate:create <nom>`, puis un commit.
- Sur Vercel, le script `vercel-build` applique les migrations (`pnpm migrate:prod`) **uniquement pour l'environnement Production**, puis lance le build. Les déploiements Preview partagent la même base et ne migrent jamais.
- `push` reste réservé au développement : il n'est jamais actif quand `NODE_ENV=production`.

## 5. Déployer sur Vercel

1. Sur https://vercel.com/new, importez le dépôt GitHub.
2. **Root Directory** : `web`. Le framework (Next.js) est détecté automatiquement.
3. **Node.js** : 24.x, dans Project Settings → General.
4. **Environment Variables** : saisissez toutes les variables de la section 3, pour _Production_ et _Preview_. `NEXT_PUBLIC_SERVER_URL` doit valoir l'URL de l'environnement concerné.
5. Lancez le déploiement, puis vérifiez `/fr`, `/en` et `/admin` sur l'URL `*.vercel.app`.
6. Domaine `fondationstarkhold.org` : voir la section 7 et la procédure de [`../coming-soon/README.md`](../coming-soon/README.md). Seuls les enregistrements A et CNAME `www` changent ; ne touchez jamais aux MX.

## 6. Commandes

| Commande                             | Effet                                                                    |
| ------------------------------------ | ------------------------------------------------------------------------ |
| `pnpm dev`                           | Serveur de développement (http://localhost:3000)                         |
| `pnpm build` / `pnpm start`          | Build de production / démarrage                                          |
| `pnpm lint` / `pnpm format`          | ESLint / Prettier                                                        |
| `pnpm typecheck`                     | Vérification TypeScript                                                  |
| `pnpm test:unit`                     | Tests Vitest (règles d'accès, environnement, e-mail)                     |
| `pnpm test:e2e`                      | Tests Playwright (nécessitent `.env` rempli)                             |
| `pnpm generate:types`                | Régénère `src/payload-types.ts` après chaque changement de modèle        |
| `pnpm generate:importmap`            | Régénère la carte des composants de l'admin                              |
| `pnpm migrate:create <nom>`          | Crée une migration                                                       |
| `pnpm migrate` / `pnpm migrate:prod` | Applique les migrations (connexion normale / pooler en mode session)     |
| `pnpm seed:admin`                    | Crée ou promeut le premier administrateur (idempotent)                   |
| `pnpm seed`                          | Contenu initial FR/EN depuis `docs/contenu-source.md` (idempotent)       |
| `pnpm check:supabase`                | Vérifie que le schéma `payload` n'est pas exposé par l'API REST Supabase |
| `pnpm db:reset`                      | **Efface tout** (médias, comptes, contenu). Exige `RESET_CONFIRM`        |

## 7. Mise en production (check-list)

À dérouler dans l'ordre. Les étapes marquées 🔒 sont faites par vous (comptes, secrets, DNS) : aucun secret ne doit être collé dans une conversation ou un commit.

### A. Comptes et offres

- [ ] 🔒 **Vercel** : compte de la fondation, projet importé depuis GitHub (section 5).
- [ ] 🔒 **Supabase** : passer le projet en offre **Pro**. Sur l'offre gratuite, un projet est mis en pause après 7 jours sans activité, et le site tombe (c'est arrivé le 09/12/2026 pendant le développement).
- [ ] 🔒 **Resend** (ou SMTP LWS) : compte, domaine `fondationstarkhold.org` ajouté, clé API créée.
- [ ] 🔒 Comptes **Facebook / LinkedIn / X** de la fondation, s'ils existent.

### B. Variables d'environnement Vercel (Production)

Toutes celles de [`.env.example`](.env.example), avec en particulier :

- [ ] `NEXT_PUBLIC_SERVER_URL=https://fondationstarkhold.org` (sans « / » final ; il sert au sitemap, aux balises canoniques et aux images de partage).
- [ ] `PAYLOAD_SECRET` : **nouveau** secret, différent de celui du développement.
- [ ] `DATABASE_URI` (port 6543) **et** `DATABASE_URI_MIGRATIONS` (port 5432) : le second sert à `vercel-build`.
- [ ] `S3_*`, `SUPABASE_URL`, `EMAIL_*`, `RESEND_API_KEY` (ou `SMTP_*`), `CHAT_PROVIDER=whatsapp`.
- [ ] Ne **jamais** saisir la clé `service_role` de Supabase : le site n'en a pas besoin.

### C. Base de données (remise à zéro puis contenu réel)

1. [ ] Vérifier que plus personne ne travaille sur les données de test.
2. [ ] `pnpm db:reset` avec `RESET_CONFIRM=fondationstarkhold.org` : supprime les médias (fichiers du bucket compris) et le schéma `payload`, puis le recrée vide. **Irréversible.**
3. [ ] `pnpm migrate:prod` : crée les tables à partir de `src/migrations/`.
4. [ ] `pnpm seed:admin` : premier administrateur (`ADMIN_*` dans `.env`).
5. [ ] `pnpm seed` : contenu de `docs/contenu-source.md`, puis remplacer dans l'admin chaque `[À FOURNIR : …]`.
6. [ ] `pnpm check:supabase` : le schéma `payload` ne doit pas être exposé.
7. [ ] Admin → Utilisateurs : créer les comptes **éditeur** de l'équipe (rôle « Éditeur »). Voir [`../docs/guide-editeur.md`](../docs/guide-editeur.md).

### D. Déploiement

1. [ ] Déployer en Production (Vercel lance `vercel-build` : migrations puis build).
2. [ ] Sur l'URL `*.vercel.app` : `/fr`, `/en`, `/admin`, un formulaire de contact et un de don (e-mails reçus ?).
3. [ ] **Vercel → Settings → Caches → « Purge Data Cache »** (selon la version de l’interface : « Data Cache ») : le seed ne déclenche pas la revalidation (D20), une purge garantit que les pages affichent le contenu réel.

### E. Domaine (zone DNS LWS)

- [ ] Procédure détaillée : [`../coming-soon/README.md`](../coming-soon/README.md). Valeurs A et CNAME à relever dans Vercel → Settings → Domains (propres au projet, D7).
- [ ] Ne modifier que `A @` et `CNAME www`. **Ne jamais toucher aux MX** ni aux TXT existants : la messagerie `@fondationstarkhold.org` en dépend.
- [ ] Resend : **ajouter** les enregistrements qu'il indique (TXT SPF/DKIM et, sur le sous-domaine `send`, l'enregistrement MX de retour). Ce sont des ajouts sur un sous-domaine : les MX de la racine ne changent pas.
- [ ] Mettre à jour la date de bascule du compte à rebours de la page de lancement, si elle est encore en ligne.

### F. Après la mise en ligne

- [ ] Admin → Réglages : URLs Facebook / LinkedIn / X (elles s'affichent automatiquement dans l'en-tête, le menu et le pied de page).
- [ ] Google Search Console : valider le domaine, envoyer `https://fondationstarkhold.org/sitemap.xml`.
- [ ] Test des résultats enrichis (search.google.com/test/rich-results) sur l'accueil, une réalisation et une actualité.
- [ ] PageSpeed Insights (mobile) sur l'accueil, Santé et Contact.
- [ ] Vercel → Analytics et Speed Insights : activer les deux onglets du projet.
- [ ] Laisser la page de lancement sur LWS quelques jours en secours, puis remettre le TTL DNS à 3600 s.

## Structure

```
src/
  app/(frontend)/[locale]/   pages publiques (/fr, /en)
  app/(payload)/             administration (/admin) et API Payload (/api)
  access/                    règles d'accès (admin, editor, public)
  collections/               collections Payload (users, media… puis phase 2)
  components/ui/             composants shadcn/ui adaptés à la charte
  components/site/           composants du site (sélecteur de langue…)
  components/admin/          logo et icône de l'administration
  i18n/                      routage next-intl (fr/en)
  lib/                       env, e-mail, stockage, polices, utilitaires
  migrations/                migrations versionnées (à partir de la phase 5)
  scripts/                   seed-admin, check-supabase
  proxy.ts                   redirection / → /fr ou /en (Next 16 : ex-middleware.ts)
messages/                    textes d'interface FR/EN (next-intl)
```
