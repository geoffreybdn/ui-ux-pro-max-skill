# Site – Laure Garboulin, comportementaliste équin

Site statique (HTML/CSS/JS, sans dépendance) optimisé pour le référencement local.

## Fichiers
- `index.html` – accueil : accompagnements, spécialité chargement, méthode, à propos, zone, tarifs, FAQ, contact ; `videos/` – vidéo de progressions (MP4 720p)
- `chargement-difficile-van-cheval.html` – page pilier SEO « cheval qui refuse de monter dans le van »
- `mentions-legales.html` – mentions légales + RGPD (noindex)
- `styles.css`, `main.js` (menu, animations, lecteur vidéo), `favicon-48.png`, `favicon-192.png`, `apple-touch-icon.png`, `carnet.js`, `robots.txt`, `sitemap.xml`

## Déjà intégré
- 197 Montée Vauregrille, 83170 Tourves · tous les jours 9 h – 20 h · EI, SIRET 980 862 072 00017
- 06 31 71 91 53 · Instagram @laurecomportementaliste · « Chuchoteuse »
- Embarquement difficile, dans l'urgence ou non (bandeau urgence + FAQ dédiée)
- Accompagnement à distance par téléphone : 25 € l'appel, vidéo indispensable, parcours en 6 étapes
- 4 photos optimisées en WebP dans `images/` + images de partage `og-image.jpg` / `og-chargement.jpg`

## Reste à compléter
1. **Domaine** : `lauregarboulin.fr` (adresse principale `https://www.lauregarboulin.fr`). Chez l’hébergeur : HTTPS activé + redirection de `lauregarboulin.fr` vers `www.lauregarboulin.fr`
2. **Tarifs** du bilan et de l'embarquement (affichés « Sur devis » pour l'instant)
3. **Formulaire** : remplacer `VOTRE_ID` par un identifiant Formspree (ou supprimer le formulaire)
4. **Parcours / formations** de Laure (section À propos) et un **portrait** d'elle
5. **Logo** en fichier haute définition (PNG/SVG) pour remplacer le monogramme « LG »
6. **Mentions légales** : nom de l'hébergeur une fois le site en ligne
8. **Facebook** : remplacer le lien de recherche par l'adresse exacte de sa page (index.html, 2 endroits)
7. Vérifier que les photos utilisées appartiennent à Laure ou sont libres de droits

## SEO déjà en place
- Titres < 60 car., descriptions < 155 car., un seul H1 par page, balisage sémantique
- Données structurées JSON-LD : ProfessionalService, Person, WebSite, FAQPage, Article, Service, BreadcrumbList
- Open Graph, canonical, sitemap.xml, robots.txt, `lang="fr"`
- Maillage interne accueil ↔ page chargement, fil d'Ariane, sommaire
- Performance : aucun framework, polices préconnectées, images en lazy-loading
- Accessibilité : contrastes AA, focus visible, lien d'évitement, `prefers-reduced-motion`

## Après la mise en ligne (très important pour le local)
- Créer / compléter la **fiche Google Business Profile** (catégorie « Comportementaliste animalier ») avec le même nom, téléphone et zone
- Déclarer le site dans **Google Search Console** et y envoyer `sitemap.xml`
- Demander des **avis Google** aux clients satisfaits (vrais avis uniquement)
- Ajouter ensuite des pages dédiées : « cheval qui ne donne pas les pieds », « cheval peureux », « comportementaliste équin [ville] »
