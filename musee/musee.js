// ============================================================
// LE MUSÉE — La Gnaque
// Utilise : donnees.js (chargerMembres, echapper, slug, urlYoutube),
// data/membres.json et data/projets.json (les membres et les œuvres, gérés dans /admin).
//
// Les adresses :
//   musee/                        → l'accueil
//   musee/#garl               → la salle de Garl
//   musee/#garl/night-fever   → la salle de Garl, la télé allumée sur NIGHT FEVER
//   (depuis le 8 décembre, plus de salle d'œuvre : on zappe sur la télé de la salle)
//
// Chaque lieu a un nom de scène, qui sert pour SON rendu et SES zones :
//   accueil  → images/musee/salles/salle-hall.webp    + data/musee/zones-salle-hall.json
//   Garl     → images/musee/salles/salle-garl.png    + data/musee/zones-salle-garl.json
// Tant qu'un rendu n'existe pas, on affiche la salle modèle et ses zones.
// ============================================================

// ---------- Réglages ----------
const DOSSIER_RENDUS = "../images/musee/salles/";
const DOSSIER_ZONES = "../data/musee/";
const RENDU_MODELE = "salle-modele-sans-pupitre.webp";   // la salle sans pupitre : la borne est un calque
// La borne (photo détourée, fichier de travail travail/photoshop/salle-modele-borne.psd),
// en 2880 × 1080 comme la salle modèle : posée sur toutes les salles qui utilisent ce modèle.
const CALQUES_MODELE = [
  { fichier: "../images/musee/hall/salle-modele-borne.png", zone: "Pupitre" }
];
const ZONES_MODELE = "salle-modele";
// La salle d'un membre (tant qu'elle n'a pas son rendu) : la salle modèle sans écran au mur,
// avec la Komet (photo détourée, travail/photoshop/salle-modele-tele.psd, 2880 × 1080).
// L'écran de la télé est vide dans le PNG : l'image du projet (zone Ecran) passe dessous.
// Zone Tele = toute la Komet (clic + halo), zone Telecommande = la télécommande posée
// à côté. Zones écrites à la main d'après le PNG (data/musee/zones-salle-modele-tele.json).
// (La borne, qui était ici, part dans le hall : un clic dessus ouvrira le plan.)
const MODELE_MEMBRE = {
  rendu: "salle-modele-sans-ecran.webp",
  calques: [{ fichier: "../images/musee/hall/salle-modele-tele.webp", zone: "Tele" }],
  zones: "salle-modele-tele"
};
const TITRE_OEUVRE_ACCUEIL = "LA GNAQUE";      // l'image sur l'écran de l'accueil, s'il y en a un
const TEXTE_PRESENTATION = `
  <p>Créé en 2025 à Toulouse, La Gnaque est un collectif de créatifs ouvert
  à toute catégorie d'art.</p>
  <p>Cette richesse de diversité apporte à chaque membre l'occasion de
  collaborer avec les autres.</p>`;
// Le contact du collectif, dans la fenêtre « Qui sommes-nous ? » (clic sur la cabine).
// Laisser "" tant qu'il n'y en a pas : la ligne ne s'affiche pas.
// Attention : ce qui est écrit ici sera visible par tout le monde (site et GitHub).
const CONTACT_MAIL = "contact@lagnaque.fr";   // redirigé par Cloudflare Email Routing
const CONTACT_INSTAGRAM = "https://www.instagram.com/la_gnaque/";   // ex. "https://www.instagram.com/lagnaque/"
// Le plan du musée (plan d'évacuation, fichier de travail travail/photoshop/plan.psd, toile 1600 × 1400).
// Les salles sont une grille de 3 colonnes × 3 rangées : chaque salle = [colonne, rangée],
// en partant de 0 en haut à gauche. Une salle listée ici est cliquable sur le plan, et la
// gommette « Vous êtes ici » s'y pose (sous le nom). Nouveau membre : ajouter son slug
// sur une case « ? » (et écrire son nom sur le plan dans plan.psd).
const PLAN_IMAGE = "../images/musee/plan/plan.png";
const PLAN_GRILLE = { colonnes: [0, 533, 1067, 1600], rangees: [0, 400, 800, 1200], hauteur: 1400 };
const PLAN_SALLES = {
  "accueil":         [1, 1],
  "garl":            [0, 0],
  "niemar":          [1, 0],
  "vieille-branche": [2, 0]
};
// La boutique (clic sur le portant de l'accueil) : les t-shirts sont dans data/boutique.json,
// le même fichier que la page boutique.html du site classique (on écrit une fois, ça va partout).
// Photos dans images/musee/boutique/ (carrées de préférence, ~1000 × 1000, en .jpg).
// Dans le fichier : "ouverte" (false = « BIENTÔT ! », les t-shirts restent prêts, cachés ;
// true = on les montre) et "tshirts", une liste où chaque t-shirt a :
//   nom     : le nom du t-shirt
//   photos  : une ou plusieurs photos (la première sert de vignette)
//   couleurs: (à la place de photos) les versions du t-shirt, chacune avec ses photos :
//             { nom, fond, encre, photos } ; fond = couleur du t-shirt, encre = celle de
//             l'impression (pour la pastille). La première est montrée d'abord.
//   prix    : ex. "20 €" ; laissé vide = « Prix sur demande »
//   tailles : les tailles proposées ; [] = taille unique
//   texte   : quelques mots (couleur, matière, impression…)
//   nouveau : true = « NOUVEAU ! » qui clignote sur sa photo (le dernier sorti)
// « Commander » ouvre un mail tout prêt vers CONTACT_MAIL : pas de paiement sur le site.
// Plus aucun t-shirt dans la liste = la fenêtre affiche BOUTIQUE_VIDE.
const DOSSIER_BOUTIQUE = "../images/musee/boutique/";
const BOUTIQUE = [];           // rempli au démarrage par data/boutique.json
let BOUTIQUE_OUVERTE = false;  // idem ("ouverte" du fichier)
const BOUTIQUE_VIDE = "Bientôt ici : les t-shirts du collectif.";

// Les calques de l'accueil : des photos détourées, en 1920 × 1080 comme le rendu,
// chacune déjà à sa place (fichiers de travail dans travail/photoshop/hall.psd et travail/sources/hall/).
// zone = la zone cliquable qui va avec : au survol de la zone, le calque brille.
const DOSSIER_HALL = "../images/musee/hall/";
const CALQUES_HALL = [
  // les tableaux d'abord : ils sont au fond, derrière le portant et la cabine
  { fichier: "salle-hall-tableau-1.png", zone: "Tableau1" },
  { fichier: "salle-hall-tableau-2.png", zone: "Tableau2" },
  { fichier: "salle-hall-tableau-3.png", zone: "Tableau3" },
  { fichier: "salle-hall-portant.webp", zone: "Boutique" },
  { fichier: "salle-hall-cabine.webp",  zone: "Accueil" }
];
// Les tableaux du hall (montage : travail/photoshop/hall-tableaux.psd, crédits :
// travail/sources/tableaux/credits.txt). Au clic, le tableau en grand avec son cartel.
// zone = la zone de zones-salle-hall.json ; image = images/musee/tableaux/<image>
// false = les tableaux restent du décor (ni halo, ni clic) ; true = clic → le tableau en grand
const TABLEAUX_CLIQUABLES = false;
const TABLEAUX_HALL = {
  Tableau1: {
    titre: "Le sabbat",
    image: "el-aquelarre.jpg",
    cartel: "El aquelarre. Francisco de Goya, 1797-1798. Museo Lázaro Galdiano, Madrid.",
    texte: `Les sorcières entourent le grand bouc, sous un croissant de lune, et lui offrent
            des enfants. Goya ne croyait pas aux sorcières : il peint la superstition
            pour s'en moquer.`
  },
  Tableau2: {
    titre: "La lampe du diable",
    image: "la-lampe-du-diable.jpg",
    cartel: "El hechizado por fuerza. Francisco de Goya, 1798. National Gallery, Londres.",
    texte: `Une scène de théâtre : un prêtre peureux, persuadé qu'on l'a ensorcelé, croit
            qu'il mourra si sa lampe s'éteint. Terrifié, il y verse de l'huile pendant
            que le diable la lui tend.`
  },
  Tableau3: {
    titre: "L'Île des morts",
    image: "l-ile-des-morts.jpg",
    cartel: "Die Toteninsel. Arnold Böcklin, 1883, troisième des cinq versions. Alte Nationalgalerie, Berlin.",
    texte: `Une barque mène une silhouette en blanc vers une île de rochers et de cyprès.
            Le tableau a été reproduit à l'époque dans d'innombrables salons.`
  }
};

// au téléphone, l'accueil s'ouvre calé sur la cabine (% de la largeur du rendu)
const CADRAGE_HALL = 90;

// Zones de secours, si aucun fichier zones-*.json ne se charge.
// ---------- Le grain "à l'ancienne" ----------
// FORCE : 0 = pas de grain, 0.08 = à peine, 0.15 = net, 0.3 = beaucoup.
// TAILLE : taille d'un grain en pixels (1 = très fin, 2 = plus "vidéo").
// IMAGES_PAR_SECONDE : vitesse du fourmillement (8 à 12 fait "pellicule", 24 fait "neige").
// Pour essayer sans toucher au fichier : ajouter ?grain=0.2 à l'adresse (ex. musee/?grain=0.2).
const GRAIN_FORCE = 0;      // essayé le 21 novembre (0.12 puis 0.05) : on préfère sans
const GRAIN_TAILLE = 2;
const GRAIN_IMAGES_PAR_SECONDE = 10;

const ZONES_SECOURS = {
  Ecran:   { gauche: 44.58, haut: 38.25, largeur: 10.85, hauteur: 16.27 },
  Pupitre: { gauche: 46.12, haut: 61.33, largeur: 7.76,  hauteur: 35.95 }
};

