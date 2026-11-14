// ============================================================
// LE MUSÉE — La Gnaque
// Utilise : membres.js (les membres), donnees.js (echapper, slug, urlYoutube)
// et data/projets.json (les œuvres, gérées dans /admin).
//
// Les adresses :
//   musee/                        → l'accueil
//   musee/#garl               → la salle de Garl
//   musee/#garl/night-fever   → l'œuvre NIGHT FEVER, vue depuis la salle de Garl
//
// Chaque lieu a un nom de scène, qui sert pour SON rendu et SES zones :
//   accueil  → images/musee/salles/salle-hall.png    + data/musee/zones-salle-hall.json
//   Garl     → images/musee/salles/salle-garl.png    + data/musee/zones-salle-garl.json
//   une œuvre→ images/musee/salles/salle-oeuvre.png  + data/musee/zones-salle-oeuvre.json
// Tant qu'un rendu n'existe pas, on affiche la salle modèle et ses zones.
// ============================================================

// ---------- Réglages ----------
const DOSSIER_RENDUS = "../images/musee/salles/";
const DOSSIER_ZONES = "../data/musee/";
const RENDU_MODELE = "salle-modele.png";
const ZONES_MODELE = "salle-modele";
const TITRE_OEUVRE_ACCUEIL = "LA GNAQUE";      // l'image sur l'écran de l'accueil, s'il y en a un
const TEXTE_PRESENTATION = `
  <p>Créé en 2025 à Toulouse, La Gnaque est un collectif de créatifs ouvert
  à toute catégorie d'art.</p>
  <p>Cette richesse de diversité apporte à chaque membre l'occasion de
  collaborer avec les autres.</p>`;

// Zones de secours, si aucun fichier zones-*.json ne se charge.
const ZONES_SECOURS = {
  Ecran:   { gauche: 44.58, haut: 38.25, largeur: 10.85, hauteur: 16.27 },
  Pupitre: { gauche: 46.12, haut: 61.33, largeur: 7.76,  hauteur: 35.95 }
};

// ---------- Les données ----------
const membresParSlug = {};
Object.entries(membres).forEach(([id, m], i) => {
  membresParSlug[slug(m.nom)] = { ...m, id, slug: slug(m.nom), numero: i + 1 };
});
const membreParId = id => Object.values(membresParSlug).find(m => m.id === id);

let oeuvres = [];   // [{ slug, titre, image, video, equipe: { membre1: "rôle" }, ... }]

const dateDe = o => String(o.dateTri || o.date || "");
const oeuvresDe = m => oeuvres
  .filter(o => o.equipe[m.id])
  .sort((a, b) => dateDe(b).localeCompare(dateDe(a)));    // la plus récente d'abord
const typeDe = o => ({ video: "Vidéo", photo: "Photo" }[o.type] || o.type || "");
const nn = n => String(n).padStart(2, "0");

const $ = id => document.getElementById(id);
const scene = $("scene");
const imageScene = $("image-scene");

// ============================================================
// 1. Le rendu et les zones d'un lieu
// ============================================================

// affiche le rendu de la scène ; s'il n'existe pas encore, la salle modèle.
// Renvoie true si c'est bien le rendu propre à la scène.
function afficherRendu(nomScene) {
  return new Promise(resolve => {
    let propre = true;
    imageScene.onload = () => {
      scene.style.setProperty("--ratio", imageScene.naturalWidth / imageScene.naturalHeight);
      resolve(propre);
    };
    imageScene.onerror = () => {
      imageScene.onerror = null;
      propre = false;
      imageScene.src = DOSSIER_RENDUS + RENDU_MODELE;
    };
    imageScene.src = DOSSIER_RENDUS + nomScene + ".png";
  });
}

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
//   principale : liste de types ; la première zone trouvée reçoit le petit ▼ clignotant
function construireZones(zones, actions, principale) {
  const conteneur = $("zones");
  conteneur.innerHTML = "";
  const presents = Object.keys(zones).map(typeZone);
  const indice = principale.find(t => presents.includes(t) && actions[t]);

  Object.entries(zones).forEach(([nom, z]) => {
    const type = typeZone(nom);
    const a = actions[type];
    if (!a || (type === "Ecran" && !a.oeuvre)) return;

    const div = document.createElement("div");
    div.className = "zone zone-" + type.toLowerCase();
    div.style.left = z.gauche + "%";
    div.style.top = z.haut + "%";
    div.style.width = z.largeur + "%";
    div.style.height = z.hauteur + "%";

    if (type === "Ecran") {
      div.classList.add("ecran");
      const img = document.createElement("img");
      img.alt = "";
      img.onload = () => img.classList.add("prete");
      img.src = "../" + (a.oeuvre.imageEcran || a.oeuvre.image);
      div.append(img, Object.assign(document.createElement("div"), { className: "ecran-lignes" }));
    }
    if (type === indice) {
      div.insertAdjacentHTML("beforeend", `<span class="indice" aria-hidden="true">▼</span>`);
    }

    const bouton = document.createElement("button");
    bouton.className = "zone-bouton";
    bouton.setAttribute("aria-label", a.oeuvre ? `${a.etiquette} : ${a.oeuvre.titre}` : a.etiquette);
    bouton.innerHTML = `<span class="etiquette">${echapper(a.etiquette)}</span>`;
    bouton.addEventListener("click", a.faire);
    div.append(bouton);

    conteneur.append(div);
  });
}

