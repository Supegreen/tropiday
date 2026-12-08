// ACCUEIL (onboarding) avec Motu, l'esprit de l'île, + écran d'offre Premium.
// Principe (voir ONBOARDING.md) : faire investir la personne, lui faire vivre la récompense, PUIS proposer l'essai.
// Motu pose les questions. Chaque écran envoie ses événements à la mesure (mesure.js) : on voit où les gens partent.
// Chargé après le script principal : il utilise S, save, render, toast, confetti, newHabit, OBJECTIFS, suggestions, CATS, BAT_DIR…

// ---------- Motu ----------
const MOTU = { salue: '01', curieux: '02', content: '03', fier: '04', surpris: '05', dort: '06' };
const motu = (face, texte) => `<div class="motu"><img src="assets/esprit/${MOTU[face] || '01'}.png" alt="Motu"><div class="bulle">${texte}</div></div>`;

// ---------- Réponses proposées ----------
const FREINS = [
  { id: 'trop', t: '🏋️ J\'en faisais trop d\'un coup', r: 'Ici, on démarre avec 3 habitudes, dont une minuscule. Et ton île ne s\'agrandit que quand tu es prêt·e : une semaine réussie, un nouveau morceau de terre.' },
  { id: 'oubli', t: '🫥 J\'oubliais, tout simplement', r: 'Je te ferai un petit signe à l\'heure que tu choisis. Et tes habitudes s\'enchaînent : « après mon café, je… ».' },
  { id: 'culpa', t: '😞 Un jour raté et je lâchais tout', r: 'Chez moi, un jour raté ne casse rien. Ton île s\'endort doucement… et se réveille dès que tu reviens. Tu as même un jour de repos par semaine.' },
  { id: 'ennui', t: '🥱 Ça devenait ennuyeux', r: 'Chaque habitude construit un bâtiment, des animaux s\'installent, des visiteurs surprises passent. Il se passe toujours quelque chose sur l\'île !' },
  { id: 'temps', t: '⏰ Je manquais de temps', r: 'Chaque habitude a une « version mini » de 2 minutes. Les jours chargés, elle compte quand même.' },
  { id: 'premier', t: '🌱 C\'est ma première fois', r: 'Parfait, on part sur de bonnes bases : petit, simple, régulier. Je suis là pour ça.' },
];
const TEMPS = [{ id: '2', t: '2 minutes', s: 'Juste l\'essentiel' }, { id: '5', t: '5 minutes', s: 'Un bon début' }, { id: '10', t: '10 minutes ou plus', s: 'Je suis motivé·e' }];
const MOMENTS_OB = [{ id: 'matin', t: '🌅 Le matin' }, { id: 'aprem', t: '☀️ L\'après-midi' }, { id: 'soir', t: '🌙 Le soir' }];
const AMIS = ['🐢', '🦜', '🐈'], HEURES = { matin: ['7 h 00', '8 h 00', '9 h 00'], aprem: ['12 h 30', '14 h 00', '17 h 00'], soir: ['19 h 00', '20 h 30', '22 h 00'] };

// « L'île de tes rêves » : la personne choisit son décor. Tropicale = gratuite ; les autres = Premium (marquées ⭐ dès le choix).
// Toutes les îles de l'appli (THEMES). p = 1 si l'île est Premium : c'est ilePayante() qui le dit, pour que l'accueil, l'offre et les Réglages disent la même chose.
const REVES = [{ id: 'tropical', t: 'Tropicale', d: 'la tienne, gratuite' }, ...Object.keys(THEMES).filter(k => k !== 'tropical').map(k => ({ id: k, t: THEMES[k].nom, p: ilePayante(k) ? 1 : 0 }))];
const REVES_PAYANTES = REVES.filter(r => r.p);
const reve = () => REVES.find(r => r.id === O.reve) || REVES[0];

