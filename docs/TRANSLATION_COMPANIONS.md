# Traductions complémentaires et accessibilité (V2.2)

Les interfaces restent disponibles en français et anglais. Le lecteur de la
Bibliothèque accepte des compléments dans une autre langue, avec texte original
toujours présent. Le modèle couvre 192 supports de lecture : 36 fiches de savoir,
72 adaptations par âge, 48 fiches éducatives et 36 métiers. Un premier complément
espagnol comporte huit fiches éducatives complètes (une par situation d'apprentissage).
La traduction espagnole n'a pas fait l'objet d'une relecture indépendante. Aucun
autre contenu ni interface n'est présenté comme traduit dans cette langue.

1. Déplier « Lire dans une autre langue » dans la Bibliothèque ; choisir espagnol
   ou importer un complément.
2. Pour une autre langue, indiquer un code BCP 47, choisir le périmètre et
   télécharger le modèle. Compléter uniquement les champs `translated` de
   `records`. Un champ vide ne remplace jamais l'original.
3. Importer le JSON, afficher les compléments au côté des fiches ; filtrer les
   fiches éducatives traduites, si souhaité. Conserver le JSON séparément de
   l'archive de connaissances. Les fichiers restent dans l'onglet : ils ne sont
   pas envoyés, installés en tant que référentiels ou incorporés à l'archive.
4. Faire relire par des locuteurs compétents avant diffusion. Ne jamais saisir de
   noms, documents confidentiels ni données personnelles. Signaler une erreur via
   la provenance du contenu concerné.

Le compagnon `hf.translation.companion.v1` est borné à 4 Mio. Chaque entrée
vérifie son type, identifiant, version et toutes ses paires de champs FR/EN exacts.
Un complément obsolète ou altéré est refusé ; une archive historique sans ces
sources ne reçoit pas de traduction actuelle en substitution. Les textes sont
affichés sans interprétation HTML, avec langue et direction dédiées.
Seuls deux choix non personnels (taille de lecture et préférence espagnole) sont
conservés sur l'appareil. Les traductions importées ne sont pas conservées en
stockage navigateur. Une famille de traductions de fiches ne vaut pas traduction
des exercices interactifs, des programmes officiels ou de l'ensemble du site.

## Recette
- 193 tests Node ; intégrité des sources, refus des entrées périmées, partiels,
  stockage limité aux préférences, et vérification rétrocompatible des archives.
- Contrôles Chromium FR/EN, 7 pages à 320, 390, 640, 768 et 1366 pixels CSS
  (640 px est aussi un contrôle de reflow pour une largeur initiale de 1280 px à
  200 %, pas une mesure du zoom du système). Menu fixe, lien d'évitement avec
  focus sur le contenu, navigation compacte clavier et fermeture Escape.
- Contrôle automatisé axe-core des états initiaux à 390 et 1366 px, plus la
  bibliothèque éducative. Les couleurs de texte et noms accessibles détectés
  ont été corrigés. Un audit humain des parcours complets, du zoom et des lecteurs
  d'écran reste nécessaire ; aucune conformance WCAG n'est revendiquée.
- Rejouer le contrôle avec `tests/accessibility_smoke.py` et les dépendances
  optionnelles Playwright/axe-core, sans dépendance de production supplémentaire.
