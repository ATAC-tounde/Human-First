# Human First — préparation à un usage durable

## V2.3 alpha : démonstration publique consolidée

La feuille de route technique V1.8–V2.3 est mise en œuvre ; la publication est conditionnée au contrôle public exact. Pour les preuves de recette, les contrôles récurrents, les incidents et les limites, voir [SERVICE_RUNBOOK](SERVICE_RUNBOOK.md). Aucun agrément, garantie universelle ni audit indépendant complet n’est revendiqué.

### Lecture, éducation, métiers, continuité et gouvernance du patrimoine

Les 192 supports de lecture sont traduisibles par fichier compagnon exact ; huit traductions espagnoles initiales, non révisées, sont incluses. Contrôles clavier et reflow des sept pages, contrastes et noms accessibles corrigés. Les interfaces restent FR/EN ; aucune certification d’accessibilité ou linguistique.

Le patrimoine (contenus versionnés) est distinct de la progression (portfolio et coffre chiffré). On ne mesure pas ni ne prétend sauvegarder l'intelligence biologique d'un individu. On conserve les savoirs explicites, les raisonnements, les méthodes, les exemples, les langues et les savoir-faire transmissibles, sans rendre une personne dépendante de la plateforme.

### Architecture de couverture

- Référentiel extensible par identifiants stables de domaine, compétence et version. L'atlas actuel recense 12 grands domaines, 36 fiches FR/EN, 6 situations d'âge et 72 adaptations. Il s'agit de semences, pas d'une classification exhaustive de tous les métiers.
- Une première collection originale couvre 36 métiers (3 par domaine) et 108 situations par modalité (découverte, pratique, transmission), sans correspondance officielle avec un diplôme ou une profession réglementée. Une phase ultérieure doit cartographier les qualifications, territoires, niveaux scolaires, métiers émergents et savoirs informels sur des référentiels publics dont les licences auront été vérifiées. Les correspondances multi-domaines doivent rester explicites.
- V1.9 ajoute 48 fiches originales (8 situations éducatives × 6 matières) et 24 parcours pour les adultes. Les 24 fiches guidées ne sont pas intégrées dans le moteur interactif. Les situations constituent des repères de conception, non des programmes scolaires officiels, ni une équivalence de diplôme. Durées indicatives et choix de rythme libre ; activités fictives, hors écran et imprimables individuellement ou par sélection.
- Pour chaque domaine : notions, faits vérifiables, exemples, pratiques hors écran, transfert, provenance, date, niveau de validation, corrections, nouvelles versions. Une source orale ne devient pas automatiquement un fait démontré.
- Les activités pour mineurs sont à destination de l'adulte accompagnant, non des comptes enfants. Pas d'évaluation cognitive, de profilage ni de collecte de réponses. La mise en service interactive pour mineurs est un chantier distinct nécessitant des garanties, des tests et une revue indépendante.

### Format de sauvegarde

`hf.knowledge.archive.v1` est un objet JSON UTF-8 : schéma, date, producteur déclaré, avertissement, payload (étapes de vie, thèmes et packs versionnés avec rôle), digest SHA-256. Le digest couvre l'objet sans `sha256`, sérialisé avec clés d'objet triées et ordre des tableaux conservé. C'est une vérification d'intégrité sémantique, pas une signature ni une preuve de vérité.

Le schéma hf.knowledge.archive.v2 étend ce format avec le catalogue éducatif versionné, les niveaux et leurs modes guidés, les matières et les 48 ressources. Une validation stricte vérifie que chaque fiche existe et que les 24 parcours adultes correspondent exactement à leur projection ; aucune fiche guidée n’est projetée. Les archives v1 restent acceptées avec leur schéma original. V2.1 ajoute le schéma v3, contenant le journal éditorial et l’index public des quatre piliers ; les archives v1 et v2 restent acceptées sans substitution du journal.

