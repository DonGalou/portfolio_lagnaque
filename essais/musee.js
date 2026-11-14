// ============================================================
// PROTOTYPE DU MUSÉE — La Gnaque
// Utilise : membres.js (les membres) et donnees.js (les projets, via /admin)
// ============================================================

// Positions des zones, mesurées dans Blender (3D/zones.json).
// Si le fichier ne se charge pas, on garde ces valeurs de secours.
const ZONES_SECOURS = {
  Ecran:   { gauche: 41.86, haut: 38.25, largeur: 16.27, hauteur: 16.27 },
  Pupitre: { gauche: 44.18, haut: 61.33, largeur: 11.64, hauteur: 35.95 }
};

// la vidéo qui passe sur l'écran du mur (titre exact dans /admin)
const TITRE_VIDEO_ECRAN = "LA GNAQUE";

// ---------- 0. Adapter la scène au format du rendu ----------
// (16/9 aujourd'hui, plus large une fois le rendu refait à 2880 x 1080)
const imageSalle = document.querySelector(".scene-image");
function reglerFormat() {
  if (imageSalle.naturalWidth) {
    document.getElementById("scene").style.setProperty(
      "--ratio", imageSalle.naturalWidth / imageSalle.naturalHeight);
  }
}
imageSalle.complete ? reglerFormat() : imageSalle.addEventListener("load", reglerFormat);

// ---------- 1. Placer les zones ----------
function placer(element, zone) {
  element.style.left = zone.gauche + "%";
  element.style.top = zone.haut + "%";
  element.style.width = zone.largeur + "%";
  element.style.height = zone.hauteur + "%";
}

fetch("../3D/zones.json", { cache: "no-cache" })
  .then(r => r.ok ? r.json() : Promise.reject())
  .then(d => d.zones)
  .catch(() => ZONES_SECOURS)
  .then(zones => {
    placer(document.getElementById("zone-ecran"), zones.Ecran);
    placer(document.getElementById("zone-pupitre"), zones.Pupitre);
  });

// ---------- 2. Ouvrir / fermer les fenêtres ----------
let declencheur = null;   // pour rendre le focus au bon bouton à la fermeture

function ouvrir(id) {
  declencheur = document.activeElement;
  const fond = document.getElementById(id);
  fond.hidden = false;
  fond.querySelector(".fermer").focus();
}

function fermer(fond) {
  fond.hidden = true;
  // arrêter le son de la vidéo en grand
  const lecteur = fond.querySelector("#lecteur-video");
  if (lecteur) lecteur.src = "about:blank";
  if (declencheur) declencheur.focus();
}

document.querySelectorAll(".fenetre-fond").forEach(fond => {
  // clic à côté de la fenêtre = fermer
  fond.addEventListener("click", e => { if (e.target === fond) fermer(fond); });
  fond.querySelectorAll("[data-fermer]").forEach(b =>
    b.addEventListener("click", e => { e.preventDefault(); fermer(fond); }));
});

document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  document.querySelectorAll(".fenetre-fond:not([hidden])").forEach(fermer);
});

// ---------- 3. Le pupitre : la liste des salles (une par membre) ----------
document.getElementById("grille-salles").innerHTML = Object.entries(membres)
  .map(([id, m]) => `
    <a class="vignette" href="../membre.html?id=${encodeURIComponent(id)}">
      <img src="../images/${encodeURIComponent(id)}.png" alt="">
      <span>${echapper(m.nom)}</span>
      <small>${echapper(m.role)}</small>
    </a>`)
  .join("");

document.getElementById("bouton-pupitre").addEventListener("click", () => ouvrir("fenetre-salles"));

// ---------- 4. L'écran du mur : la vidéo muette en boucle ----------
function idYoutube(urlIntegree) {
  const m = String(urlIntegree).match(/embed\/([\w-]{11})/);
  return m ? m[1] : null;
}

// donnees.js lit "data/projets.json" depuis la racine du site ;
// cette page d'essai est dans essais/, donc on remonte d'un dossier.
fetch("../data/projets.json", { cache: "no-cache" })
  .then(r => r.json())
  .then(d => (d.projets || []).map(p => {
    const equipe = {};
    (p.equipe || []).forEach(e => { equipe[e.membre] = e.role; });
    return { ...p, video: urlYoutube(p.video), equipe };
  }))
  .then(liste => {
  const projet = liste.find(p => p.titre === TITRE_VIDEO_ECRAN) || liste.find(p => p.video);
  const id = projet && idYoutube(projet.video);
  if (!id) return;

  // sur le mur : une image fixe (la couverture du projet, réglée dans /admin).
  // Pour une version retouchée exprès pour l'écran, remplace simplement ce chemin.
  const ecran = document.getElementById("ecran-image");
  ecran.addEventListener("load", () => ecran.classList.add("prete"));
  ecran.src = "../" + projet.image;

  // au clic : la vidéo en grand, avec le son, et son cartel
  document.getElementById("bouton-ecran").addEventListener("click", () => {
    document.getElementById("titre-video").textContent = projet.titre;
    document.getElementById("lecteur-video").src =
      `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;

    const equipe = Object.entries(projet.equipe || {})
      .filter(([idM]) => membres[idM])
      .map(([idM, role]) =>
        `<li><a href="../membre.html?id=${encodeURIComponent(idM)}">${echapper(membres[idM].nom)}</a> — ${echapper(role)}</li>`)
      .join("");

    document.getElementById("cartel-video").innerHTML = `
      <strong>${echapper(projet.titre)}</strong>
      ${echapper(projet.date)} — ${projet.type === "video" ? "Vidéo" : "Photo"}
      <ul>${equipe}</ul>`;

    ouvrir("fenetre-video");
  });
});