// Ce que Motu répond quand on choisit son objectif principal. 3 répliques par objectif :
// la 1re au premier choix, la 2e et la 3e si la personne retouche ce choix ou y revient après avoir hésité.
const REPLIQUES = {
  lecture: ['Lire plus, j\'adore ! On bâtira une <b>Bibliothèque</b> sur ton île.', 'Tu y reviens ? Bon signe. On commencera par <b>une seule page</b>.', 'C\'est décidé alors : je garde une place au chaud pour tes livres !'],
  sport: ['Bouger, excellente idée ! Ton île aura son <b>Stade</b>.', 'Encore le sport ? Promis, pas de marathon : on démarre tout petit.', 'Tu es déjà en train de t\'échauffer, on dirait ! Va pour le Stade.'],
  sante: ['Être en forme, ça change tout. On creusera un <b>Puits</b> d\'eau fraîche.', 'Tu y tiens, ça se voit. Un simple verre d\'eau au réveil suffira pour commencer.', 'Santé ! Enfin… à l\'eau, bien sûr. C\'est noté !'],
  alimentation: ['Mieux manger, miam ! Ton île aura son <b>Potager</b>.', 'Tu y reviens ? Rassure-toi : rien d\'interdit ici, juste un petit pas par jour.', 'Je plante déjà les premières graines. Va pour le Potager !'],
  sommeil: ['Mieux dormir… moi aussi j\'aime ça ! On construira une <b>Cabane-chambre</b> toute douce.', 'Tu y tiens, à ton sommeil. On commencera juste par poser le téléphone un peu plus tôt.', 'Chut… c\'est décidé. Je prépare déjà les oreillers.'],
  calme: ['Te sentir bien, c\'est le plus beau des projets. Une <b>Fontaine zen</b> flottera près de ton île.', 'Tu y reviens, ça doit compter pour toi. Une minute pour respirer, et c\'est déjà gagné.', 'Inspire… expire… voilà, c\'est choisi. Tout en douceur.'],
  travail: ['Être organisé, ça libère la tête ! On montera un <b>Atelier</b>.', 'Encore l\'organisation ? On commencera par trois petites tâches, pas plus.', 'Tu as vérifié trois fois : tu es déjà organisé·e ! Va pour l\'Atelier.'],
  argent: ['Gérer ton argent, malin ! Ton île aura son <b>Coffre au trésor</b>.', 'Tu y reviens ? Pas de calculs compliqués : juste noter, une fois par jour.', 'Un trésor, ça se construit pièce par pièce. C\'est noté !'],
  relations: ['Voir tes proches, ça me touche. On ouvrira le <b>Café du village</b> sur ton île.', 'Tu y tiens, à tes proches. Un simple message gentil suffit pour commencer.', 'Ils ont de la chance de t\'avoir. Le Café ouvre bientôt !'],
  creativite: ['Être créatif, quelle belle idée ! Ton île aura son <b>Kiosque à musique</b>.', 'Tu y reviens ? Pas besoin d\'être artiste : deux minutes de gribouillage suffisent.', 'Je sens que l\'inspiration arrive ! Va pour le Kiosque.'],
};
// Ce que Motu répond à « Qu'est-ce qui a coincé avant ? ». Il compatit, sans donner la solution : elle arrive à l'écran suivant.
// Même principe que pour l'objectif : 3 répliques, la suivante si la personne retouche ce choix ou y revient.
const REPLIQUES_FREIN = {
  trop: ['Ah, tout d\'un coup… Je connais : on veut tout changer le lundi, et le jeudi on est épuisé.', 'Tu y reviens, c\'est donc bien ça. Vouloir beaucoup, ce n\'est pas un défaut, tu sais.', 'Message reçu : ici, on ira doucement. J\'ai une idée pour toi.'],
  oubli: ['Oublier, ça arrive à tout le monde. Même à moi, et je suis un esprit !', 'Tu y reviens ? Alors c\'est sûr : ta mémoire a juste besoin d\'un petit coup de pouce.', 'Promis, je ne t\'oublierai pas, moi. J\'ai ce qu\'il te faut.'],
  culpa: ['Je comprends. Un jour raté, et on a l\'impression d\'avoir tout gâché…', 'Tu y reviens, ça a dû peser. Tu n\'as rien gâché du tout, crois-moi.', 'Merci de me le dire. Ici, personne ne te grondera, et surtout pas moi.'],
  ennui: ['L\'ennui ! Normal : cocher des cases sans rien voir bouger, ce n\'est pas très drôle.', 'Encore l\'ennui ? Je te comprends. Moi aussi j\'aime quand il se passe des choses.', 'Alors accroche-toi : sur une île, on ne s\'ennuie jamais longtemps.'],
  temps: ['Le temps… il file toujours trop vite, hein ?', 'Tu y reviens : tes journées doivent être bien remplies. Je ne t\'en prendrai presque pas.', 'Compris : avec toi, je ferai court. Très court, même !'],
  premier: ['Une première fois ! J\'adore les débuts, tout est encore possible.', 'Oui, oui, c\'est bien ta première fois, j\'ai compris ! Tu as de la chance : pas de mauvais souvenirs.', 'Alors bienvenue ! On va faire ça bien, toi et moi.'],
};
const FACES_FREIN = { trop: 'content', oubli: 'surpris', culpa: 'curieux', ennui: 'surpris', temps: 'content', premier: 'fier' };
const freinTour = () => O.frein && O.freinN && O.freinN[O.frein] ? O.freinN[O.frein] - 1 : -1;
// Ce que Motu répond sur l'écran « Ajoute jusqu'à 2 domaines » (les objectifs en plus).
// Ajouter un domaine : 3 répliques (la 2e et la 3e si la personne l'enlève puis le remet). L'enlever : une petite phrase qui rassure.
const REPLIQUES_DOMAINE = {
  lecture: ['Et un peu de lecture en plus : une <b>Bibliothèque</b> s\'ajoute à ton île !', 'La lecture revient ! Je savais qu\'elle te manquerait.', 'Bon, cette fois je range les livres pour de bon !'],
  sport: ['Du mouvement en plus ! Je réserve la place du <b>Stade</b>.', 'Le sport est de retour. Tu ne tiens pas en place, toi !', 'Allez, le Stade reste. Je ne le démonte plus !'],
  sante: ['La forme aussi : je creuse un <b>Puits</b>.', 'Le Puits revient ! Heureusement, je n\'avais pas rebouché le trou.', 'Cette fois, l\'eau coule. On n\'y touche plus !'],
  alimentation: ['Mieux manger aussi : j\'ajoute un <b>Potager</b>.', 'Le Potager est de retour ! Les carottes n\'avaient pas bougé.', 'Je replante… pour la dernière fois, promis ?'],
  sommeil: ['Mieux dormir aussi : une <b>Cabane-chambre</b> s\'ajoute.', 'La Cabane revient. Elle te manquait déjà, avoue !', 'Je refais le lit une dernière fois. Bonne nuit d\'avance !'],
  calme: ['Un peu de calme aussi : une <b>Fontaine zen</b> flottera tout près.', 'Le calme revient… tout doucement.', 'Chut. La Fontaine reste, et moi je ne dis plus rien.'],
  travail: ['L\'organisation aussi : j\'ajoute un <b>Atelier</b>.', 'L\'Atelier est de retour ! Bien organisé, ça.', 'Je note : l\'Atelier, c\'est oui. Dossier classé !'],
  argent: ['Ton argent aussi : un <b>Coffre au trésor</b> s\'ajoute.', 'Le Coffre revient ! Je l\'avais gardé fermé à clé.', 'Cette fois je cache la clé. Le Coffre reste !'],
  relations: ['Tes proches aussi : j\'ouvre le <b>Café du village</b>.', 'Le Café rouvre ! Les habitués vont être contents.', 'Dernier changement ? Le Café reste ouvert !'],
  creativite: ['De la créativité aussi : un <b>Kiosque à musique</b> s\'ajoute.', 'Le Kiosque revient, en fanfare !', 'Encore un rappel ? Le Kiosque joue les prolongations !'],
};
const DOMAINE_RETIRE = ['D\'accord, je l\'enlève. Tu pourras toujours l\'ajouter plus tard.', 'Hop, retiré ! Mieux vaut peu et bien.', 'C\'est enlevé. Tu as raison de choisir avec soin.'];
// réaction de Motu à un toucher sur l'écran des domaines (quoi = ajout, retrait, principal, plein)
function domaineDit(quoi, g) {
  O.domN = O.domN || {};
  if (quoi === 'ajout') { const n = O.domN[g] = (O.domN[g] || 0) + 1, r = REPLIQUES_DOMAINE[g]; O.domDit = r ? { face: FACES_OBJ[(n - 1) % 3], texte: r[(n - 1) % r.length] } : null; }
  if (quoi === 'retrait') { const n = O.domN._retraits = (O.domN._retraits || 0) + 1; O.domDit = { face: 'curieux', texte: DOMAINE_RETIRE[(n - 1) % DOMAINE_RETIRE.length] }; }
  if (quoi === 'principal') O.domDit = { face: 'content', texte: 'Celui-là, c\'est déjà ton objectif principal. Il reste !' };
  if (quoi === 'plein') O.domDit = { face: 'surpris', texte: 'Trois domaines, c\'est déjà beau ! Enlève-en un si tu veux changer.' };
}
// Répliques de Motu pour le temps par jour, le meilleur moment et le premier habitant.
// Règle de ton : il n'y a pas de mauvaise réponse. Motu approuve chaque choix, sans comparer.
const REPLIQUES_TEMPS = {
  '2': ['Deux minutes, c\'est parfait. Les grandes îles commencent par un grain de sable.', 'Oui, deux minutes ! Il n\'y a pas de mauvaise réponse, et celle-ci me plaît beaucoup.', 'Deux minutes, c\'est décidé. Petit et tenu : c\'est comme ça qu\'on construit.'],
  '5': ['Cinq minutes, un très bon début ! Juste assez pour prendre le pli.', 'Cinq minutes, ça te va bien. Il n\'y a pas de mauvaise réponse, tu sais.', 'Cinq minutes, c\'est noté. Je te les garde précieusement.'],
  '10': ['Dix minutes ou plus, quelle énergie ! On va bien s\'amuser.', 'Tu confirmes ? J\'aime ton élan. Et les jours chargés, on fera plus court, promis.', 'Dix minutes, c\'est parti ! Je prépare de quoi les remplir.'],
};
const REPLIQUES_MOMENT = {
  matin: ['Le matin ! Moi aussi j\'aime quand l\'île s\'éveille.', 'Encore le matin ? Tu es du genre lève-tôt, on dirait.', 'Va pour le matin : je serai là au lever du soleil.'],
  aprem: ['L\'après-midi, bonne idée : une petite pause au milieu de la journée.', 'L\'après-midi te tente vraiment. C\'est l\'heure où l\'île est la plus ensoleillée !', 'Va pour l\'après-midi : je te garde une place au soleil.'],
  soir: ['Le soir, tout en douceur. C\'est l\'heure où l\'île se calme.', 'Encore le soir ? Tu es plutôt du genre couche-tard, toi.', 'Va pour le soir : on regardera les étoiles ensemble.'],
};
const REPLIQUES_AMI = {
  '🐢': ['La tortue ! Elle avance doucement, mais elle arrive toujours.', 'Tu reviens vers la tortue ? Elle t\'attendait, sans se presser.', 'C\'est décidé : la tortue pose sa carapace chez toi !'],
  '🦜': ['Le perroquet ! Avec lui, l\'île ne sera jamais silencieuse.', 'Encore le perroquet ? Il répète déjà tout ce que je dis… tout ce que je dis…', 'C\'est décidé : le perroquet fait son nid chez toi !'],
  '🐈': ['Le chat ! Il fera la sieste partout, surtout là où il ne faut pas.', 'Tu reviens vers le chat ? Il fait semblant de s\'en moquer, mais il est content.', 'C\'est décidé : le chat adopte ton île !'],
};
// compteur par écran et par réponse : la réplique suivante quand la personne retouche son choix ou y revient
function compte(cle, v) { O.tours = O.tours || {}; const t = O.tours[cle] = O.tours[cle] || {}; t[v] = (t[v] || 0) + 1; }
const tourDe = (cle, v) => (O.tours && O.tours[cle] && O.tours[cle][v]) || 0;
const repliqueDe = (cle, v, table, defaut) => { const n = tourDe(cle, v), r = table[v]; return n && r ? r[(n - 1) % r.length] : defaut; };
const faceDe = (cle, v, defaut) => { const n = tourDe(cle, v); return n ? FACES_OBJ[(n - 1) % 3] : defaut; };
// iPhone / iPad : Apple exige « Continuer avec Apple » dès qu'on propose Google. Le bouton n'apparaît que là (ou avec ?apple=1 pour le voir sur PC).
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) || /[?&]apple=1/.test(location.search);
const FACES_OBJ = ['content', 'fier', 'surpris'];
// numéro de la réplique à dire (0, 1, 2…) pour l'objectif choisi : il avance chaque fois que la personne touche ou reprend cet objectif
const objTour = () => { const g = O.goals[0]; return g && O.objN && O.objN[g] ? O.objN[g] - 1 : -1; };

