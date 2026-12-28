import {readLibraryPreferences,saveLibrarySpanish,saveLibraryLarge} from './ui/reading-preferences.mjs';
import {makeTranslationTemplate,validateTranslation,translationFor,translationSources,MAX_TRANSLATION_BYTES} from './journey/translation-overlays.mjs';
import {spanishCompanion} from './journey/translation-es.mjs';
import {editorialRecords,searchEditorial,makeEditorialReport,recordKinds,reportCategories} from './journey/editorial.mjs';
import {verifyKnowledgeCopies} from './journey/archive-verifier.mjs';
import {EDUCATION_PACK_ID,educationResources} from './journey/education.mjs';
import {PROFESSIONAL_PACK_ID,professionalProfiles,professionalLevels,searchProfessions} from './journey/professions.mjs';
import {offlineArchiveHtml} from './journey/offline-archive.mjs';
import {searchAtlas,stageFor} from './journey/atlas.mjs';
import {currentKnowledge,appendPersonalPacks,makeArchive,restoreArchive,readableArchive,schemaFor,MAX_ARCHIVE_BYTES,MAX_PACK_BYTES} from './journey/knowledge-archive.mjs';
import {initialLanguage,syncLanguage} from './language.mjs';
import {renderSiteHeader} from './ui/header.mjs';
const $=id=>document.getElementById(id);
let locale=initialLanguage(),live=currentKnowledge(),restored=null,originalArchive=null,liveArchiveRaw=null;
let limit=3,careerLimit=6,educationLimit=6,editorialLimit=6,activeView=['#metiers','#education','#qualite'].includes(location.hash)?location.hash.slice(1):'domains',busy=false,status=null,verification=null,reportTarget=null,reportStatus=null;
const view=()=>restored?.content??live;
let translationChoice='none',importedTranslation=null,translationActive=null,translationStatus=null;
const preferences=readLibraryPreferences();
if(preferences.spanish)translationChoice='es';
if(preferences.large)document.body.classList.add('large-reading');

