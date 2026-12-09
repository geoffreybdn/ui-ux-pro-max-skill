# Site – Laure Garboulin, comportementaliste équin

Site statique (HTML/CSS/JS, sans dépendance) optimisé pour le référencement local.

## Fichiers
- `index.html` – accueil : accompagnements, spécialité chargement, méthode, à propos, zone, tarifs, FAQ, contact
- `chargement-difficile-van-cheval.html` – page pilier SEO « cheval qui refuse de monter dans le van »
- `mentions-legales.html` – mentions légales + RGPD (noindex)
- `styles.css`, `main.js`, `favicon.svg`, `robots.txt`, `sitemap.xml`

## À personnaliser avant la mise en ligne (rechercher « [ » dans les fichiers)
1. **Zone** : `[Ville]`, `[Département]`, `[Code postal]`, `[Région]`, villes voisines, rayon `[XX] km`
2. **Contact** : téléphone `06 00 00 00 00` / `+33600000000`, e-mail `contact@laure-garboulin.fr`
3. **Domaine** : `https://www.laure-garboulin.fr` (canonical, Open Graph, JSON-LD, sitemap, robots)
4. **Tarifs** : `[XX] €`, nombre de séances, frais de déplacement
5. **Parcours** : formations, certifications, expérience (section À propos)
6. **Formulaire** : remplacer `VOTRE_ID` par un identifiant Formspree (ou autre service)
7. **Photos** (format WebP) dans `images/` :
   - `hero-cheval-van.webp` (1920×1080) – fond du bandeau d'accueil
   - `laure-chargement.webp` et `laure-garboulin-portrait.webp` (800×1000)
   - `og-image.jpg` et `og-chargement.jpg` (1200×630) – partage réseaux sociaux
8. **Mentions légales** : statut, SIRET, adresse, hébergeur
9. Liens Facebook / Instagram dans le pied de page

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