// habitudes proposées : la très facile en premier ; avec « 2 minutes », toutes sont en version facile
// Autres habitudes très faciles, par objectif : le bouton « Une autre idée facile » les fait défiler (O.facile = 0, 1, 2, puis retour à 0).
const FACILES = {
  lecture: ['Lire 2 minutes', 'Ouvrir mon livre'],
  sport: ['Marcher 5 minutes', 'M\'étirer 1 minute'],
  sante: ['Sortir prendre l\'air 2 minutes', 'Boire un verre d\'eau à midi'],
  alimentation: ['Manger un légume', 'Boire de l\'eau au repas'],
  sommeil: ['Me coucher 10 minutes plus tôt', 'Préparer mon lit pour ce soir'],
  calme: ['Trois grandes respirations', 'Regarder par la fenêtre 1 minute'],
  travail: ['Ranger mon bureau 2 minutes', 'Choisir ma tâche n°1 du jour'],
  argent: ['Mettre 1 € de côté', 'Regarder mon solde'],
  relations: ['Dire merci à quelqu\'un', 'Prendre des nouvelles d\'un proche'],
  creativite: ['Prendre une photo', 'Écrire une idée'],
};
function obSuggestions() {
  let s = suggestions().map(x => ({ ...x }));
  { const alt = FACILES[O.goals[0]], n = O.facile || 0; if (alt && n > 0 && alt[n - 1]) s[0] = { ...s[0], name: alt[n - 1], type: 'oui' }; }
  if (O.time === '2') s = s.map((x, k) => { if (k === 0) return x; const g = OBJECTIFS.find(o => o.s.some(q => q.name === x.name)); return g ? { ...g.s[0] } : x; });
  // jamais deux fois la même habitude : un doublon est remplacé par l'habitude facile d'un autre objectif
  const vus = new Set();
  s = s.map(x => { if (!vus.has(x.name)) { vus.add(x.name); return x; } const o = OBJECTIFS.find(o => !vus.has(o.s[0].name) && !s.some(q => q.name === o.s[0].name)); if (!o) return x; vus.add(o.s[0].name); return { ...o.s[0] }; });
  s[0].moment = O.moment || s[0].moment;
  return s;
}

