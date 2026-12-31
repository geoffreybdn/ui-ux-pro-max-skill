# Journal de l'agent SEO

Une entrée par jour, la plus récente en haut : date, ce qui a été analysé, ce qui a été modifié, idées pour la suite.

## 2026-12-15 – Nouvelle direction artistique
- Site refait selon la maquette fournie par le client : style éditorial, Playfair Display + DM Sans, vert forêt / sauge sur fond crème papier.
- Textes repris : « Et si l'on prenait le temps de s'écouter ? », Écouter · Comprendre · Accompagner, citation sur la confiance, prestations (bilan, accompagnement du binôme, approche sensible).
- Zone élargie : Var (83) + Bouches-du-Rhône (13). E-mail contact@lauregarboulin.fr (à confirmer).
- À respecter désormais : garder ce style et ce ton pour toute nouvelle page.

## 2026-12-14 – Premier passage de l'agent
- Mots-clés analysés : « comportementaliste équin Var », « comportementaliste cheval Brignoles / Tourves », « chuchoteuse cheval Var », « cheval refuse de monter dans le van ».
- Constats : aucun comportementaliste équin du Var bien positionné (surtout annuaires, centres équestres, guides nationaux). Le site n'est pas encore indexé.
- Modification : nouvelle question FAQ « Comportementaliste équin ou chuchoteuse : quelle différence ? » (texte + JSON-LD), sitemap mis à jour.
- À faire par le propriétaire : relier le domaine, déclarer le site dans Google Search Console, créer/compléter la fiche Google Business Profile.

## 2026-12-14 – Mise en place
- Site en ligne sur Vercel (laure-garboulin.vercel.app), domaine cible www.lauregarboulin.fr.
- Pages : accueil, page pilier embarquement, mentions légales.
- Liste de mots-clés initiale créée dans `seo/mots-cles.md`.

## 2026-12-14 – Nouvelle charte graphique
- Charte client appliquée à toutes les pages : palette crème / beige / terracotta / brun chocolat, Cormorant Garamond + DM Sans, boutons légèrement arrondis, filets fins, ombres douces.
- Aucun changement de contenu, de balisage SEO ni de structure.

## 2026-12-15 – Carnet photo et logo
- Nouvelle section « Le carnet de Laure » (#en-images) : 7 doubles pages qui tournent en 3D, avec 6 photos de terrain (texte alternatif descriptif, chargement différé, lisible sans JavaScript).
- Logo client (deux têtes de cheval en traits géométriques) intégré : en-tête, pied de page, favicon, apple-touch-icon, `logo` du JSON-LD ; portrait de Laure en `image` du schéma Person.

## 2026-12-21 – Tarifs, vidéo, contact par téléphone
- Nouvelle section « Tarifs » (#tarifs) d'après la grille fournie par Laure : diagnostic 120 €, séance 70 €/60 €, cheval à haut risque 90 €/70 €, transport difficile 120 €, à distance 25 €/appel, 0,40 €/km, stages 80 € et 40 €. Lien « Tarifs » dans le menu des 3 pages.
- JSON-LD : catalogue d'offres avec prix, priceRange, nouvelle question FAQ « Combien coûte une séance avec un comportementaliste équin ? » (visible + schéma).
- Nouvelle section vidéo (#video) : montage de progressions en séance, lecteur aux couleurs du site, schéma VideoObject (miniature JPG).
- Formulaire de contact retiré à la demande de la cliente : contact uniquement par téléphone. Mentions légales mises à jour (aucune donnée collectée par le site).
- Mots-clés visés : « tarif comportementaliste équin », « prix séance comportementaliste cheval Var », « stage comportement équin Var ».

## 2026-12-21 – Débourrage et travail du cheval
- Nouvelle prestation : débourrage simple, travail à pied ou monté pour chevaux sans problème de comportement (carte 07 pleine largeur, ligne « Séance » des tarifs, même tarif 70 €/60 €).
- JSON-LD : offre dédiée, knowsAbout, description ; nouvelle question FAQ (visible + schéma).
- Mots-clés visés : « débourrage cheval Var », « débourrage Tourves », « travail à pied cheval Brignoles », « mise au travail cheval 83 ».

## 2026-12-31 – Page « Cheval qui ne donne pas les pieds » (publiée)
- Nouvelle page `cheval-ne-donne-pas-les-pieds.html` : causes, ce qu'il faut observer, erreurs fréquentes, 5 étapes, sécurité, quand se faire aider, 4 questions fréquentes, appel au 06 31 71 91 53, renvoi vers les tarifs (#tarifs). Rappel d'écarter une douleur avec le vétérinaire.
- JSON-LD : Article, Service, BreadcrumbList, FAQPage (questions identiques au texte visible).
- Liens internes : accueil (liste « Votre cheval… »), pied de page des 4 pages, lien vers la page embarquement. Ajoutée au sitemap.
- Mots-clés visés : « cheval qui ne donne pas les pieds », « cheval difficile chez le maréchal », « cheval refuse de lever les pieds postérieurs ».
- Statut : validée par Laure et publiée le 2026-12-31.
- À faire : demander l'indexation de la page dans Google Search Console.
