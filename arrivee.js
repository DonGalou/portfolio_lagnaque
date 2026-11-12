const ratio = sessionStorage.getItem("cableX");

if (ratio) {
  sessionStorage.removeItem("cableX");

  const svg = document.getElementById("cable");
  const trait = document.getElementById("cable-trait");
  const point = document.getElementById("cable-point");

  // tout ce qui va s'allumer : logo, nom, texte, tri, carrés de projets
  const elements = [...document.querySelectorAll("header a, #nom, #infos, #tri, .projet")];

  const carres = elements.map(el => {
    const r = el.getBoundingClientRect();
    return {
      el,
      r,
      x: r.left + r.width / 2,
      y: r.top + r.height / 2,
      allume: false
    };
  });

  const x1 = parseFloat(ratio) * window.innerWidth;
  const y1 = -20;

  // carré touché : le premier, en haut à gauche (à défaut, le bloc de texte)
  const premier = document.querySelector(".projet") || document.getElementById("infos");
  const cible = carres.find(c => c.el === premier);

  // remet tout à la normale
  function nettoyer() {
    carres.forEach(c => c.el.classList.remove("noir", "allume"));
    onde.remove();
  }

  // tout est noir au départ
  carres.forEach(c => c.el.classList.add("noir"));
  document.documentElement.classList.remove("arrivee");

  // distance entre le point d'impact et le bord le plus proche de chaque élément
  carres.forEach(c => {
    const dx = Math.max(c.r.left - cible.x, 0, cible.x - c.r.right);
    const dy = Math.max(c.r.top - cible.y, 0, cible.y - c.r.bottom);
    c.dist = Math.hypot(dx, dy);
  });
  const rayonMax = Math.max(...carres.map(c => c.dist)) + 100;

  // le cercle de l'onde, créé dans le SVG
  const onde = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  onde.setAttribute("fill", "none");
  onde.setAttribute("stroke", "#fff");
  onde.setAttribute("r", 0);
  onde.style.filter = "drop-shadow(0 0 8px #fff)";
  onde.style.opacity = 0;
  svg.appendChild(onde);

  // filet de sécurité : quoi qu'il arrive, tout se rallume au bout de 4,5 s
  setTimeout(nettoyer, 4500);

  // le câble : entrée par le haut jusqu'au carré
  const poignee1 = 100 + Math.random() * 250;
  const poignee2 = 100 + Math.random() * 250;

  trait.setAttribute(
    "d",
    `M ${x1} ${y1} C ${x1} ${y1 + poignee1}, ${cible.x} ${cible.y - poignee2}, ${cible.x} ${cible.y}`
  );

  const longueur = trait.getTotalLength();
  trait.style.strokeDasharray = longueur;
  trait.style.strokeDashoffset = longueur;
  point.setAttribute("cx", x1);
  point.setAttribute("cy", y1);
  point.style.opacity = 1;

  const duree = 1000;
  const debut = performance.now();

  function descendre(maintenant) {
    const t = Math.min((maintenant - debut) / duree, 1);

    trait.style.strokeDashoffset = longueur * (1 - t);
    const pos = trait.getPointAtLength(longueur * t);
    point.setAttribute("cx", pos.x);
    point.setAttribute("cy", pos.y);

    if (t < 1) requestAnimationFrame(descendre);
    else impact();
  }

  function impact() {
    // le câble s'efface, l'onde part du point d'impact
    trait.style.transition = "opacity 0.6s";
    trait.style.opacity = 0;

    onde.setAttribute("cx", cible.x);
    onde.setAttribute("cy", cible.y);

    const dureeOnde = Math.max(700, rayonMax * 0.8);
    const debutOnde = performance.now();

    function propager(maintenant) {
      const t = Math.min((maintenant - debutOnde) / dureeOnde, 1);
      const rayon = rayonMax * (1 - (1 - t) * (1 - t)); // l'onde ralentit en s'éloignant

      onde.setAttribute("r", rayon);
      onde.setAttribute("stroke-width", 0.5 + 3 * (1 - t));
      onde.style.opacity = 1 - t;

      // la boule gonfle à l'impact puis s'éteint
      point.setAttribute("r", 6 + 20 * Math.max(0, 1 - t * 4));
      point.style.opacity = Math.max(0, 1 - t * 2);

      // chaque élément s'allume quand l'onde le touche
      carres.forEach(c => {
        if (!c.allume && c.dist <= rayon) {
          c.allume = true;
          c.el.classList.add("allume");
        }
      });

      if (t < 1) requestAnimationFrame(propager);
      else setTimeout(nettoyer, 800);
    }
    requestAnimationFrame(propager);
  }

  requestAnimationFrame(descendre);
}