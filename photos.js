// Sur téléphone, les photos cachent le fond : les petits caractères passent donc dans les photos.
// Elles arrivent en bas de l'écran écrites en lettres, et deviennent la vraie photo en montant.
// Rien sur ordinateur, ni pour ceux qui demandent moins d'animations.
const Photos = (() => {
  // ---- RÉGLAGES ----
  const PHOTOS = {
    largeur: 6, hauteur: 10,             // taille d'un caractère en px
    ligne: .74,                          // où la photo se révèle : part de la hauteur de l'écran (1 = tout en bas)
    passage: 190,                        // hauteur du mélange lettres / photo en px
    force: .8,                           // intensité des lettres (1 = blanc)
    images: 8                            // dessins par seconde quand on ne défile pas (0 = fixe)
  };
  const SIGNES = " ..,:;-=+*";           // comme fond.js
  const petit = matchMedia("(max-width: 700px)");
  const immobile = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const l = PHOTOS.largeur, h = PHOTOS.hauteur;
  let liste = [], temps = 0, demande = 0, lance = false;

  // la photo écrite en lettres, recadrée comme à l'écran (object-fit: cover)
  function ecrire(o, W, H) {
    const { img, mot } = o, cols = Math.ceil(W / l), rangs = Math.ceil(H / h), net = Math.min(devicePixelRatio || 1, 2);
    const t = document.createElement("canvas");
    t.width = cols; t.height = rangs;
    const p = t.getContext("2d", { willReadFrequently: true });
    const e = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const lg = img.naturalWidth * e / l, ht = img.naturalHeight * e / h;
    p.imageSmoothingQuality = "high";
    p.drawImage(img, (W / l - lg) / 2, (H / h - ht) / 2, lg, ht);
    const d = p.getImageData(0, 0, cols, rangs).data;   // refusé si la photo vient d'un autre site
    const gris = Float32Array.from({ length: cols * rangs }, (_, k) =>
      (d[k * 4] * .3 + d[k * 4 + 1] * .59 + d[k * 4 + 2] * .11) / 255);
    const tri = gris.slice().sort(), noir = tri[Math.floor(tri.length * .1)], blanc = tri[Math.floor(tri.length * .97)];

    const lettres = document.createElement("canvas");
    lettres.width = o.toile.width = Math.round(W * net);
    lettres.height = o.toile.height = Math.round(H * net);
    const c = lettres.getContext("2d");
    c.scale(net, net);
    c.fillStyle = "#000";
    c.fillRect(0, 0, W, H);
    c.fillStyle = "#fff";
    c.font = (h - 1) + "px Consolas, Menlo, monospace";
    c.textBaseline = "top";
    for (let y = 0; y < rangs; y++) for (let x = 0; x < cols; x++) {
      const v = Math.max(0, Math.min(1, (gris[y * cols + x] - noir) / Math.max(.05, blanc - noir)));
      const rang = Math.floor(v * 1.3 * SIGNES.length);
      c.globalAlpha = PHOTOS.force * (.35 + .65 * v);
      c.fillText(rang >= SIGNES.length ? mot[(x + y * 3) % mot.length] : SIGNES[rang], x * l, y * h);
    }
    o.toile.style.width = W + "px"; o.toile.style.height = H + "px";
    Object.assign(o, { lettres, cols, rangs, net, W, H });
  }

  // hors de l'écran, on rend la mémoire
  function oublier(o) {
    if (!o.lettres) return;
    o.lettres = null;
    o.toile.width = o.toile.height = 0;
  }

  function dessiner() {
    liste = liste.filter(o => o.img.isConnected);
    // en bas de page, la ligne descend : les dernières photos se révèlent aussi
    const reste = document.documentElement.scrollHeight - innerHeight - scrollY, fin = innerHeight * .3;
    const ligne = innerHeight * PHOTOS.ligne +
      Math.max(0, 1 - reste / fin) * (innerHeight * (1 - PHOTOS.ligne) + PHOTOS.passage / 2);
    liste.forEach(o => {
      const { img, toile } = o, b = img.getBoundingClientRect();
      const entiere = b.bottom < ligne - PHOTOS.passage / 2;   // déjà toute révélée
      if (!petit.matches || !img.complete || !img.naturalWidth || !b.height || entiere || b.top > innerHeight + 200)
        return oublier(o);
      if (!o.lettres || o.W !== b.width || o.H !== b.height) {
        try { ecrire(o, b.width, b.height); } catch (e) { toile.remove(); o.perdue = true; return; }
      }
      toile.style.left = img.offsetLeft + "px"; toile.style.top = img.offsetTop + "px";
      const c = toile.getContext("2d");
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, toile.width, toile.height);
      c.drawImage(o.lettres, 0, 0);
      c.setTransform(o.net, 0, 0, o.net, 0, 0);
      for (let y = 0; y < o.rangs; y++) {
        const montre = (ligne + PHOTOS.passage / 2 - b.top - y * h) / PHOTOS.passage;
        if (montre <= 0) break;
        if (montre >= 1) { c.clearRect(0, y * h, o.W, h); continue; }
        for (let x = 0; x < o.cols; x++) {
          const hasard = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
          const vague = .5 + .5 * Math.sin(x * .16 + Math.sin(y * .21 + temps) * 1.5 + temps * .7);
          if (montre > .55 * hasard + .45 * vague) c.clearRect(x * l, y * h, l, h);
        }
      }
    });
    liste = liste.filter(o => !o.perdue);
  }

  function redessiner() {
    cancelAnimationFrame(demande);
    demande = requestAnimationFrame(dessiner);
  }

  // les photos à écrire, avec les lettres d'un mot ; à rappeler quand on en ajoute
  function brancher(images, mot) {
    if (immobile) return;
    images.forEach(img => {
      const toile = document.createElement("canvas");
      toile.width = toile.height = 0;
      toile.className = "photo-lettres";
      toile.setAttribute("aria-hidden", "true");
      img.after(toile);
      liste.push({ img, toile, mot: [...(mot || img.alt).toUpperCase().replace(/[^\p{L}\p{N}]/gu, "") || "LAGNAQUE"] });
      if (!img.complete) img.addEventListener("load", redessiner, { once: true });
    });
    redessiner();
    if (lance) return;
    lance = true;
    addEventListener("scroll", redessiner, { passive: true });
    addEventListener("resize", redessiner);
    if (PHOTOS.images) setInterval(() => {
      if (document.hidden || !petit.matches) return;
      temps += 1.2 / PHOTOS.images;
      dessiner();
    }, 1000 / PHOTOS.images);
  }

  // écran tactile : la rangée de photos la plus proche du milieu de l'écran passe en couleur
  // (classe « couleur », style.css) ; en bas de page le milieu descend, pour atteindre les dernières
  let aColorer = [], attente = 0;
  function choisir() {
    aColorer = aColorer.filter(img => img.isConnected);
    const reste = document.documentElement.scrollHeight - innerHeight - scrollY;
    const milieu = innerHeight * (.5 + .4 * Math.max(0, 1 - reste / (innerHeight * .4)));
    const places = aColorer.map(img => {
      const b = img.getBoundingClientRect();
      return b.height ? Math.abs((b.top + b.bottom) / 2 - milieu) : Infinity;
    });
    const proche = Math.min(...places);
    aColorer.forEach((img, i) => img.classList.toggle("couleur", places[i] < proche + 2));
  }
  function recolorer() {
    cancelAnimationFrame(attente);
    attente = requestAnimationFrame(choisir);
  }
  function colorer(images) {
    if (!aColorer.length) {
      addEventListener("scroll", recolorer, { passive: true });
      addEventListener("resize", recolorer);
    }
    aColorer.push(...images);
    recolorer();
  }

  return { brancher, colorer };
})();