// ---------- Les visuels de la fenêtre ----------
// Tes images dans images/musee/interface/ : tuile.png (fond de la colonne), puce.png (devant
// les liens de la colonne), fermer.png (bouton Fermer). Chacune qui existe ajoute une classe
// sur <html> (avec-tuile, avec-puce, avec-fermer) et musee.css l'utilise ; sinon on garde
// l'aspect provisoire. Il suffit donc de déposer le fichier, rien d'autre à changer.
// (DOSSIER_INTERFACE est défini plus bas, avec les titres ; ici on l'écrit en entier)
["tuile", "puce", "fermer"].forEach(nom => {
  const img = new Image();
  img.onload = () => document.documentElement.classList.add("avec-" + nom);
  img.src = "../images/musee/interface/" + nom + ".png";
});

// ---------- Les données ----------
// membres : { garl: { id: "membre1", nom, role, photo, ..., slug: "garl", numero: 1 }, ... }
// rempli au démarrage depuis data/membres.json (l'ordre du fichier donne le numéro de salle)
const membresParSlug = {};
function rangerMembres(membres) {
  Object.values(membres).forEach((m, i) => {
    membresParSlug[slug(m.nom)] = { ...m, slug: slug(m.nom), numero: i + 1 };
  });
}
const membreParId = id => Object.values(membresParSlug).find(m => m.id === id);

let oeuvres = [];   // [{ slug, titre, image, video, equipe: { membre1: "rôle" }, ... }]

const dateDe = o => String(o.dateTri || o.date || "");
const oeuvresDe = m => oeuvres
  .filter(o => o.equipe[m.id])
  .sort((a, b) => dateDe(b).localeCompare(dateDe(a)));    // la plus récente d'abord
const typeDe = o => o.disciplines.join(", ");

// "3:24" → 204 secondes ; "1:02:30" → 3750 ; vide ou illisible → null
function secondes(duree) {
  const parties = String(duree || "").trim().split(":").map(Number);
  if (!duree || parties.some(isNaN)) return null;
  return parties.reduce((total, n) => total * 60 + n, 0);
}
const nn = n => String(n).padStart(2, "0");

const $ = id => document.getElementById(id);
const scene = $("scene");
const imageScene = $("image-scene");

// ============================================================
// 1. Le rendu et les zones d'un lieu
// ============================================================

// affiche le rendu de la scène ; s'il n'existe pas encore, la salle modèle.
// Renvoie true si c'est bien le rendu propre à la scène.
function afficherRendu(nomScene, renduModele = RENDU_MODELE) {
  return new Promise(resolve => {
    let propre = true;
    imageScene.onload = () => {
      scene.style.setProperty("--ratio", imageScene.naturalWidth / imageScene.naturalHeight);
      scene.classList.toggle("hall", propre && nomScene === "salle-hall");   // fenêtre étroite : musee.css
      resolve(propre);
    };
    imageScene.onerror = () => {
      imageScene.onerror = null;
      propre = false;
      imageScene.src = DOSSIER_RENDUS + renduModele;
    };
    imageScene.src = DOSSIER_RENDUS + nomScene + ".webp";
  });
}

// pose les calques du lieu sur le rendu ; attend qu'ils soient chargés (au plus 3 s),
// pour qu'ils apparaissent en même temps que la salle. Un fichier absent est ignoré.
function afficherCalques(calques) {
  const conteneur = $("calques");
  conteneur.innerHTML = "";
  return Promise.race([
    Promise.all(calques.map(c => new Promise(resolve => {
      // le halo (une copie filtrée, cachée sous le calque, qui s'allume au survol)
      if (c.zone) {
        const halo = new Image();
        halo.alt = "";
        halo.className = "halo";
        halo.dataset.zone = c.zone;
        halo.onerror = () => halo.remove();
        halo.src = c.fichier;
        conteneur.append(halo);
      }
      const img = new Image();
      img.alt = "";
      img.onload = () => resolve();
      img.onerror = () => { img.remove(); resolve(); };
      img.src = c.fichier;
      conteneur.append(img);
    }))),
    new Promise(r => setTimeout(r, 3000))
  ]);
}

// au survol d'une zone (souris ou clavier), son calque brille légèrement (classe "brille")
// (au doigt : rien, un faux survol avalerait le premier appui)
const vraieSouris = matchMedia("(hover: hover) and (pointer: fine)");
function brillerCalque(e, allume) {
  if (e.type.startsWith("mouse") && !vraieSouris.matches) return;
  const zone = e.target.closest?.(".zone");
  if (!zone || (e.relatedTarget && zone.contains(e.relatedTarget))) return;
  const type = [...zone.classList].find(c => c.startsWith("zone-")).slice(5);
  document.querySelectorAll("#calques img.halo").forEach(img => {
    if (img.dataset.zone?.toLowerCase() === type) img.classList.toggle("brille", allume);
  });
}
$("zones").addEventListener("mouseover", e => brillerCalque(e, true));
$("zones").addEventListener("mouseout", e => brillerCalque(e, false));
$("zones").addEventListener("focusin", e => brillerCalque(e, true));
$("zones").addEventListener("focusout", e => brillerCalque(e, false));

// charge le premier fichier de zones qui existe parmi les noms donnés
const cacheZones = {};
async function chargerZones(noms) {
  for (const nom of noms) {
    if (!(nom in cacheZones)) {
      cacheZones[nom] = await fetch(`${DOSSIER_ZONES}zones-${nom}.json`, { cache: "no-cache" })
        .then(r => r.ok ? r.json() : null)
        .then(d => d && d.zones)
        .catch(() => null);
    }
    if (cacheZones[nom]) return cacheZones[nom];
  }
  return ZONES_SECOURS;
}

// "Plan.001" → "Plan"
const typeZone = nom => nom.replace(/\.\d+$/, "");

// crée les zones cliquables : seulement celles pour lesquelles le lieu a une action.
//   actions    : { Ecran: { etiquette, oeuvre, faire }, Pupitre: { etiquette, faire }, ... }
function construireZones(zones, actions) {
  const conteneur = $("zones");
  conteneur.innerHTML = "";
  Object.entries(zones).forEach(([nom, z]) => {
    const type = typeZone(nom);
    const a = actions[type];
    if (!a || (type === "Ecran" && !a.oeuvre && !a.tele)) return;

    const div = document.createElement("div");
    div.className = "zone zone-" + type.toLowerCase();
    div.style.left = z.gauche + "%";
    div.style.top = z.haut + "%";
    div.style.width = z.largeur + "%";
    div.style.height = z.hauteur + "%";

    // l'écran de la Komet : il ne porte que l'image (c'est la télé entière qu'on clique),
    // et il reste éteint tant qu'on n'a pas pris la télécommande (voir « La télé »)
    if (type === "Ecran" && a.tele) {
      div.classList.add("ecran", "tele-ecran", "eteinte");
      div.id = "tele-ecran";
      div.innerHTML = `<div class="tele-image"><img alt=""></div>
        <canvas class="tele-neige" width="160" height="120"></canvas>
        <div class="ecran-lignes"></div><canvas class="tele-verre"></canvas>
        <span class="tele-osd" aria-hidden="true"></span>`;
      conteneur.append(div);
      ombreDuCadre(div.querySelector(".tele-verre"), z, MODELE_MEMBRE.calques[0].fichier);
      return;
    }
    if (type === "Ecran") {
      div.classList.add("ecran");
      const img = document.createElement("img");
      img.alt = "";
      img.onload = () => img.classList.add("prete");
      img.src = "../" + (a.oeuvre.imageEcran || a.oeuvre.image);
      div.append(img, Object.assign(document.createElement("div"), { className: "ecran-lignes" }));
    }
    const bouton = document.createElement("button");
    bouton.className = "zone-bouton";
    bouton.setAttribute("aria-label", a.oeuvre ? `${a.etiquette} : ${a.oeuvre.titre}` : a.etiquette);
    bouton.innerHTML = a.muette ? "" : `<span class="etiquette">${echapper(a.etiquette)}</span>`;
    bouton.addEventListener("click", a.faire);
    div.append(bouton);

    conteneur.append(div);
  });
}

// ------------------------------------------------------------
// Glisser du doigt : sur un téléphone tenu droit, le rendu dépasse largement
// de l'écran. On le fait défiler à gauche et à droite pour regarder autour.
// (souris : rien ne change ; clavier : la zone qui reçoit le focus est ramenée à l'écran)
// ------------------------------------------------------------
// Téléphone tenu droit (24 décembre) : la salle entière dans un petit écran en haut, les commandes
// dessous (musee.css, « Téléphone tenu droit »). La même condition que dans musee.css.
const telDroit = matchMedia("(max-width: 700px) and (orientation: portrait)");
// téléphone droit ou couché (la même condition que « les projets à la place de la télécommande »)
const telephone = matchMedia("(max-width: 700px) and (orientation: portrait), (max-height: 450px) and (orientation: landscape)");
let lieuActuel = null;
// place la salle : sur le petit écran, zoomée sur le sujet du lieu (loupe : zoom, et le point
// à centrer en % du rendu) ; ailleurs, comme avant, calée sur son point d'intérêt (cadrage)
function cadrer() {
  const l = lieuActuel, loupe = telDroit.matches && l?.loupe;
  scene.style.setProperty("--zoom", loupe ? loupe.zoom : 1);
  const cache = Math.max(0, (scene.offsetHeight - innerWidth * 9 / 16) / 2);
  const monte = loupe ? (50 - loupe.y) / 100 * scene.offsetHeight : 0;
  scene.style.setProperty("--monte", Math.min(cache, Math.max(-cache, monte)) + "px");
  const tactile = matchMedia("(pointer: coarse)").matches;
  const x = loupe ? loupe.x : tactile && l?.cadrage;
  poserDecalage(x ? (50 - x) / 100 * scene.offsetWidth : 0);
  montrerIndiceGlisser();
}
telDroit.addEventListener("change", cadrer);

let decalage = 0;
let aDejaGlisse = false;
const decalageMax = () => Math.max(0, (scene.offsetWidth - innerWidth) / 2);

function poserDecalage(x) {
  const max = decalageMax();
  decalage = Math.min(max, Math.max(-max, x));
  scene.style.setProperty("--decalage", decalage + "px");
}

// l'indice n'apparaît que sur écran tactile, quand une bonne part de la salle est cachée,
// et seulement tant que la personne n'a pas encore glissé
function montrerIndiceGlisser() {
  $("glisser").hidden = aDejaGlisse || telDroit.matches || !matchMedia("(pointer: coarse)").matches
    || decalageMax() < innerWidth * 0.15;
}

