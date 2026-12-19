// ============================================================
// LE SON DU MUSÉE — La Gnaque
//
// Les fichiers vont dans sons/musee/ (en .mp3). Tant qu'un fichier n'existe pas,
// son son est simplement muet : rien ne casse.
//
// Les navigateurs interdisent le son avant le premier geste du visiteur :
// tout démarre au premier clic (ou à la première touche du clavier).
//
// musee.js appelle :  Son.lieu("salle-hall")  à chaque lieu (choisit l'ambiance)
//                     Son.marcher()            quand on change de lieu (les pas)
//                     Son.jouer("ouvrir")      quand une fenêtre s'ouvre, etc.
//                     Son.baisser(true/false)  pendant une vidéo
// ============================================================

const DOSSIER_SONS = "../sons/musee/";

// --- L'ambiance : une boucle par lieu (par nom de scène), sinon celle par défaut ---
const AMBIANCES = {
  "salle-hall": "ambiance-hall.mp3",
  defaut: "ambiance-hall.mp3"          // les salles des membres, en attendant les leurs
};
const VOLUME_AMBIANCE = 0.35;          // de 0 (rien) à 1 (plein pot)
const FONDU_AMBIANCE = 1.5;            // secondes pour passer d'une ambiance à l'autre

// --- Les bruits courts. Plusieurs fichiers = un au hasard à chaque fois ---
const BRUITS = {
  clic:   { fichiers: ["clic-1.mp3", "clic-2.mp3"], volume: 0.6 },   // clic sur une zone, un lien, un bouton
  ouvrir: { fichiers: ["ouvrir.mp3"], volume: 0.5 },   // une fenêtre s'ouvre (le bouton de la porte de Myst)
  fermer: { fichiers: ["fermer.mp3"], volume: 0.5 },   // une fenêtre se ferme
  lecteur: { fichiers: ["lecteur-cd.mp3"], volume: 0.7 } // le lecteur de CD-ROM qui démarre (après l'intro)
};

// --- La marche entre deux lieux : les pas sont tirés au hasard (jamais deux fois
//     le même de suite), avec un tout petit peu de variation de hauteur et de volume
//     pour que ça ne sonne pas comme une boucle ---
const PAS = ["pas-1.mp3", "pas-2.mp3", "pas-3.mp3", "pas-4.mp3", "pas-5.mp3"];
const MARCHE = {
  nombre: 4,             // combien de pas par trajet
  intervalle: 0.42,      // secondes entre deux pas (0.5 = marche lente, 0.35 = pressée)
  volume: 0.55,
  variationHauteur: 0.05,   // ± 5 % : le pas sonne un poil plus grave ou aigu
  variationVolume: 0.2,     // ± 20 %
  dernierPlusDoux: true     // le dernier pas plus faible : on « s'arrête »
};

// --- La porte, avec la marche : la porte d'abord (dans le noir), puis les pas.
//     On ENTRE quand on va plus loin dans le musée (hall → salle → œuvre, ou d'une salle
//     à une autre) : la porte s'ouvre. On SORT quand on revient en arrière (œuvre → salle
//     → hall) : la porte se ferme derrière nous.
//     Plusieurs fichiers = un au hasard ; [] = pas de porte dans ce sens-là ---
const PORTE = {
  entrer: ["porte-ouvrir.mp3"],
  sortir: ["porte-fermer.mp3"],
  volume: 0.5,
  attenteAvantPas: 0.6,  // secondes entre le début de la porte et le premier pas
  noir: 1.2              // secondes où l'écran reste noir pendant la porte
                         // (seulement si le son est activé ; 0 = le fondu normal)
};

// --- Les détails surnaturels : de temps en temps, très bas, à gauche ou à droite ---
const SURNATUREL = {
  fichiers: ["surnaturel-1.mp3", "surnaturel-2.mp3"],   // 1 = grenouilles, 2 = créature
  volume: 0.25,
  attenteMin: 30,        // secondes, au moins
  attenteMax: 90         // secondes, au plus
};