L’archive actuelle conserve les 4 packs de base et 19 bibliothèques intégrées de V1.9 (123 compétences et 82 parcours au total), ainsi que les packs personnels ajoutés volontairement et validés, sans portfolio ni secrets. Le TXT et le HTML autonome bilingues permettent la lecture indépendante d'un logiciel propriétaire. Le HTML ne contient aucun script ni ressource distante ; il n’est pas un format de restauration. Le JSON des versions antérieures demeure consultable et vérifiable sans substitution de contenus. Les exercices des piliers historiques, le code et les fichiers multimédias ne sont pas inclus dans le JSON public. V2.0 propose une sauvegarde distincte de mainteneur, avec code et actifs exacts du commit, catalogue complet des quatre piliers et empreintes SHA-256. Les corrigés ne deviennent pas des actifs publics. Préserver les exports Studio complets séparément si les brouillons, auteurs et historique de revue doivent être conservés.

- Utiliser le comparateur local de copies pour contrôler leur intégrité et la compatibilité avec Mon parcours, sans restauration. Le workflow de reprise lance un test mensuel ; une copie durable indépendante doit être effectivement réalisée. Voir [la procédure de reprise](HERITAGE_RECOVERY.md).
- Télécharger JSON + HTML ou TXT, vérifier leur lecture, garder au moins deux copies sur supports distincts et une copie géographiquement séparée lorsque possible. Tester régulièrement la restauration et conserver les anciennes versions.
- Importer JSON dans Bibliothèque : validation structurelle, contrôle d'empreinte, lecture isolée, extraction des packs exacts, aucun remplacement ni publication automatique.
- Importer dans Mon parcours depuis une séance vide : comparaison stricte du contenu des packs de base, reconstruction du registre, refus en cas d'incompatibilité. Restaurer ensuite le portfolio (ou le coffre) séparément.
- Avant toute diffusion d'un pack personnel, vérifier droits, autorisation, provenance, confidentialité et pertinence pour le public. Le JSON, le HTML et le TXT ne sont pas chiffrés ; les informations privées restent dans le coffre séparé ou hors de l'archive.
- Une version incompatible peut être consultée et ses packs récupérés ; ne jamais appliquer une correspondance automatique à des compétences historiques. Conserver un exécutable/source compatible et des tables d'équivalence revues.

## Critères de passage à un service public mature

| Axe | Situation | Condition de passage |
|---|---|---|
| Catalogue | Amorçage transversal bilingue | Cartographie des sous-domaines et métiers, couverture mesurable, référentiels sourcés, validation pluridisciplinaire et interculturelle |
| Tous âges | Supports hors écran accompagnés, session interactive 18+ | Évaluation pédagogique et de sécurité par spécialistes, consultation des familles, conformité par territoire ; pas de collecte superflue |
| Continuité | Export/restauration locale versionnés, comparateur d’intégrité, sauvegarde versionnée de mainteneur et test de reprise mensuel | Tests de reprise périodiques sur plusieurs appareils et versions, stratégie de copies et miroir indépendant, migration réversible |
| Qualité | Tests d’intégrité et de structure, registre de provenance et journal de corrections, procédure de signalement | Revues de fond indépendantes, licences/provenances vérifiées, corrections traçables, validation des traductions |
| Accessibilité | Menu fixe, FR/EN, lecture agrandie et impression | Audit humain clavier, lecteur d'écran, contrastes, navigateurs, faible débit, langues supplémentaires |
| Sécurité | Contenu local et restauration isolée | Modèle de menace, tests indépendants, procédure d'incident, mécanisme de révocation/correction et contrôle d'intégrité |
| Pérennité | Dépôt et hébergement existants, pas de nouveau service payant | Gouvernance de patrimoine, archivage du code et des contenus hors hébergeur, responsabilités éditoriales et maintenance |

Ne pas déclarer la plateforme universelle, certifiée ou prête pour tous les publics sur la seule base de tests logiciels. Les tests constituent la preuve d'une fonctionnalité technique, pas l'évaluation de son efficacité pédagogique.