let glisse = null;          // le doigt posé : { id, x0, depart, bouge }
let finDuGlisse = 0;        // pour ignorer le "clic" qui suit un glisser

scene.addEventListener("pointerdown", e => {
  if (e.pointerType === "mouse" || decalageMax() === 0) return;
  glisse = { id: e.pointerId, x0: e.clientX, depart: decalage, bouge: false };
});
scene.addEventListener("pointermove", e => {
  if (!glisse || e.pointerId !== glisse.id) return;
  const dx = e.clientX - glisse.x0;
  if (!glisse.bouge) {
    if (Math.abs(dx) < 10) return;     // petit tremblement : c'est encore un toucher
    glisse.bouge = true;
    aDejaGlisse = true;
    $("glisser").hidden = true;
    try { scene.setPointerCapture(e.pointerId); } catch { /* doigt déjà levé */ }
  }
  poserDecalage(glisse.depart + dx);
});
function lacher(e) {
  if (!glisse || e.pointerId !== glisse.id) return;
  if (glisse.bouge) finDuGlisse = performance.now();
  glisse = null;
}
scene.addEventListener("pointerup", lacher);
scene.addEventListener("pointercancel", lacher);
// un glisser ne doit pas ouvrir la zone sur laquelle le doigt s'est levé
scene.addEventListener("click", e => {
  if (performance.now() - finDuGlisse < 80) { e.stopPropagation(); e.preventDefault(); }
}, true);

scene.addEventListener("focusin", e => {
  const r = e.target.getBoundingClientRect();
  if (r.left < 0) poserDecalage(decalage - r.left + 16);
  else if (r.right > innerWidth) poserDecalage(decalage - (r.right - innerWidth) - 16);
});
addEventListener("resize", () => { poserDecalage(decalage); montrerIndiceGlisser(); });

let lienClassique = "../index.html";   // la page du site classique qui correspond au lieu (menu)
function afficherBarre(lieu, retour, classique) {
  $("lieu").textContent = lieu;
  $("retour").hidden = retour === null;
  if (retour !== null) $("retour").href = retour;
  lienClassique = classique;
}

function afficherPlaque(html) {
  $("plaque").hidden = !html;
  $("plaque").innerHTML = html || "";
}

// ============================================================
// 2. Les fenêtres
// ============================================================
let declencheur = null;

// tant qu'une fenêtre est ouverte, le reste de la page est inactif ("inert") :
// le clavier (Tab) et les lecteurs d'écran restent dans la fenêtre
const arrierePlan = () => [scene, $("commandes"), $("projets-tel"), $("plaque"), $("telecommande"), document.querySelector(".barre"),
                           document.querySelector(".ciel")];
function figerArrierePlan(fige) {
  arrierePlan().forEach(el => { if (el) el.inert = fige; });
}

function ouvrir(id) {
  // si la fenêtre est déjà ouverte (clic dans son menu), on garde ce qui l'avait ouverte
  if ($(id).hidden) { declencheur = document.activeElement; Son.jouer("ouvrir"); }
  $(id).hidden = false;
  figerArrierePlan(true);
  $(id).querySelector(".fermer").focus();
}

function fermer(fond, rendreFocus = true) {
  if (fond.hidden) return;
  fond.hidden = true;
  if (rendreFocus) Son.jouer("fermer");      // (pas quand on change de lieu : on entend les pas)
  if (fond.id === "fenetre-video") {
    $("lecteur").innerHTML = "";             // coupe le son de la vidéo
    Son.baisser(false);                      // et l'ambiance revient
  }
  if (!document.querySelector(".fenetre-fond:not([hidden])")) figerArrierePlan(false);
  if (rendreFocus && declencheur && document.contains(declencheur)) declencheur.focus();
}
const toutFermer = () => document.querySelectorAll(".fenetre-fond").forEach(f => fermer(f, false));

document.querySelectorAll(".fenetre-fond").forEach(fond => {
  fond.addEventListener("click", e => { if (e.target === fond) fermer(fond); });
  fond.querySelectorAll("[data-fermer]").forEach(b =>
    b.addEventListener("click", e => { e.preventDefault(); fermer(fond); }));
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") document.querySelectorAll(".fenetre-fond:not([hidden])").forEach(f => fermer(f));
});

// le titre de la fenêtre : ton image (titre chromé) si elle existe, sinon le texte.
//   images : une ou plusieurs images à essayer dans l'ordre, dans images/musee/interface/
//            ex. "titre-plan.png"
//            ou  [{ image: "titre-travaux-garl.png" },
//                 { image: "titre-travaux.png", sousTitre: "Garl" }]
//   sousTitre : petite ligne de texte sous l'image (ex. le nom du membre)
const DOSSIER_INTERFACE = "../images/musee/interface/";
function afficherTitre(titre, images) {
  const h2 = $("titre-liste");
  const essais = [].concat(images || []).map(e => typeof e === "string" ? { image: e } : e);
  const essayer = i => {
    if (i >= essais.length) { h2.textContent = titre; return; }   // aucune image : le texte
    const { image, sousTitre } = essais[i];
    h2.innerHTML = `<img src="${DOSSIER_INTERFACE + image}" alt="${echapper(titre)}">` +
      (sousTitre ? `<span class="sous-titre">${echapper(sousTitre)}</span>` : "");
    h2.querySelector("img").onerror = () => essayer(i + 1);      // image absente : la suivante
  };
  essayer(0);
}

// la grille de vignettes de la fenêtre du pupitre
function remplirGrille(vignettes, siVide) {
  $("grille-liste").className = "grille";
  $("grille-liste").innerHTML = vignettes.length
    ? vignettes.map(v => `
        <a class="vignette" href="${v.lien}"${v.serie ? ` data-serie="${echapper(v.serie)}"` : ""}>
          <img src="${echapper(v.image)}" alt="" loading="lazy" decoding="async">
          <span>${echapper(v.titre)}</span>
          ${v.lignes.filter(Boolean).map(l => `<small>${echapper(l)}</small>`).join("")}
        </a>`).join("")
    : `<p class="vide">${echapper(siVide)}</p>`;
}

// le menu de la colonne, comme sur une page perso (essais/inspi-fenetre.jpg).
// Chaque entrée : son nom, et ce qu'elle fait (ou un lien vers une autre page).
const MENU = [
  { nom: "Accueil",
    faire: () => { if (location.hash.length > 1) location.hash = ""; else toutFermer(); } },
  { nom: "Plan du musée", faire: () => ouvrirPlan() },
  { nom: "Qui sommes-nous ?", faire: () => ouvrirPresentation() },
  { nom: "Mode classique", lien: () => lienClassique },   // la page classique du lieu actuel
  // couper / remettre le son (son.js) ; le nom change avec l'état
  { nom: () => Son.etiquette(), son: true,
    faire: a => { Son.basculer(); a.textContent = Son.etiquette(); afficherCommandes(!$("commandes").hidden); } }
];
// actif : le nom de l'entrée qui correspond à la fenêtre ouverte (mise en avant)
function afficherMenu(actif) {
  $("menu-fenetre").innerHTML = MENU.map((e, i) => {
    if (e.son) return `<li><a href="#" role="button" data-menu="${i}">${echapper(e.nom())}</a></li>`;
    const courant = e.nom === actif ? ` class="actif" aria-current="page"` : "";
    return e.lien
      ? `<li><a href="${echapper(e.lien())}"${courant}>${echapper(e.nom)}</a></li>`
      : `<li><a href="#" data-menu="${i}"${courant}>${echapper(e.nom)}</a></li>`;
  }).join("");
}
$("menu-fenetre").onclick = e => {
  const a = e.target.closest("a[data-menu]");
  if (!a) return;
  e.preventDefault();
  MENU[a.dataset.menu].faire(a);
};

// ---------- Les commandes (téléphone tenu droit, dans le hall) ----------
// Sous le petit écran : une salle par membre, puis les mêmes entrées que le menu et la boutique.
const MOT_TELEPHONE = `Ici, c'est la petite visite. Pour voir le musée <strong>en grand</strong>,
  ouvre <strong>lagnaque.fr</strong> sur un ordinateur.`;
function afficherCommandes(montrer) {
  const nav = $("commandes");
  nav.hidden = !montrer;
  if (!montrer) return;
  const bouton = (nom, i) => `<button data-menu="${i}">${echapper(nom)}</button>`;
  nav.innerHTML = `<p>${MOT_TELEPHONE}</p>` + Object.values(membresParSlug).map(m =>
      `<a class="large" href="#${m.slug}"><small>Salle ${nn(m.numero)}</small>${echapper(m.nom)}</a>`).join("")
    + `<button data-boutique>La boutique</button>`
    + MENU.map((e, i) => e.nom === "Accueil" ? ""
      : e.lien ? `<a href="${echapper(e.lien())}">${echapper(e.nom)}</a>`
      : bouton(e.son ? e.nom() : e.nom, i)).join("");
}
$("commandes").onclick = e => {
  const b = e.target.closest("button");
  if (!b) return;
  if ("boutique" in b.dataset) ouvrirBoutique();
  else MENU[b.dataset.menu].faire(b);
};

// Dans la salle d'un membre, sur téléphone : ses projets à la place de la télécommande (sa demande,
// 24 décembre ; affiché ou non par musee.css). Un appui met le projet sur la télé et l'ouvre.
function afficherProjetsTel(m) {
  const liste = $("projets-tel");
  liste.hidden = !m;
  liste.scrollTop = 0;
  if (!m) { liste.innerHTML = ""; return; }
  const avec = o => Object.keys(o.equipe).filter(id => id !== m.id).map(id => membreParId(id)?.nom).filter(Boolean);
  // une vidéo : un vrai lien vers YouTube (l'appli du téléphone le reconnaît) ; des photos : un bouton
  const balise = o => idYoutube(o) ? [`a href="${lienYoutube(o)}" target="_blank" rel="noopener"`, "a"] : ["button", "button"];
  liste.innerHTML = `<p class="projets-role">${echapper(m.role)}</p>` + (oeuvresDe(m).map((o, i) => `
    <${balise(o)[0]} class="vignette" data-chaine="${i}">
      <img src="../${echapper(o.image)}" alt="" loading="lazy" decoding="async">
      <span>${echapper(o.titre)}</span>
      <small>${[o.date, typeDe(o), o.duree].filter(Boolean).map(echapper).join(" — ")}</small>
      ${avec(o).length ? `<small>avec ${echapper(avec(o).join(", "))}</small>` : ""}
    </${balise(o)[1]}>`).join("") || `<p class="vide">Cette salle attend encore ses premières œuvres.</p>`);
}
$("projets-tel").onclick = e => {
  const b = e.target.closest("[data-chaine]");
  if (!b) return;
  const i = Number(b.dataset.chaine);
  if (i !== tele.n) allumerChaine(i, "zappe");
  if (!b.href) ouvrirOeuvre(tele.chaines[i]);     // (une vidéo : le lien fait le reste)
};

