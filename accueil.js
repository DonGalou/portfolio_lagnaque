// L'accueil : l'ouverture (un coup de mâchoire, puis la page) et le fond (le logo écrit en petits
// caractères, d'après l'esprit d'ertdfgcvb.xyz). Essais : essais/accueil-logo.html (version « Lettres »).
(() => {
  // ---- RÉGLAGES ----
  const FOND = {
    largeur: 8, hauteur: 13,             // taille d'un caractère en px
    largeurTel: 6, hauteurTel: 10,       // la même, sur téléphone
    force: .5,                           // intensité (0 = invisible, 1 = blanc)
    images: 15, imagesTel: 8,            // dessins par seconde
    vitesse: .16,                        // vitesse des nuages
    souris: 130,                         // rayon de l'effet de la souris en px (0 = sans)
    eclat: 1300                          // durée de l'éclatement du logo en ms
  };
  const CLAQUEMENT = 1410;               // moment du claquement (animation « mord » de style.css) en ms
  const SIGNES = " ..,:;-=+*", NOM = "LAGNAQUE";   // du plus vide au plus plein ; les endroits pleins écrivent le nom
  // les textes autour desquels le fond s'efface
  const TEXTES = ".intro p, .carte p, .derniers h2, .dernier.actif > div, .carrousel-points button, .pied > *, .boitier-legende, .bouton-boutique";

  const racine = document.documentElement;
  const machoire = document.getElementById("machoire");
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
  let W = 0, H = 0;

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

  // le logo ramené à la taille de la grille : ce qu'il remplit dans chaque case
  async function preparer() {
    // sur téléphone, la barre d'adresse qui se cache change la hauteur : on ne refait rien
    if (forme && petit.matches && innerWidth === W) return;
    const image = machoire.querySelector("img");
    await image.decode().catch(() => {});
    W = innerWidth; H = innerHeight;
    l = petit.matches ? FOND.largeurTel : FOND.largeur;
    h = petit.matches ? FOND.hauteurTel : FOND.hauteur;
    cols = Math.ceil(W / l); rangs = Math.ceil(H / h);
    const net = Math.min(devicePixelRatio || 1, 2);
    toile.width = W * net; toile.height = H * net;
    toile.style.width = W + "px"; toile.style.height = H + "px";
    c.setTransform(net, 0, 0, net, 0, 0);
    const t = document.createElement("canvas");
    t.width = cols; t.height = rangs;
    const p = t.getContext("2d", { willReadFrequently: true });
    p.imageSmoothingQuality = "high";
    const lg = machoire.offsetWidth / l, ht = machoire.offsetHeight / h;
    p.drawImage(image, (cols - lg) / 2, (rangs - ht) / 2, lg, ht);
    const d = p.getImageData(0, 0, cols, rangs).data;
    forme = Float32Array.from({ length: cols * rangs }, (_, k) => d[k * 4 + 3] / 255);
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
    const suite = 1 - Math.pow(1 - e, 3), depart = petit.matches ? .6 : .68, taille = depart + (1 - depart) * suite;
    const souffle = Math.sin(Math.PI * Math.pow(e, .55)) * Math.min(W, H) * .22;
    c.clearRect(0, 0, W, H);
    c.fillStyle = "#fff";
    c.globalAlpha = 1 - (1 - FOND.force) * suite;
    c.font = (h - 1) + "px Consolas, Menlo, monospace";
    c.textBaseline = "top";
    for (let y = 0; y < rangs; y++) for (let x = 0; x < cols; x++) {
      const k = y * cols + x;
      let X = x * l, Y = y * h, v = forme[k];
      const dx = X - sourisX, dy = Y - sourisY, pres = dx * dx + dy * dy;
      const lueur = FOND.souris && pres < FOND.souris * FOND.souris * 4 ? Math.exp(-pres / (FOND.souris * FOND.souris)) : 0;
      if (v < .03 && lueur < .03) continue;
      const nuage = bruit(X * .006, Y * .006 - temps * .5, temps) * .7 + bruit(X * .018, Y * .018, temps * 1.7 + 9) * .3;
      const densite = Math.max(.1, Math.min(1, (nuage - .27) * 2.1));
      v = v * (densite + (1 - densite) * (1 - suite)) + lueur * (.18 + .5 * v) * suite;
      v *= 1 - (1 - place[k]) * suite;
      if (e < 1) {
        const cx = X - W / 2, cy = Y - H / 2, n = Math.hypot(cx, cy) || 1, jet = souffle * hasard[k] * hasard[k];
        X = W / 2 + cx * taille + cx / n * jet;
        Y = H * (.48 + .02 * suite) + cy * taille + cy / n * jet;
      }
      if (v > .06) {
        const rang = Math.floor(v * 1.45 * SIGNES.length);
        c.fillText(rang >= SIGNES.length ? NOM[(x + y * 3) & 7] : SIGNES[rang], X, Y);
      }
    }
    if (e === 1) debutEclat = 0;
  }

  function eclater() {
    debutEclat = performance.now();
    const suite = () => { dessiner(); if (debutEclat) requestAnimationFrame(suite); };
    suite();
  }

  preparer();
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
})();
