// MESURE (maquette) — savoir où les gens bloquent dans l'accueil et devant l'offre.
// Dans la maquette, tout reste sur l'appareil (localStorage) : rien n'est envoyé nulle part.
// Dans la vraie appli, track() enverra les MÊMES noms d'événements à PostHog (parcours) et RevenueCat (achats),
// uniquement si la personne a donné son accord (voir ONBOARDING.md §4).
// Règle : jamais de donnée personnelle dans un événement (pas de nom d'habitude, pas de texte saisi) : seulement des catégories.
const MES_KEY = 'tropiday-mesures', MES_MAX = 4000;
const MES = {
  ev: (() => { try { const v = JSON.parse(localStorage.getItem(MES_KEY)); return Array.isArray(v) ? v.filter(e => e && typeof e === 'object' && e.p && typeof e.p === 'object') : []; } catch (e) { return []; } })(),
  sid: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), // une « visite » = une ouverture de la page
  run: null,                                                           // un « passage » dans l'accueil
  consent: () => { try { return localStorage.getItem('tropiday-accord'); } catch (e) { return null; } },              // 'oui', 'non' ou null (pas encore demandé)
};
function track(name, props) {
  if (MES.consent() === 'non') return; // « Non merci » : plus rien n'est enregistré
  MES.ev.push({ n: name, t: Date.now(), s: MES.sid, r: MES.run, c: MES.consent() === 'oui' ? 1 : 0, p: props || {} });
  if (MES.ev.length > MES_MAX) MES.ev.splice(0, MES.ev.length - MES_MAX);
  try { localStorage.setItem(MES_KEY, JSON.stringify(MES.ev)); } catch (e) { }
  PH.plus();
}

// ---------- Envoi vers PostHog (hébergé en Europe) — 02/12/2026 ----------
// Envoyé SEULEMENT si la personne a dit oui à l'écran « On améliore Tropiday ensemble ? ». Les événements d'avant sa réponse
// (les 2 premiers écrans) restent sur l'appareil et partent au moment du « oui » ; un « non » efface tout, rien ne part.
// Pas de bibliothèque externe : de simples envois, sans cookie, sans capture automatique des clics ni des textes.
// Identifiant = un tirage au hasard gardé sur l'appareil (aucun nom, aucun e-mail). Rien n'est envoyé depuis un PC de test
// (localhost) sauf avec ?ph=1, pour ne pas fausser les chiffres.
const PH_KEY = 'phc_vYuYP4FiqoDwYJgQS4hPqAZyVnUGSRcg9WpgRC5p3d2M'; // clé publique du projet PostHog (commence par phc_) — faite pour être dans l'appli
const PH_HOST = 'https://eu.i.posthog.com';
const PH_VERSION = '2026-12-02';
const PH = (() => {
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  const local = /(^|\.)localhost$|^127\.|^\[::1\]$/.test(location.hostname), force = /[?&]ph=1/.test(location.search);
  const actif = () => !!PH_KEY && (!local || force) && MES.consent() === 'oui';
  let id = ls('tropiday-id'); if (!id) { id = 'anon-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); ls('tropiday-id', id); }
  // D'où vient la personne : enregistré une seule fois, à la toute première ouverture (liens marqués utm_ et site d'arrivée)
  let origine = null; try { origine = JSON.parse(ls('tropiday-origine') || 'null'); } catch (e) { }
  if (!origine) { const q = new URLSearchParams(location.search), o = { premiere_visite: new Date().toISOString().slice(0, 10) };
    for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'ref']) { const v = q.get(k); if (v) o[k] = v.slice(0, 60); }
    let site = ''; try { site = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) { } // le site seulement, jamais l'adresse complète
    o.site_arrivee = site && site !== location.hostname ? site : '(direct)';
    o.source = o.utm_source || o.ref || (o.site_arrivee !== '(direct)' ? o.site_arrivee : 'direct');
    origine = o; ls('tropiday-origine', JSON.stringify(o)); }
  const ua = navigator.userAgent, plateforme = /android/i.test(ua) ? 'android' : /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1) ? 'ios' : 'ordinateur';
  const commun = () => ({ plateforme, langue: (navigator.language || '').slice(0, 5), fuseau: (Intl.DateTimeFormat().resolvedOptions().timeZone || ''), version: PH_VERSION,
    installee: matchMedia('(display-mode: standalone)').matches, source: origine.source, $lib: 'tropiday-maquette' });
  let envoyeJusqua = +(ls('tropiday-ph-envoye') || 0), minuterie = null;
  function lot() { // événements de l'appareil pas encore envoyés
    const ev = MES.ev.filter(e => e.t > envoyeJusqua).slice(0, 200); if (!ev.length) return null;
    const c = commun(), premier = !ls('tropiday-ph-personne');
    const batch = ev.map((e, i) => ({ event: e.n, timestamp: new Date(e.t).toISOString(),
      properties: Object.assign({}, c, e.p, { distinct_id: id, visite: e.s, passage: e.r || undefined },
        i === 0 && premier ? { $set_once: origine, $set: { plateforme, langue: c.langue } } : {}) }));
    return { ev, corps: JSON.stringify({ api_key: PH_KEY, batch }) };
  }
  function envoyer(fin) {
    if (!actif()) return; const l = lot(); if (!l) return; const dernier = l.ev[l.ev.length - 1].t, ok = () => { envoyeJusqua = dernier; ls('tropiday-ph-envoye', String(dernier)); ls('tropiday-ph-personne', '1'); };
    if (fin && navigator.sendBeacon) { if (navigator.sendBeacon(PH_HOST + '/batch/', new Blob([l.corps], { type: 'text/plain' }))) ok(); return; }
    fetch(PH_HOST + '/batch/', { method: 'POST', body: l.corps, headers: { 'Content-Type': 'application/json' }, keepalive: true })
      .then(r => { if (r.ok) { ok(); if (MES.ev.some(e => e.t > envoyeJusqua)) plus(); } }).catch(() => { }); // pas de réseau : on réessaiera plus tard
  }
  function plus() { if (!actif() || minuterie) return; minuterie = setTimeout(() => { minuterie = null; envoyer(false); }, 4000); }
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') envoyer(true); });
  addEventListener('pagehide', () => envoyer(true));
  return { plus, envoyer, origine, id, actif };
})();
const mesClear = () => { MES.ev = []; try { localStorage.removeItem(MES_KEY); } catch (e) { } };
const median = a => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };

// Entonnoir de l'accueil : pour chaque écran, combien de passages l'ont vu, combien l'ont validé, temps médian.
function mesFunnel() {
  const runs = new Map(); // passage -> {vu:Set, fait:Map(écran -> ms), fini, noms}
  for (const e of MES.ev) { if (!e.r) continue; let r = runs.get(e.r); if (!r) runs.set(e.r, r = { vu: new Set(), fait: new Map(), fini: false });
    if (e.n === 'onb_step_view') r.vu.add(e.p.step); if (e.n === 'onb_step_done') r.fait.set(e.p.step, e.p.ms || 0); if (e.n === 'onb_done') r.fini = true; }
  const names = {}; for (const e of MES.ev) if (e.n === 'onb_step_view') names[e.p.step] = e.p.name;
  const steps = Object.keys(names).map(Number).sort((a, b) => a - b), all = [...runs.values()];
  const rows = steps.map(i => { const vu = all.filter(r => r.vu.has(i)).length, fait = all.filter(r => r.fait.has(i)).length; return { i, name: names[i], vu, fait, pass: vu ? fait / vu : 0, ms: median(all.filter(r => r.fait.has(i)).map(r => r.fait.get(i))) }; });
  return { passages: all.length, finis: all.filter(r => r.fini).length, rows };
}
// Offre Premium : par emplacement, combien de vues, d'essais démarrés, de fermetures.
function mesPaywall() {
  const by = {}; for (const e of MES.ev) { if (!/^(paywall_|trial_start|purchase$)/.test(e.n)) continue; const k = e.p.place || '?', o = by[k] || (by[k] = { vues: 0, essais: 0, achats: 0, fermes: 0, ms: [] });
    if (e.n === 'paywall_view') o.vues++; if (e.n === 'trial_start') o.essais++; if (e.n === 'purchase') o.achats++; if (e.n === 'paywall_close') { o.fermes++; o.ms.push(e.p.ms || 0); } }
  return by;
}
const PLACE_NOM = { reglages: 'Réglages', accueil: 'Fin de l\'accueil', habitude_5: '5e habitude', ile_bonus: 'Île bonus', deco: 'Décoration Premium', demo: 'Menu démo' };
function mesReport() {
  const f = mesFunnel(), pw = mesPaywall(), pct = v => Math.round(v * 100) + ' %', sec = ms => (ms / 1000).toFixed(1) + ' s';
  const cnt = n => MES.ev.filter(e => e.n === n).length;
  let h = `<h2>📊 Mesures</h2><p class="note">Enregistrées sur cet appareil seulement. ${MES.ev.length} événements.</p>`;
  h += `<h3 style="margin:14px 0 6px;text-align:left">Entonnoir de l'accueil</h3>`;
  if (!f.passages) h += `<p class="note">Aucun passage dans l'accueil pour l'instant. Utilise « Rejouer l'accueil ».</p>`;
  else {
    h += `<p class="note" style="text-align:left">${f.passages} passage(s), ${f.finis} terminé(s) (${pct(f.finis / f.passages)}). En rouge : un écran qui perd plus de 15 % des gens.</p>`;
    h += `<table class="mes"><tr><th>#</th><th>Écran</th><th>Vus</th><th>Validés</th><th>Passent</th><th>Temps</th></tr>` + f.rows.map(r => `<tr${r.vu && r.pass < .85 ? ' class="bad"' : ''}><td>${r.i + 1}</td><td>${r.name}</td><td>${r.vu}</td><td>${r.fait}</td><td>${r.vu ? pct(r.pass) : '—'}</td><td>${r.fait ? sec(r.ms) : '—'}</td></tr>`).join('') + `</table>`;
  }
  h += `<h3 style="margin:16px 0 6px;text-align:left">Offre Premium</h3>`;
  const ks = Object.keys(pw);
  if (!ks.length) h += `<p class="note">L'offre n'a pas encore été affichée.</p>`;
  else h += `<table class="mes"><tr><th>Emplacement</th><th>Vues</th><th>Essais</th><th>Achats</th><th>Taux</th><th>Temps avant de fermer</th></tr>` + ks.map(k => { const o = pw[k]; return `<tr><td>${PLACE_NOM[k] || k}</td><td>${o.vues}</td><td>${o.essais}</td><td>${o.achats}</td><td>${o.vues ? pct((o.essais + o.achats) / o.vues) : '—'}</td><td>${o.ms.length ? sec(median(o.ms)) : '—'}</td></tr>`; }).join('') + `</table>`;
  h += `<h3 style="margin:16px 0 6px;text-align:left">Usage</h3><table class="mes"><tr><th>Ouvertures</th><th>Habitudes cochées</th><th>Habitudes ajoutées</th><th>Limite gratuite touchée</th></tr><tr><td>${cnt('app_open')}</td><td>${cnt('habit_check')}</td><td>${cnt('habit_add')}</td><td>${cnt('limit_hit')}</td></tr></table>`;
  h += `<p class="note" style="margin-top:12px">Accord de mesure : <b>${MES.consent() === 'oui' ? 'donné' : MES.consent() === 'non' ? 'refusé' : 'pas encore demandé'}</b>. Dans la vraie appli, rien n'est envoyé sans cet accord.</p>`;
  h += `<button class="ghost" id="mesCopy">Copier toutes les données (JSON)</button><button class="ghost" id="mesClear">Effacer les mesures</button>`;
  return h;
}