// ---------- La fenêtre "Ses travaux" : trier et filtrer dans la colonne ----------
const TRIS = {
  recent: { nom: "Plus récents", comparer: (a, b) => dateDe(b).localeCompare(dateDe(a)) },
  ancien: { nom: "Plus anciens", comparer: (a, b) => dateDe(a).localeCompare(dateDe(b)) },
  long:   { nom: "Plus longs",   comparer: (a, b) => parDuree(a, b, -1) },
  court:  { nom: "Plus courts",  comparer: (a, b) => parDuree(a, b, 1) }
};
// les œuvres sans durée (photo, sculpture…) vont toujours à la fin
function parDuree(a, b, sens) {
  const da = secondes(a.duree), db = secondes(b.duree);
  if (da === null && db === null) return dateDe(b).localeCompare(dateDe(a));
  if (da === null) return 1;
  if (db === null) return -1;
  return (da - db) * sens;
}

// compte combien d'œuvres ont chaque valeur : { "Film": 8, "Clip": 2 }
function compter(liste, valeursDe) {
  const total = {};
  liste.forEach(o => valeursDe(o).forEach(v => { total[v] = (total[v] || 0) + 1; }));
  return Object.entries(total).sort((a, b) => b[1] - a[1]);
}

// la colonne de la fenêtre : le menu, puis les filtres s'il y en a (sinon masqués)
function afficherColonne(html, actif) {
  afficherMenu(actif);
  $("filtres").innerHTML = html || "";
  $("filtres").hidden = !html;
}

function ouvrirTravaux(m, sesOeuvres) {
  const choix = { tri: "recent", discipline: null, role: null };
  const rolesDe = o => o.roles[m.id] || [];

  // on ne montre que les disciplines et rôles qui existent chez ce membre
  const disciplines = compter(sesOeuvres, o => o.disciplines);
  const roles = compter(sesOeuvres, rolesDe);
  const option = (valeur, texte) => `<option value="${echapper(valeur)}">${echapper(texte)}</option>`;

  afficherColonne(sesOeuvres.length < 2 ? null : `
    <div class="filtre">
      <label class="filtres-titre" for="choix-tri">Trier</label>
      <select id="choix-tri" class="filtres-menu">
        ${Object.entries(TRIS).map(([cle, t]) => option(cle, t.nom)).join("")}
      </select>
    </div>
    ${roles.length > 1 ? `
      <div class="filtre">
        <label class="filtres-titre" for="choix-role">Rôle</label>
        <select id="choix-role" class="filtres-menu">
          ${option("", "Tous les rôles")}
          ${roles.map(([r, n]) => option(r, `${r} (${n})`)).join("")}
        </select>
      </div>` : ""}
    ${disciplines.length > 1 ? `
      <div class="filtre filtre-large">
        <p class="filtres-titre">Discipline</p>
        <ul class="filtres-liste">
          <li><a href="#" data-discipline="" class="actif" aria-pressed="true">Tout</a></li>
          ${disciplines.map(([d, n]) =>
            `<li><a href="#" data-discipline="${echapper(d)}" aria-pressed="false">${echapper(d)} (${n})</a></li>`).join("")}
        </ul>
      </div>` : ""}`);

  function afficher() {
    const visibles = sesOeuvres
      .filter(o => !choix.discipline || o.disciplines.includes(choix.discipline))
      .filter(o => !choix.role || rolesDe(o).includes(choix.role))
      .sort(TRIS[choix.tri].comparer);
    remplirGrille(visibles.map(o => ({
      lien: `#${m.slug}/${o.slug}`,
      image: "../" + o.image,
      titre: o.titre,
      serie: o.photos?.length ? o.slug : null,   // une série photo ouvre sa mosaïque
      lignes: [[o.date, typeDe(o), o.duree].filter(Boolean).join(" — "), o.equipe[m.id]]
    })), sesOeuvres.length
      ? "Aucune œuvre ne correspond à ce choix."
      : "Cette salle attend encore ses premières œuvres.");
  }

  // les menus déroulants
  $("choix-tri")?.addEventListener("change", e => { choix.tri = e.target.value; afficher(); });
  $("choix-role")?.addEventListener("change", e => { choix.role = e.target.value || null; afficher(); });
  // la liste des disciplines
  $("filtres").onclick = e => {
    const a = e.target.closest("a[data-discipline]");
    if (!a) return;
    e.preventDefault();
    choix.discipline = a.dataset.discipline || null;
    $("filtres").querySelectorAll("a[data-discipline]").forEach(x => {
      x.classList.toggle("actif", x === a);
      x.setAttribute("aria-pressed", x === a);
    });
    afficher();
  };
  // une série photo : sa mosaïque dans la même fenêtre, au lieu de changer de salle
  $("grille-liste").onclick = e => {
    const a = e.target.closest("a[data-serie]");
    if (!a) return;
    e.preventDefault();
    ouvrirMosaique(m, sesOeuvres, sesOeuvres.find(o => o.slug === a.dataset.serie));
  };

  // d'abord le titre propre au membre (ex. titre-travaux-garl.png),
  // sinon le titre générique avec son nom dessous, sinon le texte
  afficherTitre(`Les travaux de ${m.nom}`, [
    { image: `titre-travaux-${m.slug}.png` },
    { image: "titre-travaux.png", sousTitre: m.nom }
  ]);
  afficher();
  ouvrir("fenetre-liste");
}

// ---------- La mosaïque d'une série photo (entre « Ses travaux » et le diaporama) ----------
const MOSAIQUE_PAR_PAGE = 9;   // 3 × 3 par page
function ouvrirMosaique(m, sesOeuvres, o, page = 0) {
  const nbPages = Math.ceil(o.photos.length / MOSAIQUE_PAR_PAGE);
  const debut = page * MOSAIQUE_PAR_PAGE;
  const pages = nbPages < 2 ? "" : `
    <p class="mosaique-pages">
      ${page > 0 ? `<a href="#" data-page="${page - 1}" aria-label="Page précédente">◀</a>` : `<span>◀</span>`}
      Page ${page + 1} / ${nbPages}
      ${page < nbPages - 1 ? `<a href="#" data-page="${page + 1}" aria-label="Page suivante">▶</a>` : `<span>▶</span>`}
    </p>`;
  afficherTitre(o.titre);
  afficherColonne(null);
  $("grille-liste").className = "mosaique";
  $("grille-liste").innerHTML = `
    <p class="mosaique-retour"><a href="#" data-retour>◀ Les travaux de ${echapper(m.nom)}</a></p>
    <div class="mosaique-photos">
      ${o.photos.slice(debut, debut + MOSAIQUE_PAR_PAGE).map((p, i) => `
        <a href="#" data-photo="${debut + i}" aria-label="Photo ${debut + i + 1} sur ${o.photos.length}">
          <img src="../${echapper(p)}" alt="" loading="lazy" decoding="async">
        </a>`).join("")}
    </div>
    ${pages}`;
  $("grille-liste").onclick = e => {
    const a = e.target.closest("a[data-photo], a[data-retour], a[data-page]");
    if (!a) return;
    e.preventDefault();
    if (a.dataset.retour !== undefined) ouvrirTravaux(m, sesOeuvres);
    else if (a.dataset.page !== undefined) ouvrirMosaique(m, sesOeuvres, o, Number(a.dataset.page));
    else ouvrirSerie(o, Number(a.dataset.photo));
  };
  $("grille-liste").querySelector("a[data-photo]")?.focus();
}

function ouvrirTexte(titre, html, actif = "Qui sommes-nous ?") {
  afficherTitre(titre);
  afficherColonne(null, actif);
  $("grille-liste").className = "texte";
  $("grille-liste").innerHTML = html;
  ouvrir("fenetre-liste");
}

// ---------- « Qui sommes-nous ? » (clic sur la cabine de l'accueil, ou le menu) ----------
// Deux rubriques : la présentation du collectif, puis nous écrire.
// (L'ancien « guichet » y a été fondu le 23 novembre : le plan a sa propre fenêtre.)
// Titre : ton image images/musee/interface/titre-presentation.png si elle existe, sinon le texte.
function ouvrirPresentation() {
  const lienExterne = (url, texte) =>
    `<a href="${echapper(url)}" target="_blank" rel="noopener">${echapper(texte)}</a>`;

  const collectif = [
    CONTACT_MAIL && `<li>Par mail : ${lienExterne("mailto:" + CONTACT_MAIL, CONTACT_MAIL)}</li>`,
    CONTACT_INSTAGRAM && `<li>${lienExterne(CONTACT_INSTAGRAM, "Instagram de La Gnaque")}</li>`
  ].filter(Boolean).join("");

  const membres = Object.values(membresParSlug).map(m => {
    const liens = (m.liens || []).filter(l => l.url)
      .map(l => lienExterne(lienSur(l.url), l.texte || "Lien")).join(", ");
    return liens ? `<li>${echapper(m.nom)} : ${liens}</li>` : "";
  }).join("");

  const nousEcrire = collectif || membres ? `
    <h3>Nous écrire</h3>
    ${collectif ? `<ul>${collectif}</ul>` : ""}
    ${membres ? `<p>${collectif ? "Ou directement aux membres" : "Directement aux membres"} :</p>
                 <ul>${membres}</ul>` : ""}` : "";

  afficherTitre("La Gnaque", "titre-presentation.png");
  afficherColonne(null, "Qui sommes-nous ?");
  $("grille-liste").className = "texte presentation";
  $("grille-liste").innerHTML = `
    <h3>Qui sommes-nous ?</h3>
    ${TEXTE_PRESENTATION}
    ${nousEcrire}`;
  ouvrir("fenetre-liste");
}

