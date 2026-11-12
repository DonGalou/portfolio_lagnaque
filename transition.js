const trait = document.getElementById("cable-trait");
const point = document.getElementById("cable-point");

let enCours = false;

document.querySelectorAll(".carte").forEach(carte => {
  carte.addEventListener("click", e => {
    e.preventDefault();
    if (enCours) return;
    enCours = true;

    const lien = carte.href;
    const r = carte.getBoundingClientRect();
    const w = window.innerWidth;
    const h = window.innerHeight;

    // départ : bas de la carte ; arrivée : bas de l'écran, côté droit
    const x1 = r.left + r.width / 2;
    const y1 = r.bottom;
    const x2 = w * (0.1 + Math.random() * 0.8);
    const y2 = h + 20;

    const poignee1 = 100 + Math.random() * 250;
    const poignee2 = 100 + Math.random() * 250;

    trait.setAttribute(
      "d",
      `M ${x1} ${y1} C ${x1} ${y1 + poignee1}, ${x2} ${y2 - poignee2}, ${x2} ${y2}`
    );

    const longueur = trait.getTotalLength();
    trait.style.strokeDasharray = longueur;
    trait.style.strokeDashoffset = longueur;
    point.style.opacity = 1;

    const duree = 1200;
    const debut = performance.now();

    function animer(maintenant) {
      const t = Math.min((maintenant - debut) / duree, 1);
      const p = t * t; // départ et arrivée en douceur

      trait.style.strokeDashoffset = longueur * (1 - p);
      const pos = trait.getPointAtLength(longueur * p);
      point.setAttribute("cx", pos.x);
      point.setAttribute("cy", pos.y);

      if (t < 1) {
        requestAnimationFrame(animer);
        } else {
        sessionStorage.setItem("cableX", x2 / w);
        window.location.href = lien;
      }
    }
    requestAnimationFrame(animer);
  });
});

// si on revient en arrière, on remet tout à zéro
window.addEventListener("pageshow", () => {
  trait.setAttribute("d", "");
  trait.style.strokeDasharray = "";
  trait.style.strokeDashoffset = "";
  point.style.opacity = 0;
  enCours = false;
});