// ---------- Les écrans ----------
// id = nom stable pour la mesure ; face = expression de Motu ; say = ce qu'il dit ; body = le contenu ; bind = les réactions ;
// ok = peut-on continuer ? (texte = message d'aide) ; rep = réponse résumée pour la mesure (une catégorie, jamais du texte libre)
const ECRANS = [
  { id: 'bonjour', face: 'salue', say: () => 'Salut ! Moi, c\'est <b>Motu</b>, l\'esprit de cette île. 🌴',
    body: () => `<img class="ob-hero accueil" src="visuels/ile-02-tropicale.png" alt=""><h1>Ton île grandit avec tes habitudes</h1><p>Chaque habitude construit un bâtiment. Crée ton compte pour garder ton île, puis je te pose quelques questions. Ça prend 2 minutes.</p>
      <div class="ob-compte">
        ${IOS ? '<button class="ob-a" id="obApple"><span class="ob-al"></span>Continuer avec Apple</button>' : ''}
        <button class="ob-g" id="obGoogle"><span class="ob-gl">G</span>Continuer avec Google</button>
        ${O.mailOuvert ? `<div class="ob-mail"><input id="obMailIn" type="email" inputmode="email" autocomplete="email" maxlength="80" placeholder="ton@email.fr" value="${(O.email || '').replace(/"/g, '')}"><button class="big" id="obMailOk">Valider</button></div>` : '<button class="big" id="obMail">✉️ Continuer avec mon e-mail</button>'}
        <button class="ghost" id="obPlusTard">Plus tard</button>
        <p class="pw-legal">Maquette : aucun compte n'est réellement créé.</p>
      </div>`,
    bind: (box, go, redraw) => {
      const choix = m => { O.compte = m; track('signup', { methode: m }); go(); };
      box.querySelector('#obGoogle').onclick = () => { toast('Maquette : connexion Google simulée'); choix('google'); };
      box.querySelector('#obPlusTard').onclick = () => choix('plus_tard');
      const ap = box.querySelector('#obApple'); if (ap) ap.onclick = () => { toast('Maquette : connexion Apple simulée'); choix('apple'); };
      const m = box.querySelector('#obMail'); if (m) m.onclick = () => { O.mailOuvert = true; redraw(); setTimeout(() => { const i = $('obMailIn'); if (i) i.focus(); }, 50); };
      const ok = box.querySelector('#obMailOk'); if (ok) { const inp = box.querySelector('#obMailIn'); const valide = () => { const v = inp.value.trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v)) return toast('Vérifie ton adresse e-mail'); O.email = v; choix('email'); }; ok.onclick = valide; inp.onkeydown = e => { if (e.key === 'Enter') valide(); }; }
    }, cta: null, rep: () => O.compte || '' },
  // Prénom ou surnom : facultatif. Il sert seulement à ce que Motu parle à la personne ; il n'est jamais envoyé dans les mesures.
  { id: 'prenom', face: 'curieux', say: () => 'Et toi, comment tu t\'appelles ?',
    body: () => `<h1>Comment je t'appelle ?</h1><p>Ton prénom ou un surnom, comme tu préfères. C'est juste pour que je sache comment te parler.</p><div class="ob-mail"><input id="obPrenom" type="text" autocomplete="given-name" autocapitalize="words" maxlength="20" placeholder="Ton prénom" value="${esc(O.prenom || '')}"></div>`,
    bind: box => { const i = box.querySelector('#obPrenom'); i.oninput = () => { O.prenom = prenomPropre(i.value); }; i.onkeydown = e => { if (e.key === 'Enter') { i.blur(); $('oNext').click(); } }; },
    ok: () => O.prenom ? true : 'Écris ton prénom, ou touche « Je préfère ne pas le dire »', skip: 'Je préfère ne pas le dire', onSkip: () => { O.prenom = ''; }, rep: () => O.prenom ? 'donne' : 'passe' },
  { id: 'accord', face: () => O.prenom ? 'content' : 'curieux', say: () => (O.prenom ? 'Enchanté, <b>' + esc(O.prenom) + '</b> ! ' : '') + 'Une petite question avant de commencer.',
    body: () => `<h1>On améliore Tropiday ensemble ?</h1><p>Je note, <b>de façon anonyme</b>, les écrans que tu utilises : ça m'aide à rendre l'appli plus simple. Jamais ton nom, jamais ton e-mail, jamais ce que tu écris. Si tu refuses, rien ne change pour toi.</p>
      <div class="ob-list"><button class="ob-opt${O.accord === 'oui' ? ' on' : ''}" data-v="oui">👍 D'accord</button><button class="ob-opt${O.accord === 'non' ? ' on' : ''}" data-v="non">Non merci</button></div>`,
    bind: (box, go) => box.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { O.accord = b.dataset.v; try { localStorage.setItem('tropiday-accord', O.accord); } catch (e) { } if (O.accord === 'non') mesClear(); go(); }), cta: null, rep: () => O.accord },
  { id: 'objectif', face: () => objTour() < 0 ? 'curieux' : FACES_OBJ[objTour() % 3],
    say: () => { const r = REPLIQUES[O.goals[0]], n = objTour(); return r && n >= 0 ? r[n % r.length] : 'Dis-moi' + obToi(', ') + ' : qu\'est-ce que tu aimerais changer <b>en premier</b> ?'; },
    body: () => `<h1>Ton objectif principal</h1><p>Un seul pour l'instant. On verra les autres juste après.</p><div class="chips" style="margin-top:16px">${OBJECTIFS.map(o => `<button class="chip${O.goals[0] === o.id ? ' on' : ''}" data-g="${o.id}">${o.t}</button>`).join('')}</div>`,
    bind: (box, go, redraw) => box.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { const g = b.dataset.g; O.objN = O.objN || {}; O.objN[g] = (O.objN[g] || 0) + 1; O.goals = [g, ...O.goals.slice(1).filter(x => x !== g)]; redraw(); }),
    ok: () => O.goals.length ? true : 'Choisis ton objectif principal', rep: () => O.goals[0] },
  { id: 'domaines', face: () => O.domDit ? O.domDit.face : 'content', say: () => O.domDit ? O.domDit.texte : 'Super choix ! Autre chose qui compte pour toi ?',
    body: () => `<h1>Ajoute jusqu'à 2 domaines</h1><p>Facultatif. Chaque domaine aura son bâtiment sur l'île.</p><div class="chips" style="margin-top:16px">${OBJECTIFS.map(o => `<button class="chip${O.goals.includes(o.id) ? ' on' : ''}${O.goals[0] === o.id ? ' lock' : ''}" data-g="${o.id}">${o.t}</button>`).join('')}</div>`,
    bind: (box, go, redraw) => box.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { const g = b.dataset.g;
      if (g === O.goals[0]) domaineDit('principal');
      else if (O.goals.includes(g)) { O.goals = O.goals.filter(x => x !== g); domaineDit('retrait', g); }
      else if (O.goals.length < 3) { O.goals = [...O.goals, g]; domaineDit('ajout', g); }
      else domaineDit('plein');
      redraw(); }),
    rep: () => String(O.goals.length) },
  { id: 'frein', face: () => freinTour() < 0 ? 'curieux' : freinTour() % 3 === 0 ? FACES_FREIN[O.frein] : freinTour() % 3 === 1 ? 'content' : 'fier',
    say: () => { const r = REPLIQUES_FREIN[O.frein], n = freinTour(); return r && n >= 0 ? r[n % r.length] : 'Et les autres fois… qu\'est-ce qui t\'a fait arrêter ?'; },
    body: () => `<h1>Qu'est-ce qui a coincé avant ?</h1><p>Sois honnête, je ne juge pas. Ça m'aide à préparer ton île.</p><div class="ob-list">${FREINS.map(f => `<button class="ob-opt${O.frein === f.id ? ' on' : ''}" data-v="${f.id}">${f.t}</button>`).join('')}</div>`,
    bind: (box, go, redraw) => box.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { const v = b.dataset.v; O.freinN = O.freinN || {}; O.freinN[v] = (O.freinN[v] || 0) + 1; O.frein = v; redraw(); }), ok: () => O.frein ? true : 'Choisis une réponse', rep: () => O.frein },
  { id: 'rassure', face: 'content', say: () => 'Alors tu vas te plaire ici' + obToi(', ') + ' !',
    body: () => `<div class="ob-card"><p>${(FREINS.find(f => f.id === O.frein) || FREINS[5]).r}</p></div><img class="ob-hero small" src="visuels/ile-10-nuit.png" alt=""><p style="text-align:center">Une île qui dort ne perd rien. Elle t'attend.</p>`, cta: 'Ça me rassure' },
  { id: 'temps', face: () => faceDe('temps', O.time, 'curieux'), say: () => repliqueDe('temps', O.time, REPLIQUES_TEMPS, 'Combien de temps tu peux m\'accorder par jour ?'),
    body: () => `<h1>Ton temps par jour</h1><p>Mieux vaut petit et tenu que grand et abandonné.</p><div class="ob-list">${TEMPS.map(t => `<button class="ob-opt${O.time === t.id ? ' on' : ''}" data-v="${t.id}"><b>${t.t}</b><small>${t.s}</small></button>`).join('')}</div>`,
    bind: (box, go, redraw) => box.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { O.time = b.dataset.v; compte('temps', O.time); redraw(); }), ok: () => O.time ? true : 'Choisis une durée', rep: () => O.time },
  { id: 'moment', face: () => faceDe('moment', O.moment, 'curieux'), say: () => repliqueDe('moment', O.moment, REPLIQUES_MOMENT, 'Et tu préfères quel moment de la journée ?'),
    body: () => `<h1>Ton meilleur moment</h1><p>C'est là que je placerai ta première habitude.</p><div class="ob-list">${MOMENTS_OB.map(t => `<button class="ob-opt${O.moment === t.id ? ' on' : ''}" data-v="${t.id}">${t.t}</button>`).join('')}</div>`,
    bind: (box, go, redraw) => box.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { O.moment = b.dataset.v; compte('moment', O.moment); redraw(); }), ok: () => O.moment ? true : 'Choisis un moment', rep: () => O.moment },
  { id: 'habitudes', face: () => O.facileN ? 'curieux' : 'fier', say: () => O.facileN ? ['Et celle-ci, elle te plaît ?', 'Ou alors celle-là ?', 'On peut continuer longtemps, tu sais ! Prends celle qui te fait sourire.'][Math.min(O.facileN, 3) - 1] : 'Voilà ce que je te propose pour démarrer' + obToi(', ') + '.',
    body: () => { const sug = obSuggestions(); return `<h1>On commence petit</h1><p><b>« ${sug[0].name} »</b> est volontairement très facile : c'est par elle que tu commences. Les autres sont au choix : touche-les pour les retirer.</p><div style="margin-top:14px">${sug.map((s, i) => `${i === 1 ? '<button class="ob-autre" id="obAutre">🔄 Une autre idée facile</button>' : ''}<div class="sug${O.picks.includes(i) ? ' on' : ''}" data-p="${i}"><span style="font-size:26px">${CATS[s.cat].ic}</span><div>${s.name}${i === 0 ? ' <span class="ob-tag">très facile</span>' : ''}<small>${CATS[s.cat].bat}</small></div></div>`).join('')}</div>`; },
    bind: (box, go, redraw) => { const au = box.querySelector('#obAutre'); if (au) au.onclick = () => { O.facile = ((O.facile || 0) + 1) % ((FACILES[O.goals[0]] || []).length + 1); O.facileN = (O.facileN || 0) + 1; redraw(); };
      box.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const i = +b.dataset.p; if (i === 0) return toast('Celle-ci, on la garde, mais tu peux la changer avec « Une autre idée facile » 😉'); O.picks = O.picks.includes(i) ? O.picks.filter(x => x !== i) : [...O.picks, i].sort(); redraw(); }); },
    cta: 'Ça me va', rep: () => O.picks.length + (O.facile ? '/facile' + O.facile : '') },
  { id: 'premiere', face: () => O.checked ? 'content' : 'curieux', say: () => O.checked ? 'Bravo' + obToi(' ') + ' ! Ton premier chantier est lancé ! 🎉' : 'Et si tu faisais la première <b>maintenant</b> ?',
    body: () => { const s = obSuggestions()[0], c = CATS[s.cat]; return `<h1>${O.checked ? 'C\'est parti !' : 'Ta toute première habitude'}</h1><p>${O.checked ? 'Tu viens de gagner tes 5 premiers coquillages. Tu verras ton bâtiment se construire en arrivant sur ton île.' : 'Fais-la tout de suite, ou coche-la si c\'est déjà fait aujourd\'hui.'}</p>
      <div class="ob-first${O.checked ? ' done' : ''}"><div class="ob-stage">${O.checked ? `<img class="ob-bat" src="assets/${batDos()}/${BAT_DIR[s.cat]}/01.png" alt=""><span class="ob-plus">+5 🐚</span>` : `<span class="ob-empty">${c.ic}</span>`}</div>
      <div class="ob-row"><div><b>${s.name}</b><small>${c.bat}</small></div><button class="ck${O.checked ? ' on' : ''}" id="obCheck">${O.checked ? '✓' : ''}</button></div></div>`; },
    bind: (box, go, redraw) => { box.querySelector('#obCheck').onclick = () => { if (O.checked) return; O.checked = true; track('onb_first_check', {}); confetti(40); redraw(); }; },
    ok: () => O.checked ? true : 'Coche ta première habitude 👆 (ou passe avec « Plus tard »)', skip: 'Plus tard', rep: () => O.checked ? 'fait' : 'passe' },
  { id: 'habitant', face: () => faceDe('ami', O.ami, 'content'), say: () => repliqueDe('ami', O.ami, REPLIQUES_AMI, 'Qui veux-tu comme premier habitant ?'),
    body: () => `<h1>Ton premier habitant</h1><p>Il va vivre sur ton île. D'autres arriveront à chaque semaine réussie.</p><div class="ob-amis">${AMIS.map(a => `<button class="ob-ami${O.ami === a ? ' on' : ''}" data-v="${a}"><img src="${habImg(a)}" alt=""></button>`).join('')}</div>`,
    bind: (box, go, redraw) => box.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { O.ami = b.dataset.v; compte('ami', O.ami); redraw(); }), ok: () => O.ami ? true : 'Choisis ton habitant, ou laisse Motu choisir', skip: 'Laisse Motu choisir', onSkip: () => { O.ami = AMIS[Math.floor(Math.random() * AMIS.length)]; O.amiHasard = 1; }, rep: () => O.amiHasard ? 'hasard' : String(AMIS.indexOf(O.ami)) },
  { id: 'engagement', face: () => O.commit ? 'fier' : 'curieux', say: () => O.commit ? 'Je compte sur toi' + obToi(', ') + '. Et toi, tu peux compter sur moi.' : (O.prenom ? obToi() + ', on' : 'On') + ' se fait une promesse, toi et moi ?',
    body: () => `<h1>${O.commit ? 'Promesse tenue 🤝' : 'Je m\'engage pour 7 jours'}</h1><p>${O.commit ? 'Sept jours. Petit à petit. On y va ensemble.' : 'Sept jours, c\'est assez pour voir ton île changer. Garde le doigt appuyé pour sceller la promesse.'}</p>
      <div class="ob-hold-wrap"><button class="ob-hold${O.commit ? ' done' : ''}" id="obHold"><i></i><span>${O.commit ? '✓' : '🤝'}</span></button><small>${O.commit ? 'Engagé·e' : 'Appuie longtemps'}</small></div>`,
    bind: (box, go, redraw) => { const b = box.querySelector('#obHold'); if (O.commit) return; let t = null;
      const stop = () => { clearTimeout(t); t = null; b.classList.remove('hold'); };
      const start = e => { e.preventDefault(); if (t) return; b.classList.add('hold'); vibre(12); t = setTimeout(() => { O.commit = true; track('onb_commit', {}); vibre([40, 60, 90]); confetti(60); redraw(); }, 1300); };
      b.onpointerdown = start; b.onpointerup = b.onpointerleave = b.onpointercancel = stop; b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') start(e); }; b.onkeyup = stop; },
    ok: () => O.commit ? true : 'Garde le doigt appuyé sur le bouton 🤝', skip: 'Passer', rep: () => O.commit ? 'engage' : 'passe' },
  { id: 'rappels', face: 'curieux', say: () => 'À quelle heure je te fais signe ?',
    body: () => `<h1>Un petit rappel par jour</h1><p>Un seul message, à l'heure que tu choisis. Pratique pour ne pas oublier, surtout les premiers jours.</p><div class="chips" style="margin:16px 0 4px">${(HEURES[O.moment] || HEURES.soir).map(h => `<button class="chip${O.heure === h ? ' on' : ''}" data-h="${h}">${h}</button>`).join('')}</div>`,
    bind: (box, go, redraw) => box.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { O.heure = b.dataset.h; redraw(); }),
    cta: '🔔 Activer mon rappel', onCta: () => { O.heure = O.heure || (HEURES[O.moment] || HEURES.soir)[1]; O.notif = 'oui'; track('notif_prompt', {}); track('notif_result', { ok: 1 }); toast('🔔 Rappel prévu à ' + O.heure + ' (dans la vraie appli, le téléphone demande l\'autorisation ici)'); },
    skip: 'Plus tard', onSkip: () => { O.notif = 'non'; track('notif_prompt', {}); track('notif_result', { ok: 0 }); }, rep: () => O.notif || 'non' },
  { id: 'preparation', face: 'content', say: () => 'Je prépare ton île' + obToi(', ') + '…',
    body: () => `<h1>Ton île se prépare</h1><div class="ob-load"><i id="obBar"></i></div><div class="ob-steps"><p id="obL1">🌱 Je plante tes ${O.picks.length} premiers chantiers…</p><p id="obL2">🏝️ Je choisis la forme de ton île…</p><p id="obL3">${habImg(O.ami) ? `<img src="${habImg(O.ami)}" alt="">` : '🐾'} J'installe ton habitant…</p></div><p class="pw-legal">Touche l'écran pour passer</p>`,
    bind: (box, go) => { const bar = box.querySelector('#obBar'); requestAnimationFrame(() => bar.style.width = '100%'); O.vibT = setTimeout(() => { if (ECRANS[O.step] && ECRANS[O.step].id === 'preparation') vibre([30, 40, 70]); }, 3100); [1, 2, 3].forEach(k => setTimeout(() => { const l = box.querySelector('#obL' + k); if (l) l.classList.add('on'); }, 250 + (k - 1) * 900)); O.loadT = setTimeout(go, 3300); const corps = box.querySelector('.ob-body'); if (corps) corps.onclick = () => { clearTimeout(O.loadT); go(); }; }, cta: null },
  { id: 'apercu', face: 'fier', say: () => 'Regarde ce qu\'on peut construire ensemble' + obToi(', ') + '.',
    body: () => { const sug = obSuggestions().filter((s, i) => O.picks.includes(i)); const rv = reve(); return `<h1>L'île de tes rêves</h1><p>Choisis son décor. Voilà à quoi elle peut ressembler dans 30 jours.</p><img class="ob-hero reve" src="assets/apercu/${rv.id}.png" alt="Île ${rv.t}"><div class="ob-reves">${REVES.map(r => `<button class="ob-reve${r.id === rv.id ? ' on' : ''}" data-r="${r.id}"><img src="assets/apercu/${r.id}.png" alt=""><b>${r.t}${r.p ? ' ⭐' : ''}</b></button>`).join('')}</div><p class="ob-revenote">${rv.p ? `⭐ L'île ${rv.t} fait partie de <b>Premium</b> (7 jours d'essai gratuit). Sans Premium, tu démarres sur l'île tropicale.` : REVES_PAYANTES.length ? 'L\'île tropicale est <b>gratuite</b>. Les îles ⭐ font partie de Premium.' : 'Toutes les îles sont <b>offertes</b> en ce moment. Tu pourras en changer dans les Réglages.'}</p><div class="ob-card">${sug.map(s => `<div class="ob-line"><span>${CATS[s.cat].ic}</span><div><b>${s.name}</b><small>→ ${CATS[s.cat].bat} niveau 3</small></div></div>`).join('')}<div class="ob-line"><span>🐾</span><div><b>4 habitants</b><small>→ un nouvel animal par semaine réussie</small></div></div></div>`; },
    bind: (box, go, redraw) => box.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { O.reve = b.dataset.r; track('onb_reve', { ile: O.reve }); redraw(); }),
    cta: 'Je veux cette île', rep: () => O.reve || 'tropical' },
];

// ---------- Déroulé ----------
// L'avancement de l'accueil (écran en cours + réponses) est gardé sur l'appareil : si l'appli est fermée au milieu, on reprend au même écran.
// neuf = vrai pour repartir de zéro (menu démo). Gardé 24 h ; effacé dès que la partie est créée.
const OB_KEY = 'tropiday-accueil';
// prénom dans une réplique de Motu (rien s'il n'a pas été donné) : obToi(', ') → « , <b>Léa</b> »
const obToi = (avant, apres) => O.prenom ? (avant || '') + '<b>' + esc(O.prenom) + '</b>' + (apres || '') : '';
// petite vibration du téléphone (sans effet là où ce n'est pas possible : ordinateur, iPhone dans le navigateur)
function vibre(motif) { try { if (navigator.vibrate) navigator.vibrate(motif); } catch (e) { } }
function obGarde() { try { localStorage.setItem(OB_KEY, JSON.stringify({ o: O, run: MES.run, t: Date.now() })); } catch (e) { } }
function obOublie() { try { localStorage.removeItem(OB_KEY); } catch (e) { } }
function onboarding(neuf) {
  if (!neuf) { try { const g = JSON.parse(localStorage.getItem(OB_KEY) || 'null');
    if (g && g.o && Array.isArray(g.o.goals) && Array.isArray(g.o.picks) && Date.now() - g.t < 864e5 && g.o.step > 0 && g.o.step < ECRANS.length) {
      O = g.o; O.mailOuvert = false; if (ECRANS[O.step].id === 'preparation') O.step--; MES.run = g.run || MES.run; O.ts = Date.now();
      $('onb').classList.add('show'); track('onb_resume', { step: O.step, name: ECRANS[O.step].id }); obShow(true); return; } } catch (e) { } }
  obOublie();
  // un passage précédent laissé en plan ? on note où il s'est arrêté (c'est le chiffre le plus utile de l'entonnoir)
  const last = [...MES.ev].reverse().find(e => e.n === 'onb_start'); if (last) { const mine = MES.ev.filter(e => e.r === last.r); if (!mine.some(e => e.n === 'onb_done' || e.n === 'onb_quit')) { const v = mine.filter(e => e.n === 'onb_step_view').pop(); const keep = MES.run; MES.run = last.r; track('onb_quit', v ? { step: v.p.step, name: v.p.name } : {}); MES.run = keep; } }
  MES.run = 'r' + Date.now().toString(36);
  O = { step: 0, goals: [], picks: [0, 1, 2], reve: 'tropical', t0: Date.now(), ts: Date.now(), accord: MES.consent() };
  $('onb').classList.add('show'); track('onb_start', {}); obShow(true);
}
function obShow(isNew) {
  const E = ECRANS[O.step], box = $('onbIn'), face = typeof E.face === 'function' ? E.face() : E.face;
  if (isNew) { O.ts = Date.now(); O.tNew = Date.now(); track('onb_step_view', { step: O.step, name: E.id }); }
  obGarde();
  box.innerHTML = `<div class="ob-top"><button class="ob-back" id="obBack"${O.step ? '' : ' style="visibility:hidden"'} aria-label="Retour">‹</button><div class="ob-bar"><i style="width:${Math.round((O.step + 1) / (ECRANS.length + 1) * 100)}%"></i></div></div>
    ${motu(face, E.say())}<div class="ob-body${isNew ? ' ob-new' : ''}">${E.body()}</div>
    <div class="ob-foot">${E.cta === null ? '' : `<button class="big" id="oNext">${E.cta || 'Continuer'}</button>`}${E.skip ? `<button class="ghost" id="obSkip"${E.ok && E.ok() === true ? ' style="visibility:hidden" tabindex="-1" aria-hidden="true"' : ''}>${E.skip}</button>` : ''}</div>`;
  const done = how => { track('onb_step_done', { step: O.step, name: E.id, ms: Date.now() - O.ts, rep: E.rep ? E.rep() : '', how }); clearTimeout(O.loadT); O.step++; if (O.step >= ECRANS.length) return obOffer(); obShow(true); };
  if (E.bind) E.bind(box, () => done('auto'), () => obShow(false));
  const n = $('oNext'); if (n) n.onclick = () => { const ok = E.ok ? E.ok() : true; if (ok !== true) return toast(ok); if (E.onCta) E.onCta(); done('suite'); };
  const sk = $('obSkip'); if (sk) sk.onclick = () => { if (E.onSkip) E.onSkip(); done('passe'); };
  $('obBack').onclick = () => { if (!O.step) return; clearTimeout(O.loadT); track('onb_back', { step: O.step, name: E.id }); O.step--; if (ECRANS[O.step].id === 'preparation') O.step--; obShow(true); };
  $('onb').scrollTop = 0;
  obFit(); box.querySelectorAll('img').forEach(im => { if (!im.complete) im.addEventListener('load', obFit, { once: true }); });
}
// un double toucher pendant le changement d'écran ne doit pas choisir une réponse sur l'écran suivant (5e campagne, V8)
$('onb').addEventListener('click', e => { if (Date.now() - (O.tNew || 0) < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
// Mise en page : aérée quand l'écran a de la place ; resserrée (classe « serre ») quand le contenu dépasserait, pour que tout tienne sans défiler.
function obFit() { const box = $('onbIn'), o = $('onb'); if (!box || !o) return; box.classList.remove('serre', 'mini'); if (o.scrollHeight > o.clientHeight + 2) box.classList.add('serre'); if (o.scrollHeight > o.clientHeight + 2) box.classList.add('mini'); }
window.addEventListener('resize', () => { if ($('onb').classList.contains('show')) obFit(); });
// fin de l'accueil : l'offre d'essai, puis l'arrivée sur l'île (qu'on prenne l'essai ou qu'on continue gratuitement)
// La partie est créée et sauvegardée AVANT l'offre : fermer l'appli devant l'offre ne fait plus rien perdre.
function obOffer() { obBuild(); if (S.premium) return obFinish(true); paywall('accueil', obFinish); } // déjà Premium (accueil rejoué) : pas d'offre
function obBuild() {
  // accueil rejoué depuis le menu démo : on repart d'une partie neuve (en gardant l'essai Premium s'il vient d'être pris)
  if (S.onb) { const p = S.premium, ancien = S.day, ep = S.essaiPris; S = blank(); if (ep) S.essaiPris = true; if (p) { S.premium = p; if (typeof p.jour === 'number') p.jour = S.day - (ancien - p.jour); } }
  const sug = obSuggestions(); S.habits = O.picks.map(i => newHabit(sug[i]));
  if (O.checked && S.habits[0]) { S.habits[0].done[S.day] = 1; S.habits[0].count = 1; S.shells += 5; }
  if (O.ami) S.habitants = [O.ami];
  S.prenom = prenomPropre(O.prenom);
  S.compte = O.compte === 'email' ? { type: 'email', email: O.email } : O.compte === 'google' || O.compte === 'apple' ? { type: O.compte } : null;
  S.profil = { frein: O.frein, temps: O.time, moment: O.moment, rappel: O.notif === 'oui' ? O.heure : null, engage: !!O.commit, reve: O.reve || 'tropical' };
  S.date = jourReel(); S.onb = true; save(); obOublie(); track('onb_done', { ms: Date.now() - O.t0, habitudes: S.habits.length, premiere: O.checked ? 1 : 0, engage: O.commit ? 1 : 0, premium: S.premium ? 1 : 0 });
  render();
}
function obFinish(premium) {
  // essai Premium pris : l'île rêvée devient la sienne. Sinon, île tropicale (gratuite), comme annoncé.
  const ileReve = (premium || !reve().p) && O.reve !== 'tropical' && !!THEMES[O.reve]; // île gratuite, ou essai Premium pris
  if (ileReve) { S.theme = O.reve; save(); }
  $('onb').classList.remove('show'); render();
  setTimeout(() => toast((ileReve ? (reve().p ? '⭐' : '🏝️') + ' Bienvenue sur ton île ' + reve().t + ' !' : '🌴 Bienvenue sur ton île' + toi(', ') + ' !') + (O.checked ? '' : ' Coche ta première habitude.')), 500);
  // première habitude déjà cochée pendant l'accueil : en arrivant sur l'île, zoom sur le chantier qui devient le bâtiment
  const h0 = S.habits[0]; if (O.checked && h0 && h0.count > 0) { const im0 = document.querySelector('#world .bat[data-cat="' + h0.cat + '"]'); if (im0) im0.src = 'assets/' + batDos() + '/' + BAT_DIR[h0.cat] + '/01.png'; } // on arrive devant le chantier
  if (O.checked && h0 && h0.count > 0) setTimeout(() => feteBat(h0.cat, 0, etape(catTotal(h0.cat))), 1300);
}

// ---------- Offre Premium ----------
// place = d'où vient l'offre (accueil, habitude_5, ile_bonus, demo) ; then = quoi faire après (essai pris ou non).
// Règles (ONBOARDING.md) : essai mis en avant, frise de l'essai, « Continuer gratuitement » toujours visible, aucun faux compte à rebours.
const OFFRES = [
  { id: 'an', t: 'Annuel', prix: '29,99 € / an', sous: 'soit 2,50 € par mois', tag: '−50 %', essai: true, suite: 'Puis 29,99 € par an.' },
  { id: 'mois', t: 'Mensuel', prix: '4,99 € / mois', sous: 'résiliable à tout moment', essai: true, suite: 'Puis 4,99 € par mois.' },
  { id: 'vie', t: 'À vie', prix: '59,99 €', sous: 'un seul paiement', essai: false, suite: 'Paiement unique, pas d\'abonnement.' },
];
const PW_TITRE = { reglages: 'Essaie tout gratuitement pendant 7 jours', accueil: 'Essaie tout gratuitement pendant 7 jours', habitude_5: 'Ta 5e habitude t\'attend', ile_bonus: 'Cette île fait partie de Premium', deco: 'Cette décoration fait partie de Premium', demo: 'Essaie tout gratuitement pendant 7 jours' };
const PW_MOTU = { reglages: 'Tout ce que Premium débloque. Tu peux annuler à tout moment.', accueil: 'Ton île est prête ! Tu veux lui offrir toutes ses chances ?', habitude_5: 'Tu es lancé·e ! La version gratuite s\'arrête à 4 habitudes.', ile_bonus: 'Jolie, hein ? Elle t\'attend avec Premium.', deco: 'Elle te plaît ? Les décorations rares t\'attendent avec Premium.', demo: 'Voici l\'offre, comme la verra un nouvel utilisateur.' };
function paywall(place, then) {
  let pw = $('pw'); if (!pw) { pw = document.createElement('div'); pw.id = 'pw'; document.body.appendChild(pw); }
  const t0 = Date.now(); let plan = 'an'; const ess = x => x.essai && !S.essaiPris; // l'essai gratuit ne se prend qu'une fois track('paywall_view', { place, ile: place === 'accueil' && typeof O !== 'undefined' ? (O.reve || 'tropical') : '' });
  const end = (res) => { pw.classList.remove('show'); if (then) then(res); };
  // offre de fin d'accueil : si la personne a rêvé d'une île Premium, l'offre lui parle de cette île-là
  const rv = place === 'accueil' && typeof O !== 'undefined' && reve().p ? reve() : null;
  const titre0 = rv ? 'Essaie ton île ' + rv.t + ' gratuitement pendant 7 jours' : (PW_TITRE[place] || PW_TITRE.demo), titre = S.essaiPris && /7 jours/.test(titre0) ? (rv ? 'Ton île ' + rv.t + ' avec Premium' : 'Passe à Premium') : titre0;
  const dit = rv ? 'Ton île ' + rv.t + ' t\'attend avec Premium. Sinon, tu démarres sur l\'île tropicale, gratuite.' : (PW_MOTU[place] || PW_MOTU.demo);
  const dit2 = place === 'accueil' && typeof O !== 'undefined' && O.prenom ? dit.replace(/^Ton île/, esc(O.prenom) + ', ton île') : dit;
  const draw = () => { const o = OFFRES.find(x => x.id === plan);
    pw.innerHTML = `<div class="in"><button class="pw-x" id="pwX" aria-label="Fermer">✕</button>${motu('fier', dit2)}
      <h1>${titre}</h1>${rv ? `<img class="pw-reve" src="assets/apercu/${rv.id}.png" alt="Île ${rv.t}">` : ''}
      <div class="pw-av"><div><span>♾️</span>Habitudes illimitées <small>(4 en gratuit)</small></div><div><span>🏝️</span>${REVES_PAYANTES.length ? 'Îles bonus : ' + REVES_PAYANTES.map(r => r.t.toLowerCase()).join(', ') : 'Décorations rares de la boutique'}</div><div><span>🧭</span>Routines pas à pas, matin et soir <small>(bientôt)</small></div><div><span>📈</span>Statistiques détaillées <small>(bientôt)</small></div></div>
      ${ess(o) ? `<div class="pw-frise"><div><b>Aujourd'hui</b><small>Accès complet, 0 €</small></div><div><b>Jour 5</b><small>Je te préviens</small></div><div><b>Jour 7</b><small>Premier paiement</small></div></div>` : ''}
      <div class="pw-plans">${OFFRES.map(x => `<button class="pw-plan${x.id === plan ? ' on' : ''}" data-plan="${x.id}">${x.tag ? `<em>${x.tag}</em>` : ''}<b>${x.t}</b><span>${x.prix}</span><small>${x.sous}</small></button>`).join('')}</div>
      <div class="pw-pied"><button class="big" id="pwGo">${ess(o) ? 'Commencer mes 7 jours gratuits' : o.id === 'vie' ? 'Débloquer à vie · 59,99 €' : 'M\'abonner · ' + o.prix}</button>
      <p class="pw-legal">${ess(o) ? '7 jours gratuits. ' : ''}${ess(o) || o.id === 'vie' ? o.suite : o.prix + ', renouvellement automatique, résiliable à tout moment.'} ${ess(o) ? 'Renouvellement automatique, annulable à tout moment avant la fin de l\'essai.' : ''}</p>
      <button class="ghost" id="pwFree">Continuer gratuitement</button></div>
      <p class="pw-legal">Maquette : aucun paiement réel n'est effectué.</p></div>`;
    pw.querySelectorAll('[data-plan]').forEach(b => b.onclick = () => { plan = b.dataset.plan; track('paywall_plan_select', { place, plan }); draw(); });
    $('pwGo').onclick = () => { const o2 = OFFRES.find(x => x.id === plan); const e2 = ess(o2); S.premium = { plan, essai: e2, jour: S.day }; if (e2) S.essaiPris = true; save(); track(e2 ? 'trial_start' : 'purchase', { place, plan, ms: Date.now() - t0 }); confetti(80); toast(e2 ? '⭐ Essai Premium démarré : 7 jours gratuits' : plan === 'vie' ? '⭐ Premium à vie débloqué' : '⭐ Abonnement Premium démarré'); if (typeof premUI === 'function') premUI(); end(true); };
    const close = how => { track('paywall_close', { place, how, ms: Date.now() - t0 }); end(false); };
    $('pwFree').textContent = rv ? 'Continuer gratuitement sur l\'île tropicale' : 'Continuer gratuitement'; $('pwFree').onclick = () => close('gratuit'); $('pwX').onclick = () => close('croix'); };
  draw(); pw.classList.add('show'); pw.scrollTop = 0;
}