// ============================================================
// La mécanique (pas besoin d'y toucher pour régler les sons)
// ============================================================
const Son = (() => {
  let ctx = null;            // le "moteur" audio du navigateur, créé au premier geste
  let general = null;        // volume général (coupé / activé)
  let busAmbiance = null;    // volume de l'ambiance (baissé pendant une vidéo)
  let actif = true;          // le visiteur a-t-il laissé le son ?
  let baisse = false;        // une vidéo joue
  let ambianceVoulue = null; // le fichier d'ambiance du lieu actuel
  let ambianceEnCours = null; // { fichier, source, gain }
  let minuteurSurnaturel = null;
  const tampons = {};        // fichier → son décodé (ou null s'il manque)

  try { actif = localStorage.getItem("musee-son") !== "coupe"; } catch (e) {}

  // charge un fichier une seule fois ; null s'il n'existe pas
  function charger(fichier) {
    if (!(fichier in tampons)) {
      tampons[fichier] = fetch(DOSSIER_SONS + fichier)
        .then(r => r.ok ? r.arrayBuffer() : Promise.reject())
        .then(d => ctx.decodeAudioData(d))
        .catch(() => null);
    }
    return tampons[fichier];
  }

  // le début et la fin d'un son, sans le silence que le .mp3 ajoute autour
  // (sinon la boucle d'ambiance fait un petit « trou » à chaque tour)
  function bornes(tampon) {
    const d = tampon.getChannelData(0), seuil = 0.001;
    let debut = 0, fin = d.length - 1;
    while (debut < fin && Math.abs(d[debut]) < seuil) debut++;
    while (fin > debut && Math.abs(d[fin]) < seuil) fin--;
    return [debut / tampon.sampleRate, fin / tampon.sampleRate];
  }

  // joue un son décodé ; quand = dans combien de secondes
  function lancer(tampon, { volume = 1, hauteur = 1, gauche = 0, quand = 0, sortie = general } = {}) {
    const source = ctx.createBufferSource();
    source.buffer = tampon;
    source.playbackRate.value = hauteur;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    let noeud = source.connect(gain);
    if (gauche && ctx.createStereoPanner) {
      const pan = ctx.createStereoPanner();
      pan.pan.value = gauche;
      noeud = noeud.connect(pan);
    }
    noeud.connect(sortie);
    source.start(ctx.currentTime + quand);
    return { source, gain };
  }

  const auHasard = liste => liste[Math.floor(Math.random() * liste.length)];
  const varier = ecart => 1 + (Math.random() * 2 - 1) * ecart;

  // ---------- Le premier geste : on allume le moteur ----------
  function demarrer() {
    if (ctx) { if (ctx.state === "suspended" && actif) ctx.resume(); return; }
    const Moteur = window.AudioContext || window.webkitAudioContext;
    if (!Moteur) return;               // très vieux navigateur : pas de son, tant pis
    ctx = new Moteur();
    general = ctx.createGain();
    general.gain.value = actif ? 1 : 0;
    general.connect(ctx.destination);
    busAmbiance = ctx.createGain();
    busAmbiance.connect(general);
    // on prépare tout de suite les bruits courts, pour qu'ils partent sans délai
    [...Object.values(BRUITS).flatMap(b => b.fichiers), ...PAS].forEach(charger);
    changerAmbiance();
    programmerSurnaturel();
  }
  ["pointerdown", "keydown", "touchstart"].forEach(t =>
    addEventListener(t, demarrer, { capture: true, passive: true }));

  // ---------- L'ambiance ----------
  async function changerAmbiance() {
    if (!ctx || !ambianceVoulue || ambianceEnCours?.fichier === ambianceVoulue) return;
    const fichier = ambianceVoulue;
    const tampon = await charger(fichier);
    if (fichier !== ambianceVoulue) return;      // on a changé de lieu entre-temps
    const t = ctx.currentTime;
    // l'ancienne s'efface
    if (ambianceEnCours) {
      const { source, gain } = ambianceEnCours;
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(0, t + FONDU_AMBIANCE);
      source.stop(t + FONDU_AMBIANCE + 0.1);
      ambianceEnCours = null;
    }
    if (!tampon) return;
    // la nouvelle arrive, en boucle
    const n = lancer(tampon, { volume: 0, sortie: busAmbiance });
    const [debut, fin] = bornes(tampon);
    n.source.loop = true;
    n.source.loopStart = debut;
    n.source.loopEnd = fin;
    n.gain.gain.setValueAtTime(0, t);
    n.gain.gain.linearRampToValueAtTime(VOLUME_AMBIANCE, t + FONDU_AMBIANCE);
    ambianceEnCours = { fichier, ...n };
  }

  // ---------- Les détails surnaturels ----------
  function programmerSurnaturel() {
    clearTimeout(minuteurSurnaturel);
    const attente = SURNATUREL.attenteMin + Math.random() * (SURNATUREL.attenteMax - SURNATUREL.attenteMin);
    minuteurSurnaturel = setTimeout(async () => {
      if (actif && !baisse && !document.hidden) {
        const tampon = await charger(auHasard(SURNATUREL.fichiers));
        if (tampon) lancer(tampon, { volume: SURNATUREL.volume * varier(0.2),
                                     gauche: (Math.random() * 2 - 1) * 0.8 });
      }
      programmerSurnaturel();
    }, attente * 1000);
  }

  // ---------- Ce que musee.js utilise ----------
  async function jouer(nom) {
    const b = BRUITS[nom];
    if (!ctx || !actif || !b) return;
    const tampon = await charger(auHasard(b.fichiers));
    if (tampon) lancer(tampon, { volume: b.volume * varier(0.1), hauteur: varier(0.03) });
  }

  // sens : "entrer" (la porte s'ouvre) ou "sortir" (elle se ferme), voir PORTE
  const portesDu = sens => PORTE[sens] || [];
  async function marcher(sens = "entrer") {
    if (!ctx || !actif) return;
    const liste = portesDu(sens);
    const [tampons, porte] = await Promise.all([
      Promise.all(PAS.map(charger)).then(l => l.filter(Boolean)),
      liste.length ? charger(auHasard(liste)) : null
    ]);
    if (porte) lancer(porte, { volume: PORTE.volume * varier(0.1), hauteur: varier(0.03) });
    const decalagePas = porte ? PORTE.attenteAvantPas : 0;
    if (!tampons.length) return;
    let precedent = null;
    for (let i = 0; i < MARCHE.nombre; i++) {
      // un pas au hasard, mais jamais le même que le précédent (s'il y en a plusieurs)
      let pas;
      do pas = auHasard(tampons); while (tampons.length > 1 && pas === precedent);
      precedent = pas;
      const dernier = i === MARCHE.nombre - 1;
      lancer(pas, {
        volume: MARCHE.volume * varier(MARCHE.variationVolume) * (dernier && MARCHE.dernierPlusDoux ? 0.6 : 1),
        hauteur: varier(MARCHE.variationHauteur),
        // un rythme pas tout à fait régulier, comme un vrai pas
        quand: decalagePas + i * MARCHE.intervalle + (i ? (Math.random() * 2 - 1) * 0.04 : 0)
      });
    }
  }

  // combien de temps musee.js garde l'écran noir entre deux lieux (en secondes)
  function noir(sens = "entrer") {
    return ctx && actif && portesDu(sens).length ? PORTE.noir : 0;
  }

  function lieu(nomScene) {
    ambianceVoulue = AMBIANCES[nomScene] || AMBIANCES.defaut;
    changerAmbiance();
  }

  // pendant une vidéo : l'ambiance s'efface, puis revient
  function baisser(oui) {
    baisse = oui;
    if (!ctx) return;
    const t = ctx.currentTime;
    busAmbiance.gain.setValueAtTime(busAmbiance.gain.value, t);
    busAmbiance.gain.linearRampToValueAtTime(oui ? 0 : 1, t + (oui ? 0.6 : 2));
  }

  // l'entrée « Son : oui / non » du menu des fenêtres (MENU dans musee.js)
  function basculer() {
    actif = !actif;
    try { localStorage.setItem("musee-son", actif ? "oui" : "coupe"); } catch (e) {}
    demarrer();
    if (ctx) {
      const t = ctx.currentTime;
      general.gain.setValueAtTime(general.gain.value, t);
      general.gain.linearRampToValueAtTime(actif ? 1 : 0, t + 0.3);
    }
  }
  const etiquette = () => actif ? "Son : oui" : "Son : non";

  // onglet caché : silence ; de retour : ça reprend
  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend(); else if (actif) ctx.resume();
  });

  // un clic sur une zone, un lien ou un bouton du musée = le bruit de clic
  document.addEventListener("click", e => {
    if (e.target.closest(".zone-bouton, .fenetre a, .fenetre button:not(.fermer), .fenetre select, .barre a")) jouer("clic");
  });

  // juste après l'intro : on vient de cliquer sur le site, la plupart des navigateurs
  // (Chrome, Edge) laissent donc le son démarrer sans attendre un nouveau geste.
  // Ailleurs (Safari, Firefox) le moteur reste suspendu : silence, rien ne casse.
  function essayerSansGeste() { demarrer(); }

  return { lieu, marcher, noir, jouer, baisser, basculer, etiquette, essayerSansGeste };
})();