// ---------- La fenêtre du plan (menu « Plan du musée », plan au mur de l'accueil) ----------
// Le plan en grand, la gommette « Vous êtes ici » qui clignote sur la salle où l'on est,
// et dessous la petite liste des salles en texte.
// Titre : ton image images/musee/interface/titre-plan.png si elle existe, sinon le texte.
function ouvrirPlan() {
  const sm = decodeURIComponent(location.hash.slice(1)).split("/").filter(Boolean)[0];
  const ici = membresParSlug[sm] ? sm : "accueil";
  // le rectangle d'une salle, en % du plan
  const { colonnes: c, rangees: r, hauteur } = PLAN_GRILLE;
  const pc = (x, total) => (x / total * 100).toFixed(2) + "%";
  const cadre = ([col, rang]) =>
    `left:${pc(c[col], 1600)}; top:${pc(r[rang], hauteur)};` +
    `width:${pc(c[col + 1] - c[col], 1600)}; height:${pc(r[rang + 1] - r[rang], hauteur)}`;

  const zones = Object.entries(PLAN_SALLES).map(([s, caseSalle]) => {
    const m = membresParSlug[s];
    if (s !== "accueil" && !m) return "";
    const nom = m ? `Salle ${nn(m.numero)} — ${m.nom}` : "L'accueil";
    return `<a class="plan-salle" href="#${m ? s : ""}" style="${cadre(caseSalle)}"
               title="${echapper(nom)}" aria-label="${echapper(nom)}"${s === ici ? " data-ici" : ""}></a>`;
  }).join("");

  // la gommette : au milieu de la salle, aux trois quarts de sa hauteur (sous le nom)
  const caseIci = PLAN_SALLES[ici];
  const gommette = caseIci
    ? `<span class="gommette" style="left:${pc((c[caseIci[0]] + c[caseIci[0] + 1]) / 2, 1600)};
         top:${pc(r[caseIci[1]] + 0.73 * (r[caseIci[1] + 1] - r[caseIci[1]]), hauteur)}">Vous êtes ici</span>`
    : "";
  const salles = Object.values(membresParSlug).map(m =>
    `<li><a href="#${m.slug}">Salle ${nn(m.numero)} — ${echapper(m.nom)}</a></li>`).join("");

  afficherTitre("Plan du musée", "titre-plan.png");
  afficherColonne(null, "Plan du musée");
  $("grille-liste").className = "fenetre-plan";
  $("grille-liste").innerHTML = `
    <div class="plan">
      <img src="${PLAN_IMAGE}" alt="Plan du musée">
      ${zones}
      ${gommette}
    </div>
    <ul>${ici === "accueil" ? "" : `<li><a href="#">L'accueil</a></li>`}${salles}</ul>`;
  // cliquer sur la salle où l'on est déjà : on ferme juste le plan
  const dejaIci = $("grille-liste").querySelector(".plan-salle[data-ici]");
  if (dejaIci) dejaIci.onclick = e => { e.preventDefault(); toutFermer(); };
  ouvrir("fenetre-liste");
}

// l'œuvre en grand : la vidéo avec le son, sinon l'image
// l'identifiant YouTube d'un projet (rien pour des photos)
const idYoutube = o => o.photos?.length ? undefined : (String(o.video).match(/embed\/([\w-]{11})/) || [])[1];
const lienYoutube = o => `https://www.youtube.com/watch?v=${idYoutube(o)}`;
function ouvrirOeuvre(oeuvre) {
  $("titre-video").textContent = oeuvre.titre;
  if (oeuvre.photos && oeuvre.photos.length) return ouvrirSerie(oeuvre);
  const id = idYoutube(oeuvre);
  // sur téléphone, une vidéo s'ouvre dans YouTube, pas dans la fenêtre du musée (sa demande)
  if (id && telephone.matches) return window.open(lienYoutube(oeuvre), "_blank", "noopener");
  $("lecteur").innerHTML = id
    ? `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0"
         title="${echapper(oeuvre.titre)}" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`
    : `<img src="../${echapper(oeuvre.image)}" alt="${echapper(oeuvre.titre)}">`;
  if (id) Son.baisser(true);   // la vidéo a son propre son : l'ambiance s'efface
  ouvrir("fenetre-video");
}

// une série photo : une photo à la fois, flèches ◀ ▶ (boutons, clavier, glisser du doigt)
let serieAller = null;
function ouvrirSerie(oeuvre, depart = 0) {
  const photos = oeuvre.photos;
  let n = depart;
  $("titre-video").textContent = oeuvre.titre;
  $("lecteur").innerHTML = `
    <div class="serie">
      <img alt="">
      <button class="serie-fleche serie-avant" aria-label="Photo précédente">◀</button>
      <button class="serie-fleche serie-apres" aria-label="Photo suivante">▶</button>
      <span class="serie-compte" aria-live="polite"></span>
    </div>`;
  const img = $("lecteur").querySelector("img");
  const compte = $("lecteur").querySelector(".serie-compte");
  serieAller = pas => {
    n = (n + pas + photos.length) % photos.length;
    img.src = "../" + photos[n];
    img.alt = `${oeuvre.titre}, photo ${n + 1} sur ${photos.length}`;
    compte.textContent = `${n + 1} / ${photos.length}`;
    new Image().src = "../" + photos[(n + 1) % photos.length];   // prépare la suivante
  };
  $("lecteur").querySelector(".serie-avant").onclick = () => serieAller(-1);
  $("lecteur").querySelector(".serie-apres").onclick = () => serieAller(1);
  let x0 = null;
  img.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
  img.addEventListener("touchend", e => {
    const dx = e.changedTouches[0].clientX - x0;
    if (x0 !== null && Math.abs(dx) > 40) serieAller(dx < 0 ? 1 : -1);
    x0 = null;
  });
  serieAller(0);
  ouvrir("fenetre-video");
}
document.addEventListener("keydown", e => {
  if (!serieAller || $("fenetre-video").hidden || !$("lecteur").querySelector(".serie")) return;
  if (e.key === "ArrowLeft") serieAller(-1);
  if (e.key === "ArrowRight") serieAller(1);
});

// ---------- La boutique (clic sur le portant de l'accueil) ----------
// Un « site » en plein écran dans une fenêtre d'ordi (#boutique dans index.html),
// inspiré de vizn.design/patterns : fond à motif, colonne blanche, grille de t-shirts.
// _ = réduire (un bouton reste en bas de l'écran), × = fermer.

// Une photo qui manque : une case « Photo à venir » à sa place.
function photosAVenir(racine) {
  racine.querySelectorAll("img").forEach(img => {
    img.onerror = () => {
      const c = document.createElement("span");
      c.className = "photo-a-venir " + img.className;
      c.textContent = "Photo à venir";
      img.replaceWith(c);
    };
  });
}

const nouveau = `<span class="site-nouveau">NOUVEAU !</span>`;
const prixDe = t => t.prix || "Prix sur demande";
// les photos d'un t-shirt (de sa couleur n° c s'il en a plusieurs)
const photosDe = (t, c = 0) => t.couleurs ? t.couleurs[c].photos : t.photos;
// la grande photo et ses miniatures
const photosHtml = (t, photos) => `
  <img class="site-grande" src="${DOSSIER_BOUTIQUE + echapper(photos[0])}" alt="${echapper(t.nom)}">
  ${photos.length > 1 ? `<div class="site-miniatures">
    ${photos.map((p, n) => `
      <a href="#" data-photo="${n}" aria-label="Photo ${n + 1} sur ${photos.length}"${n === 0 ? ` class="actif"` : ""}>
        <img src="${DOSSIER_BOUTIQUE + echapper(p)}" alt="" loading="lazy" decoding="async">
      </a>`).join("")}
  </div>` : ""}`;
// une vignette de la grille (catalogue, et « Les autres t-shirts » sous une fiche)
const carteTshirt = t => `
  <li><a href="#" data-tshirt="${BOUTIQUE.indexOf(t)}">
    ${t.nouveau ? nouveau : ""}
    <img src="${DOSSIER_BOUTIQUE + echapper(photosDe(t)[0])}" alt="" loading="lazy" decoding="async">
    <span class="site-nom">${echapper(t.nom)}<b aria-hidden="true">→</b></span>
    <small>${echapper(prixDe(t))}</small>
  </a></li>`;

function afficherBoutique(html) {
  $("boutique-contenu").innerHTML = html;
  photosAVenir($("boutique-contenu"));
  $("boutique-page").scrollTop = 0;
}

// le catalogue
function ouvrirBoutique() {
  // pas encore ouverte : « BIENTÔT ! »
  if (!BOUTIQUE_OUVERTE) {
    afficherBoutique(`
      <div class="site-bientot">
        <p class="site-bientot-titre">BIENTÔT !</p>
        <p>${echapper(BOUTIQUE_VIDE)}</p>
      </div>`);
    $("boutique-tache").hidden = true;
    return ouvrir("boutique");
  }
  // un seul t-shirt : on va droit à sa fiche (pas de catalogue d'une case)
  if (BOUTIQUE.length === 1) {
    ouvrirTshirt(0);
    $("boutique-tache").hidden = true;
    return ouvrir("boutique");
  }
  afficherBoutique(`
    ${BOUTIQUE.length
      ? `<ul class="site-grille">${BOUTIQUE.map(carteTshirt).join("")}</ul>`
      : `<p class="site-vide">${echapper(BOUTIQUE_VIDE)}</p>`}`);
  $("boutique-tache").hidden = true;
  ouvrir("boutique");
}