const copy={
 fr:{
 readinessTitle:'État de la plateforme',readinessVersion:'V2.3 Alpha · Démonstration publique autonome',
 readinessUse:'Disponible dès maintenant',readinessPractice:'Les quatre piliers et les parcours interactifs pour adultes (18+).',
 readinessKnowledge:'Les domaines, métiers, fiches éducatives et adaptations pour adultes accompagnants.',
 readinessContinuity:'Les archives hors ligne, vérification de copies et réutilisation des savoirs versionnés.',
 readinessLimits:'Avant un usage institutionnel',readinessReview:'Relecture des contenus, traductions, droits et qualifications locales.',
 readinessAccess:'Audit indépendant de sécurité, d’accessibilité et de pertinence pédagogique.',
 readinessMinor:'Activités interactives pour mineurs, comptes collectifs et recherche scientifique non disponibles.',
 readinessPrivacy:'Aucun compte utilisateur n’est requis. La synchronisation distante et l’IA externe sont désactivées sur le déploiement public hébergé. Conserve tes sauvegardes personnelles sur des supports distincts ; aucune restauration mondiale n’est garantie.',
 readinessBackup:'Préserver mes savoirs',readinessRoadmap:'Consulter la feuille de route',
 translationTitle:'Lire dans une autre langue',translationIntro:'Les traductions complémentaires restent à côté des originaux français et anglais. Elles ne constituent pas une validation éditoriale.',
 translationChoose:'Traduction de lecture',translationNone:'Originaux uniquement',translationImport:'Importer une traduction JSON',translationDownload:'Conserver cette traduction',
 translationTemplateTitle:'Préparer une nouvelle traduction',translationTemplateIntro:'Indique un code langue international, télécharge un modèle, puis complète uniquement les champs translated. Ne modifie pas les sources ou leurs versions.',
 translationLanguage:'Code langue (ex. es, sw, yo)',translationScope:'Contenus à traduire',translationAll:'Tous les supports de lecture',translationTemplate:'Télécharger le modèle',
 translationPrivacy:'Les fichiers restent dans cet onglet. Conserve les traductions séparément de l’archive des savoirs. Ne saisis aucune information personnelle, et fais relire les traductions avant de les diffuser.',
 translationOnly:'Uniquement les fiches avec traduction',translationUntested:'Traduction complémentaire non révisée',translationImported:'Fichier importé',
 translationCoverage:(n,m)=>n+' supports avec au moins une traduction sur '+m+' ; seuls les champs traduits sont ajoutés.',
 translationFailure:'Fichier ou code langue refusé : vérifier le format, la taille et la correspondance exacte des sources. Aucune traduction existante n’a été remplacée.',
 translationUnavailable:'Cette traduction ne correspond pas au catalogue consulté. Les originaux restent accessibles.',
 translationTemplateDone:'Modèle téléchargé. Complète uniquement les champs translated, puis importe-le.',translationTitleField:'Titre',translationSummaryField:'Présentation',translationActivityField:'Activité proposée',
 editorialTab:'Qualité des contenus',editorialTitle:'Provenance et qualité des connaissances',
 editorialIntro:'Retrouve la version d’un support, sa provenance déclarée et ses limites. Prépare un signalement sans transmettre de données personnelles.',
 editorialKind:'Type de contenu',editorialAll:'Tous les contenus',editorialPack:'Référentiel',editorialCompetency:'Compétence',editorialPathway:'Parcours',editorialAdaptation:'Adaptation par âge',editorialPillar:'THINK, FOCUS, LEARN, DECIDE',editorialSheet:'Fiche de savoir',editorialEducation:'Fiche éducative',editorialProfession:'Métier',
 editorialPlaceholder:'Titre, identifiant ou version',editorialGuidance:'Une provenance déclarée ou une empreinte d’intégrité ne prouve ni l’exactitude des contenus, ni leur certification.',
 editorialCount:(n,m)=>n+' '+(n===1?'contenu affiché':'contenus affichés')+' sur '+m,editorialMore:'Voir plus de contenus',
 editorialOriginal:'Développement original Human First · démonstration non certifiée',editorialArchived:'Copie archivée · provenance non authentifiée',
 editorialPersonal:'Référentiel personnel · origine non vérifiée',editorialDeclared:'Revue éditoriale déclarée localement, non authentifiée',
 editorialRights:'Droits : aucune licence ouverte déclarée ici ; vérifier les autorisations avant redistribution.',
 editorialProvenance:'Provenance déclarée',editorialLicense:'Licence déclarée',editorialSource:'Source déclarée',editorialSourceNote:'Note de provenance',editorialTerritory:'Territoire déclaré',
 editorialReview:'Relecteur déclaré',editorialDate:'Date déclarée',editorialJournal:'Journal des corrections et évolutions',
 editorialNoJournal:'Cette archive ne contenait pas de journal éditorial. Aucun historique actuel n’a été ajouté à sa place.',
 editorialJournalNotice:'Historique des évolutions déclarées, sans validation indépendante.',editorialReason:'Motif',publication:'Publication',clarification:'Clarification',correction:'Correction',withdrawal:'Retrait',
 editorialLink:'Provenance et signalement',reportTitle:'Préparer un signalement',reportClose:'Fermer',reportCategory:'Type de signalement',
 reportDescription:'Décris le problème et, si possible, la correction proposée (8 à 1 000 caractères).',
 reportPrivacy:'Ne saisis aucun nom, donnée d’élève, dossier confidentiel ou information de santé. Les mineurs passent par un adulte accompagnant. Le brouillon reste local.',
 reportDownload:'Télécharger le signalement JSON',reportIssue:'Ouvrir le formulaire public GitHub',
 reportIssueNote:'GitHub est un espace public, avec connexion éventuellement requise. Relis et enlève toute information privée avant de publier toi-même le signalement.',
 reportSaved:'Brouillon téléchargé. Aucun signalement n’a été envoyé.',
 reportInvalid:'Sélectionne un contenu et écris une description de 8 à 1 000 caractères.',
 reportChange:'Le brouillon actuel n’est pas destiné au nouveau contenu. Changer de cible et effacer la description ?',
 reportArchiveChange:'Le brouillon actuel sera effacé lors du changement de catalogue. Continuer ?',
 accuracy:'Exactitude du contenu',translation:'Traduction',accessibility:'Accessibilité ou compréhension',provenance:'Provenance ou droits',safety:'Sécurité ou pertinence du public',other:'Autre',
 verifyTitle:'Vérifier des copies de sauvegarde',verifyIntro:'Sélectionne jusqu’à trois fichiers JSON. Vérifie leur intégrité, compare leur contenu et teste la compatibilité avec Mon parcours, sans installer les données. Aucun fichier n’est envoyé.',
 verifySelect:'Choisir les copies JSON',verifyClear:'Effacer la vérification',verifyDone:'Vérification terminée. Aucun contenu n’a été installé.',
 verifyInvalid:'Copie illisible, trop volumineuse, incompatible avec le format de lecture ou intégrité incorrecte.',
 verifyValid:'Intégrité vérifiée',verifyCompatible:'Référentiels compatibles avec le moteur actuel',verifyReadable:'Lecture possible ; reprise dans Mon parcours non compatible avec cette version',
 verifyDate:'Date de l’archive',verifyFileHash:'SHA-256 du fichier',verifyContentHash:'SHA-256 du contenu',verifyVersion:'Format',
 verifySingle:'Une copie contrôlée.',verifyIdentical:'Copies identiques octet pour octet.',verifySame:'Même patrimoine, fichiers ou dates d’archive différents.',
 verifyDifferent:'Contenus différents, mais intègres. Conserve les versions et vérifie laquelle tu souhaites restaurer.',
 verifySomeInvalid:'Une copie au moins n’a pas passé les contrôles. Ne remplace aucune sauvegarde valide.',
 verifyLimit:'Choisis de un à trois fichiers JSON.',verifyCaveat:'Ces contrôles ne prouvent ni l’authenticité ni la véracité des contenus. Conserve plusieurs supports distincts.',
 educationTab:'Éducation et apprentissage',educationTitle:'Apprendre à chaque étape de la vie',
 educationIntro:'Choisis une situation d’apprentissage et une matière. Pratique sur papier, à l’oral ou avec une personne volontaire.',
 educationLevel:'Situation d’apprentissage',educationSubject:'Matière',educationAllLevels:'Toutes les situations',educationAllSubjects:'Toutes les matières',
 educationPlaceholder:'Ex. lecture, proportion, création',educationGuidance:'Supports originaux non certifiés : niveaux indicatifs, sans équivalence de diplôme. Les mineurs bénéficient uniquement d’activités hors écran accompagnées par un adulte ; les parcours interactifs sont réservés aux adultes de 18 ans et plus.',
 educationTime:n=>n+' min environ',educationGuided:'Activité accompagnée',educationAdult:'Activité pour adultes',educationCount:(n,m)=>n+' '+(n===1?'fiche affichée':'fiches affichées')+' sur '+m,
 educationMore:'Voir plus de fiches',educationPrint:'Imprimer les fiches affichées',educationDetails:'Vérifier et transmettre',
 educationQuestion:'Avant de commencer',educationTask:'Activité proposée',educationCheck:'Vérifier et adapter',educationShare:'Transmettre à son tour',
 domainTab:'Domaines et étapes de vie',careerTab:'Métiers et formations',careerTitle:'Découvrir, pratiquer, transmettre',
 careerIntro:'Choisis un métier, puis explore une compétence à travers une situation concrète.',
 careerSearch:'Rechercher un métier',careerPlaceholder:'Ex. artisan, enseignant, qualité',careerLevel:'Modalité d’apprentissage',
 careerGuidance:'Situations fictives, sans équivalence de diplôme ni certification. Découverte hors écran accompagnée pour adolescents ; parcours interactifs réservés aux adultes de 18 ans et plus.',
 careerMinor:'Public jeune sélectionné : uniquement des idées de découverte accompagnée pour les adolescents, à adapter par un adulte.',
 careerMore:'Voir plus de métiers',careerCount:(n,m)=>n+' '+(n===1?'métier affiché':'métiers affichés')+' sur '+m,
 careerGoal:'Compétence à développer',careerDetails:'Les quatre piliers',careerOpen:'Ouvrir mon parcours',
 careerThink:'THINK · Questionner',careerFocus:'FOCUS · Pratiquer',careerLearn:'LEARN · Restituer',careerDecide:'DECIDE · Vérifier et adapter',
 archiveHtml:'Bibliothèque hors ligne (HTML)',skip:'Aller au contenu',kicker:'Atlas des savoirs Human First',title:'Des savoirs à faire vivre.',
 intro:'Explore les domaines de la vie, des études et des métiers. Pratique sur papier et transmets ce que tu apprends.',
 guideTitle:'Apprendre ensemble',guide:'Choisis un support en fonction de la situation, et non d’un classement des personnes. Les adultes peuvent imprimer les activités accompagnées pour les jeunes générations.',
 journey:'Construire mon parcours',catalog:'Explorer les savoirs',largeText:'Agrandir le texte',normalText:'Taille de texte normale',
 search:'Rechercher',placeholder:'Ex. artisanat, santé, mémoire, ingénierie',theme:'Domaine ou secteur',all:'Tous les domaines',
 stage:'À qui s’adresse le support ?',allStages:'Tous les publics',clear:'Effacer les filtres',moreThemes:'Voir plus de domaines',
 stageGuided:'Supports destinés aux adultes accompagnants : activités courtes, volontaires et hors écran. Aucun compte de mineur, aucune réponse collectée.',
 stageAdult:'Repères facultatifs à adapter au projet et aux préférences de la personne, sans supposer ses capacités à partir de son âge.',
 stagePractice:'Suggestion pour ce public',guidedTitle:'Activité accompagnée',guidedInstruction:'À proposer librement, sous la responsabilité d’un adulte. Adapter le matériel, le rythme et la durée ; arrêter si la personne ne souhaite pas poursuivre.',
 empty:'Aucune fiche ne correspond. Essaie un autre métier, un autre domaine ou efface les filtres.',aboutTitle:'À propos des fiches',
 about:'Atlas évolutif et non exhaustif. Supports pédagogiques originaux, non certifiés et sans évaluation indépendante. Les exemples sont à adapter au contexte local. Aucune réponse ou information personnelle n’est demandée. Les parcours interactifs restent réservés aux adultes de 18 ans et plus.',
 moreTitle:'Autres bibliothèques de parcours',moreIntro:'Charge directement ces référentiels dans Mon parcours.',
 archiveMoreTitle:'Référentiels de l’archive',archiveMoreIntro:'Télécharge les fichiers exacts de cette copie ; ils ne sont pas chargés ou publiés automatiquement. Certaines versions peuvent nécessiter un catalogue compatible.',
 ethics:'Nos engagements',read:'Lire la fiche',idea:'Comprendre',example:'Un exemple concret',question:'Se questionner',
 solo:'Essayer seul, hors écran',recall:'Reformuler sans la fiche',together:'Partager entre générations',check:'Vérifier et adapter',
 print:'Imprimer la fiche',archivedPrintSource:'Human First · Archive importée ; contenu et provenance non vérifiés.',printSource:'Human First · Fiche pédagogique originale non certifiée · À adapter au contexte local.',add:'Charger ce parcours',
 packDownload:'Télécharger le référentiel',personalPack:'Référentiel personnel · non vérifié',basePack:'Référentiel de base archivé',
 count:(n,m,d,kind)=>n+' '+(kind?(n===1?'activité accompagnée':'activités accompagnées'):(n===1?'fiche':'fiches'))+' '+(n===1?'affichée':'affichées')+' sur '+m+' · '+d+' '+(d===1?'domaine':'domaines'),
 preserveTitle:'Sauvegarder et restaurer le patrimoine des savoirs',
 preserveIntro:'Conserve une copie locale du catalogue et des référentiels, indépendante du site. L’archive JSON contient les versions, les textes bilingues et une empreinte SHA-256 ; les fichiers HTML et TXT restent lisibles sans Human First, même hors connexion.',
 archiveDownload:'Télécharger l’archive JSON',archiveText:'Télécharger la version texte',archiveReturn:'Revenir au catalogue actuel',
 restore:'Restaurer une archive JSON',personal:'Ajouter des référentiels personnels JSON',
 archiveNote:'Tu peux inclure des packs exportés par Studio, à condition d’avoir le droit de les partager. Ne sélectionne pas de données de profil, d’élèves ou de documents confidentiels. Une restauration reste isolée, sans publication ; l’empreinte vérifie l’intégrité, pas l’authenticité. Les packs ajoutés restent dans cet onglet : télécharge une archive avant de le fermer.',
 working:'Vérification en cours…',downloaded:'Copie préparée pour téléchargement. Conserve-la sur plusieurs supports et teste sa restauration.',
 added:n=>n+' référentiel(s) personnel(s) ajouté(s) à la copie locale. Télécharge l’archive pour les conserver.',
 restored:'Archive restaurée en lecture isolée. Aucun parcours ou contenu n’a été installé.',
 archiveMode:(date,stats,hash)=>'Copie archivée du '+date+' · '+stats.packs+' référentiels · '+stats.sheets+ ' fiches'+(stats.education?' · '+stats.education+' activités éducatives':'')+' · SHA-256 '+hash.slice(0,12)+'… Vérifie les droits et la pertinence des contenus avant transmission, surtout aux mineurs.',
 returned:'Catalogue actuel rétabli. Ta copie originale n’a pas été modifiée.',
 failed:'Opération refusée : le fichier est illisible, trop volumineux, incomplet, incompatible ou son empreinte est incorrecte. Aucun contenu actuel n’a été remplacé.'
 },
 en:{
 readinessTitle:'Platform readiness',readinessVersion:'V2.3 Alpha · Self-contained public demonstration',
 readinessUse:'Available now',readinessPractice:'The four pillars and interactive learning pathways for adults (18+).',
 readinessKnowledge:'Domains, occupations, educational sheets and adaptations for adult facilitators.',
 readinessContinuity:'Offline archives, copy verification and reuse of versioned knowledge.',
 readinessLimits:'Before institutional use',readinessReview:'Review of content, translations, rights and local qualifications.',
 readinessAccess:'Independent security, accessibility and pedagogical review.',
 readinessMinor:'Interactive activities for minors, group accounts and scientific research are not available.',
 readinessPrivacy:'No user account is required. Remote sync and external AI are disabled on the hosted public deployment. Keep your personal backups on separate media; worldwide recovery is not guaranteed.',
 readinessBackup:'Preserve my knowledge',readinessRoadmap:'View the roadmap',
 translationTitle:'Read in another language',translationIntro:'Supplementary translations sit alongside the French and English originals. They do not constitute editorial validation.',
 translationChoose:'Reading translation',translationNone:'Originals only',translationImport:'Import a translation JSON',translationDownload:'Keep this translation',
 translationTemplateTitle:'Prepare a new translation',translationTemplateIntro:'Enter an international language tag, download a template, then complete only the translated fields. Do not edit the sources or their versions.',
 translationLanguage:'Language tag (e.g. es, sw, yo)',translationScope:'Material to translate',translationAll:'All reading resources',translationTemplate:'Download template',
 translationPrivacy:'Files stay in this tab. Store translations separately from the knowledge archive. Do not enter personal information; have translations reviewed before sharing.',
 translationOnly:'Only sheets with a translation',translationUntested:'Unreviewed supplementary translation',translationImported:'Imported file',
 translationCoverage:(n,m)=>n+' resources with at least one translation out of '+m+'; only translated fields are added.',
 translationFailure:'File or language tag rejected: check format, size and exact source match. No existing translation was replaced.',
 translationUnavailable:'This translation does not match the current catalogue. The originals remain accessible.',
 translationTemplateDone:'Template downloaded. Complete only the translated fields, then import it.',translationTitleField:'Title',translationSummaryField:'Overview',translationActivityField:'Activity',
 editorialTab:'Content quality',editorialTitle:'Knowledge provenance and quality',
 editorialIntro:'Find a resource version, its declared provenance and limitations. Prepare a report without sharing personal data.',
 editorialKind:'Content type',editorialAll:'All content',editorialPack:'Framework',editorialCompetency:'Skill',editorialPathway:'Pathway',editorialAdaptation:'Life-stage adaptation',editorialPillar:'THINK, FOCUS, LEARN, DECIDE',editorialSheet:'Knowledge sheet',editorialEducation:'Educational sheet',editorialProfession:'Profession',
 editorialPlaceholder:'Title, identifier or version',editorialGuidance:'Declared provenance or an integrity fingerprint proves neither accuracy nor certification.',
 editorialCount:(n,m)=>n+' of '+m+(m===1?' item shown':' items shown'),editorialMore:'Show more items',
 editorialOriginal:'Original Human First development · non-certified demonstration',editorialArchived:'Archived copy · unauthenticated provenance',
 editorialPersonal:'Personal framework · unverified origin',editorialDeclared:'Locally declared editorial review, unauthenticated',
 editorialRights:'Rights: no open licence declared here; verify permissions before redistribution.',
 editorialProvenance:'Declared provenance',editorialLicense:'Declared licence',editorialSource:'Declared source',editorialSourceNote:'Source note',editorialTerritory:'Declared territory',
 editorialReview:'Declared reviewer',editorialDate:'Declared date',editorialJournal:'Journal of corrections and changes',
 editorialNoJournal:'This archive did not include an editorial journal. No current history has been substituted.',
 editorialJournalNotice:'Declared change history, not independently validated.',editorialReason:'Reason',publication:'Publication',clarification:'Clarification',correction:'Correction',withdrawal:'Withdrawal',
 editorialLink:'Provenance and reporting',reportTitle:'Prepare a report',reportClose:'Close',reportCategory:'Report category',
 reportDescription:'Describe the problem and, if possible, a suggested correction (8–1,000 characters).',
 reportPrivacy:'Do not enter names, student data, confidential documents or health information. Children and teenagers should ask a facilitating adult. The draft stays local.',
 reportDownload:'Download JSON report',reportIssue:'Open the public GitHub form',
 reportIssueNote:'GitHub is public and may require sign-in. Review and remove all private information before publishing the report yourself.',
 reportSaved:'Draft downloaded. No report has been sent.',
 reportInvalid:'Select an item and enter an 8–1,000 character description.',
 reportChange:'Your current draft does not refer to the new item. Change target and clear the description?',
 reportArchiveChange:'Changing the catalogue clears the current report draft. Continue?',
 accuracy:'Content accuracy',translation:'Translation',accessibility:'Accessibility or comprehension',provenance:'Provenance or rights',safety:'Safety or audience suitability',other:'Other',
 verifyTitle:'Verify backup copies',verifyIntro:'Select up to three JSON files. Check their integrity, compare content and test compatibility with My Journey without installing any data. No files are sent.',
 verifySelect:'Choose JSON copies',verifyClear:'Clear verification',verifyDone:'Verification complete. No content has been installed.',
 verifyInvalid:'Unreadable, oversized or incompatible format, or failed integrity check.',
 verifyValid:'Integrity verified',verifyCompatible:'Frameworks compatible with the current engine',verifyReadable:'Readable; recovery in My Journey is not compatible with this version',
 verifyDate:'Archive date',verifyFileHash:'File SHA-256',verifyContentHash:'Content SHA-256',verifyVersion:'Format',
 verifySingle:'One copy checked.',verifyIdentical:'Byte-for-byte identical copies.',verifySame:'Same knowledge content, distinct files or archive dates.',
 verifyDifferent:'Different content, but intact copies. Retain the versions and check which to restore.',
 verifySomeInvalid:'At least one copy failed the checks. Do not replace any valid backup.',
 verifyLimit:'Choose one to three JSON files.',verifyCaveat:'These checks do not establish authenticity or factual accuracy. Keep copies on separate media.',
 educationTab:'Education and learning',educationTitle:'Learn at every stage of life',
 educationIntro:'Choose a learning situation and a subject. Practise on paper, orally or with a willing participant.',
 educationLevel:'Learning situation',educationSubject:'Subject',educationAllLevels:'All learning situations',educationAllSubjects:'All subjects',
 educationPlaceholder:'E.g. reading, proportion, design',educationGuidance:'Original, non-certified resources: indicative levels, not diploma equivalence. Children and teenagers only receive adult-guided off-screen activities; interactive pathways remain reserved for adults aged 18 and over.',
 educationTime:n=>'About '+n+' min',educationGuided:'Guided activity',educationAdult:'Adult activity',educationCount:(n,m)=>n+' of '+m+(m===1?' sheet shown':' sheets shown'),
 educationMore:'Show more sheets',educationPrint:'Print displayed sheets',educationDetails:'Check and share',
 educationQuestion:'Before you start',educationTask:'Suggested activity',educationCheck:'Check and adapt',educationShare:'Pass it on',
 domainTab:'Domains and life stages',careerTab:'Professions and training',careerTitle:'Discover, practise, share',
 careerIntro:'Choose a profession, then explore a skill through a practical situation.',
 careerSearch:'Search professions',careerPlaceholder:'E.g. craft, teacher, quality',careerLevel:'Learning approach',
 careerGuidance:'Fictional scenarios, not diploma equivalence or certification. Guided off-screen discovery for teenagers; interactive pathways are for adults aged 18 and over.',
 careerMinor:'Young audience selected: guided discovery ideas for teenagers only, to be adapted by an adult.',
 careerMore:'Show more professions',careerCount:(n,m)=>n+' of '+m+(m===1?' profession shown':' professions shown'),
 careerGoal:'Skill to develop',careerDetails:'The four pillars',careerOpen:'Open my pathway',
 careerThink:'THINK · Question',careerFocus:'FOCUS · Practise',careerLearn:'LEARN · Recall',careerDecide:'DECIDE · Check and adapt',
 archiveHtml:'Offline library (HTML)',skip:'Skip to content',kicker:'Human First knowledge atlas',title:'Knowledge to put into practice.',
 intro:'Explore areas of life, education and work. Practise on paper and pass on what you learn.',
 guideTitle:'Learn together',guide:'Choose a resource for the situation, not a ranking of people. Adults can print guided activities for younger generations.',
 journey:'Build my learning pathway',catalog:'Explore knowledge',largeText:'Enlarge text',normalText:'Standard text size',
 search:'Search',placeholder:'E.g. crafts, care, memory, engineering',theme:'Domain or sector',all:'All domains',
 stage:'Who is the resource for?',allStages:'All audiences',clear:'Clear filters',moreThemes:'Show more domains',
 stageGuided:'Resources for adult facilitators: short, voluntary, off-screen activities. No child account or collection of answers.',
 stageAdult:'Optional suggestions to adapt to the person’s goals and preferences, without assuming abilities from age.',
 stagePractice:'Suggestion for this audience',guidedTitle:'Guided activity',guidedInstruction:'Offer freely under an adult’s supervision. Adapt materials, pace and duration; stop if the person does not wish to continue.',
 empty:'No sheets match. Try another occupation or domain, or clear your filters.',aboutTitle:'About these sheets',
 about:'A growing, non-exhaustive atlas. Original educational material, not certified or independently reviewed. Adapt the examples to your local context. No answers or personal information are requested. Interactive pathways remain reserved for adults aged 18 and over.',
 moreTitle:'More learning libraries',moreIntro:'Load these frameworks directly into My Journey.',
 archiveMoreTitle:'Archived frameworks',archiveMoreIntro:'Download the exact files in this copy; nothing is loaded or published automatically. Some versions may require compatible base frameworks.',
 ethics:'Our commitments',read:'Read the sheet',idea:'Understand',example:'A practical example',question:'Ask a question',
 solo:'Try it alone, away from the screen',recall:'Restate without the sheet',together:'Share across generations',check:'Check and adapt',
 print:'Print sheet',archivedPrintSource:'Human First · Imported archive; content and provenance not independently verified.',printSource:'Human First · Original, non-certified educational material · Adapt to your local context.',add:'Load this pathway',
 packDownload:'Download framework',personalPack:'Personal framework · unverified',basePack:'Archived base framework',
 count:(n,m,d,kind)=>n+' of '+m+(kind?(m===1?' guided activity':' guided activities'):(m===1?' sheet':' sheets'))+' shown · '+d+(d===1?' domain':' domains'),
 preserveTitle:'Save and restore the knowledge heritage',
 preserveIntro:'Keep a local copy of the catalogue and frameworks, independent of the site. The JSON archive includes versions, bilingual text and a SHA-256 digest; the HTML and TXT files remain readable without Human First, even offline.',
 archiveDownload:'Download JSON archive',archiveText:'Download text version',archiveReturn:'Return to current catalogue',
 restore:'Restore a JSON archive',personal:'Add personal JSON frameworks',
 archiveNote:'Include packs exported from Studio only if you have permission to share them. Do not select profiles, student data or confidential documents. A restored copy stays isolated, without publication; the digest verifies integrity, not authenticity. Added packs stay in this tab: download an archive before closing it.',
 working:'Checking…',downloaded:'Copy prepared for download. Keep it on multiple media and test restoration.',
 added:n=>n+' personal framework(s) added to the local copy. Download an archive to preserve them.',
 restored:'Archive restored in an isolated reader. No pathway or content has been installed.',
 archiveMode:(date,stats,hash)=>'Archived copy from '+date+' · '+stats.packs+' frameworks · '+stats.sheets+ ' sheets'+(stats.education?' · '+stats.education+' educational activities':'')+' · SHA-256 '+hash.slice(0,12)+'… Review rights and suitability before sharing, especially with minors.',
 returned:'Current catalogue restored. Your original copy was not modified.',
 failed:'Operation rejected: the file is unreadable, too large, incomplete, incompatible or has an invalid digest. No current content was replaced.'
 }};