function afficherBarre(lieu, retour, classique) {
  $("lieu").textContent = lieu;
  $("retour").hidden = retour === null;
  if (retour !== null) $("retour").href = retour;
  $("classique").href = classique;
  $("liste-classique").href = classique;
}

function afficherPlaque(html) {
  $("plaque").hidden = !html;
  $("plaque").innerHTML = html || "";
}

// ============================================================
// 2. Les fenêtres
// ============================================================
let declencheur = null;

function ouvrir(id) {
  declencheur = document.activeElement;
  $(id).hidden = false;
  $(id).querySelector(".fermer").focus();
}

function fermer(fond, rendreFocus = true) {
  if (fond.hidden) return;
  fond.hidden = true;
  if (fond.id === "fenetre-video") $("lecteur").innerHTML = "";   // coupe le son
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

// fenêtre du pupitre : un titre + une grille de vignettes (ou un texte)
function ouvrirListe(titre, vignettes, siVide) {
  $("titre-liste").textContent = titre;
  $("grille-liste").className = "grille";
  $("grille-liste").innerHTML = vignettes.length
    ? vignettes.map(v => `
        <a class="vignette" href="${v.lien}">
          <img src="${echapper(v.image)}" alt="">
          <span>${echapper(v.titre)}</span>
          ${v.lignes.map(l => `<small>${echapper(l)}</small>`).join("")}
        </a>`).join("")
    : `<p class="vide">${echapper(siVide)}</p>`;
  ouvrir("fenetre-liste");
}

function ouvrirTexte(titre, html) {
  $("titre-liste").textContent = titre;
  $("grille-liste").className = "texte";
  $("grille-liste").innerHTML = html;
  ouvrir("fenetre-liste");
}

// l'œuvre en grand : la vidéo avec le son, sinon l'image
function ouvrirOeuvre(oeuvre) {
  $("titre-video").textContent = oeuvre.titre;
  const id = (String(oeuvre.video).match(/embed\/([\w-]{11})/) || [])[1];
  $("lecteur").innerHTML = id
    ? `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0"
         title="${echapper(oeuvre.titre)}" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`
    : `<img src="../${echapper(oeuvre.image)}" alt="${echapper(oeuvre.titre)}">`;
  ouvrir("fenetre-video");
}

// ============================================================
// 3. Les trois sortes de lieux
//    Chacun renvoie : sa scène, son en-tête, sa plaque, ses actions de zones
// ============================================================
function choisirSalle() {
  ouvrirListe("Choisir une salle", Object.values(membresParSlug).map(m => ({
    lien: "#" + m.slug,
    image: `../images/${m.id}.png`,
    titre: `Salle ${nn(m.numero)} — ${m.nom}`,
    lignes: [m.role]
  })));
}

function lieuAccueil() {
  const oeuvre = oeuvres.find(o => o.titre === TITRE_OEUVRE_ACCUEIL) || oeuvres[0];
  return {
    scene: "salle-hall",
    lieu: "L'accueil",
    retour: null,
    classique: "../index.html",
    plaque: null,
    principale: ["Accueil", "Pupitre", "Plan"],
    actions: {
      Accueil: { etiquette: "Choisir une salle", faire: choisirSalle },
      Pupitre: { etiquette: "Choisir une salle", faire: choisirSalle },
      Plan:    { etiquette: "Plan du musée", faire: choisirSalle },
      Presentation: { etiquette: "Qui sommes-nous ?",
                      faire: () => ouvrirTexte("La Gnaque", TEXTE_PRESENTATION) },
      Ecran:   { etiquette: "Regarder", oeuvre, faire: () => ouvrirOeuvre(oeuvre) }
    }
  };
}

function lieuMembre(m) {
  const sesOeuvres = oeuvresDe(m);
  const vedette = sesOeuvres[0];       // l'écran montre son œuvre la plus récente
  return {
    scene: "salle-" + m.slug,
    lieu: `Salle ${nn(m.numero)} — ${m.nom}`,
    retour: "#",
    classique: `../membre.html?id=${encodeURIComponent(m.id)}`,
    plaque: `<strong>Salle ${nn(m.numero)}</strong>
             <span class="plaque-nom">${echapper(m.nom)}</span>
             <span>${echapper(m.role)}</span>`,
    principale: ["Pupitre"],
    actions: {
      Ecran: { etiquette: "Voir l'œuvre", oeuvre: vedette,
               faire: () => { location.hash = `${m.slug}/${vedette.slug}`; } },
      Pupitre: { etiquette: "Ses travaux", faire: () => ouvrirListe(`Les travaux de ${m.nom}`,
        sesOeuvres.map(o => ({
          lien: `#${m.slug}/${o.slug}`,
          image: "../" + o.image,
          titre: o.titre,
          lignes: [`${o.date} — ${typeDe(o)}`, o.equipe[m.id]]
        })),
        "Cette salle attend encore ses premières œuvres.") }
    }
  };
}

function lieuOeuvre(m, o) {
  const equipe = Object.entries(o.equipe)
    .map(([id, role]) => [membreParId(id), role])
    .filter(([mb]) => mb)
    .map(([mb, role]) => `<li><a href="#${mb.slug}">${echapper(mb.nom)}</a> — ${echapper(role)}</li>`)
    .join("");
  return {
    scene: "salle-oeuvre",
    lieu: `${m.nom} › ${o.titre}`,
    retour: "#" + m.slug,
    classique: `../projet.html?membre=${encodeURIComponent(m.id)}&projet=${encodeURIComponent(o.slug)}`,
    plaque: `<strong>${echapper(o.titre)}</strong>
             <span>${echapper(o.date)} — ${echapper(typeDe(o))}</span>
             <ul>${equipe}</ul>`,
    principale: ["Ecran"],
    actions: {
      Ecran: { etiquette: o.video ? "Regarder" : "Agrandir", oeuvre: o, faire: () => ouvrirOeuvre(o) }
    }
  };
}

// ============================================================
// 4. Naviguer : lire l'adresse (#…) et changer de lieu, avec un fondu
// ============================================================
let premierAffichage = true;

async function aller() {
  const [sm, so] = decodeURIComponent(location.hash.slice(1)).split("/").filter(Boolean);
  const m = membresParSlug[sm];
  const o = m && so && oeuvres.find(x => x.slug === so);
  const l = o ? lieuOeuvre(m, o) : m ? lieuMembre(m) : lieuAccueil();

  toutFermer();
  const voile = $("voile");
  if (!premierAffichage) {
    voile.classList.add("noir");
    await new Promise(r => setTimeout(r, 250));
  }

  const renduPropre = await afficherRendu(l.scene);
  // zones de la scène si son rendu existe, sinon celles de la salle modèle
  const zones = await chargerZones(renduPropre ? [l.scene, ZONES_MODELE] : [ZONES_MODELE]);
  construireZones(zones, l.actions, l.principale);
  afficherBarre(l.lieu, l.retour, l.classique);
  afficherPlaque(l.plaque);
  document.title = l.lieu + " — La Gnaque";

  voile.classList.remove("noir");
  premierAffichage = false;
}

window.addEventListener("hashchange", aller);

// ============================================================
// 5. Démarrage : charger les œuvres, puis afficher le lieu
// ============================================================
// donnees.js lit "data/projets.json" depuis la racine du site ;
// cette page est dans musee/, donc on remonte d'un dossier.
fetch("../data/projets.json", { cache: "no-cache" })
  .then(r => r.json())
  .then(d => {
    oeuvres = (d.projets || []).map(p => {
      const equipe = {};
      (p.equipe || []).forEach(e => { equipe[e.membre] = e.role; });
      return { ...p, slug: slug(p.titre), video: urlYoutube(p.video), equipe };
    });
  })
  .catch(() => {})
  .then(aller);