// la fiche d'un t-shirt : ses photos, son prix, la taille, et « Commander par mail »
let tshirtOuvert = null, couleurOuverte = 0;
function ouvrirTshirt(i) {
  const t = BOUTIQUE[i];
  tshirtOuvert = i;
  couleurOuverte = 0;
  const option = v => `<option>${echapper(v)}</option>`;
  const autres = BOUTIQUE.filter(x => x !== t);
  const seul = BOUTIQUE.length === 1;   // un seul t-shirt : pas de lien vers le catalogue
  afficherBoutique(`
    ${seul ? "" : `<p class="site-fil"><a href="#" data-retour>La boutique</a> / ${echapper(t.nom)}</p>`}
    <div class="site-fiche">
      <div class="site-photos">${photosHtml(t, photosDe(t))}</div>
      <div class="site-infos">
        ${t.nouveau ? nouveau : ""}
        <h1>${echapper(t.nom)}</h1>
        ${t.texte ? `<p>${echapper(t.texte)}</p>` : ""}
        <div class="site-boite">
          <p class="site-bandeau">Commander</p>
          <div class="site-boite-corps">
            <p class="site-prix">${echapper(prixDe(t))}</p>
            <div class="site-choix">
              ${t.couleurs ? `
                <span>Couleur</span>
                <div class="site-couleurs">
                  ${t.couleurs.map((c, n) => `
                    <button type="button" class="site-pastille" data-couleur="${n}" aria-pressed="${n === 0}"
                            title="${echapper(c.nom)}" aria-label="${echapper(c.nom)}"
                            style="--fond:${echapper(c.fond)}; --encre:${echapper(c.encre)}"></button>`).join("")}
                  <span class="site-couleur-nom">${echapper(t.couleurs[0].nom)}</span>
                </div>` : ""}
              ${t.tailles.length ? `
                <label for="choix-taille">Taille</label>
                <select id="choix-taille">${t.tailles.map(option).join("")}</select>`
                : `<span>Taille unique</span><span></span>`}
              <label for="choix-nombre">Combien ?</label>
              <select id="choix-nombre">${[1, 2, 3, 4, 5].map(option).join("")}</select>
            </div>
            <a class="site-commander" href="#">Commander par mail</a>
            <p class="site-note">Un mail tout prêt s'ouvre : on vous répond pour le paiement et l'envoi.</p>
          </div>
        </div>
      </div>
    </div>
    ${autres.length ? `
      <section class="site-boite">
        <h2 class="site-bandeau">Les autres t-shirts</h2>
        <ul class="site-grille site-boite-corps">${autres.slice(0, 4).map(carteTshirt).join("")}</ul>
      </section>` : ""}
    ${seul ? "" : `<p class="site-fil"><a href="#" data-retour>← Retour à tous les t-shirts</a></p>`}`);

  // le mail se met à jour avec la taille et le nombre choisis
  const commander = $("boutique-contenu").querySelector(".site-commander");
  const majMail = () => {
    const couleur = t.couleurs ? `, ${t.couleurs[couleurOuverte].nom.toLowerCase()}` : "";
    const taille = $("choix-taille") ? `, taille ${$("choix-taille").value}` : "";
    const corps = `Bonjour La Gnaque,\n\nJe voudrais commander :\n` +
                  `- ${t.nom}${couleur}${taille}, × ${$("choix-nombre").value}\n\n` +
                  `Mon nom :\nMon adresse :\n\nMerci !`;
    commander.href = `mailto:${CONTACT_MAIL}?subject=${encodeURIComponent("Commande : " + t.nom)}` +
                     `&body=${encodeURIComponent(corps)}`;
  };
  $("choix-taille")?.addEventListener("change", majMail);
  $("choix-nombre").addEventListener("change", majMail);
  majMail();
  // changer de couleur : ses photos à la place, et le mail suit
  $("boutique-contenu").querySelectorAll(".site-pastille").forEach(b => b.onclick = () => {
    couleurOuverte = Number(b.dataset.couleur);
    $("boutique-contenu").querySelectorAll(".site-pastille")
      .forEach(x => x.setAttribute("aria-pressed", x === b));
    $("boutique-contenu").querySelector(".site-couleur-nom").textContent = t.couleurs[couleurOuverte].nom;
    const cadre = $("boutique-contenu").querySelector(".site-photos");
    cadre.innerHTML = photosHtml(t, photosDe(t, couleurOuverte));
    photosAVenir(cadre);
    majMail();
  });
  $("boutique-contenu").querySelector("a[data-retour]")?.focus();
}

// les clics dans le « site » : retour au catalogue, un t-shirt, une miniature
$("boutique").addEventListener("click", e => {
  const a = e.target.closest("a[data-retour], a[data-tshirt], a[data-photo]");
  if (!a) return;
  e.preventDefault();
  if (a.dataset.retour !== undefined) return ouvrirBoutique();
  if (a.dataset.tshirt !== undefined) return ouvrirTshirt(Number(a.dataset.tshirt));
  const grande = $("boutique-contenu").querySelector(".site-grande");
  if (grande) grande.src = DOSSIER_BOUTIQUE + photosDe(BOUTIQUE[tshirtOuvert], couleurOuverte)[a.dataset.photo];
  $("boutique-contenu").querySelectorAll("a[data-photo]").forEach(x => x.classList.toggle("actif", x === a));
});
// la barre de liens : Instagram et le mail du collectif
$("site-insta").href = CONTACT_INSTAGRAM;
$("site-mail").href = "mailto:" + CONTACT_MAIL;
// réduire : la fenêtre disparaît, un bouton reste en bas ; le recliquer la rouvre telle quelle
$("boutique-reduire").onclick = () => { fermer($("boutique")); $("boutique-tache").hidden = false; };
$("boutique-tache").onclick = () => { $("boutique-tache").hidden = true; ouvrir("boutique"); };

// un tableau du hall en grand, avec son cartel
function ouvrirTableau(t) {
  ouvrirTexte(t.titre, `
    <img class="tableau-grand" src="../images/musee/tableaux/${echapper(t.image)}" alt="${echapper(t.titre)}">
    <p class="cartel"><strong>${echapper(t.titre)}</strong><br>${echapper(t.cartel)}</p>
    <p>${t.texte}</p>`, null);
}

// ============================================================
// 3. Les trois sortes de lieux
//    Chacun renvoie : sa scène, son en-tête, sa plaque, ses actions de zones
// ============================================================
function lieuAccueil() {
  const oeuvre = oeuvres.find(o => o.titre === TITRE_OEUVRE_ACCUEIL) || oeuvres[0];
  return {
    scene: "salle-hall",
    lieu: "L'accueil",
    retour: null,
    classique: "../index.html",
    plaque: null,
    calques: CALQUES_HALL.map(c => ({ ...c, fichier: DOSSIER_HALL + c.fichier,
      zone: !TABLEAUX_CLIQUABLES && c.zone?.startsWith("Tableau") ? null : c.zone })),
    cadrage: CADRAGE_HALL,
    actions: {
      // muette : pas de mot affiché au survol de la cabine (sa demande, 27 décembre), le nom reste pour les lecteurs d'écran
      Accueil: { etiquette: "Qui sommes-nous ?", muette: true, faire: ouvrirPresentation },
      Boutique: { etiquette: "La boutique", faire: ouvrirBoutique },
      // (l'ancienne fenêtre « Choisir une salle » est retirée le 23 novembre : le plan la remplace)
      Pupitre: { etiquette: "Plan du musée", faire: ouvrirPlan },
      Plan:    { etiquette: "Plan du musée", faire: ouvrirPlan },
      Presentation: { etiquette: "Qui sommes-nous ?", faire: ouvrirPresentation },
      Ecran:   { etiquette: "Regarder", oeuvre, faire: () => ouvrirOeuvre(oeuvre) },
      // les tableaux : Tableau1, Tableau2, Tableau3
      ...Object.fromEntries(Object.entries(TABLEAUX_CLIQUABLES ? TABLEAUX_HALL : {}).map(([zone, t]) =>
        [zone, { etiquette: t.titre, faire: () => ouvrirTableau(t) }]))
    }
  };
}

// La salle d'un membre (8 décembre) : la Komet, éteinte en arrivant, et sa télécommande.
// Chaque projet du membre est une chaîne (CH 01 = le plus récent) : ◀ ▶ zappent,
// CHOISIR lance le projet en grand. La borne et la salle d'œuvre n'y sont plus.
//   depart : le projet de l'adresse (#garl/night-fever) : la télé s'allume dessus en arrivant
function lieuMembre(m, depart) {
  const chaines = oeuvresDe(m);
  return {
    scene: "salle-" + m.slug,
    lieu: `Salle ${nn(m.numero)} — ${m.nom}`,
    retour: "#",
    classique: `../membre.html?id=${encodeURIComponent(m.id)}`,
    plaque: plaqueMembre(m),
    modele: MODELE_MEMBRE,
    cadrage: 56,      // téléphone couché, tablette : la vue s'ouvre entre la télé et la télécommande
    loupe: { zoom: 1.7, x: 50, y: 58 },   // téléphone droit : la Komet en gros dans le petit écran
    // une salle sans projet : la télé reste éteinte, rien à cliquer
    // (la télécommande posée dans la salle n'est plus cliquable : on l'a déjà en main)
    actions: chaines.length ? {
      // la télé est déjà allumée en entrant (sa demande, 14 déc.) : un clic dessus lit le projet
      Tele: { etiquette: "Regarder", faire: choisir },
      Ecran: { tele: true }
    } : {},
    // la main qui tient la télécommande est là dès l'entrée, tout le temps (sa demande, 14 déc.)
    apres: () => { brancherTele(m, chaines, depart); montrerTelecommande(); }
  };
}

// le cartel de la salle ; quand la télé est allumée, le projet en dessous
function plaqueMembre(m, o) {
  const salle = `<strong>Salle ${nn(m.numero)}</strong>
             <span class="plaque-nom">${echapper(m.nom)}</span>
             <span>${echapper(m.role)}</span>`;
  if (!o) return salle;
  // l'équipe : les autres membres sont cliquables (on va dans leur salle)
  const equipe = Object.entries(o.equipe)
    .map(([id, role]) => [membreParId(id), role])
    .filter(([mb]) => mb)
    .map(([mb, role]) => `<li>${mb === m ? echapper(mb.nom)
      : `<a href="#${mb.slug}">${echapper(mb.nom)}</a>`} — ${echapper(role)}</li>`)
    .join("");
  return salle + `
    <div class="plaque-oeuvre">
      <strong>${echapper(o.titre)}</strong>
      <span>${[o.date, typeDe(o), o.duree].filter(Boolean).map(echapper).join(" — ")}</span>
      <ul>${equipe}</ul>
    </div>`;
}