// Résumé court (quelques lignes de texte) qu'un testeur peut envoyer lui-même : écrans vus, temps, offre, usage. Aucun texte saisi.
function mesResume() {
  const f = mesFunnel(), pw = mesPaywall(), c = n => MES.ev.filter(e => e.n === n).length, der = f.rows.filter(r => r.vu).pop();
  return [
    'accord mesure : ' + (MES.consent() || 'non demandé'),
    'accueil : ' + f.passages + ' passage(s), ' + f.finis + ' terminé(s), dernier écran vu : ' + (der ? (der.i + 1) + ' ' + der.name : '-'),
    'écrans (vus/validés/secondes) : ' + (f.rows.map(r => r.name + ' ' + r.vu + '/' + r.fait + '/' + Math.round(r.ms / 1000)).join(', ') || '-'),
    'offre : ' + (Object.keys(pw).map(k => k + ' vues ' + pw[k].vues + ', essais ' + pw[k].essais + ', achats ' + pw[k].achats + ', fermées ' + pw[k].fermes).join(' ; ') || 'jamais vue'),
    'usage : ouvertures ' + c('app_open') + ', jours revenus ' + c('day_open') + ', cochées ' + c('habit_check') + ', ajoutées ' + c('habit_add') + ', modifiées ' + c('habit_edit') + ', supprimées ' + c('habit_delete') + ', limite gratuite ' + c('limit_hit') + ', boutique ouverte ' + c('shop_open') + ', décorations achetées ' + c('deco_buy'),
  ].join('\n');
}
