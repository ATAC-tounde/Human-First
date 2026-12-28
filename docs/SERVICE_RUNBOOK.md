# Human First : exploitation, publication et reprise (V2.3 alpha)

**Périmètre.** Démonstration publique sans compte ni base de données apprenants.
Activités interactives pour adultes de 18 ans et plus, fiches papier pour
adultes accompagnants. Le service ne conserve pas l'intelligence biologique
des personnes et ne constitue ni une évaluation scientifique, ni un cursus
officiellement homologué. Site principal :
https://human-first-alpha.vercel.app.

## Contrôles de publication
1. Examiner les changements, les sources et les droits ; ne jamais publier une
   donnée personnelle, un corrigé confidentiel dans `public/` ou un secret.
   Toute correction de contenu est versionnée et journalisée.
2. Sur un arbre local propre avec Node.js 20 ou ultérieur : `npm run check`.
   Utiliser le test navigateur optionnel `tests/accessibility_smoke.py` ; contrôler
   aussi les états interactifs modifiés, l'impression et la lecture hors réseau.
3. Vérifier la PR, les contrôles GitHub, les commentaires et la prévisualisation
   d'hébergement. Fusionner seulement si le lot est accepté, sans changement
   concurrent de base. Vérifier ensuite le commit publié et le site public :
   `npm run release:verify -- https://human-first-alpha.vercel.app`.
   Cette commande compare chaque actif public et les sept routes aux octets du
   dépôt, vérifie les protections HTTP, les fichiers privés non exposés, la santé
   de l'API, les catalogues et la configuration IA/synchronisation désactivée.
   Elle vérifie deux séances fictives, anonymes et éphémères, sans réponse de
   personne, avec démarrage, lecture, effacement et refus des requêtes invalides.
   La configuration publique ne doit pas nécessiter de clé payante d'IA.
4. Exécuter `npm run heritage:backup -- <nouveau-dossier>`, puis
   `npm run heritage:verify -- <nouveau-dossier>`. Extraire la copie de confiance
   dans un nouveau dossier et rejouer les contrôles. Garder la copie privée du
   mainteneur à part du patrimoine partageable. Voir [HERITAGE_RECOVERY](HERITAGE_RECOVERY.md).
5. Noter le commit et les résultats. Si la recette en ligne échoue, ne pas annoncer
   la disponibilité ; diagnostiquer ou revenir à la dernière version vérifiée.

## Contrôles récurrents
- GitHub Actions **THINK FIRST checks** sur les PR.
- **Human First public release health** sur main, à la demande et chaque lundi UTC.
  Le contrôle attend le déploiement puis compare exactement les fichiers publics
  et vérifie l'API. Son échec est un signal à traiter, pas une alerte 24h/24.
- **Human First recovery drill** sur les changements principaux, à la demande
  et le premier jour du mois UTC : sauvegarde, vérification et restauration
  isolée du code, tests et contrôle local de la version rétablie.
- Le propriétaire doit consulter les contrôles, traiter les signalements,
  conserver une copie indépendante hors de GitHub et tester régulièrement les
  supports. Aucun service supplémentaire payant ni surveillance de personnes
  n'est ajouté. Un échec de cron, panne fournisseur ou indisponibilité GitHub
  reste possible ; les workflows ne remplacent pas un responsable humain.

## Réponse à un incident
1. Identifier la version, les symptômes et les routes concernées. Conserver des
   preuves techniques minimales, sans réponses d'apprenants, cookies, secrets,
   profils ou données personnelles.
2. En cas d'erreur d'intégrité, d'exposition suspectée ou d'incompatibilité,
   suspendre la diffusion du contenu fautif. Ne pas remplacer une archive valide
   par une copie douteuse. Signaler les vulnérabilités de manière privée au
   mainteneur ; ne pas publier de secrets ni d'exploit dans un ticket.
3. Si la version en ligne ne passe plus le contrôle, utiliser la dernière version
   vérifiée dans l'hébergeur ou rétablir les modifications via un revert GitHub
   revu. Ne pas forcer une réécriture de main. Un retour arrière n'est pas
   automatique et nécessite l'autorisation du propriétaire si la publication
   doit être interrompue ; aucun rollback de production n'a été simulé.
4. En cas de clé de session exposée, révoquer/renouveler la clé dans l'hébergeur,
   jamais dans le dépôt. La rotation invalide les cookies en cours ; prévenir que
   les séances éphémères doivent être recommencées. Les portfolios et coffres
   locaux restent distincts.
5. Restaurer depuis une copie vérifiée dans un environnement isolé. Rejouer
   tests, contrôles d'intégrité et de sécurité ; ne rouvrir qu'après recette
   complète. Conserver le journal des décisions et des versions.

## Modèle de risques et limites techniques
- **Entrées non fiables** : requêtes JSON bornées, refus des formes invalides et
  mutations d'origine différente ; exports et imports de connaissances/
  traductions vérifiés, chaînes affichées comme texte. Le hachage vérifie les
  octets ou le contenu, pas les droits, la provenance ni la vérité.
- **Transport** : stratégie CSP sans script inline, no-sniff, anti-framing,
  referrer et permissions sur les pages statiques et API. Cookies de séance
  authentifiés, chiffrés, HttpOnly, SameSite Strict et Secure sous HTTPS.
  En auto-hébergement, ne faire confiance à `X-Forwarded-Proto` que derrière
  un proxy de confiance filtrant les en-têtes ; définir `TRUST_PROXY=1` et
  éventuellement `HF_TRUSTED_PROXY_ADDRESS` (l'ancienne variable
  `HF_SYNC_TRUSTED_PROXY_ADDRESS` reste compatible).
- **Secrets** : `HF_SESSION_SECRET` de 32 octets aléatoires (hexadécimal),
  stable entre instances de production, stocké uniquement dans la configuration
  chiffrée de l'hébergeur. Ne pas utiliser de clé de test en production.
- **Séances stateless** : expiration deux heures, pas de révocation individuelle
  des copies de cookies avant expiration, pas de vérification d'identité ni
  de protection contre toutes les formes de rejeu. Ne pas en faire des comptes
  ou une authentification institutionnelle. L'âge est une déclaration, pas un
  contrôle d'identité. Le service convient seulement à la démonstration actuelle.
- **IA externe** : bloquée sur Vercel et lorsque NODE_ENV=production même si une
  clé est configurée. L'option expérimentale locale reste sur consentement.
  Une activation publique future exige limite distribuée anti-rejeu/anti-abus,
  contrôle budgétaire, consentement et revue de la protection des données.
- **Synchronisation** : hors service sur Vercel ; en auto-hébergement, pilote
  volontaire à clé de capacité, transport protégé, stockage durable requis.
  Pas de comptes, de récupération de mot de passe ni de réplication géographique
  garantie. Ne jamais collecter de dossier réel sans revue indépendante.
- **Dépendances externes** : hébergement, gestion des clés et disponibilité
  GitHub/Vercel. Pas de test de charge massif, d'audit d'intrusion indépendant,
  de conformité certifiée ni de supervision permanente. Avant mise en service
  institutionnelle : propriétaire de service identifié, examen juridique,
  pédagogique et sécurité/accessibilité indépendant ; plan de continuité
  multi-support testé, couverture territoriale et droits validés.
