# Human First : feuille de route de consolidation

Objectif : rendre le patrimoine des savoirs transmissible, consultable et restaurable,
en préservant l'autonomie de pensée. Les livrables techniques ne confèrent pas un
statut de certification ou d'étude scientifique. L'inclusion interactive des
mineurs, la qualification officielle des parcours et la validation indépendante
restent des portes de décision humaines.

| Lot | Livrable technique et recette attendue | État |
|---|---|---|
| V1.8 — Professions | 36 métiers, recherche par domaine et modalité, liens directs, export HTML autonome | Déployé et vérifié |
| V1.9 — Éducation | Fiches progressives sur huit situations éducatives et six matières ; impression individuelle et par sélection ; parcours adultes ; archive exacte avec lecture des anciennes versions | Recette V1.9 réussie : 179 tests, navigateur 320–1366 px, impression 1 et 6 pages, reprise v1/v2, lecture HTML hors connexion |
| V2.0 — Continuité | Conservation des contenus des quatre piliers et du catalogue, procédure de reprise et vérification de copies, export indépendant et test de restauration historique | Recette V2.0 : 183 tests, contrôle navigateur des copies hors ligne, sauvegarde du code et des corrigés réservée aux mainteneurs, workflow de reprise mensuelle ; déploiement b51d38f et restauration isolée des 134 fichiers vérifiés, copie indépendante remise au propriétaire |
| V2.1 — Qualité du patrimoine | Identifiants, provenance, versions, état éditorial, signalements et journal des corrections/révisions, sans publication non validée | Recette V2.1 : 188 tests, 459 références, signalement local, journal v3 et contrôle de publication, archives v1/v2/v3 et navigation mobile ; fusion ead6dfb et contrôle public exact |
| V2.2 — Accessibilité et internationalisation | Navigation cohérente, tests clavier/zoom/taille écran, choix de langue persistant et architecture permettant l'ajout de langues sans écrasement des originaux | Recette V2.2 : 193 tests, 192 supports éligibles et huit fiches espagnoles complémentaires, reflow et clavier FR/EN des sept pages, corrections contraste et noms accessibles ; 32 états axe-core sans violation détectée (contrôles manuels requis) ; fusion 9d109af et contrôle public exact |
| V2.3 — Mise en service maîtrisée | Contrôles de sécurité et d'intégrité, procédure d'incident et de maintenance, recette finale et état de préparation visible et honnête | Recette V2.3 : 196 tests locaux, 67 réponses publiques exactes en local, en-têtes Vercel/Node alignés, séances fictives THINK/LEARN, 70 états reflow/clavier avec axe-core, procédures de reprise et contrôles récurrents ; fusion `c25002b`, contrôle public exact et restauration isolée réussis le 28/12/2026 |

## Recette de clôture technique (29/12/2026)

- V2.3.0-alpha.1 : commit [`c25002b`](https://github.com/ATAC-tounde/Human-First/commit/c25002b495c5ded74cc944d22afbe9637a04230d), 196 tests sans échec, 151 fichiers versionnés restaurés, 67 réponses publiques contrôlées exactement.
  Preuves GitHub : [tests](https://github.com/ATAC-tounde/Human-First/actions/runs/52387798750), [reprise](https://github.com/ATAC-tounde/Human-First/actions/runs/52387798687), [recette publique](https://github.com/ATAC-tounde/Human-First/actions/runs/52387798932).
- V2.3.0-alpha.2 : correction des écarts de revue des PR #35 et #36. Le chemin physique de destination d’une sauvegarde est contrôlé pour éviter qu’un lien symbolique ne place des corrigés dans le dépôt ou le répertoire public. Le journal accepte les versions `demo-X.Y[.Z]` des quatre piliers, y compris les identifiants avec underscore, avec comparaison numérique et chaîne de révisions stricte. La version individuelle est propagée depuis les catalogues ; aucun contenu existant n'est réécrit.
  Recette locale : 199 tests réussis, dont trois régressions dédiées, et 67 réponses vérifiées en production locale. Fusion [`4353d4b`](https://github.com/ATAC-tounde/Human-First/commit/4353d4b6193c818a8e3d1eb26899d9caf0bcbea8) : [tests](https://github.com/ATAC-tounde/Human-First/actions/runs/52521447961), [contrôle public exact](https://github.com/ATAC-tounde/Human-First/actions/runs/52521447918) et [reprise](https://github.com/ATAC-tounde/Human-First/actions/runs/52521447954) réussis. Les deux commentaires de revue sont résolus.
- V2.3.0-alpha.3 : la vérification en navigateur de Bibliothèque puis Studio en anglais a révélé un libellé de bouton non traduit (clé contenant une espace finale). Correction ciblée et test de régression sur le texte réel du bouton ; aucun contenu pédagogique modifié. Les contrôles [CI](https://github.com/ATAC-tounde/Human-First/actions/workflows/ci.yml), [publics](https://github.com/ATAC-tounde/Human-First/actions/workflows/release-health.yml) et [de reprise](https://github.com/ATAC-tounde/Human-First/actions/workflows/heritage-recovery.yml) du commit de fusion constituent la preuve finale.
- Les lots de consolidation sont implémentés. Les portes externes ci-dessous restent ouvertes : elles ne constituent pas une recette logicielle et ne sont pas déclarées franchies.

## Méthode de clôture

Pour chaque lot : spécification avec critères de passage, développement, tests
automatisés, vérification au navigateur (ordinateur et mobile), fusion GitHub,
contrôle de la version publique et mise à jour des preuves. Ne pas modifier sans
versionner un référentiel déjà conservé dans les portfolios ou archives.
Le travail technique est terminé lorsque tous les lots ont une recette réussie
ou une dépendance humaine/externe précisément documentée.

## Portes externes non substituables

- Relecture indépendante des connaissances, traductions, illustrations et activités
  ; validation de la pertinence locale et des droits de réutilisation.
- Qualifications et programmes officiels : cartographie par territoire, autorisation
  et version des sources ; aucune équivalence supposée.
- Mineurs : supports uniquement imprimables, sous responsabilité d'adultes ; un
  service interactif pour mineurs demanderait une analyse de risques, une revue
  pédagogique et des garanties supplémentaires.
- Recherche scientifique : protocole, comité compétent et infrastructure distincte
  avant toute collecte et toute expérimentation.
- Accessibilité : audit humain avec utilisateurs en situation de handicap.
- Pérennité : propriétaire éditorial, responsable de reprise et copie indépendante
  réellement réalisée et régulièrement testée ; aucune déclaration de sauvegarde
  sur un autre système tant qu'elle n'a pas été vérifiée.
