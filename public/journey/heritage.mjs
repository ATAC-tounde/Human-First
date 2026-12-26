/** Original bilingual reading sheets and reusable adult pathway packs.
 * The same exercises feed the public library, Journey and Studio.
 * All scenarios are fictional or voluntary, use ordinary materials and collect no responses.
 */
const t=(fr,en)=>({fr,en});
const sheet=(id,title,goal,idea,example,question,solo,recall,together,check)=>({
 id,title,goal,idea,example,question,solo,recall,together,check
});
export const knowledgeThemes=[
 {
  id:'living-memory',title:t('Mémoire et transmission','Memory and heritage'),
  summary:t('Préserver les savoir-faire, les récits et leur contexte.','Preserve practical skills, stories and their context.'),
  sheets:[
   sheet('stories',t('Écouter un récit sans l’altérer','Listen to a story without changing it'),
    t('Distinguer ce qui est raconté, observé et interprété.','Distinguish what is told, observed and interpreted.'),
    t('Un témoignage apporte le point de vue d’une personne. Il peut être précieux même lorsque certains détails sont incertains. Une note fidèle sépare les mots du témoin, les éléments confirmés et les questions restantes.','A testimony offers one person’s perspective. It can be valuable even when some details are uncertain. A faithful note separates the speaker’s words, confirmed facts and remaining questions.'),
    t('Une personne se souvient d’un marché « après la saison des pluies ». On peut conserver cette indication sans lui inventer une année précise.','Someone remembers a market “after the rainy season”. Preserve that description without inventing an exact year.'),
    t('Quelles différences y a-t-il entre un souvenir, un document daté et ton interprétation ?','How do a memory, a dated document and your interpretation differ?'),
    t('Invente un court souvenir. Sur papier, trace trois colonnes : récit, éléments vérifiables, questions. Classe chaque détail.','Invent a short recollection. On paper, draw three columns: story, verifiable details and questions. Sort each detail.'),
    t('Cache tes notes et explique pourquoi un récit fidèle peut contenir des incertitudes.','Hide your notes and explain why an accurate record may contain uncertainties.'),
    t('Invite un proche d’une autre génération à raconter un souvenir non sensible, s’il le souhaite. Reformule puis laisse-le corriger. Ne l’enregistre et ne le diffuse pas sans accord.','Invite someone of another generation to share a non-sensitive memory, if they wish. Restate it and let them correct you. Do not record or share it without permission.'),
    t('Choisis deux détails à conserver et un détail à laisser explicitement incertain. Le narrateur doit pouvoir reconnaître ses propres propos.','Choose two details to preserve and one to mark as uncertain. The storyteller should recognize their own words.')),
   sheet('archive',t('Documenter un objet ou une coutume','Document an object or tradition'),
    t('Créer une fiche compréhensible par une personne du futur.','Create a record understandable to a future reader.'),
    t('Un nom seul ne suffit pas toujours à transmettre un savoir. Le lieu, la période, l’usage, les variantes et la provenance expliquent ce qu’un objet ou une coutume signifie. Indique les éléments inconnus plutôt que de les compléter au hasard.','A name alone may not transmit knowledge. Place, period, use, variations and provenance help explain the meaning of an object or tradition. Mark unknown details rather than guessing.'),
    t('Une photo d’un panier peut être accompagnée des matériaux connus, de son usage et de la personne qui a accepté de l’expliquer.','A photo of a basket can include known materials, its use and the person who agreed to explain it.'),
    t('Qu’est-ce qu’une personne qui ne connaît pas ton milieu aurait besoin de savoir ?','What would someone unfamiliar with your community need to know?'),
    t('Choisis un objet courant, dessine-le et rédige une fiche en indiquant son nom, son usage, son contexte et ce qui reste à confirmer.','Choose an ordinary object, sketch it and write a record with its name, use, context and details still to be confirmed.'),
    t('Sans relire, cite quatre informations qui permettent de comprendre un objet hors de son contexte.','Without looking back, list four details that help explain an object outside its original context.'),
    t('Demande à deux adultes de générations différentes comment ils nomment ou utilisent le même objet. Conserve les variantes sans décider que l’une est supérieure.','Ask two adults of different generations what they call the same object or how they use it. Keep variations without treating one as superior.'),
    t('Relis la fiche comme si tu vivais cinquante ans plus tard. Ajoute l’information manquante la plus utile et signale sa provenance.','Read the record as if you lived fifty years later. Add the most useful missing detail and state its provenance.')),
   sheet('exchange',t('Apprendre l’un de l’autre','Learn from each other'),
    t('Organiser une transmission réciproque plutôt qu’à sens unique.','Arrange a reciprocal rather than one-way exchange of skills.'),
    t('Un savoir-faire comporte souvent des gestes implicites. Une démonstration suivie d’un essai, d’une reformulation et d’une correction aide à rendre ces gestes explicites. L’âge ne détermine pas ce qu’une personne sait enseigner.','A practical skill often includes implicit steps. A demonstration followed by an attempt, restatement and correction makes those steps explicit. Age does not determine what someone can teach.'),
    t('Une personne explique un pliage de papier ; l’autre montre une manière de classer des documents. Chacune peut être tour à tour débutante et enseignante.','One person explains a paper-folding technique; the other shows a way to organize documents. Both can take turns as learner and teacher.'),
    t('Quel détail rends-tu automatique lorsque tu effectues un geste familier ?','Which detail do you perform automatically in a familiar task?'),
    t('Rédige trois étapes d’un geste simple et sans danger. Fais un essai en suivant strictement les instructions et corrige une omission.','Write three steps for a simple, safe task. Try following the instructions literally and correct an omission.'),
    t('Sans support, reformule le geste et une manière de savoir si le résultat est correct.','Without notes, restate the task and one way to check the result.'),
    t('Avec un proche, choisissez chacun un savoir-faire simple que l’autre souhaite apprendre. Alternez les rôles, laissez le droit de refuser et adaptez le support : parole, dessin ou texte.','With someone close to you, each choose a simple skill the other wishes to learn. Take turns, allow either person to decline and adapt the format: speech, drawing or text.'),
    t('Vérifie si chacun peut essayer seul et expliquer une difficulté. Décidez ensemble d’une amélioration des consignes.','Check whether both of you can try independently and describe a difficulty. Agree on one improvement to the instructions.'))
  ]
 },
 {
  id:'everyday-science',title:t('Sciences du quotidien','Everyday science'),
  summary:t('Observer, mesurer et expliquer avant de conclure.','Observe, measure and explain before drawing conclusions.'),
  sheets:[
   sheet('units',t('Donner du sens à une mesure','Make sense of a measurement'),
    t('Associer une valeur à son unité, son objet et sa méthode.','Connect a value to its unit, subject and method.'),
    t('Une mesure associe une valeur à une unité. Pour pouvoir la comparer, il faut aussi préciser ce que l’on mesure, avec quel instrument, et dans quelles conditions. Une mesure peut varier légèrement selon la méthode.','A measurement connects a value to a unit. To compare it, identify what was measured, with which instrument and under what conditions. A measurement may vary slightly with the method.'),
    t('Une table de 120 cm mesure aussi 1,20 m. Une indication « 120 » sans unité ni objet reste ambiguë.','A table that is 120 cm long is also 1.20 m long. The number “120” without a unit or object remains ambiguous.'),
    t('Quelles informations manquent lorsque tu lis simplement « longueur : 80 » ?','What is missing when you read only “length: 80”?'),
    t('Mesure la longueur d’une feuille avec une règle. Note l’unité, le point de départ et le résultat. Recommence une fois et compare.','Measure the length of a sheet of paper with a ruler. Note the unit, starting point and result. Repeat once and compare.'),
    t('Ferme la fiche et explique pourquoi une valeur sans unité n’est pas une mesure complète.','Close the sheet and explain why a number without a unit is not a complete measurement.'),
    t('Mesurez le même objet courant avec deux méthodes accessibles, par exemple une règle et une bande de papier graduée. Expliquez-vous les éventuels écarts.','Measure the same ordinary object in two accessible ways, such as a ruler and a marked strip of paper. Explain any differences to each other.'),
    t('Vérifie que les unités sont identiques et que les points de départ correspondent. Choisis la façon la plus claire de communiquer les deux résultats.','Check that the units and starting points match. Choose the clearest way to communicate the two results.')),
   sheet('comparison',t('Construire une comparaison équitable','Construct a fair comparison'),
    t('Comparer deux situations en précisant ce qui change.','Compare two situations by identifying what changes.'),
    t('Une comparaison aide à examiner une hypothèse lorsque les éléments importants sont comparables. Si plusieurs conditions changent à la fois, on ne sait pas laquelle explique l’écart. Même un essai bien préparé ne prouve pas automatiquement une cause universelle.','A comparison helps test an idea when the important conditions are comparable. If several conditions change at once, it is hard to tell which explains the difference. Even a well-designed trial does not automatically prove a universal cause.'),
    t('Deux avions en papier volent différemment, mais leur taille et la façon de les lancer diffèrent aussi. On peut commencer par ne modifier qu’un pli.','Two paper planes fly differently, but their sizes and how they are launched also differ. Start by changing only one fold.'),
    t('Quels facteurs garderais-tu identiques pour comparer deux pliages ?','Which conditions would you keep the same when comparing two folds?'),
    t('Avec deux feuilles identiques, essaie deux formes de pliage. Choisis un résultat observable et note les conditions. Utilise seulement un espace dégagé et sûr.','Use two identical sheets to try two folding shapes. Choose an observable outcome and note the conditions. Use only a clear, safe space.'),
    t('Sans tes notes, explique pourquoi modifier plusieurs conditions rend le résultat difficile à interpréter.','Without notes, explain why changing several conditions makes results difficult to interpret.'),
    t('En duo, choisissez la question ensemble. Une personne prépare les essais, l’autre note les observations. Échangez ensuite les rôles.','In pairs, choose the question together. One person prepares the trials and the other records observations. Then exchange roles.'),
    t('Identifie une condition non maîtrisée et propose un prochain essai au lieu d’affirmer que ton modèle est toujours meilleur.','Identify an uncontrolled condition and propose another trial instead of claiming your design is always better.')),
   sheet('observation',t('Observer un changement lent','Observe a slow change'),
    t('Séparer ce qui a été noté de l’explication proposée.','Separate recorded observations from proposed explanations.'),
    t('Une observation décrit quelque chose de perceptible ou mesurable. Une hypothèse propose une explication à vérifier. Des notes datées prises avec une méthode stable aident à suivre un changement, même quand sa cause reste inconnue.','An observation describes something perceptible or measurable. A hypothesis proposes an explanation to check. Dated notes taken consistently help track change even when its cause is unknown.'),
    t('Une ombre est plus longue à un autre moment de la journée : c’est une observation. Expliquer pourquoi exige de considérer la position du Soleil et la géométrie.','A shadow is longer at a different time of day: this is an observation. Explaining why requires considering the Sun’s position and geometry.'),
    t('Comment écrirais-tu une observation sans y glisser ton explication ?','How would you write an observation without mixing in your explanation?'),
    t('Observe depuis un endroit sûr l’ombre d’un objet fixe à deux moments. Dessine-la, note les heures et les conditions. Ne regarde jamais directement le Soleil.','From a safe location, observe the shadow of a fixed object at two times. Sketch it and note times and conditions. Never look directly at the Sun.'),
    t('Reformule sans relire la différence entre observation et hypothèse.','Without looking back, restate the difference between observation and hypothesis.'),
    t('Comparez vos dessins avec un autre adulte. Demandez-vous quelles observations vous partagez et quelles explications sont encore à vérifier.','Compare your drawings with another adult. Ask what observations you share and which explanations still need checking.'),
    t('Écris une conclusion prudente : ce que tu as vu, ce que tu supposes et ce qu’un prochain relevé pourrait préciser.','Write a careful conclusion: what you saw, what you suppose and what another observation could clarify.'))
  ]
 },
 {
  id:'shared-future',title:t('Coopération et avenir','Cooperation and the future'),
  summary:t('Prendre soin des ressources communes et des personnes qui viendront après nous.','Care for shared resources and the people who will come after us.'),
  sheets:[
   sheet('perspectives',t('Entendre des besoins différents','Hear different needs'),
    t('Reformuler un besoin avant de débattre d’une solution.','Restate a need before debating a solution.'),
    t('Deux personnes peuvent partager un objectif tout en ayant des contraintes différentes. Distinguer le besoin, la préférence et la proposition permet d’imaginer des solutions supplémentaires sans attribuer des intentions à autrui.','Two people may share a goal but face different constraints. Distinguishing a need, preference and proposal helps create additional options without assuming another person’s intentions.'),
    t('Dans un jardin partagé, une personne demande un banc et l’autre un passage plus large. Les deux peuvent chercher à rendre le lieu utilisable.','In a shared garden, one person asks for a bench and another for a wider path. Both may be trying to make the space usable.'),
    t('Quels besoins possibles faudrait-il confirmer auprès des personnes au lieu de les deviner ?','Which possible needs should you check with people instead of guessing?'),
    t('Imagine deux demandes pour un espace commun. Note séparément le besoin supposé et la question que tu poserais pour le confirmer.','Imagine two requests about a shared space. Separately write down the possible need and a question you would ask to confirm it.'),
    t('Explique de mémoire la différence entre un besoin et une solution.','From memory, explain the difference between a need and a solution.'),
    t('Choisissez un sujet non conflictuel. Chacun propose une idée, puis reformule celle de l’autre jusqu’à ce que l’autre se reconnaisse.','Choose a low-conflict topic. Each person proposes an idea, then restates the other’s until they agree it represents them.'),
    t('Propose une troisième possibilité. Indique la personne qu’il faudrait encore consulter et pourquoi.','Suggest a third option. Identify who else should be consulted and why.')),
   sheet('commons',t('Prendre soin d’un bien commun','Care for a shared resource'),
    t('Définir un usage partagé, des responsabilités et une révision.','Define shared use, responsibilities and review.'),
    t('Un bien partagé est plus facile à entretenir lorsque les règles d’accès sont compréhensibles, les responsabilités explicites et les désaccords discutables. Une règle utile doit pouvoir changer si elle exclut des personnes ou si la ressource se détériore.','A shared resource is easier to maintain when access rules are clear, responsibilities explicit and disagreements discussable. Useful rules should be revisable if they exclude people or the resource deteriorates.'),
    t('Une boîte de livres commune peut afficher comment emprunter, rapporter et signaler un livre abîmé, sans noter les informations privées des lecteurs.','A shared book box can explain borrowing, returning and reporting damage without recording readers’ private information.'),
    t('Comment distinguer une règle d’accès d’une responsabilité d’entretien ?','How would you distinguish an access rule from a maintenance responsibility?'),
    t('Dessine une fiche d’usage pour une petite bibliothèque ou une salle fictive. Prévois l’accès, l’entretien et un moyen de demander une modification.','Design a usage sheet for a fictional small library or room. Include access, care and a way to request changes.'),
    t('Sans relire, cite trois éléments qui permettent à un bien partagé de rester utilisable.','Without looking back, name three elements that help keep a shared resource usable.'),
    t('Avec un adulte d’un autre âge, imaginez deux personnes qui ne pourraient pas participer à votre règle actuelle. Demandez-vous comment lever un obstacle sans les représenter à leur place.','With someone of a different age, imagine two people who might be unable to take part under your current rules. Discuss how to remove a barrier without speaking for them.'),
    t('Choisis une règle provisoire et un moment de révision. Décris un signe observable qui justifierait de la revoir.','Choose a temporary rule and a review point. Describe an observable reason to reconsider it.')),
   sheet('legacy',t('Décider en pensant à demain','Make decisions with tomorrow in mind'),
    t('Examiner les effets d’un choix pour des personnes absentes.','Consider a choice’s effects on people who are absent.'),
    t('Une décision peut apporter un bénéfice immédiat tout en créant une difficulté plus tard. Regarder plusieurs horizons de temps, les coûts d’entretien et la possibilité de revenir en arrière aide à expliciter les compromis sans prétendre prévoir le futur.','A decision can bring an immediate benefit while creating difficulties later. Considering different time horizons, maintenance needs and reversibility helps make trade-offs explicit without pretending to predict the future.'),
    t('Une association choisit entre une affiche jetable et un panneau réutilisable. Le choix dépend notamment des ressources disponibles, de l’usage futur et de la possibilité d’entretien.','A group chooses between a disposable sign and a reusable board. The choice depends on available resources, future use and maintenance possibilities.'),
    t('Qui bénéficiera du choix maintenant ? Qui devra le gérer plus tard ?','Who benefits from the choice now? Who will have to manage it later?'),
    t('Pour un projet fictif, compare deux options sur trois lignes : effet aujourd’hui, entretien plus tard, possibilité de changement.','For a fictional project, compare two options on three lines: effect today, later maintenance and ability to change.'),
    t('Sans consulter la fiche, explique pourquoi une décision réversible peut être utile lorsque l’avenir reste incertain.','Without reading the sheet, explain why a reversible decision may help when the future is uncertain.'),
    t('Imaginez ensemble une personne qui rejoindra votre projet dans dix ans. Laissez-lui une note expliquant le choix et la manière de le remettre en question.','Together, imagine someone joining your project in ten years. Leave them a note explaining the choice and how to challenge it.'),
    t('Choisis provisoirement une option. Note l’hypothèse qui pourrait te faire changer d’avis, et ce que tu ne peux pas encore savoir.','Choose an option provisionally. Record the assumption that could change your mind and what you cannot know yet.'))
  ]
 },
 {
  id:'lasting-knowledge',title:t('Savoirs durables et numériques','Lasting and digital knowledge'),
  summary:t('Rendre une information lisible, vérifiable et réutilisable au fil du temps.','Make information readable, verifiable and reusable over time.'),
  sheets:[
   sheet('formats',t('Choisir un support lisible dans le temps','Choose a format that remains readable'),
    t('Distinguer contenu, fichier et logiciel de lecture.','Distinguish content, file and reading software.'),
    t('Le contenu d’un document et le format du fichier ne sont pas la même chose. Des formats largement documentés comme le texte UTF-8 peuvent faciliter la relecture par différents outils, mais aucun support ne garantit une conservation éternelle. Le contexte et les copies vérifiées restent utiles.','Document content and file format are not the same. Widely documented formats such as UTF-8 text can help different tools read content, but no medium guarantees permanent preservation. Context and checked copies remain useful.'),
    t('Une courte recette fictive peut être gardée dans un fichier texte et sur papier avec un titre et une date. Une photo seule peut être moins pratique à rechercher ou à lire.','A short fictional recipe can be kept in a text file and on paper with a title and date. A photo alone may be harder to search or read.'),
    t('Que se passe-t-il si le seul logiciel qui lit un fichier n’est plus disponible ?','What might happen if the only software that reads a file is no longer available?'),
    t('Rédige une courte consigne non personnelle sur papier puis dans un fichier texte. Vérifie que le titre, le contenu et la date restent compréhensibles dans les deux versions.','Write a short non-personal instruction on paper and in a text file. Check that the title, content and date make sense in both versions.'),
    t('Explique de mémoire la différence entre un document et son format.','Explain from memory the difference between a document and its format.'),
    t('Demande à un proche quel support lui est le plus accessible. Comparez ensemble deux façons de lire la même information.','Ask someone close to you which medium is most accessible to them. Compare two ways of reading the same information.'),
    t('Choisis les supports adaptés à vos usages et vérifie que les exemplaires restent lisibles. Note leurs limites.','Choose formats that fit your needs and check that copies remain readable. Record their limitations.')),
   sheet('versions',t('Conserver l’histoire d’une modification','Keep a record of changes'),
    t('Identifier une version, la raison d’un changement et son origine.','Identify a version, the reason for a change and its origin.'),
    t('Un historique rend visible ce qui a changé et pourquoi. Une date ou un numéro de version aide à distinguer les copies. Il ne prouve pas qu’une nouvelle version est meilleure : la vérification des modifications compte aussi.','A history makes visible what changed and why. A date or version number helps distinguish copies. It does not prove a new version is better: checking the changes also matters.'),
    t('Une fiche d’atelier v2 précise un geste qui manquait dans v1. Le changement est indiqué en une phrase, et la première version reste identifiable.','A workshop sheet v2 clarifies a step missing from v1. One sentence records the change, and the first version remains identifiable.'),
    t('Pourquoi une personne aurait-elle besoin de retrouver une ancienne version ?','Why might someone need to find an older version?'),
    t('Crée deux versions papier d’une courte consigne fictive. Ajoute des identifiants distincts, une date et la raison de la modification.','Make two paper versions of a short fictional instruction. Add distinct identifiers, a date and the reason for the change.'),
    t('Sans regarder les deux fiches, résume les éléments nécessaires à un historique utile.','Without looking at the sheets, summarize the elements needed for a useful change history.'),
    t('En duo, échangez vos versions et demandez à l’autre de retrouver le changement. Alternez les rôles de rédacteur et de relecteur.','In pairs, exchange your versions and ask the other person to find the change. Alternate writer and reviewer roles.'),
    t('Vérifie si l’autre comprend la raison du changement. Choisis une façon plus claire de l’indiquer si nécessaire.','Check whether the other person understands the reason for the change. Choose a clearer way to record it if needed.')),
   sheet('accessible',t('Rendre une consigne accessible','Make an instruction accessible'),
    t('Proposer plusieurs façons de comprendre la même information.','Offer more than one way to understand the same information.'),
    t('Une consigne accessible utilise des mots compréhensibles, des étapes ordonnées et des repères perceptibles autrement que par la couleur seule. Un dessin peut compléter le texte ; une explication orale peut le compléter aussi. Le meilleur support dépend des personnes qui l’utilisent.','An accessible instruction uses understandable words, ordered steps and cues that do not rely on colour alone. A drawing can support text; a spoken explanation can also help. The best format depends on the people using it.'),
    t('Une fiche de rangement combine les noms des objets, des dessins et des positions explicites plutôt que « mets-le dans la zone verte ».','A storage guide combines object names, drawings and explicit positions rather than “put it in the green area”.'),
    t('Quelles informations perdrait une personne qui n’a pas accès à la couleur ou à un dessin ?','What information might be lost for someone who cannot access colour or a drawing?'),
    t('Prends une consigne fictive de trois étapes. Réécris-la avec des mots simples et remplace les repères uniquement visuels par des descriptions précises.','Take a fictional three-step instruction. Rewrite it in plain language and replace purely visual cues with precise descriptions.'),
    t('Sans support, cite deux manières de rendre une consigne compréhensible autrement.','Without notes, name two alternative ways to make an instruction understandable.'),
    t('Demande à un proche, sans supposer ses besoins, s’il préfère lire, écouter ou suivre un dessin. Laisse-le essayer et proposer une correction.','Ask someone close to you, without assuming their needs, whether they prefer reading, listening or following a drawing. Let them try and suggest a correction.'),
    t('Vérifie si une personne peut expliquer chaque étape sans aide supplémentaire. Si un support pose problème, propose une autre modalité.','Check whether a person can explain every step without additional help. If a format creates a barrier, offer another way to access it.'))
  ]
 }
];