const w=key=>copy[locale][key];
const l=value=>value[locale];
const el=(tag,cls,text)=>{
 const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;
};
function download(name,raw,type){
 const url=URL.createObjectURL(new Blob([raw],{type})),a=el('a');
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function downloadPack(pack){download(pack.id+'-'+pack.version+'.json',JSON.stringify(pack,null,2),'application/json;charset=utf-8');}
function usePack(entry,label){
 if(restored||entry.role!=='library'){
  const button=el('button','hf-action hf-action--secondary',w('packDownload'));
  button.type='button';button.setAttribute('aria-label',w('packDownload')+': '+label);
  button.addEventListener('click',()=>downloadPack(entry.pack));return button;
 }
 const link=el('a','hf-action hf-action--primary',w('add'));link.href='/journey?library='+entry.pack.id+'&lang='+locale+'#builder-title';
 link.setAttribute('aria-label',w('add')+': '+label);return link;
}
function printSheet(article){
 const details=article.querySelector('details');if(details)details.open=true;
 article.classList.add('print-target');article.closest('.knowledge-group').classList.add('print-group');document.body.classList.add('print-single');
 try{window.print();}catch(error){clearPrint();throw error;}
}
function clearPrint(){
 document.body.classList.remove('print-single','print-education');
 for(const node of document.querySelectorAll('.print-target,.print-group'))node.classList.remove('print-target','print-group');
}
window.addEventListener('afterprint',clearPrint);
function printButton(article,label){
 const print=el('button','hf-action hf-action--secondary',w('print'));print.type='button';
 print.setAttribute('aria-label',w('print')+': '+label);print.addEventListener('click',()=>printSheet(article));return print;
}
function block(key,value,cls=''){
 const section=el('div','sheet-section '+cls);section.append(el('h4',null,w(key)),el('p',null,value));return section;
}
const translationName=tag=>{try{return new Intl.DisplayNames([locale],{type:'language'}).of(tag)+' ('+tag+')';}catch{return tag;}};
function compatibleTranslation(companion){
 if(!companion)return null;try{return validateTranslation(view(),companion);}catch{return null;}
}
function renderTranslationControls(){
 const es=compatibleTranslation(spanishCompanion),local=compatibleTranslation(importedTranslation);
 translationActive=translationChoice==='es'?es:translationChoice==='local'?local:null;
 const choice=$('translation-choice');
 const option=(value,label)=>{const item=el('option',null,label);item.value=value;return item;};
 choice.replaceChildren(option('none',w('translationNone')));
 if(es)choice.append(option('es',translationName('es')));
 if(local)choice.append(option('local',translationName(local.language)+' · '+w('translationImported')));
 choice.value=translationActive?translationChoice:'none';
 $('translation-download').hidden=!translationActive;
 const scope=$('translation-scope'),previous=scope.value;
 scope.replaceChildren(option('all',w('translationAll')),option('education',w('editorialEducation')),option('sheet',w('editorialSheet')),option('adaptation',w('editorialAdaptation')),option('profession',w('editorialProfession')));
 if([...scope.options].some(o=>o.value===previous))scope.value=previous;
 $('translation-status').textContent=translationStatus?w(translationStatus):translationActive?w('translationCoverage')(translationActive.records.length,translationSources(view()).length):translationChoice!=='none'?w('translationUnavailable'):'';
 const educationAvailable=Boolean(translationActive?.records.some(row=>row.kind==='education'));
 $('translation-filter').hidden=!educationAvailable;if(!educationAvailable)$('translation-only').checked=false;
}
const supplementLabels={title:'translationTitleField',summary:'translationSummaryField',goal:'careerGoal',outcome:'careerGoal',idea:'idea',example:'example',question:'educationQuestion',activity:'translationActivityField',solo:'solo',recall:'recall',together:'together',check:'educationCheck',share:'educationShare',think:'careerThink',focus:'careerFocus',learn:'careerLearn',decide:'careerDecide'};
function translationPanel(kind,id,version,allowed){
 const translated=translationFor(translationActive,kind,id,version);if(!translated)return null;
 const fields=allowed.filter(key=>Object.hasOwn(translated,key));if(!fields.length)return null;
 const panel=el('div','translation-supplement');panel.append(el('h4',null,w('translationUntested')+' · '+translationName(translationActive.language)));
 const dl=el('dl');
 for(const field of fields){const label=field.startsWith('context-')?l(professionalLevels.find(level=>level.id===field.slice(8)).label):w(supplementLabels[field]);
  const dd=el('dd',null,translated[field]);dd.lang=translationActive.language;dd.dir='auto';dl.append(el('dt',null,label),dd);}
 panel.append(dl);return panel;
}
function appendTranslation(parent,kind,id,version,allowed){const panel=translationPanel(kind,id,version,allowed);if(panel)parent.append(panel);}
function refreshTranslations(){renderTranslationControls();renderResults();renderCareers();renderEducation();}
$('translation-choice').addEventListener('change',()=>{
 translationChoice=$('translation-choice').value;translationStatus=null;
 saveLibrarySpanish(translationChoice==='es');
 refreshTranslations();
});
$('translation-template').addEventListener('click',()=>{
 try{const candidate=makeTranslationTemplate(view(),$('translation-language').value.trim(),$('translation-scope').value);
  download('human-first-translation-template-'+candidate.language+'.json',JSON.stringify(candidate,null,2),'application/json;charset=utf-8');translationStatus='translationTemplateDone';}
 catch{translationStatus='translationFailure';}renderTranslationControls();
});
$('translation-import').addEventListener('change',async event=>{
 const file=event.target.files[0];event.target.value='';if(!file)return;
 try{if(file.size>MAX_TRANSLATION_BYTES)throw new TypeError('Too large');
  const raw=await file.text();importedTranslation=validateTranslation(view(),raw);translationChoice='local';translationStatus=null;
  saveLibrarySpanish(false);
 }catch{translationStatus='translationFailure';}
 refreshTranslations();
});
$('translation-download').addEventListener('click',()=>{
 if(translationActive)download('human-first-translation-'+translationActive.language+'.json',JSON.stringify(translationActive,null,2),'application/json;charset=utf-8');
});
$('translation-only').addEventListener('change',()=>{educationLimit=6;renderEducation();});
function renderResults(){
 const open=new Set([...document.querySelectorAll('.knowledge-sheet details[open]')].map(d=>d.closest('article').id));
 const theme=$('theme-filter').value||'all',query=$('sheet-search').value,stage=$('stage-filter').value||'all',selected=stageFor(stage);
 const matches=searchAtlas(view().themes,{locale,theme,query,stage});
 const shown=matches.slice(0,limit),count=groups=>groups.reduce((n,g)=>n+(g.guided?1:g.sheets.length),0);
 const root=$('knowledge-results'),fragment=document.createDocumentFragment(),packs=new Map(view().packs.map(e=>[e.pack.id,e]));
 for(const group of shown){
  const section=el('section','knowledge-group'),heading=el('h2',null,l(group.title));
  heading.id='theme-'+group.id;section.setAttribute('aria-labelledby',heading.id);
  section.append(heading,el('p','group-summary',l(group.summary)),el('p','occupation-label',l(group.occupations)));
  if(group.guided){
   const article=el('article','knowledge-sheet guided-sheet');article.id='guided-'+group.id;
   const title=el('h3',null,l(view().stages.find(x=>x.id===stage).label));article.append(title,block('guidedTitle',l(group.activities[stage])),el('p','sheet-goal',w('guidedInstruction')));
   article.append(el('div','sheet-actions'),el('p','sheet-print-source',w(restored?'archivedPrintSource':'printSource')));
   appendTranslation(article,'adaptation',group.id+'.'+stage,packs.get(group.id).pack.version,['activity']);article.querySelector('.sheet-actions').append(printButton(article,l(group.title)));article.append(editorialLink('adaptation',group.id+'.'+stage,packs.get(group.id).pack.version));section.append(article);
  }else{
   if(selected){const activity=block('stagePractice',l(group.activities[stage]),'stage-practice');appendTranslation(activity,'adaptation',group.id+'.'+stage,packs.get(group.id).pack.version,['activity']);activity.append(editorialLink('adaptation',group.id+'.'+stage,packs.get(group.id).pack.version));section.append(activity);}
   const grid=el('div','sheet-grid');
   for(const sheet of group.sheets){
    const article=el('article','knowledge-sheet');article.id='sheet-'+group.id+'-'+sheet.id;
    const title=el('h3',null,l(sheet.title));title.id=article.id+'-title';
    article.setAttribute('aria-labelledby',title.id);article.append(title,el('p','sheet-goal',l(sheet.goal)));
    const details=el('details');details.open=open.has(article.id);
    const summary=el('summary',null,w('read'));summary.setAttribute('aria-label',w('read')+': '+l(sheet.title));details.append(summary);
    for(const key of ['idea','example','question','solo','recall','together','check'])details.append(block(key,l(sheet[key]),key==='together'?'together':''));
    appendTranslation(details,'sheet',group.id+'.'+sheet.id,packs.get(group.id).pack.version,['title','goal','idea','example','question','solo','recall','together','check']);
    const actions=el('div','sheet-actions');actions.append(printButton(article,l(sheet.title)),usePack(packs.get(group.id),l(group.title)));
    details.append(actions,editorialLink('sheet',group.id+'.'+sheet.id,packs.get(group.id).pack.version),el('p','sheet-print-source',w(restored?'archivedPrintSource':'printSource')));article.append(details);grid.append(article);
   }
   section.append(grid);
  }
  fragment.append(section);
 }
 root.replaceChildren(fragment);
 $('sheet-count').textContent=w('count')(count(shown),count(matches),matches.length,selected?.guided);
 $('knowledge-empty').hidden=matches.length>0;
 $('clear-filters').hidden=theme==='all'&&!query.trim()&&stage==='all';
 $('more-themes').hidden=shown.length>=matches.length;
 $('stage-note').hidden=!selected;$('stage-note').textContent=selected?w(selected.guided?'stageGuided':'stageAdult'):'';
 $('other-pathways').hidden=Boolean(selected?.guided);
 $('library-guide-journey').hidden=Boolean(selected?.guided||restored);
 renderOtherPathways();
}
function renderOtherPathways(){
 const root=$('other-pathway-list'),publicIds=new Set(view().themes.map(g=>g.id));
 $('more-title').textContent=w(restored?'archiveMoreTitle':'moreTitle');$('other-pathways').querySelector('.group-summary').textContent=w(restored?'archiveMoreIntro':'moreIntro');
 root.replaceChildren();
 for(const entry of view().packs.filter(e=>!publicIds.has(e.pack.id)&&(e.pack.id!==PROFESSIONAL_PACK_ID||!professionalProfiles(view()).length)&&(e.pack.id!==EDUCATION_PACK_ID||!view().education)&&(e.role!=='base'||restored))){
  const item=el('article','other-pathway'),title=el('h3',null,l(entry.pack.title));
  item.append(title);
  if(entry.role!=='library')item.append(el('p','occupation-label',w(entry.role==='base'?'basePack':'personalPack')));
  item.append(el('p',null,entry.pack.pathways[0]?.summary?l(entry.pack.pathways[0].summary):entry.pack.id+'@'+entry.pack.version),usePack(entry,l(entry.pack.title)));root.append(item);
 }
}
function careerGuided(){return Boolean(stageFor($('stage-filter').value)?.guided);}
function setView(request,{updateUrl=false}={}){
 const careerAvailable=professionalProfiles(view()).length>0,educationAvailable=Boolean(view().education);
 activeView=request==='metiers'&&careerAvailable?'metiers':request==='education'&&educationAvailable?'education':request==='qualite'?'qualite':'domains';
 $('career-tab').hidden=!careerAvailable;$('education-tab').hidden=!educationAvailable;
 for(const [key,tab,section] of [['domains','domain-tab','domain-view'],['metiers','career-tab','metiers'],['education','education-tab','education'],['qualite','editorial-tab','qualite']]){
  $(tab).setAttribute('aria-pressed',String(activeView===key));$(section).hidden=activeView!==key;
 }
 if(updateUrl||(['#metiers','#education','#qualite'].includes(location.hash)&&activeView==='domains')){
  const url=new URL(location.href);if(activeView!=='domains')url.hash=activeView;else if(['#metiers','#education','#qualite'].includes(url.hash))url.hash='';
  history.replaceState(null,'',url);
 }
}
function careerAction(profile,level){
 if(restored||profile.entry.role!=='library')return usePack(profile.entry,l(profile.title));
 const link=el('a','hf-action hf-action--primary',w('careerOpen'));
 link.href='/journey?'+new URLSearchParams({library:PROFESSIONAL_PACK_ID,path:profile.id,context:level,lang:locale})+'#builder-title';
 link.setAttribute('aria-label',w('careerOpen')+': '+l(profile.title));return link;
}
function renderCareers(){
 const guided=careerGuided();
 if(guided)$('career-level').value='school-return';
 $('career-level').disabled=guided;$('career-minor').hidden=!guided;
 const level=$('career-level').value||'school-return',domain=$('career-domain').value||'all',query=$('career-search').value;
 const matches=searchProfessions(view(),{locale,domain,query}),shown=matches.slice(0,careerLimit);
 const open=new Set([...$('career-results').querySelectorAll('details[open]')].map(d=>d.closest('article').id));
 const root=$('career-results'),fragment=document.createDocumentFragment();
 for(const profile of shown){
  const article=el('article','knowledge-sheet profession-card');article.id='career-'+profile.id;
  const title=el('h3',null,l(profile.title));title.id=article.id+'-title';article.setAttribute('aria-labelledby',title.id);
  article.append(el('p','occupation-label',l(profile.group.title)),title,el('p','sheet-goal',l(profile.summary)));
  if(!guided)article.append(block('careerGoal',l(profile.skill.outcome)));
  const task=el('div','sheet-section career-task');
  task.append(el('h4',null,l(professionalLevels.find(x=>x.id===level).label)),el('p',null,l(profile.skill.contexts[level])));
  article.append(task);
  if(!guided){
   const details=el('details');details.open=open.has(article.id);details.append(el('summary',null,w('careerDetails')));
   for(const [key,pillar] of [['careerThink','think'],['careerFocus','focus'],['careerLearn','learn'],['careerDecide','decide']])details.append(block(key,l(profile.skill.activities[pillar])));
   article.append(details);
  }else article.append(el('p','sheet-goal',w('guidedInstruction')));
  appendTranslation(article,'profession',profile.id,profile.entry.pack.version,guided?['title','summary','context-'+level]:['title','summary','outcome','context-'+level,'think','focus','learn','decide']);
  const actions=el('div','sheet-actions');actions.append(printButton(article,l(profile.title)));
  if(!guided)actions.append(careerAction(profile,level));
  article.append(actions,editorialLink('profession',profile.id,profile.entry.pack.version),el('p','sheet-print-source',w(restored?'archivedPrintSource':'printSource')));
  fragment.append(article);
 }
 root.replaceChildren(fragment);
 $('career-count').textContent=w('careerCount')(shown.length,matches.length);
 $('career-empty').hidden=matches.length>0;
 $('career-more').hidden=shown.length>=matches.length;
 $('career-clear').hidden=domain==='all'&&!query.trim()&&level==='school-return';
}
function resetCareers(){careerLimit=6;$('career-search').value='';$('career-domain').value='all';$('career-level').value='school-return';}
function careerChanged(){careerLimit=6;renderCareers();}
$('domain-tab').addEventListener('click',()=>{setView('domains',{updateUrl:true});renderResults();});
$('career-tab').addEventListener('click',()=>{setView('metiers',{updateUrl:true});renderResults();renderCareers();});
window.addEventListener('hashchange',()=>{setView(location.hash.slice(1));renderResults();renderCareers();renderEducation();renderEditorial();});
$('career-search').addEventListener('input',careerChanged);
$('career-domain').addEventListener('change',careerChanged);
$('career-level').addEventListener('change',careerChanged);
$('career-clear').addEventListener('click',()=>{resetCareers();renderCareers();$('career-search').focus();});
$('career-more').addEventListener('click',()=>{
 const first=careerLimit;careerLimit+=6;renderCareers();
 const heading=$('career-results').querySelectorAll('h3')[first];if(heading){heading.tabIndex=-1;heading.focus();}
});
function setEducationOptions(){
 const catalogue=view().education,level=$('education-level').value||'all',subject=$('education-subject').value||'all',guided=careerGuided();
 const replace=(select,label,items,selected)=>{
  const all=el('option',null,w(label));all.value='all';select.replaceChildren(all);
  for(const item of items){const option=el('option',null,l(item.label));option.value=item.id;select.append(option);}
  select.value=[...select.options].some(o=>o.value===selected)?selected:'all';
 };
 replace($('education-level'),'educationAllLevels',(catalogue?.levels??[]).filter(l=>!guided||l.guided),level);
 replace($('education-subject'),'educationAllSubjects',catalogue?.subjects??[],subject);
 $('education-search').placeholder=w('educationPlaceholder');
}
function educationAction(card){
 const entry=view().packs.find(e=>e.pack.id===EDUCATION_PACK_ID);
 if(restored||entry?.role!=='library')return entry?usePack(entry,l(card.title)):null;
 const link=el('a','hf-action hf-action--primary',w('careerOpen'));
 link.href='/journey?'+new URLSearchParams({library:EDUCATION_PACK_ID,path:card.pathId,context:card.levelInfo.context,lang:locale})+'#builder-title';
 link.setAttribute('aria-label',w('careerOpen')+': '+l(card.title));return link;
}
function renderEducation(){
 const level=$('education-level').value||'all',subject=$('education-subject').value||'all',query=$('education-search').value,guidedOnly=careerGuided();
 const matches=educationResources(view(),{locale,level,subject,query,guidedOnly}).filter(card=>!$('translation-only').checked||translationFor(translationActive,'education',card.id,view().education.version)),shown=matches.slice(0,educationLimit);
 const open=new Set([...$('education-results').querySelectorAll('details[open]')].map(d=>d.closest('article').id));
 const root=$('education-results'),fragment=document.createDocumentFragment();
 for(const card of shown){
  const article=el('article','knowledge-sheet education-card');article.id='edu-'+card.id;
  const title=el('h3',null,l(card.title));title.id=article.id+'-title';article.setAttribute('aria-labelledby',title.id);
  article.append(el('p','occupation-label',l(card.levelInfo.label)+' · '+l(card.subjectInfo.label)),title,
   el('p','education-meta',w(card.levelInfo.guided?'educationGuided':'educationAdult')+' · '+w('educationTime')(card.levelInfo.minutes)),
   block('careerGoal',l(card.goal)),block('educationQuestion',l(card.question)),block('educationTask',l(card.activity),'career-task'));
  const details=el('details');details.open=open.has(article.id);details.append(el('summary',null,w('educationDetails')));
  details.append(block('educationCheck',l(card.check)),block('educationShare',l(card.share),'together'));
  if(card.levelInfo.guided)details.append(el('p','sheet-goal',w('guidedInstruction')));
  article.append(details);
  appendTranslation(article,'education',card.id,view().education.version,['title','goal','question','activity','check','share']);
  const actions=el('div','sheet-actions');actions.append(printButton(article,l(card.title)));
  if(card.pathId&&!guidedOnly){const action=educationAction(card);if(action)actions.append(action);}
  article.append(actions,editorialLink('education',card.id,view().education.version),el('p','sheet-print-source',w(restored?'archivedPrintSource':'printSource')));
  fragment.append(article);
 }
 root.replaceChildren(fragment);
 $('education-count').textContent=w('educationCount')(shown.length,matches.length);
 $('education-empty').hidden=matches.length>0;
 $('education-more').hidden=shown.length>=matches.length;
 $('education-print').hidden=!shown.length;
 $('education-clear').hidden=level==='all'&&subject==='all'&&!query.trim()&&!$('translation-only').checked;
 $('education-guided').hidden=!guidedOnly;
 // Suppress the top Journey shortcut when only guided educational resources are selected.
 if(activeView==='education'&&matches.length&&matches.every(card=>card.levelInfo.guided))$('library-guide-journey').hidden=true;
 else if(activeView==='education')$('library-guide-journey').hidden=Boolean(guidedOnly||restored);
}
function resetEducation(){educationLimit=6;$('translation-only').checked=false;$('education-search').value='';$('education-level').value='all';$('education-subject').value='all';}
function educationChanged(){educationLimit=6;renderEducation();}
$('education-tab').addEventListener('click',()=>{setView('education',{updateUrl:true});setEducationOptions();renderEducation();});
$('education-level').addEventListener('change',educationChanged);
$('education-subject').addEventListener('change',educationChanged);
$('education-search').addEventListener('input',educationChanged);
$('education-clear').addEventListener('click',()=>{resetEducation();renderEducation();$('education-level').focus();});
$('education-more').addEventListener('click',()=>{
 const first=educationLimit;educationLimit+=6;renderEducation();
 const heading=$('education-results').querySelectorAll('h3')[first];if(heading){heading.tabIndex=-1;heading.focus();}
});
$('education-print').addEventListener('click',()=>{
 for(const details of $('education-results').querySelectorAll('details'))details.open=true;
 document.body.classList.add('print-education');
 try{window.print();}catch(error){clearPrint();throw error;}
});
const kindCopy={pack:'editorialPack',competency:'editorialCompetency',pathway:'editorialPathway',adaptation:'editorialAdaptation',pillar:'editorialPillar',sheet:'editorialSheet',education:'editorialEducation',profession:'editorialProfession'};
function editorialLink(kind,id,version){
 const button=el('button','editorial-link',w('editorialLink'));button.type='button';
 button.addEventListener('click',()=>{
  setView('qualite',{updateUrl:true});$('editorial-kind').value=kind;$('editorial-search').value=id+' '+version;editorialLimit=6;
  renderEditorial();$('editorial-title').focus();
 });
 return button;
}
function setEditorialOptions(){
 const kind=$('editorial-kind').value||'all',category=$('report-category').value||'accuracy';
 const option=(value,label)=>{const node=el('option',null,label);node.value=value;return node;};
 $('editorial-kind').replaceChildren(option('all',w('editorialAll')),...recordKinds.map(kind=>option(kind,w(kindCopy[kind]))));
 $('editorial-kind').value=kind;
 $('report-category').replaceChildren(...reportCategories.map(category=>option(category,w(category))));
 $('report-category').value=category;$('editorial-search').placeholder=w('editorialPlaceholder');
}
function renderEditorial(){
 const kind=$('editorial-kind').value||'all',query=$('editorial-search').value,records=searchEditorial(view(),{locale,kind,query}),shown=records.slice(0,editorialLimit);
 const open=new Set([...$('editorial-results').querySelectorAll('details[open]')].map(d=>d.closest('article').id));
 const root=$('editorial-results'),fragment=document.createDocumentFragment();
 for(const record of shown){
  const article=el('article','knowledge-sheet editorial-card');article.id='editorial-'+record.key;
  const title=el('h3',null,l(record.title));title.id=article.id+'-title';article.setAttribute('aria-labelledby',title.id);
  article.append(el('p','occupation-label',w(kindCopy[record.kind])),title,el('p','sheet-goal',l(record.summary)),el('p','editorial-id',record.id+' @ '+record.version));
  const status=restored?'editorialArchived':record.provenance?'editorialDeclared':record.role==='personal'?'editorialPersonal':'editorialOriginal';
  article.append(el('p','editorial-state',w(status)));
  if(record.provenance){
   const details=el('details');details.open=open.has(article.id);details.append(el('summary',null,w('editorialProvenance')));
   for(const [key,field] of [['editorialLicense','license'],['editorialSource','sourceUrl'],['editorialSourceNote','sourceNote'],['editorialTerritory','territory'],['editorialReview','approvedBy'],['editorialDate','approvedAt']]){
    if(typeof record.provenance[field]==='string'&&record.provenance[field].length)details.append(block(key,record.provenance[field]));
   }
   article.append(details);
  }else article.append(el('p','sheet-goal',w('editorialRights')));
  const action=el('button','hf-action hf-action--secondary',w('reportTitle'));action.type='button';
  action.setAttribute('aria-label',w('reportTitle')+': '+l(record.title));
  action.addEventListener('click',()=>selectReport(record));article.append(action);fragment.append(article);
 }
 root.replaceChildren(fragment);
 $('editorial-count').textContent=w('editorialCount')(shown.length,records.length);
 $('editorial-empty').hidden=records.length>0;
 $('editorial-more').hidden=shown.length>=records.length;
 $('editorial-clear').hidden=kind==='all'&&!query.trim();
 renderJournal();renderReport();
}
function renderJournal(){
 const journal=view().editorial;
 $('editorial-journal-note').textContent=journal?l(journal.notice)+' · '+journal.version:w('editorialNoJournal');
 const root=$('editorial-events');root.replaceChildren();
 for(const event of [...(journal?.events??[])].reverse()){
  const article=el('article','editorial-event');
  article.append(el('p','education-meta',event.date+' · '+w(event.kind)+' · '+event.target+' '+(event.previousVersion?event.previousVersion+' / ':'')+event.version),
   el('h3',null,l(event.summary)),el('p',null,l(event.rationale)));root.append(article);
 }
}
function selectReport(record){
 if(reportTarget&&reportTarget!==record.key&&$('report-description').value.trim()&&!window.confirm(w('reportChange')))return;
 if(reportTarget!==record.key){$('report-description').value='';$('report-category').value='accuracy';reportStatus=null;}
 reportTarget=record.key;$('report-panel').hidden=false;renderReport();
 $('report-title').focus();$('report-panel').scrollIntoView({block:'start'});
}
function renderReport(){
 const record=editorialRecords(view()).find(r=>r.key===reportTarget);
 if(!record){$('report-panel').hidden=true;return;}
 $('report-resource').textContent=l(record.title)+' · '+record.id+' @ '+record.version;
 $('report-status').textContent=reportStatus?w(reportStatus):'';
}
function clearReport(){reportTarget=null;reportStatus=null;$('report-description').value='';$('report-panel').hidden=true;}
function canChangeArchive(){return !reportTarget||!$('report-description').value.trim()||window.confirm(w('reportArchiveChange'));}
function editorialChanged(){editorialLimit=6;renderEditorial();}
$('editorial-tab').addEventListener('click',()=>{setView('qualite',{updateUrl:true});renderResults();renderEditorial();});
$('editorial-kind').addEventListener('change',editorialChanged);$('editorial-search').addEventListener('input',editorialChanged);
$('editorial-clear').addEventListener('click',()=>{$('editorial-kind').value='all';$('editorial-search').value='';editorialChanged();$('editorial-search').focus();});
$('editorial-more').addEventListener('click',()=>{
 const first=editorialLimit;editorialLimit+=6;renderEditorial();
 const heading=$('editorial-results').querySelectorAll('h3')[first];if(heading){heading.tabIndex=-1;heading.focus();}
});
$('report-close').addEventListener('click',()=>{$('report-panel').hidden=true;$('editorial-title').focus();});
$('report-description').addEventListener('input',()=>{reportStatus=null;renderReport();});
$('report-form').addEventListener('submit',event=>{
 event.preventDefault();
 try{
  const report=makeEditorialReport(view(),{recordKey:reportTarget,category:$('report-category').value,description:$('report-description').value,locale,archiveSha256:restored?.sha256??null});
  download('human-first-signalement.json',JSON.stringify(report,null,2),'application/json;charset=utf-8');reportStatus='reportSaved';
 }catch{reportStatus='reportInvalid';}
 renderReport();
});
function renderVerification(){
 const root=$('verify-results');root.replaceChildren();
 $('verify-clear').hidden=!verification;
 if(!verification){$('verify-summary').textContent='';return;}
 if(verification.limit){$('verify-summary').textContent=w('verifyLimit');return;}
 const summaryKeys={single:'verifySingle',identical:'verifyIdentical','same-content':'verifySame','different-content':'verifyDifferent',invalid:'verifySomeInvalid'};
 $('verify-summary').textContent=w(summaryKeys[verification.comparison])+' '+w('verifyCaveat');
 for(const item of verification.results){
  const card=el('article','verify-result'+(item.valid?'':' verify-failed'));
  card.append(el('h3',null,item.name||'JSON'),el('p',null,w(item.valid?'verifyValid':'verifyInvalid')));
  if(item.valid){
   card.append(el('p','verify-compatibility',w(item.compatible?'verifyCompatible':'verifyReadable')));
   const details=el('details');details.append(el('summary',null,w('verifyVersion')+' · '+item.schema));
   for(const [key,value] of [['verifyDate',item.createdAt],['verifyFileHash',item.fileSha256],['verifyContentHash',item.contentSha256]])details.append(block(key,value));
   card.append(details);
  }
  root.append(card);
 }
}
function renderStatus(){
 $('archive-status').textContent=status?(typeof w(status.key)==='function'?w(status.key)(status.arg):w(status.key)):'';
 $('archive-mode').hidden=!restored;
 $('archive-return').hidden=!restored;$('personal-label').hidden=Boolean(restored);
 if(restored)$('archive-mode').textContent=w('archiveMode')(new Date(restored.createdAt).toLocaleDateString(locale==='fr'?'fr-FR':'en-GB'),restored.stats,restored.sha256);
}
function setStatus(key,arg){status={key,arg};renderStatus();}
function renderLocale(){
 document.documentElement.lang=locale;document.title=(locale==='en'?'Knowledge atlas':'Atlas des savoirs')+' | HUMAN FIRST';
 const theme=$('theme-filter').value||'all',stage=$('stage-filter').value||'all';
 const careerDomain=$('career-domain').value||'all',careerLevel=$('career-level').value||'school-return';
 const replace=(select,key,rows)=>{
  const all=el('option',null,w(key));all.value='all';select.replaceChildren(all);
  for(const [id,title] of rows){const option=el('option',null,title);option.value=id;select.append(option);}
 };
 replace($('theme-filter'),'all',view().themes.map(g=>[g.id,l(g.title)]));
 replace($('stage-filter'),'allStages',view().stages.map(g=>[g.id,l(g.label)]));
 replace($('career-domain'),'all',view().themes.map(g=>[g.id,l(g.title)]));
 $('career-domain').value=[...$('career-domain').options].some(o=>o.value===careerDomain)?careerDomain:'all';
 $('career-level').replaceChildren(...professionalLevels.map(level=>{const option=el('option',null,l(level.label));option.value=level.id;return option;}));
 $('career-level').value=careerLevel;
 $('career-search').placeholder=w('careerPlaceholder');
 $('view-switch').setAttribute('aria-label',locale==='en'?'Explore the library':'Explorer la bibliothèque');
 $('theme-filter').value=[...$('theme-filter').options].some(o=>o.value===theme)?theme:'all';$('stage-filter').value=stage;
 for(const node of document.querySelectorAll('[data-copy]'))node.textContent=w(node.dataset.copy);
 $('sheet-search').placeholder=w('placeholder');
 updateTextButton();renderTranslationControls();renderResults();setView(activeView);renderCareers();setEducationOptions();renderEducation();setEditorialOptions();renderEditorial();renderVerification();renderStatus();syncLanguage(locale);renderSiteHeader(locale);
}
function updateTextButton(){
 const large=document.body.classList.contains('large-reading');
 $('large-text').setAttribute('aria-pressed',String(large));$('large-text').textContent=w(large?'normalText':'largeText');
}
function resetFilters(){resetCareers();resetEducation();limit=3;$('sheet-search').value='';$('theme-filter').value='all';$('stage-filter').value='all';}
function filterChanged(){limit=3;renderResults();renderCareers();setEducationOptions();educationChanged();}
$('sheet-search').addEventListener('input',filterChanged);
$('theme-filter').addEventListener('change',filterChanged);
$('stage-filter').addEventListener('change',filterChanged);
$('clear-filters').addEventListener('click',()=>{resetFilters();renderResults();renderCareers();setEducationOptions();renderEducation();$('sheet-search').focus();});
$('more-themes').addEventListener('click',()=>{
 const firstNew=limit;limit+=3;renderResults();
 const heading=$('knowledge-results').querySelectorAll('h2')[firstNew];if(heading){heading.tabIndex=-1;heading.focus();}
});
$('large-text').addEventListener('click',()=>{document.body.classList.toggle('large-reading');saveLibraryLarge(document.body.classList.contains('large-reading'));updateTextButton();});
$('language-switch').addEventListener('click',()=>{
 locale=locale==='en'?'fr':'en';const url=new URL(location.href);url.searchParams.set('lang',locale);history.replaceState(null,'',url);renderLocale();
});
async function archiveAction(operation){
 if(busy)return;busy=true;
 const controls=['archive-download','archive-text','archive-html','archive-import','archive-personal','archive-return','archive-verify','verify-clear'].map($);
 controls.forEach(node=>node.disabled=true);setStatus('working');
 try{await operation();}catch{setStatus('failed');}finally{busy=false;controls.forEach(node=>node.disabled=false);}
}
async function archiveRaw(){
 if(originalArchive)return originalArchive;
 if(!liveArchiveRaw)liveArchiveRaw=await makeArchive(live);
 return liveArchiveRaw;
}
$('archive-download').addEventListener('click',()=>archiveAction(async()=>{
 const raw=await archiveRaw();
 download('human-first-knowledge-archive-'+schemaFor(view()).split('.').at(-1)+'.json',raw,'application/json;charset=utf-8');setStatus('downloaded');
}));
$('archive-text').addEventListener('click',()=>archiveAction(async()=>{
 const manifest=JSON.parse(await archiveRaw());
 download('human-first-knowledge-archive-'+schemaFor(view()).split('.').at(-1)+'.txt',readableArchive(view(),manifest),'text/plain;charset=utf-8');setStatus('downloaded');
}));
$('archive-html').addEventListener('click',()=>archiveAction(async()=>{
 const manifest=JSON.parse(await archiveRaw());
 download('human-first-knowledge-archive-'+schemaFor(view()).split('.').at(-1)+'.html',offlineArchiveHtml(view(),manifest),'text/html;charset=utf-8');setStatus('downloaded');
}));
$('archive-verify').addEventListener('change',event=>{
 const files=[...event.target.files];event.target.value='';if(!files.length)return;
 if(files.length>3){verification={limit:true};renderVerification();return;}
 void archiveAction(async()=>{
  const entries=await Promise.all(files.map(async file=>({name:file.name,bytes:file.size<=MAX_ARCHIVE_BYTES?new Uint8Array(await file.arrayBuffer()):null})));
  verification=await verifyKnowledgeCopies(entries);renderVerification();setStatus('verifyDone');
 });
});
$('verify-clear').addEventListener('click',()=>{verification=null;renderVerification();$('archive-verify').focus();});
$('archive-import').addEventListener('change',event=>{
 const file=event.target.files[0];event.target.value='';if(!file||!canChangeArchive())return;
 void archiveAction(async()=>{
  if(file.size>MAX_ARCHIVE_BYTES)throw new TypeError('Oversized archive');
  const raw=await file.text(),candidate=await restoreArchive(raw);
  restored=candidate;originalArchive=raw;clearReport();resetFilters();renderLocale();setStatus('restored');
 });
});
$('archive-personal').addEventListener('change',event=>{
 const files=[...event.target.files];event.target.value='';if(!files.length||restored)return;
 void archiveAction(async()=>{
  if(files.length>10||files.some(f=>f.size>MAX_PACK_BYTES))throw new TypeError('Oversized pack');
  live=appendPersonalPacks(live,await Promise.all(files.map(f=>f.text())));liveArchiveRaw=null;
  renderLocale();setStatus('added',files.length);
 });
});
$('archive-return').addEventListener('click',()=>{if(!canChangeArchive())return;clearReport();restored=null;originalArchive=null;resetFilters();renderLocale();setStatus('returned');});
document.querySelector('.readiness a[href="#preservation"]').addEventListener('click',()=>{$('preservation').open=true;});
if(location.hash==='#preservation')$('preservation').open=true;
if(matchMedia('(max-width:900px)').matches)document.querySelector('.library-guide').open=false;
renderLocale();