// ------------------------------------------------------------
// La télé (la Komet) et la télécommande
// ------------------------------------------------------------
const tele = { m: null, chaines: [], n: -1 };     // n : la chaîne allumée (-1 = éteinte)
const etiquetteDe = o => o.video ? "Regarder" : o.photos?.length ? "Voir les photos" : "Agrandir";

// la télé s'allume en entrant : sur le projet de l'adresse, sinon sur la chaîne 1 (le plus récent).
function brancherTele(m, chaines, depart) {
  Object.assign(tele, { m, chaines, n: -1 });
  if (chaines.length) allumerChaine(Math.max(0, chaines.indexOf(depart)), "allume");
}

// effet : "allume" (le trait de lumière qui s'ouvre, comme un vieux tube)
//      ou "zappe"  (un noir très bref entre deux chaînes)
function allumerChaine(n, effet) {
  const ecran = $("tele-ecran");
  const o = tele.chaines[n];
  if (!ecran || !o) return;
  tele.n = n;
  const img = ecran.querySelector("img");
  img.classList.remove("prete");
  img.onload = () => img.classList.add("prete");
  img.src = "../" + (o.imageEcran || o.image);
  ecran.classList.remove("eteinte", "allume", "zappe");
  void ecran.offsetWidth;                          // pour rejouer l'animation
  ecran.classList.add(effet);
  if (effet === "zappe") neige(ecran);
  ecran.querySelector(".tele-osd").textContent = "CH " + nn(n + 1);
  // le cartel, l'étiquette de la télé, ce que lit un lecteur d'écran
  afficherPlaque(plaqueMembre(tele.m, o));
  const bouton = document.querySelector(".zone-tele .zone-bouton");
  if (bouton) {
    bouton.querySelector(".etiquette").textContent = etiquetteDe(o);
    bouton.setAttribute("aria-label", `${etiquetteDe(o)} : ${o.titre}`);
  }
  $("tc-info").textContent = `Chaîne ${n + 1} : ${o.titre}`;
  // l'adresse suit la chaîne (sans ajouter de page à l'historique : Retour = le hall)
  history.replaceState(null, "", `#${tele.m.slug}/${o.slug}`);
  lienClassique = `../projet.html?membre=${encodeURIComponent(tele.m.id)}&projet=${encodeURIComponent(o.slug)}`;
}

// l'écran à la forme du tube : la zone Ecran couvre tout le cadre de la Komet, mais l'image ne
// doit se voir que dans le trou du tube (bombé, aux coins ronds) laissé vide dans le PNG.
// On lit ce trou dans le PNG (les pixels transparents reliés au centre de l'écran) et :
//  - il devient le masque de l'écran (l'image ne déborde plus sur le cadre) ;
//  - le reste, en noir et flouté, fait l'ombre du cadre sur le verre (bords sombres du tube).
// (Navigateur sans « filter » sur les canvas, Safari ancien : pas d'ombre, rien de cassé.)
const OMBRE_CADRE = .035;     // largeur du flou, en part de la largeur de l'écran
function ombreDuCadre(toile, z, fichier) {
  const ecran = toile.parentNode;
  const photo = new Image();
  photo.onload = () => {
    const sx = z.gauche / 100 * photo.width, sy = z.haut / 100 * photo.height;
    const sw = z.largeur / 100 * photo.width, sh = z.hauteur / 100 * photo.height;
    const k = 2;                                    // un peu plus fin que la photo
    const L = Math.round(sw * k), H = Math.round(sh * k);
    const lire = document.createElement("canvas");
    lire.width = L;
    lire.height = H;
    const l = lire.getContext("2d", { willReadFrequently: true });
    l.drawImage(photo, sx, sy, sw, sh, 0, 0, L, H);
    const px = l.getImageData(0, 0, L, H);
    // le trou : remplissage depuis le centre, tant que le PNG est transparent
    const trou = new Uint8Array(L * H);
    const pile = [(H >> 1) * L + (L >> 1)];
    while (pile.length) {
      const i = pile.pop();
      if (trou[i] || px.data[i * 4 + 3] > 128) continue;
      trou[i] = 1;
      const x = i % L;
      if (x > 0) pile.push(i - 1);
      if (x < L - 1) pile.push(i + 1);
      if (i >= L) pile.push(i - L);
      if (i < L * (H - 1)) pile.push(i + L);
    }
    // le masque : blanc dans le trou ; l'ombre : noir partout ailleurs
    const masque = l.createImageData(L, H), ombre = l.createImageData(L, H);
    for (let i = 0; i < trou.length; i++) {
      masque.data[i * 4 + 3] = trou[i] ? 255 : 0;
      ombre.data[i * 4 + 3] = trou[i] ? 0 : 255;
    }
    l.putImageData(masque, 0, 0);
    const url = `url(${lire.toDataURL()})`;
    ecran.style.webkitMaskImage = ecran.style.maskImage = url;
    ecran.style.webkitMaskSize = ecran.style.maskSize = "100% 100%";
    l.putImageData(ombre, 0, 0);
    toile.width = L;
    toile.height = H;
    const ctx = toile.getContext("2d");
    ctx.filter = `blur(${L * OMBRE_CADRE}px)`;   // une ombre large et douce,
    ctx.drawImage(lire, 0, 0);
    ctx.filter = `blur(${L * OMBRE_CADRE / 3}px)`; // puis une plus serrée au ras du cadre
    ctx.drawImage(lire, 0, 0);
  };
  photo.src = fichier;
}

// la neige entre deux chaînes : du bruit gris redessiné à chaque image pendant NEIGE_MS
// (un petit canvas de 160 × 120, étiré sur l'écran). Zapper pendant la neige la prolonge.
const NEIGE_MS = 350;
let neigeFin = 0;
function neige(ecran) {
  const enCours = performance.now() < neigeFin;
  neigeFin = performance.now() + NEIGE_MS;
  if (enCours) return;
  const toile = ecran.querySelector(".tele-neige");
  const ctx = toile.getContext("2d");
  const bruit = ctx.createImageData(toile.width, toile.height);
  const d = bruit.data;
  ecran.classList.add("neige");
  const dessiner = t => {
    if (t >= neigeFin || !ecran.isConnected) return ecran.classList.remove("neige");
    for (let i = 0; i < d.length; i += 4) {
      d[i] = d[i + 1] = d[i + 2] = Math.random() * 255;
      d[i + 3] = 255;
    }
    ctx.putImageData(bruit, 0, 0);
    requestAnimationFrame(dessiner);
  };
  requestAnimationFrame(dessiner);
}

function zapper(pas) {
  const nb = tele.chaines.length;
  if (!nb) return;
  if (tele.n < 0) return allumerChaine(pas < 0 ? nb - 1 : 0, "allume");
  allumerChaine((tele.n + pas + nb) % nb, "zappe");
}

// CHOISIR : télé éteinte, on l'allume ; allumée, on regarde le projet en grand
function choisir() {
  if (tele.n < 0) return zapper(1);
  ouvrirOeuvre(tele.chaines[tele.n]);
}

// la télécommande en gros plan, en bas de l'écran (la télé reste visible au-dessus) ;
// montrée en entrant dans la salle d'un membre, rangée seulement quand on en sort
function montrerTelecommande() { $("telecommande").hidden = false; }
function rangerTelecommande() { $("telecommande").hidden = true; }

// le pouce : 4 images fixes (1 en l'air, 2 sur OK, 3 sur ◀, 4 sur ▶). À chaque appui, la pose
// reste APPUI_MS millisecondes puis le pouce se relève (images fixes, façon FMV : son choix).
// Images : rendus Blender (lumière de la salle) passés dans After Effects en « vidéo FMV »
// (14 décembre), recadrés en 600 × 580.
const imagePouce = n => `../images/musee/telecommande/main-${n}.png`;
const APPUI_MS = 500;
const POSES = { choisir: 2, avant: 3, apres: 4 };
let minuteurPouce = 0;
for (const n of [1, 2, 3, 4]) new Image().src = imagePouce(n);   // préchargées
function poserPouce(n) { $("tc-image").src = imagePouce(n); }
function appuyer(touche) {
  clearTimeout(minuteurPouce);
  poserPouce(POSES[touche]);
  minuteurPouce = setTimeout(() => poserPouce(1), APPUI_MS);
}

$("tc-choisir").addEventListener("click", () => { appuyer("choisir"); choisir(); });
$("tc-avant").addEventListener("click", () => { appuyer("avant"); zapper(-1); });
$("tc-apres").addEventListener("click", () => { appuyer("apres"); zapper(1); });
// les touches 1 à 9 : placées d'après les touches du modèle Blender (« Touche Chiffre N »
// projetées dans la caméra Yeux, en % de l'image 600 × 580). Un clic sur n'importe lequel ouvre
// la fenêtre « Les travaux de … » ; y choisir un projet le met sur la télé (sans changer de
// salle), puis OK ou la télé le lisent (sa demande, 14 déc.). Pas d'image du pouce pour elles.
const PLACE_CHIFFRES = [[17.9, 22.4], [26.8, 21.4], [35.5, 20.4], [20.5, 29.9], [29.5, 28.8],
                        [38.5, 27.7], [23.2, 37.6], [32.4, 36.5], [41.5, 35.4]];