// ---------- Styles ----------
document.head.insertAdjacentHTML('beforeend', `<style>
#onb .in{padding:14px 20px 22px;min-height:100%}
.ob-top{display:flex;align-items:center;gap:10px;margin-bottom:12px}
.ob-back{width:34px;height:34px;border-radius:50%;background:#fff;font-size:22px;line-height:1;color:var(--soft);box-shadow:0 1px 4px #0002}
.ob-bar{flex:1;height:8px;border-radius:4px;background:#eadfce;overflow:hidden}.ob-bar i{display:block;height:100%;background:var(--accent);border-radius:4px;transition:width .4s}
.motu{display:flex;align-items:flex-start;gap:10px;margin:2px 0 14px}
.motu img{width:74px!important;height:auto;margin:0!important;border-radius:0!important;flex:none;animation:esprit 4.6s ease-in-out infinite;transform-origin:50% 80%;filter:drop-shadow(0 8px 6px #0002) drop-shadow(0 0 10px #ffc56b77)}
.bulle{position:relative;margin-top:10px;background:#fff;border-radius:4px 16px 16px 16px;padding:11px 14px;font-weight:600;line-height:1.35;box-shadow:0 2px 8px #0001;animation:bulle .35s ease-out}
@keyframes bulle{from{opacity:0;transform:translateY(6px) scale(.96)}}
.ob-body.ob-new{animation:bulle .4s ease-out}
#onb .ob-hero{width:100%;border-radius:20px;margin:0 0 12px}#onb .ob-hero.small{width:62%;display:block;margin:14px auto 4px}
/* le bouton principal reste toujours visible en bas, même quand l'écran est plus long que le téléphone */
.ob-foot{margin-top:auto;padding:16px 0 14px;position:sticky;bottom:0;background:linear-gradient(#fff5ea00,var(--bg) 26%);margin-bottom:-22px;z-index:2}
.ob-list{display:flex;flex-direction:column;gap:8px;margin-top:16px}
.ob-opt{background:#fff;border:2px solid #e8dccb;border-radius:14px;padding:13px 14px;text-align:left;font-weight:600;font-size:15px}
.ob-opt small{display:block;font-weight:500;color:var(--soft);margin-top:2px}.ob-opt.on{border-color:var(--accent);background:#fff1e1}
.chip.lock{border-color:var(--accent);background:#ffe3c4}
.ob-tag{font-size:11px;background:#dff3e3;color:#2f7d45;border-radius:8px;padding:2px 7px;margin-left:4px;font-weight:700}
.ob-reves{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 8px}
.ob-reve{background:#fff;border:2px solid #e8dccb;border-radius:14px;padding:5px 4px 6px;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:12px}
#onb .ob-reve img{width:100%;height:auto;border-radius:9px;margin:0;display:block}
.ob-reve.on{border-color:var(--accent);background:#fff1e1}
#onb .ob-revenote{font-size:13px;margin:0 0 10px}
#onb .ob-hero.reve{width:62%;display:block;margin:0 auto 10px}
#pw .pw-reve{width:58%;display:block;margin:0 auto 10px;border-radius:18px}
.ob-card{background:#fff;border-radius:16px;padding:14px 16px;box-shadow:0 2px 8px #0001;margin-top:6px}#onb .ob-card p{color:var(--ink);margin:0;font-weight:600}
.ob-line{display:flex;gap:10px;align-items:center;padding:6px 0}.ob-line span{font-size:22px}.ob-line small{display:block;color:var(--soft)}
.ob-first{background:#fff;border-radius:18px;padding:14px;margin-top:16px;box-shadow:0 2px 8px #0001}
.ob-stage{height:150px;display:flex;align-items:center;justify-content:center;position:relative;background:linear-gradient(#dff3fb,#f3fbe9);border-radius:14px;margin-bottom:12px;overflow:hidden}
.ob-empty{font-size:54px;opacity:.35}
#onb .ob-bat{width:150px;margin:0;border-radius:0;animation:pousse .7s cubic-bezier(.3,1.6,.5,1)}
@keyframes pousse{from{transform:translateY(40px) scale(.3);opacity:0}}
.ob-plus{position:absolute;top:14px;right:18px;font-weight:800;color:#e8833a;background:#fff;border-radius:12px;padding:4px 9px;animation:pousse .6s .3s both}
.ob-row{display:flex;justify-content:space-between;align-items:center;gap:10px}.ob-row small{display:block;color:var(--soft)}
.ob-amis{display:flex;gap:10px;margin-top:18px}.ob-ami{flex:1;background:#fff;border:2px solid #e8dccb;border-radius:18px;padding:14px 6px;display:flex;justify-content:center}
#onb .ob-ami img{width:74px;height:74px;object-fit:contain;margin:0;border-radius:0}.ob-ami.on{border-color:var(--accent);background:#fff1e1;transform:scale(1.05)}
.ob-hold-wrap{display:flex;flex-direction:column;align-items:center;gap:8px;margin-top:26px;color:var(--soft);font-weight:600}
.ob-hold{position:relative;width:128px;height:128px;border-radius:50%;background:#fff;box-shadow:0 4px 14px #0002;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}
.ob-hold i{position:absolute;left:0;right:0;bottom:0;height:0;background:var(--accent);opacity:.9}
.ob-hold.hold i{height:100%;transition:height 1.3s linear}.ob-hold.done i{height:100%;background:var(--green)}
.ob-hold span{position:relative;font-size:52px}.ob-hold.done span{color:#fff}
.ob-load{height:12px;border-radius:6px;background:#eadfce;overflow:hidden;margin:20px 0 12px}.ob-load i{display:block;height:100%;width:0;background:var(--accent);transition:width 3.1s linear}
#onb .ob-steps p{opacity:.25;transition:opacity .5s;font-weight:600;color:var(--ink);display:flex;align-items:center;gap:6px}#onb .ob-steps p.on{opacity:1}
#onb .ob-steps img{width:26px;height:26px;margin:0;border-radius:0;object-fit:contain}
#pw{position:fixed;inset:0;background:var(--bg);z-index:40;display:none;justify-content:center;overflow:auto}#pw.show{display:flex}
#pw .in{width:100%;max-width:430px;padding:14px 20px 26px;position:relative}
#pw h1{font-size:25px;line-height:1.2;margin-bottom:12px}
#pw .pw-pied{position:sticky;bottom:0;background:var(--bg);margin:0 -20px;padding:8px 20px 6px;box-shadow:0 -6px 12px -8px #0003;z-index:2}
#pw .pw-pied .ghost{margin-top:4px}
.pw-x{position:absolute;right:14px;top:10px;width:34px;height:34px;border-radius:50%;background:#fff;color:var(--soft);font-size:16px;box-shadow:0 1px 4px #0002;z-index:1}
#pw .motu{margin-right:40px}
.pw-av{background:#fff;border-radius:16px;padding:6px 14px;box-shadow:0 2px 8px #0001}.pw-av div{display:flex;align-items:center;gap:10px;padding:8px 0;font-weight:600;border-bottom:1px solid #f2e9dc}.pw-av div:last-child{border:0}.pw-av span{font-size:20px}.pw-av small{color:var(--soft);font-weight:500}
.pw-frise{display:flex;margin:14px 0 4px;position:relative}.pw-frise:before{content:'';position:absolute;left:8%;right:8%;top:6px;height:3px;background:#f3cfa3}
.pw-frise div{flex:1;text-align:center;position:relative;padding-top:18px;font-size:13px}.pw-frise div:before{content:'';position:absolute;top:0;left:50%;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:var(--accent);border:3px solid var(--bg)}
.pw-frise small{display:block;color:var(--soft)}
.pw-plans{display:flex;gap:8px;margin-top:14px}
.pw-plan{flex:1;position:relative;background:#fff;border:2px solid #e8dccb;border-radius:16px;padding:16px 4px 10px;display:flex;flex-direction:column;align-items:center;gap:2px}
.pw-plan.on{border-color:var(--accent);background:#fff1e1}.pw-plan b{font-size:14px}.pw-plan span{font-weight:800;font-size:13px}.pw-plan small{color:var(--soft);font-size:11px}
.pw-plan em{position:absolute;top:-10px;background:var(--green);color:#fff;font-style:normal;font-weight:800;font-size:11px;border-radius:9px;padding:2px 8px}
.pw-legal{font-size:11.5px;color:var(--soft);text-align:center;margin-top:8px;line-height:1.4}
table.mes{width:100%;border-collapse:collapse;font-size:12.5px;text-align:left}table.mes th,table.mes td{padding:5px 4px;border-bottom:1px solid #eadfce}table.mes th{color:var(--soft);font-weight:700}table.mes tr.bad td{background:#ffe5e0;color:#b3261e;font-weight:700}
/* ---- Mise en page aérée de l'accueil : le contenu se place au milieu de l'espace libre, les choix sont plus grands et plus espacés ---- */
#onb .ob-top{margin-bottom:18px}
#onb .motu{margin:4px 0 0;gap:12px}
#onb .motu img{width:88px!important}
#onb .bulle{font-size:16px;padding:13px 16px}
#onb .ob-body{flex:1;display:flex;flex-direction:column;justify-content:flex-start;padding:0 0 12px}
#onb .ob-body::before{content:'';flex:1 1 0;min-height:20px;max-height:52px}
#onb .ob-body::after{content:'';flex:3 1 0}
#onb h1{text-wrap:balance}
#onb h1{font-size:28px}
#onb .ob-body>p{margin-top:12px;font-size:16px}
#onb .ob-list{gap:12px;margin-top:26px}
#onb .ob-opt{padding:18px 16px;font-size:16px;border-radius:16px}
#onb .chips{gap:10px;margin-top:26px!important}
#onb .chip{padding:11px 15px;font-size:15px}
#onb .ob-amis{margin-top:28px;gap:12px}
#onb .ob-hold-wrap{margin-top:34px}
#onb .sug{padding:14px;margin-bottom:10px}
#onb .ob-first{margin-top:22px}
.ob-autre{display:block;margin:-2px 0 10px auto;font-size:13.5px;font-weight:700;color:var(--blue);padding:4px 2px}
#onb .ob-hero.accueil{width:74%;display:block;margin:0 auto 14px}
.ob-compte{margin-top:20px;display:flex;flex-direction:column;gap:10px}
.ob-compte .big,.ob-compte .ghost{margin-top:0}
.ob-g{width:100%;background:#fff;border:2px solid #e8dccb;border-radius:16px;padding:14px;font-weight:800;font-size:16px;display:flex;align-items:center;justify-content:center;gap:10px;color:var(--ink)}
.ob-a{width:100%;background:#111;border:2px solid #111;border-radius:16px;padding:14px;font-weight:800;font-size:16px;display:flex;align-items:center;justify-content:center;gap:8px;color:#fff}
.ob-al{font-size:20px;line-height:1;margin-top:-3px}
#onb .mini .ob-a{padding:11px;font-size:15px}
.ob-gl{width:26px;height:26px;border-radius:50%;background:#f1ece4;display:grid;place-items:center;font-weight:800;color:#4a6fd6}
.ob-mail{display:flex;flex-direction:column;gap:8px}
.ob-mail input{width:100%;padding:14px;border-radius:14px;border:2px solid var(--accent);font:inherit;font-size:16px;background:#fff}
#onb .serre .ob-hero.accueil{width:58%;margin-bottom:8px}
#onb .mini .ob-hero.accueil{width:34%;margin-bottom:4px}
#onb .mini .ob-compte{margin-top:8px;gap:6px}
#onb .serre .ob-compte{margin-top:12px;gap:8px}
#onb .mini .ob-g,#onb .mini .ob-compte .big{padding:11px;font-size:15px}
#onb .mini .ob-compte .ghost{padding:6px}
/* écran chargé : on resserre pour que tout tienne sans défiler */
#onb .serre .ob-top{margin-bottom:12px}
#onb .serre .motu img{width:72px!important}
#onb .serre .bulle{font-size:15px;padding:11px 14px}
#onb .serre .ob-body{padding:0 0 8px}
#onb .serre .ob-body::before{min-height:12px;max-height:22px}
#onb .serre h1{font-size:25px}
#onb .serre .ob-body>p{margin-top:8px;font-size:15px}
#onb .serre .ob-list{gap:8px;margin-top:14px}
#onb .serre .ob-opt{padding:13px 14px;font-size:15px;border-radius:14px}
#onb .serre .chips{gap:8px;margin-top:16px!important}
#onb .serre .chip{padding:9px 13px;font-size:14px}
#onb .serre .sug{padding:12px;margin-bottom:8px}
#onb .serre .ob-first{margin-top:14px}
#onb .serre .ob-amis{margin-top:18px}
#onb .serre .ob-hold-wrap{margin-top:22px}
/* petit téléphone : encore plus compact */
#onb .mini .ob-top{margin-bottom:6px}
#onb .mini .motu img{width:56px!important}
#onb .mini .bulle{font-size:14px;padding:9px 12px}
#onb .mini .ob-body{padding:0 0 4px}
#onb .mini .ob-body::before{min-height:8px;max-height:10px}
#onb .mini h1{font-size:22px}
#onb .mini .ob-body>p{margin-top:6px;font-size:14px}
#onb .mini .ob-list{gap:6px;margin-top:10px}
#onb .mini .ob-opt{padding:10px 12px;font-size:14.5px}
#onb .mini .chips{gap:6px;margin-top:12px!important}
#onb .mini .chip{padding:7px 11px;font-size:13.5px}
#onb .mini .sug{padding:9px 10px;margin-bottom:6px}
#onb .mini .ob-stage{height:110px}
#onb .mini .ob-foot{padding:10px 0 12px}
@media (prefers-reduced-motion:reduce){.motu img,.bulle,.ob-body.ob-new{animation:none}}
</style>`);

