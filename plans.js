// Plans d'île dessinés à la main (Tropiday) — partagé par la maquette (window.PLANS_DATA) et l'outil d'aperçu (Node).
// Principe : l'île de départ est une petite colline au centre ; les morceaux de terre forment autour un « sol » plus bas,
// sur des anneaux en ellipse (vue isométrique), et se chevauchent pour donner UNE île soudée.
// Repère : (0,0) = centre du dessus de l'île de départ. x vers la droite, y vers le bas (unités monde).
// Positions : anneau r (1 = collé à la colline, 2 = un cran plus loin, toujours posé après sa voisine de l'anneau 1) et direction d (0 = droite, puis tous les 45° dans le sens des aiguilles d'une montre :
// 1 = avant-droite, 2 = avant, 3 = avant-gauche, 4 = gauche, 5 = arrière-gauche, 6 = arrière, 7 = arrière-droite).
// Chaque plan = l'ordre d'arrivée des 7 morceaux (1 par semaine active). t = sprite de assets/terres, f = miroir.
// Formes symétriques gauche/droite, rondes ou en hauteur : les 11 choisies par l'utilisateur (30/11/2026) parmi 2 séries.
  // L'appli choisit un plan au hasard et peut retourner tout le plan en miroir.
(function () {
  const H = 110;                                  // le sol est plus bas que le dessus de la colline
  const RING = { 1: [395, 215], 2: [650, 345], 3: [0, 480] };  // rayons des anneaux (x, y) ; anneau 3 = seulement devant (d=2) ou derrière (d=6)
  function pos(r, d) { const a = d * Math.PI / 4, [rx, ry] = RING[r]; return [Math.round(Math.cos(a) * rx), Math.round(H + Math.sin(a) * ry)]; }
  const P = (r, d, t, f) => { const [x, y] = pos(r, d); return [t, x, y, f ? 1 : 0, r, d]; };
  const PLANS = [
    { nom: 'Rond', p: [P(1, 1, '05'), P(1, 3, '02', 1), P(1, 2, '02'), P(1, 0, '05', 1), P(1, 4, '02'), P(1, 7, '05', 1), P(1, 5, '02')] },
    { nom: 'Rond ouvert', p: [P(1, 1, '05'), P(1, 3, '02', 1), P(1, 0, '02'), P(1, 4, '05', 1), P(1, 7, '02'), P(1, 5, '05', 1), P(1, 6, '02')] },
    { nom: 'Croissant', p: [P(1, 1, '05'), P(1, 3, '02', 1), P(1, 2, '02'), P(2, 1, '05', 1), P(2, 3, '02'), P(1, 0, '05', 1), P(1, 4, '02')] },
    { nom: 'Arche', p: [P(1, 0, '05'), P(1, 4, '02', 1), P(1, 7, '02'), P(1, 5, '05', 1), P(1, 6, '02'), P(2, 7, '05', 1), P(2, 5, '02')] },
    { nom: 'Croissant large', p: [P(1, 1, '05'), P(1, 3, '02', 1), P(2, 1, '02'), P(2, 3, '05', 1), P(1, 2, '02'), P(1, 0, '05', 1), P(1, 4, '02')] },
    { nom: 'Rond avant', p: [P(1, 2, '05'), P(1, 1, '02', 1), P(1, 3, '02'), P(1, 0, '05', 1), P(1, 4, '02'), P(1, 5, '05', 1), P(1, 7, '02')] },
    { nom: 'Goutte', p: [P(1, 2, '05'), P(1, 1, '02', 1), P(1, 3, '02'), P(2, 2, '05', 1), P(2, 1.5, '02'), P(2, 2.5, '05', 1), P(3, 2, '02')] },
    { nom: 'Losange', p: [P(1, 2, '05'), P(1, 6, '02', 1), P(1, 1, '02'), P(1, 3, '05', 1), P(1, 5, '02'), P(1, 7, '05', 1), P(2, 2, '02')] },
    { nom: 'Poire', p: [P(1, 1, '05'), P(1, 3, '02', 1), P(1, 2, '02'), P(2, 1.5, '05', 1), P(2, 2.5, '02'), P(2, 2, '05', 1), P(1, 6, '02')] },
    { nom: 'Ovale haut', p: [P(1, 1, '05'), P(1, 3, '02', 1), P(1, 5, '02'), P(1, 7, '05', 1), P(2, 2, '02'), P(2, 6, '05', 1), P(1, 2, '02')] },
    { nom: 'Grand losange', p: [P(1, 1, '05'), P(1, 3, '02', 1), P(1, 2, '02'), P(2, 2, '05', 1), P(1, 5, '02'), P(1, 7, '05', 1), P(2, 6, '02')] },
  ];
  // géométrie des sprites : taille et centre du dessus (fraction), mesurés avec outils/mesure.js
  const SPR = {
    '02': { w: 404, h: 290, cx: .49, cy: .31 }, '03': { w: 399, h: 284, cx: .52, cy: .36 },
    '04': { w: 452, h: 291, cx: .48, cy: .3 }, '05': { w: 404, h: 267, cx: .5, cy: .28 }, '01': { w: 217, h: 202, cx: .47, cy: .3 },
  };
  // la colline est dessinée après les morceaux de l'arrière ET des côtés (d = 0 et 4), avant ceux de l'avant :
  // un morceau de côté passe sous le bord de la terrasse, au lieu de couvrir la falaise avec son rebord (01/12/2026)
  const START_Z = H * 1.05;
  const out = { PLANS, SPR, H, RING, START_Z, pos };
  if (typeof module !== 'undefined') module.exports = out; else window.PLANS_DATA = out;
})();
