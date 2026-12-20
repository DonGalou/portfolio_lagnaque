// ============================================================
// L'ENTRÉE DU MUSÉE — le boîtier de CD-ROM, sur l'accueil du site classique
//
// En haut à droite de l'accueil, le boîtier fermé tourne (à la place du bouton
// « Entrez dans le musée »). Au clic, il grandit jusqu'à remplir l'écran en s'ouvrant,
// le CD sort et tourne, puis on passe au noir et on entre dans le musée (musee/).
//
// Deux vidéos pré-rendues (fond transparent), dans images/musee/intro/ :
//   boite-tourne (en boucle), boite-ouvre (ouverture + 2 tours du CD, d'un seul tenant)
// Fabriquées par outils/blender/boitier_animation.py (rendu de l'utilisateur),
// puis converties par outils/intro_videos.ps1 (.webm avec transparence + .mp4 de secours).
// Tant que les vidéos n'existent pas, le bouton texte reste : rien ne casse.
// ============================================================

const INTRO = {
  dossier: "images/musee/intro/",
  musee: "musee/",
  accelere: 4,        // au clic, le tour du boîtier finit 4 fois plus vite (il revient de face)
  agrandir: 1000,     // durée (ms) pendant laquelle la vidéo grandit jusqu'à remplir l'écran
  cdSorti: 2.2        // secondes : le CD est sorti ; après, un clic entre tout de suite
};                    // (le nombre de tours du CD est dans la vidéo : outils/intro_videos.ps1)

(function entreeMusee() {
  const bouton = document.getElementById("bouton-musee");
  const boitier = document.getElementById("boitier-musee");
  const fenetre = boitier?.querySelector(".boitier-fenetre");
  const plein = document.getElementById("intro-plein");
  if (!bouton || !boitier || !plein) return;
  const cadre = plein.querySelector(".intro-cadre");

  function video(nom, boucle, parent) {
    const v = document.createElement("video");
    v.className = "intro-video";
    v.muted = true;
    v.playsInline = true;
    v.loop = boucle;
    v.preload = "auto";
    v.setAttribute("aria-hidden", "true");
    // .webm (VP9, avec transparence) d'abord ; .mp4 sur fond noir sinon (vieux Safari)
    v.innerHTML = `<source src="${INTRO.dossier}${nom}.webm" type='video/webm; codecs="vp9"'>
                   <source src="${INTRO.dossier}${nom}.mp4" type="video/mp4">`;
    parent.appendChild(v);
    return v;
  }
  const tourne = video("boite-tourne", true, fenetre);
  const ouvre = video("boite-ouvre", false, cadre);
  let etat = "attente";     // attente → boite → ouverture (avec les tours du CD) → fin

  // ---------- 1. le boîtier tourne à la place du bouton ----------
  // (si la vidéo manque, on garde le bouton texte)
  tourne.addEventListener("playing", () => {
    if (etat !== "attente") return;
    etat = "boite";
    bouton.hidden = true;
    boitier.hidden = false;
  }, { once: true });
  tourne.play().catch(() => {});

  // ---------- 2. au clic : il finit son tour, puis grandit en s'ouvrant ----------
  boitier.addEventListener("click", e => {
    e.preventDefault();
    if (etat !== "boite") return;
    etat = "ouverture";
    tourne.loop = false;
    tourne.playbackRate = INTRO.accelere;
    if (tourne.ended) ouvrir();
    else tourne.addEventListener("ended", ouvrir, { once: true });
  });

  function ouvrir() {
    // la grande vidéo part exactement de là où est la petite (même image : le boîtier de face)
    const r = tourne.getBoundingClientRect();
    const l = Math.min(innerWidth * 1.61, innerHeight * 16 / 9);
    cadre.style.transition = "none";
    poser(r.left, r.top, r.width);
    plein.hidden = false;
    ouvre.currentTime = 0;
    ouvre.play().catch(() => {});
    ouvre.addEventListener("playing", () => {
      ouvre.classList.add("visible");
      boitier.classList.add("parti");
      // …puis elle grandit jusqu'au centre de l'écran, et le fond passe au noir
      requestAnimationFrame(() => {
        cadre.style.transition = `left ${INTRO.agrandir}ms ease-in-out, top ${INTRO.agrandir}ms ease-in-out, width ${INTRO.agrandir}ms ease-in-out`;
        poser((innerWidth - l) / 2, (innerHeight - l * 9 / 16) / 2, l);
        plein.classList.add("sombre");
      });
    }, { once: true });
  }
  function poser(x, y, largeur) {
    cadre.style.left = x + "px";
    cadre.style.top = y + "px";
    cadre.style.width = largeur + "px";
  }

  // ---------- 3. le CD tourne (dans la même vidéo, sans coupure), puis on entre ----------
  ouvre.addEventListener("ended", () => { if (etat === "ouverture") entrer(); });
  plein.addEventListener("click", e => {
    if (e.target.closest(".intro-passer")) entrer();
    else if (etat === "ouverture" && ouvre.currentTime > INTRO.cdSorti) entrer();
  });

  // ---------- l'entrée : noir, puis la page du musée ----------
  function entrer() {
    if (etat === "fin") return;
    etat = "fin";
    plein.classList.add("intro-noir");
    // le musée montrera l'écran du lecteur (noir, sablier, bruit du CD) : musee.js, LECTEUR
    try { sessionStorage.setItem("musee-lecteur", "1"); } catch (e) {}
    setTimeout(() => { location.href = INTRO.musee; }, 600);
  }

  // retour arrière depuis le musée (page gardée en mémoire par le navigateur) : on remet tout
  addEventListener("pageshow", e => {
    if (!e.persisted || etat === "boite") return;
    etat = "boite";
    plein.hidden = true;
    plein.classList.remove("sombre", "intro-noir");
    ouvre.pause();
    ouvre.classList.remove("visible");
    boitier.classList.remove("parti");
    tourne.loop = true;
    tourne.playbackRate = 1;
    tourne.play().catch(() => {});
  });
})();