function ouvrirTravauxTele() {
  if (!tele.m) return;
  ouvrirTravaux(tele.m, tele.chaines);
  // un projet de la liste : sur la télé, au lieu d'aller à son adresse (la porte et les pas).
  // Une série photo garde sa mosaïque (géré par ouvrirTravaux).
  const serie = $("grille-liste").onclick;
  $("grille-liste").onclick = e => {
    const a = e.target.closest("a.vignette");
    if (!a || a.dataset.serie) return serie(e);
    const i = tele.chaines.findIndex(o => a.getAttribute("href") === `#${tele.m.slug}/${o.slug}`);
    if (i < 0) return;
    e.preventDefault();
    fermer($("fenetre-liste"));
    if (i !== tele.n) allumerChaine(i, "zappe");
  };
}
PLACE_CHIFFRES.forEach(([x, y], i) => {
  const b = document.createElement("button");
  b.className = "tc-zone tc-chiffre";
  b.setAttribute("aria-label", `${i + 1} : les travaux`);
  b.style.left = x + "%";
  b.style.top = y + "%";
  b.innerHTML = `<span class="etiquette" aria-hidden="true">Les travaux</span>`;
  b.addEventListener("click", ouvrirTravauxTele);
  $("tc-info").before(b);
});
// au clavier : ◀ ▶ zappent, 1 à 9 ouvrent les travaux (pas quand une fenêtre est ouverte :
// « true » = on passe avant les autres raccourcis, quand la fenêtre est encore là)
document.addEventListener("keydown", e => {
  if ($("telecommande").hidden || document.querySelector(".fenetre-fond:not([hidden])")) return;
  if (e.key === "ArrowLeft") { appuyer("avant"); zapper(-1); }
  else if (e.key === "ArrowRight") { appuyer("apres"); zapper(1); }
  else if (/^[1-9]$/.test(e.key)) ouvrirTravauxTele();
}, true);

// ============================================================
// 4. Naviguer : lire l'adresse (#…) et changer de lieu, avec un fondu
// ============================================================
let premierAffichage = true;
let profondeurPrecedente = 0;   // pour savoir si on entre ou si on sort (bruit de porte)

async function aller() {
  const [sm, so] = decodeURIComponent(location.hash.slice(1)).split("/").filter(Boolean);
  const m = membresParSlug[sm];
  const o = m && so && oeuvres.find(x => x.slug === so);
  const l = m ? lieuMembre(m, o) : lieuAccueil();

  toutFermer();
  rangerTelecommande();
  Son.lieu(l.scene);                  // l'ambiance du lieu (son.js)
  const voile = $("voile");
  // avec le son, l'écran reste un moment noir le temps que la porte s'ouvre (PORTE.noir dans son.js)
  // on entre (plus loin : hall 0 → salle 1, ou salle à salle) ou on sort (retour en arrière)
  const profondeur = m ? 1 : 0;
  const sens = profondeur < profondeurPrecedente ? "sortir" : "entrer";
  profondeurPrecedente = profondeur;
  let finDuNoir = 0;
  if (!premierAffichage) {
    Son.marcher(sens);                // la porte et quelques pas, pendant le fondu au noir
    voile.classList.add("noir");
    await new Promise(r => setTimeout(r, 250));
    finDuNoir = performance.now() + Son.noir(sens) * 1000;
  }

  // la salle modèle du lieu (salle d'un membre : la Komet ; sinon : la borne)
  const modele = l.modele || { rendu: RENDU_MODELE, calques: CALQUES_MODELE, zones: ZONES_MODELE };
  const renduPropre = await afficherRendu(l.scene, modele.rendu);
  // les calques du lieu vont avec son rendu propre ; sur la salle modèle, ceux du modèle
  await afficherCalques(renduPropre ? l.calques || [] : modele.calques);
  // zones de la scène si son rendu existe, sinon celles de la salle modèle
  const zones = await chargerZones(renduPropre ? [l.scene, modele.zones] : [modele.zones]);
  construireZones(zones, l.actions);
  // chaque lieu commence centré ; sur écran tactile, calé sur son point d'intérêt
  lieuActuel = l;
  cadrer();
  afficherCommandes(!m);
  afficherProjetsTel(m);
  afficherBarre(l.lieu, l.retour, l.classique);
  afficherPlaque(l.plaque);
  document.title = l.lieu + " — La Gnaque";
  l.apres?.();                        // (salle d'un membre : brancher la télé)

  // (la nouvelle salle se prépare pendant le noir ; on attend juste ce qui reste)
  const reste = finDuNoir - performance.now();
  if (reste > 0) await new Promise(r => setTimeout(r, reste));
  voile.classList.remove("noir");
  // au clavier : si le focus s'est perdu (le lien cliqué a disparu), on le pose
  // sur la première zone du nouveau lieu, pour ne pas repartir du haut de la page
  if (!premierAffichage && (document.activeElement === document.body || !document.activeElement)) {
    document.querySelector("#zones .zone-bouton")?.focus({ preventScroll: true });
  }
  premierAffichage = false;
}

window.addEventListener("hashchange", aller);

// ============================================================
// 5. Démarrage : charger les membres et les œuvres, puis afficher le lieu
// ============================================================
// cette page est dans musee/, donc on remonte d'un dossier pour lire data/
const chargementMembres = chargerMembres("../").then(rangerMembres).catch(() => {});

const chargementOeuvres = fetch("../data/projets.json", { cache: "no-cache" })
  .then(r => r.json())
  .then(d => {
    oeuvres = (d.projets || []).map(p => {
      const equipe = {};   // { membre1: "Réalisateur/Monteur" }  (texte affiché)
      const roles = {};    // { membre1: ["Réalisation", "Montage"] }  (pour le tri)
      (p.equipe || []).forEach(e => { equipe[e.membre] = e.role; roles[e.membre] = e.roles || []; });
      const disciplines = p.disciplines && p.disciplines.length
        ? p.disciplines : [p.type === "photo" ? "Photo" : "Film"];
      return { ...p, slug: slug(p.titre), video: urlYoutube(p.video), equipe, roles, disciplines };
    });
  })
  .catch(() => {});

// la boutique : les t-shirts et « ouverte » (fichier introuvable = « BIENTÔT ! »)
fetch("../data/boutique.json", { cache: "no-cache" })
  .then(r => r.json())
  .then(d => { BOUTIQUE.push(...(d.tshirts || [])); BOUTIQUE_OUVERTE = d.ouverte === true; })
  .catch(() => {});

// ---------- Le grain ----------
// On fabrique une fois un carreau de bruit gris de 256 px, on le répète sur tout l'écran
// (musee.css, .grain) et le CSS le fait sauter de place 10 fois par cycle.
(function poserGrain() {
  const calque = document.getElementById("grain");
  if (!calque) return;
  const essai = parseFloat(new URLSearchParams(location.search).get("grain"));
  const force = isNaN(essai) ? GRAIN_FORCE : essai;
  if (force <= 0) { calque.hidden = true; return; }

  const cote = 256;
  const toile = document.createElement("canvas");
  toile.width = toile.height = cote;
  const ctx = toile.getContext("2d");
  const img = ctx.createImageData(cote, cote);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  calque.style.backgroundImage = `url(${toile.toDataURL()})`;
  calque.style.backgroundSize = `${cote * GRAIN_TAILLE}px`;
  calque.style.imageRendering = "pixelated";       // garde des grains nets quand TAILLE > 1
  calque.style.setProperty("--grain-force", force);
  calque.style.setProperty("--grain-vitesse", (10 / GRAIN_IMAGES_PAR_SECONDE) + "s");
})();

// ---------- Le lecteur : juste après l'intro, le CD « se lit » ----------
// Écran noir, curseur occupé, bruit du lecteur de CD-ROM (son.js, BRUITS.lecteur),
// pendant que le hall se charge pour de vrai dessous ; puis il s'efface en fondu.
// Seulement quand on arrive de l'intro (intro.js pose le repère « musee-lecteur »).
const LECTEUR = {
  duree: 4.5,        // secondes de noir, au moins (le hall chargé ou pas)
  fondu: 1.2,        // secondes du fondu vers le hall
  // le texte façon BIOS, en haut à gauche : [moment d'apparition en secondes, texte]
  // « {MEMOIRE} » = le compteur de mémoire qui défile jusqu'à memoire Ko
  memoire: 8192,
  lignes: [
    [0.15, "Musée La Gnaque BIOS v1.95   (C) 1995 La Gnaque"],
    [0.45, ""],
    [0.55, "Processeur : Pentium 75 MHz"],
    [0.75, "Test mémoire : {MEMOIRE} Ko"],
    [2.0,  ""],
    [2.05, "Détection des lecteurs..."],
    [2.5,  "  Lecteur D: : CD-ROM 4x ........ trouvé"],
    [3.0,  "Lecture du disque..."],
    [3.5,  "Chargement de MUSEE.EXE"]
  ]
};                   // (le sablier : musee.css, « Les souris d'époque »)

// écrit les lignes une à une, le compteur de mémoire défile, un curseur clignote à la fin
function ecrireBios(bloc) {
  const pre = document.createElement("pre");
  pre.className = "bios";
  const curseur = document.createElement("span");
  curseur.className = "bios-curseur";
  curseur.textContent = "_";
  bloc.append(pre);
  LECTEUR.lignes.forEach(([t, texte]) => setTimeout(() => {
    const ligne = document.createElement("div");
    ligne.textContent = texte.replace("{MEMOIRE}", "0") || " ";
    pre.append(ligne);
    pre.append(curseur);                       // le curseur suit la dernière ligne
    if (!texte.includes("{MEMOIRE}")) return;
    const debut = performance.now(), duree = 1000;
    (function compter() {
      const k = Math.min(1, (performance.now() - debut) / duree);
      const ko = Math.floor(LECTEUR.memoire * k / 64) * 64;
      ligne.textContent = texte.replace("{MEMOIRE}", ko) + (k === 1 ? " OK" : "");
      if (k < 1) setTimeout(compter, 30);      // (pas requestAnimationFrame : figé si l'onglet est caché)
    })();
  }, t * 1000));
}
const lecteur = $("lecteur-cd");
let depuisIntro = false;
try { depuisIntro = sessionStorage.getItem("musee-lecteur") === "1"; sessionStorage.removeItem("musee-lecteur"); } catch (e) {}
let finLecteur = Promise.resolve();
if (lecteur && depuisIntro) {
  lecteur.style.setProperty("--lecteur-fondu", LECTEUR.fondu + "s");
  ecrireBios(lecteur);
  Son.essayerSansGeste();
  Son.jouer("lecteur");
  finLecteur = new Promise(r => setTimeout(r, LECTEUR.duree * 1000));
} else {
  lecteur?.remove();
}

Promise.all([chargementMembres, chargementOeuvres]).then(aller).then(() => finLecteur).then(() => {
  if (!lecteur?.isConnected) return;
  lecteur.classList.add("parti");
  setTimeout(() => lecteur.remove(), LECTEUR.fondu * 1000);
});