// Keep the existing pack schema unchanged so portability, Studio review and age safeguards remain intact.
export const knowledgePacks=knowledgeThemes.map(theme=>({
 id:theme.id,version:'1.0.0',title:theme.title,
 competencies:theme.sheets.map(s=>({
  id:theme.id+'.'+s.id,title:s.title,outcome:s.goal,tags:[theme.id,s.id],requires:[],
  activities:{think:s.question,focus:s.solo,learn:s.recall,decide:s.check},
  contexts:{teaching:s.together}
 })),
 pathways:[{
  id:theme.id+'.practice',title:theme.title,summary:theme.summary,
  competencyIds:theme.sheets.map(s=>theme.id+'.'+s.id),
  audiences:['personal','teaching','school-return','transition']
 }]
}));

export function searchKnowledge({locale='fr',theme='all',query=''}={}){
 const lang=locale==='en'?'en':'fr';
 const normalize=value=>String(value).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
 const terms=normalize(query).trim().split(/\s+/).filter(Boolean);
 return knowledgeThemes.filter(group=>theme==='all'||group.id===theme).map(group=>({
  ...group,sheets:group.sheets.filter(s=>{
   const haystack=normalize([group.title[lang],group.summary[lang],
    ...Object.values(s).filter(value=>typeof value==='object').map(value=>value[lang])].join(' '));
   return terms.every(term=>haystack.includes(term));
  })
 })).filter(group=>group.sheets.length);
}
