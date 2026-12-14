# Refonte v2 — mise en scène éditoriale

Branche `feat/refonte-v2`, tirée de `main` (0d3bdc3). Merge **à la main** après validation du client ; sinon, réajustements sur la branche. Le contenu, le modèle Payload, les formulaires, le SEO et l'admin ne changent pas : seule la présentation change.

## Inspiration

Mise en page d'un grand site d'ONG santé (récit en photos, grands titres, chiffres en très grand, appel au soutien en fin de page). On reprend la **mise en scène**, jamais les textes, images, logo ni l'identité de ce site. La charte FSHS validée (D10) est conservée : rouge `#C00000` en accent, Roboto Slab 800, Josefin Sans, Inter.

## Ce qui change

| Élément | Avant | Après |
|---|---|---|
| Bloc « Hero » avec image | Texte à gauche, photo à droite | Photo plein écran (78 % de la hauteur), voile sombre, titre très grand en blanc |
| Chiffres clés | Valeurs moyennes, filet à gauche | Titre centré, valeurs très grandes (jusqu'à 4 rem), filet rouge au-dessus |
| Cartes secteurs | Carte blanche + pictogramme | Grande carte photo (ou fond noir et pictogramme en filigrane), texte blanc ; le 1er secteur s'étire si la grille n'est pas pleine |
| Projet phare | Bloc noir, photo et texte côte à côte | Photo pleine largeur, carte blanche qui la recouvre (mise en récit) |
| Appel à l'action | Bande pleine largeur | Grand encadré arrondi, détaché du pied de page sombre |
| En-tête des pages secteur / réalisation | Bandeau beige + photo à droite | Photo pleine largeur, carte blanche qui chevauche (fil d'Ariane, titre, introduction) |
| Typographie | Titres 2,25 rem max en section | Titres de section jusqu'à 3,25 rem, introductions en 1,125–1,375 rem, texte courant 1,125 rem |
| Mouvement | — | Apparition douce au défilement, **en CSS pur** (`animation-timeline: view()`), sans JavaScript, désactivée avec `prefers-reduced-motion` |

## Images

- Photos de l'hôpital (`photos/hopital-*.png`) : ouverture de l'accueil, page Santé, projet phare.
- Photos de la campagne de Masa (`photos/WhatsApp Image 2026-12-07 …`) : **non utilisées** tant que le client n'a pas confirmé (logo d'un partenaire « en négociation » visible, accord des personnes photographiées, originaux sans bandeau souhaités).
- Images libres pour les secteurs sans photo (agriculture, élevage, pêche, intrants) : candidates repérées sur Unsplash (licence Unsplash : usage commercial gratuit, attribution non obligatoire mais faite dans la médiathèque). **Téléchargement impossible depuis la machine de dev** (certificat HTTPS de `images.unsplash.com` refusé par Windows : proxy ou antivirus). À télécharger à la main, puis à importer dans l'admin (Médiathèque → secteur → « Image de couverture »), avec un texte alternatif et la mention « Illustration — photo : <auteur> / Unsplash ».

| Secteur | Pages Unsplash candidates |
|---|---|
| Agriculture | `unsplash.com/photos/1AoGjqdyDLU` · `qwZeYJKLWmk` · `2INKkSrEmc8` · `_aIFmHZhvOo` |
| Élevage | `QS_0VPaTpco` · `2YqtSxjCS9Y` · `O0ezzUk4zwg` |
| Pêche & pisciculture | `4p4BOKEobtI` · `N13g91qAUQE` · `wpN7d56ivZg` |
| Intrants piscicoles | `rChymaINWJg` · `mMRi4rf92D4` · `uJ8VncOtwyU` |

Règle : une image libre **illustre un secteur**, elle ne représente jamais nos bénéficiaires, nos patientes ni nos équipes.

## Mise en avant des dernières activités (10/12/2026, D45)

- **Bandeau « En ce moment »** dans l'ouverture de l'accueil : lien vers la dernière actualité publiée, s'il y en a une de moins de 90 jours. Automatique, rien à régler dans l'admin.
- **« À la une »** : le bloc Actualités de l'accueil est placé juste sous l'ouverture. La plus récente s'affiche en grande carte, les suivantes dessous. L'ordre des blocs reste modifiable dans l'admin (Pages → Accueil).
- **Campagne de Masa** (01–12/12/2026) : réalisation et actualité créées et publiées **depuis l'admin** avec un compte Éditeur (test du circuit de publication), puis reprises dans le seed pour survivre à la remise à zéro. Photos : `photos/masa-2026-1.jpeg` à `-7` (photos brutes de la séance ; les affiches WhatsApp à bandeau ne sont pas utilisées). Les 4 vidéos WhatsApp ne sont pas publiées (16 à 20 Mo, au-delà de la limite d'envoi de 4,5 Mo de Vercel).
- Captures : `actualite-masa-*.png`, `realisation-masa-*.png`, `accueil-*.png`.

## Intros photo des pages internes (branche `feat/intros-photo`, 10–14/12/2026, D46) — fait

Demande du client : plus de simples bandeaux beiges en tête des pages internes. On veut de l'immersion : des visages qui sourient, la vie, l'espoir, comme les portraits du site de la Fistula Foundation (portraits serrés, une personne, regard ou sourire, lumière chaude, style documentaire ; on reprend l'esprit, jamais leurs images).

Décidé :
- **Option A** : intro photo immersive sur **toutes** les pages internes (À propos, Secteurs et chaque secteur, Réalisations, Actualités, Produits, Intrants, Contact, Nous soutenir…). Le bandeau beige ne reste qu'en repli si aucune photo n'est disponible.
- Le bandeau **« En ce moment »** (pastille rouge vers la dernière actualité) ne doit s'afficher **que sur l'accueil** : il apparaît à tort sur À propos (`NowBanner`, `ctx.first` dans `RenderBlocks.tsx`).
- Photos libres de droits autorisées par le client (Unsplash, Pexels…), y compris pour les intrants alimentaires. Règle : une image libre **illustre**, elle n'est jamais présentée comme une bénéficiaire, une patiente ou l'équipe ; texte alternatif « Illustration — photo : <auteur> / <site> ».

Prochaines étapes :
1. **Choisir les photos** : sélection par page, montrée au client avant tout téléchargement. Sur l'ancienne machine de dev, les images d'Unsplash et de Pexels ne s'affichaient pas (certificat refusé) : à refaire depuis un autre réseau, ou bien le client dépose ses photos dans `photos/`.
2. **Modèle** : Réglages → nouvel onglet « En-têtes des pages » (une image par page de liste + une image par défaut). Changement de schéma : `pnpm db:push` en dev et migration pour la prod, **avec l'accord du client**.
3. `PageHeader` : photo plein cadre avec voile sombre et titre en blanc (comme l'ouverture de l'accueil, en moins haut) pour toutes les pages ; carte qui chevauche conservée sur les fiches de détail si elle reste lisible.
4. `NowBanner` limité à la page d'accueil.
5. En attendant les photos libres : photos de Masa où les relais sourient (`masa-2026-2`, `-4`, `-5`).
6. Tests, captures mobile et ordinateur, commit, puis validation du client.

**État au 14/12/2026** : étapes 1 à 5 faites (12 illustrations Unsplash au lieu des photos de Masa en attendant ; sélection : `docs/captures/refonte-v2/selection-photos-intros.jpg`, crédits : `photos/illustrations/CREDITS.md`).