// ---------- Branchements dans l'appli ----------
// menu démo : voir les mesures, revoir l'offre, rejouer l'accueil sans effacer sa partie
(() => { const sheet = document.querySelector('#mDemo .sheet'), reset = $('dReset'); if (!sheet || !reset) return;
  reset.insertAdjacentHTML('beforebegin', `<button class="big" id="dMes" style="background:#2f8f83">📊 Voir les mesures (entonnoir)</button><button class="big" id="dPw" style="background:#c9762b">⭐ Voir l'offre Premium</button><button class="big" id="dOnb" style="background:#6a7fd0">🔁 Rejouer l'accueil avec Motu</button>`);
  const showMes = () => { info(mesReport()); $('mesCopy').onclick = () => { const txt = JSON.stringify(MES.ev); (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('Données copiées')).catch(() => toast('Copie impossible ici')); }; $('mesClear').onclick = () => { if (confirm('Effacer toutes les mesures ?')) { mesClear(); showMes(); } }; };
  $('dMes').onclick = () => { $('mDemo').classList.remove('show'); showMes(); };
  $('dPw').onclick = () => { $('mDemo').classList.remove('show'); paywall('demo'); };
  $('dOnb').onclick = () => { if (!confirm('Rejouer l\'accueil ? Ta partie actuelle sera remplacée à la fin.')) return; $('mDemo').classList.remove('show'); onboarding(true); };
})();
track('app_open', { premiere: S.onb ? 0 : 1, jour: S.day });
// Aperçu d'une île (index.html?apercu=<île>&niv=0..4&deco=1&jour=1) : une partie de démonstration, jamais l'accueil.
// niv = étape des bâtiments (0 chantier … 4), deco = toutes les décorations posées, jour=1 = l'île du premier jour (sinon île complète).
if (APERCU) { const q = new URLSearchParams(location.search), niv = Math.max(0, Math.min(4, +(q.get('niv') || 3))), n = q.get('jours') ? Math.max(0, +q.get('jours') || 0) : [0, 1, 7, 30, 100][niv]; // jours=60 : habitudes réussies 60 jours de suite
  S = blank(); S.onb = true; S.date = jourReel(); S.prenom = ''; S.premium = { plan: 'vie', essai: false, jour: 1 }; S.shells = 9999; S.theme = THEMES[APERCU] ? APERCU : 'tropical'; S.slots = q.get('jour') ? 3 : 10; S.seed = 7;
  const cats = Object.keys(CATS).slice(0, q.get('jour') ? 3 : 10); S.habits = cats.map(c => { const h = newHabit({ name: CATS[c].bat, cat: c, type: 'oui', moment: 'matin' }); h.count = n; if (n) h.done[S.day] = 1; return h; });
  if (q.get('deco')) S.decos = DECOS.filter(d => !d.ile || d.ile === S.theme).map(d => d.id);
  render(); document.body.classList.add('apercu'); }
else if (!S.onb) onboarding();
