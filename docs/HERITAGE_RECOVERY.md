# Continuité et archivage de Human First (V2.0)

## Deux périmètres séparés

**Bibliothèque publique** : JSON versionné des savoirs (v1 et v2 lisibles),
HTML et TXT bilingues indépendants du site. La fonction « Vérifier des copies
de sauvegarde » compare jusqu'à trois archives, sans les installer ni envoyer
de données. L'empreinte du fichier détecte une différence d'octets ; l'empreinte
canonique du payload distingue une nouvelle date de sauvegarde d'un changement
réel du catalogue. Un fichier intact peut être incompatible avec le moteur
courant. Ne pas confondre intégrité, authenticité et vérité.

**Sauvegarde de reprise réservée aux mainteneurs** : code et actifs versionnés,
catalogue des quatre piliers et bibliothèque complète. Les corrections et
références restent hors du répertoire public et des API de séances ; le
fichier pillars.json ne doit pas être publié sur un site.

## Création : à chaque version importante et avant une migration

Conditions : dépôt de confiance à la version visée, Git et Node.js >=20,
arbre de travail propre, parent de destination existant et nouveau dossier
de destination extérieur au dépôt. Aucune dépendance npm supplémentaire.

```bash
npm run heritage:backup -- "../human-first-backup-V2.0"
npm run heritage:verify -- "../human-first-backup-V2.0"
```

Le dossier contient :

| Fichier | Usage |
|---|---|
| source.zip | Source et actifs Git exacts du commit, sans historique complet |
| knowledge.json | Données versionnées de la Bibliothèque |
| knowledge.html | Lecture indépendante et hors connexion |
| knowledge.txt | Lecture textuelle indépendante |
| pillars.json | THINK, FOCUS, LEARN et DECIDE complets bilingues, avec références de correction (mainteneurs seulement) |
| RESTORE.txt | Mode opératoire bilingue de reprise |
| manifest.json | Commit, arbre Git, version, date, volumes, empreinte SHA-256 de chaque fichier et du manifeste |

La commande résout le chemin physique du parent de destination et du dépôt ;
elle refuse toute destination à l'intérieur du dépôt, même via un lien symbolique.
Elle refuse également un répertoire existant, un état local non commité, des liens,
sous-modules et noms de fichiers sensibles courants dans l'arbre Git. Elle ne
lit ni les variables d'environnement, ni les fichiers ignorés, ni les secrets
de déploiement, ni les profils. Le filtrage des noms de fichiers n'est pas une
analyse complète des secrets : vérifier le dépôt avant diffusion.

## Test de reprise indépendant

1. Vérifier la version de confiance et conserver la source originale intacte.
2. Exécuter heritage:verify sur la copie (sans extraction automatique et sans
   exécution du code archivé). Examiner le rapport.
3. Extraire source.zip **de provenance vérifiée** dans un nouveau dossier.
4. Avec Node.js >=20, exécuter npm run check, puis npm start ; vérifier
   /api/health, les pages et les fonctionnalités adaptées au contexte. Depuis V2.3, en configuration de production de test avec clé éphémère locale, exécuter également `npm run release:verify -- http://127.0.0.1:4173`.
5. Ouvrir knowledge.html sans réseau et importer knowledge.json dans la
   bibliothèque ; reconstruire séparément, dans une séance vide, les
   référentiels compatibles dans Mon parcours.
6. Conserver les preuves datées : version, empreintes, contrôles, anomalies,
   décision et responsable de reprise. Si une copie échoue, ne jamais remplacer
   la dernière copie valide.

Le workflow GitHub Actions **Human First recovery drill** lance cette création,
vérification et reprise en environnement isolé au début de chaque mois UTC,
à la demande, et lors de modifications des composants concernés sur main.
Il ne publie pas les archives contenant les références de correction. Il
produit un résultat de test, pas une seconde copie durable.

## Stratégie de stockage

Conserver au moins deux copies du dossier, sur des supports ou services
distincts, et si possible une copie géographiquement séparée. Vérifier
périodiquement la lisibilité et l'intégrité, conserver les anciennes versions,
et limiter l'accès à la sauvegarde de mainteneur. Une copie hors GitHub
doit être effectivement réalisée et vérifiée avant d'être annoncée.

Les portfolios et coffres personnels, données de synchronisation chiffrées,
configuration de déploiement, secrets, historique Git complet et données
personnelles ne sont volontairement pas dans ce dossier. Ils requièrent une
procédure autorisée distincte, des garanties de confidentialité et des tests de
reprise. L'archive est du contenu pédagogique, pas la sauvegarde de l'identité
ou de l'intelligence biologique des personnes.

Aucune clé de signature d'éditeur n'est créée ni publiée par cette commande.
Les empreintes SHA-256 n'établissent pas l'authenticité d'une copie malveillante
dont toutes les empreintes ont été recalculées.
