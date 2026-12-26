// L'accueil : l'ouverture (un coup de mâchoire, puis la page) et le fond (le logo écrit en petits
// caractères, d'après l'esprit d'ertdfgcvb.xyz). Essais : essais/accueil-logo.html (version « Lettres »).
// Logo.ecrire(nom) remplace « LA GNAQUE », entre les dents, par le nom d'un membre ; Logo.ecrire("") le remet.
const Logo = (() => {
  // ---- RÉGLAGES ----
  const FOND = {
    largeur: 5, hauteur: 8,              // taille d'un caractère en px
    largeurTel: 3, hauteurTel: 5,        // la même, sur téléphone
    force: .6,                           // intensité en haut de page (0 = invisible, 1 = blanc)
    forceTel: .95,                       // la même, sur téléphone
    forceBas: .4,                        // la même, derrière les derniers projets
    dents: .2, lettres: .6,              // ce que les nuages laissent au moins des dents, des lettres (1 = tout)
    noms: 1,                             // la même, pour le nom d'un membre : plus plein, pour bien le lire
    change: 450,                         // durée du passage d'un nom à l'autre en ms
    images: 15, imagesTel: 8,            // dessins par seconde
    vitesse: .16,                        // vitesse des nuages
    souris: 130,                         // rayon de l'effet de la souris en px (0 = sans)
    eclat: 1300                          // durée de l'éclatement du logo en ms
  };
  const CLAQUEMENT = 1410;               // moment du claquement (animation « mord » de style.css) en ms
  const SIGNES = " ..,:;-=+*", NOM = "LA GNAQUE";   // du plus vide au plus plein ; les endroits pleins écrivent le nom
  const IMAGE = { l: 1600, h: 1067, x: 80, y: 85, x2: 1525, y2: 1015, lettres: 1060, milieu: 860 };   // logo-grand.webp : où sont les dents, largeur et milieu des lettres
  // les textes autour desquels le fond s'efface
  const TEXTES = ".intro p, .carte-nom, .derniers h2, .dernier.actif > div, .carrousel-points button, .pied > *, .boitier-legende, .bouton-boutique";

  const racine = document.documentElement;
  const machoire = document.getElementById("machoire");
  const gueule = document.getElementById("gueule");   // la place du logo dans la page
  const toile = document.getElementById("fond-lettres"), c = toile.getContext("2d");
  const immobile = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const souris = matchMedia("(pointer: fine)").matches;
  const petit = matchMedia("(max-width: 700px)");

  // ---- L'OUVERTURE ----
  let fin = null, tremble = null;

  function montrerPage() {
    if (!racine.classList.contains("ouverture")) return;
    clearTimeout(fin);
    clearInterval(tremble);
    racine.classList.remove("ouverture");
    try { sessionStorage.setItem("ouverture-vue", "1"); } catch (e) {}
    eclater();
  }

  if (racine.classList.contains("ouverture")) {
    // un clic, une touche, la molette ou le doigt : on passe tout de suite à la page
    ["pointerdown", "keydown", "wheel", "touchmove"].forEach(e =>
      addEventListener(e, montrerPage, { once: true, passive: true }));
    // le trait tremble comme redessiné à la main, 5 fois par seconde (pas sur téléphone : batterie)
    if (souris) {
      machoire.classList.add("tremble");
      let n = 0;
      tremble = setInterval(() =>
        document.getElementById("tremble-bruit").setAttribute("seed", 1 + (n++ % 4)), 200);
    }
    const pret = machoire.querySelector("img").decode().catch(() => {});
    Promise.race([pret, new Promise(r => setTimeout(r, 1500))]).then(() => setTimeout(() => {
      if (!racine.classList.contains("ouverture")) return;
      machoire.classList.add("mord");
      fin = setTimeout(montrerPage, CLAQUEMENT);
    }, 350));
  }

  // ---- LE FOND ----
  let l, h, cols, rangs, forme = null, hasard, temps = 20, debutEclat = 0, sourisX = -999, sourisY = -999;
  let W = 0, H = 0, cadre = null, dents, noms = {}, nom = "", avant = "", debutNom = 0;

  // les nuages : un bruit doux
  const tirage = Float32Array.from({ length: 4096 }, Math.random);
  const alea = (x, y, z) => tirage[(x * 73 + y * 179 + z * 283) & 4095];
  function bruit(x, y, z) {
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
    const d = t => t * t * (3 - 2 * t), u = d(x - X), v = d(y - Y), w = d(z - Z);
    const plan = k => {
      const a = alea(X, Y, k), b = alea(X + 1, Y, k), e = alea(X, Y + 1, k), g = alea(X + 1, Y + 1, k);
      return (a + (b - a) * u) * (1 - v) + (e + (g - e) * u) * v;
    };
    return plan(Z) * (1 - w) + plan(Z + 1) * w;
  }

  // où poser le logo : entier dans sa place ; sur téléphone, les lettres prennent la largeur et des dents dépassent
  function mesurer() {
    const b = gueule.getBoundingClientRect(), tel = petit.matches;
    const e = Math.min(b.height / (IMAGE.y2 - IMAGE.y), tel ? b.width * .92 / IMAGE.lettres : b.width / (IMAGE.x2 - IMAGE.x));
    return {
      e,
      x: b.left + b.width / 2 - (tel ? IMAGE.milieu : (IMAGE.x + IMAGE.x2) / 2) * e,
      y: b.top + scrollY + b.height / 2 - (IMAGE.y + IMAGE.y2) / 2 * e
    };
  }

  // un dessin fait dans les pixels du logo, ramené à la grille : ce qu'il remplit dans chaque case
  function ramener(tracer) {
    const t = document.createElement("canvas");
    t.width = cols; t.height = rangs;
    const p = t.getContext("2d", { willReadFrequently: true });
    p.imageSmoothingQuality = "high";
    p.setTransform(cadre.e / l, 0, 0, cadre.e / h, cadre.x / l, cadre.y / h);
    tracer(p);
    const d = p.getImageData(0, 0, cols, rangs).data;
    return Float32Array.from({ length: cols * rangs }, (_, k) => d[k * 4 + 3] / 255);
  }

  // le logo sans ses lettres (dents), ou seulement ses lettres : la même découpe que la morsure (.m-lettres, style.css)
  function morceau(p, lettres) {
    const image = machoire.querySelector("img");
    const points = getComputedStyle(machoire.querySelector(".m-lettres")).clipPath.match(/[\d.]+(?=%)/g).map(Number);
    p.beginPath();
    if (!lettres) p.rect(0, 0, IMAGE.l, IMAGE.h);
    for (let i = 0; i < points.length; i += 2)
      p[i ? "lineTo" : "moveTo"](points[i] / 100 * IMAGE.l, points[i + 1] / 100 * IMAGE.h);
    p.closePath();
    p.clip("evenodd");
    p.drawImage(image, 0, 0, IMAGE.l, IMAGE.h);
  }

  function formeDuNom(n) {
    return noms[n] = noms[n] || ramener(p => n ? NomLogo.tracer(p, n) : morceau(p, true));
  }

  async function preparer() {
    await machoire.querySelector("img").decode().catch(() => {});
    const place = mesurer();
    // sur téléphone, la barre d'adresse qui se cache change la hauteur : on ne refait rien
    if (forme && innerWidth === W && (petit.matches || innerHeight === H) &&
      ["e", "x", "y"].every(k => Math.abs(place[k] - cadre[k]) < .5 * (k === "e" ? .001 : 1))) return;
    cadre = place;
    W = innerWidth; H = innerHeight;
    l = petit.matches ? FOND.largeurTel : FOND.largeur;
    h = petit.matches ? FOND.hauteurTel : FOND.hauteur;
    cols = Math.ceil(W / l); rangs = Math.ceil(H / h);
    const net = Math.min(devicePixelRatio || 1, 2);
    toile.width = W * net; toile.height = H * net;
    toile.style.width = W + "px"; toile.style.height = H + "px";
    c.setTransform(net, 0, 0, net, 0, 0);
    noms = {};
    dents = ramener(p => morceau(p, false));
    forme = formeDuNom(nom);
    hasard = Float32Array.from({ length: cols * rangs }, Math.random);
    dessiner();
  }

  // la place exacte des mots, ligne par ligne (un titre occupe toute la largeur, pas ses mots)
  function rectanglesDesTextes() {
    const liste = [], zone = document.createRange();
    document.querySelectorAll(TEXTES).forEach(e => {
      const textes = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
      let vide = true;
      while (textes.nextNode()) {
        if (!textes.currentNode.data.trim()) continue;
        zone.selectNodeContents(textes.currentNode);
        liste.push(...zone.getClientRects());
        vide = false;
      }
      if (vide) liste.push(e.getBoundingClientRect());
    });
    return liste;
  }

  // derrière les textes, le fond s'éclaircit en douceur (0 = vide, 1 = normal)
  function placeDesTextes() {
    const place = new Float32Array(cols * rangs).fill(1), marge = 24, mini = petit.matches ? .16 : 0;
    rectanglesDesTextes().forEach(b => {
      if (!b.width || b.bottom < -marge || b.top > H + marge) return;
      const y1 = Math.min(rangs, Math.ceil((b.bottom + marge) / h)), x1 = Math.min(cols, Math.ceil((b.right + marge) / l));
      for (let y = Math.max(0, Math.floor((b.top - marge) / h)); y < y1; y++)
        for (let x = Math.max(0, Math.floor((b.left - marge) / l)); x < x1; x++) {
          const dx = Math.max(b.left - x * l, x * l - b.right, 0), dy = Math.max(b.top - y * h, y * h - b.bottom, 0);
          const v = Math.max(mini, Math.min(1, (Math.hypot(dx, dy) - 4) / (marge - 4)));
          if (v < place[y * cols + x]) place[y * cols + x] = v;
        }
    });
    return place;
  }

  function dessiner() {
    if (!forme || racine.classList.contains("ouverture")) return;
    const place = placeDesTextes();
    // l'éclatement : du logo blanc du départ vers le grand logo du fond
    const e = debutEclat ? Math.min((performance.now() - debutEclat) / FOND.eclat, 1) : 1;
    const suite = 1 - Math.pow(1 - e, 3);
    const echelle = machoire.offsetWidth * (petit.matches ? .6 : .68) / (IMAGE.l * cadre.e);   // comme .machoire (style.css)
    const milieuX = cadre.x + IMAGE.l * cadre.e / 2, milieuY = cadre.y + IMAGE.h * cadre.e / 2;
    const souffle = Math.sin(Math.PI * Math.pow(e, .55)) * Math.min(W, H) * .22;
    c.clearRect(0, 0, W, H);
    c.fillStyle = "#fff";
    const descente = Math.min(1, scrollY / (H * .4));   // 0 = en haut de page, 1 = devant les derniers projets
    const haut = petit.matches ? FOND.forceTel : FOND.force, force = haut + (FOND.forceBas - haut) * descente;
    const opacite = 1 - (1 - force) * suite;
    c.globalAlpha = opacite;
    // d'un nom à l'autre : les cases changent une à une, au hasard
    const change = debutNom && !immobile ? Math.min((performance.now() - debutNom) / FOND.change, 1) : 1;
    const ancien = formeDuNom(avant), motNouveau = lettresDe(nom), motAncien = lettresDe(avant);
    if (change === 1) debutNom = 0;
    c.font = (h - 1) + "px Consolas, Menlo, monospace";
    c.textBaseline = "top";
    for (let y = 0; y < rangs; y++) for (let x = 0; x < cols; x++) {
      const k = y * cols + x;
      const reste = change <= hasard[k], lettre = reste ? ancien[k] : forme[k];
      let X = x * l, Y = y * h, v = Math.max(dents[k], lettre);
      const dx = X - sourisX, dy = Y - sourisY, pres = dx * dx + dy * dy;
      const lueur = FOND.souris && pres < FOND.souris * FOND.souris * 4 ? Math.exp(-pres / (FOND.souris * FOND.souris)) : 0;
      if (v < .03) continue;             // la souris allume le logo, jamais le vide autour
      const nuage = bruit(X * .006, Y * .006 - temps * .5, temps) * .7 + bruit(X * .018, Y * .018, temps * 1.7 + 9) * .3;
      const densite = Math.max(lettre > dents[k] ? ((reste ? avant : nom) ? FOND.noms : FOND.lettres) : FOND.dents, Math.min(1, (nuage - .27) * 2.1));
      v = v * (densite + (1 - densite) * (1 - suite)) + lueur * (.18 + .5 * v) * suite;
      v *= 1 - (1 - place[k]) * suite;
      if (e < 1) {
        const cx = X - W / 2, cy = Y - H / 2, n = Math.hypot(cx, cy) || 1, jet = souffle * hasard[k] * hasard[k];
        X = (W / 2 + (X - milieuX) * echelle) * (1 - suite) + X * suite + cx / n * jet;
        Y = (H * .48 + (Y - milieuY) * echelle) * (1 - suite) + Y * suite + cy / n * jet;
      }
      if (v > .06) {
        const rang = Math.floor(v * 1.45 * SIGNES.length), mot = reste ? motAncien : motNouveau;
        c.fillText(rang >= SIGNES.length ? mot[(x + y * 3) % mot.length] : SIGNES[rang], X, Y);
      }
    }
    if (e === 1) debutEclat = 0;
  }

  function lettresDe(n) {
    return [...(n || NOM).toUpperCase().replace(/[^\p{L}\p{N}]/gu, "") || "LAGNAQUE"];
  }

  function ecrire(n) {
    if (n === nom) return;
    avant = nom; nom = n;
    if (!forme) return;                  // pas encore prêt : preparer() prendra le bon nom
    forme = formeDuNom(nom);
    debutNom = performance.now();
    const suite = () => { dessiner(); if (debutNom && !debutEclat) requestAnimationFrame(suite); };
    if (!racine.classList.contains("ouverture")) suite();
  }

  function eclater() {
    debutEclat = performance.now();
    const suite = () => { dessiner(); if (debutEclat) requestAnimationFrame(suite); };
    suite();
  }

  new ResizeObserver(preparer).observe(gueule);   // appelé aussi au départ
  addEventListener("resize", preparer);
  let demande = 0;
  addEventListener("scroll", () => {
    cancelAnimationFrame(demande);
    demande = requestAnimationFrame(dessiner);
  }, { passive: true });
  if (immobile) {
    setInterval(dessiner, 1000);         // fixe, mais il suit les textes du carrousel
  } else {
    if (souris) {
      addEventListener("pointermove", ev => { sourisX = ev.clientX; sourisY = ev.clientY; }, { passive: true });
      racine.addEventListener("pointerleave", () => { sourisX = sourisY = -999; });
    }
    const images = petit.matches ? FOND.imagesTel : FOND.images;
    setInterval(() => {
      if (document.hidden || debutEclat) return;
      temps += FOND.vitesse / images;
      dessiner();
    }, 1000 / images);
  }

  // ---- LES MEMBRES : leur nom dans le logo ----
  const TOUR = 2800;                     // durée de chaque nom en ms, quand ils défilent tout seuls
  // les lettres du nom se mélangent, puis se remettent en place de gauche à droite ; le vrai texte ne bouge pas,
  // le mélange est dessiné par-dessus (data-melange, style.css)
  function melanger(e) {
    if (immobile) return;
    const lettres = [...e.textContent.trim()], signes = ".,:;-=+*LAGNAQUE";
    let n = -4;                          // lettres remises en place ; part de moins loin = plus long
    clearInterval(e.minuteur);
    e.minuteur = setInterval(() => {
      n += .5;
      if (n >= lettres.length) { clearInterval(e.minuteur); e.removeAttribute("data-melange"); return; }
      e.dataset.melange = lettres.map((c, i) =>
        c === " " || i < n ? c : signes[Math.floor(Math.random() * signes.length)]).join("");
    }, 32);
  }

  function brancher(cartes) {
    cartes = [...cartes];
    let rang = -1, pause = false, minuteur = 0;
    // écrit le nom d'un membre dans le logo et allume celui du dessous (.choisie, style.css) ; -1 = LA GNAQUE
    function choisir(i) {
      if (i >= 0 && i !== rang) melanger(cartes[i].querySelector(".carte-nom"));
      rang = i;
      ecrire(i < 0 ? "" : cartes[i].textContent.trim());
      cartes.forEach((k, j) => k.classList.toggle("choisie", j === i));
      gueule.classList.toggle("cliquable", i >= 0);
      relancer();
    }
    // sans rien toucher, le logo fait le tour des membres ; il attend quand la souris est dessus
    function relancer() {
      clearTimeout(minuteur);
      if (!immobile) minuteur = setTimeout(() => {
        if (pause || document.hidden || scrollY > innerHeight * .6 || racine.classList.contains("ouverture")) return relancer();
        choisir(rang + 1 < cartes.length ? rang + 1 : -1);
      }, TOUR);
    }
    const souris = matchMedia("(hover: hover) and (pointer: fine)");
    cartes.forEach((carte, i) => {
      carte.addEventListener("mouseenter", () => { if (souris.matches) { pause = true; choisir(i); } });
      carte.addEventListener("mouseleave", () => { pause = false; relancer(); });
      carte.addEventListener("focus", () => { if (carte.matches(":focus-visible")) { pause = true; choisir(i); } });
      carte.addEventListener("blur", () => { pause = false; relancer(); });
      carte.addEventListener("click", () => { pause = true; choisir(i); });
    });
    // le grand nom se clique aussi (au clavier, les liens du dessous suffisent)
    gueule.addEventListener("mouseenter", () => { if (souris.matches) pause = true; });
    gueule.addEventListener("mouseleave", () => { pause = false; relancer(); });
    gueule.addEventListener("click", () => { if (rang >= 0) cartes[rang].click(); });
    addEventListener("pageshow", () => { pause = false; relancer(); });
  }
  return { ecrire, brancher };
})();
