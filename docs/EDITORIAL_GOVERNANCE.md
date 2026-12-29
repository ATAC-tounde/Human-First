# Gouvernance éditoriale de Human First · V2.1

Le registre public « Qualité des contenus » inventorie les références de la
copie consultée : 23 référentiels, 123 compétences, 82 parcours, 36 fiches,
72 adaptations aux publics, 48 fiches éducatives, 36 métiers et les titres
publics des 39 contenus THINK/FOCUS/LEARN/DECIDE, soit 459 entrées typées.
Certaines entrées décrivent le même contenu sous deux angles ; ce nombre
n'est pas un nombre de compétences indépendantes. Les corrigés ne deviennent
pas publics via le registre. Le script editorial-index.mjs dérive les titres
et résumés à partir des seuls index publics ; sa cohérence est vérifiée en CI.

## Statut et droits

Toute ressource originale intégrée est une démonstration non certifiée.
L'absence de licence ouverte déclarée ne donne aucune autorisation de
redistribution. Les référentiels personnels peuvent porter une approbation
déclarée par Studio, une source et une licence. Ces champs ne constituent ni
authentification de l'identité du relecteur ni validation indépendante.
Une copie restaurée affiche sa provenance déclarée, sans substitution par les
informations actuelles et sans installation des ressources.

## Signalement

Les fiches de Bibliothèque comportent un accès direct à la provenance.
Un adulte peut sélectionner une référence exacte, décrire un problème, et
télécharger un brouillon de signalement JSON. Aucune soumission, création
de compte, conservation de coordonnées ou requête réseau n'est automatique.
Les utilisateurs peuvent ensuite publier eux-mêmes une remarque non privée
via le formulaire GitHub du dépôt public ; une connexion peut être nécessaire.
Ne jamais publier de données d'élève, information médicale, secret, dossier
confidentiel ni document sans droit de partage.

## Circuit mainteneur

1. Accuser réception et qualifier (exactitude, traduction, accessibilité,
   provenance/droits, sécurité/pertinence ou autre). Ne pas demander de
   données privées. Les signalements impliquant la sécurité ou un risque pour
   un public vulnérable sont prioritaires.
2. Identifier l'entrée et l'archive concernées, préserver une copie exacte
   et vérifier les faits auprès de sources compétentes ou relecteurs qualifiés.
3. En cas de danger plausible ou de droits incertains, retirer les ressources
   concernées du catalogue actif (y compris les références et dépendances)
   avant diffusion, et publier une note de retrait. Ne pas supprimer
   silencieusement les versions historiques déjà détenues par les utilisateurs.
4. Si correction confirmée, créer une **nouvelle version** du référentiel ou
   du catalogue concerné. Dans Studio, créer une révision d'un export publié
   et suivre la revue déclarée ; ne pas réutiliser la même version avec des
   textes différents. Une nouvelle déclaration ne rend pas le contenu certifié.
5. Mettre à jour le journal dans public/journey/editorial.mjs : identifiant
   stable, date, cible, ancienne/nouvelle version, type, résumé et motif
   bilingues. Incrémenter la version du journal ; conserver les anciennes
   archives et leur journal. Ne pas inventer d'événement ni d'approbation.
   Pour les quatre piliers, utiliser l'identifiant exact (`think.contre_exemple`,
   par exemple) et la version `demo-X.Y` ou `demo-X.Y.Z` de l'activité.
   Une révision augmente strictement la version numérique, sans changer de
   famille de version. Les autres référentiels conservent `X.Y.Z`. Pour FOCUS,
   LEARN et DECIDE, définir `version` sur l'activité révisée dans son catalogue
   respectif ; THINK possède déjà ce champ. Régénérer l'index avec
   `node scripts/editorial-index.mjs --write`. Aucune activité existante ni
   ancienne archive ne change de version à l'occasion de cette correction technique.
6. La validation de publication refuse une correction/clarification dont la
   version ne correspond pas au catalogue actif et un retrait qui laisse
   sa cible dans ce catalogue. Le lecteur d'archives reste isolé ; une archive
   ancienne ou importée n'est pas automatiquement mise à jour par ce journal.
7. Vérifier les tests, le navigateur, les permissions et la restauration ;
   soumettre une PR, publier uniquement après vérification, conserver les
   preuves et expliquer la correction dans le ticket. Un responsable humain
   doit confirmer la clôture du signalement.

Le journal initial documente quatre évolutions effectivement réalisées.
Aucun incident fictif, correction certifiée ou revue indépendante n'y est
déclaré. La revue de fond, la cartographie de programmes officiels et le
traitement effectif des signalements nécessitent des personnes compétentes.
