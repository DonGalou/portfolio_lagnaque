// Sur téléphone, les photos cachent le fond : les petits caractères passent donc dans les photos.
// Elles arrivent en bas de l'écran écrites en lettres, et deviennent la vraie photo en montant.
// Pas d'arrivée en lettres pour ceux qui demandent moins d'animations.
// Sur ordinateur (à la souris) : les photos sont tout en lettres grises, et la vraie photo apparaît au survol (lettrer).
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
    const planche = Lettres.planche(W, H, l, h, net);
    for (let y = 0; y < rangs; y++) for (let x = 0; x < cols; x++) {
      const v = Math.max(0, Math.min(1, (gris[y * cols + x] - noir) / Math.max(.05, blanc - noir)));
      const rang = Math.floor(v * 1.3 * SIGNES.length);
      planche.poser(rang >= SIGNES.length ? mot[(x + y * 3) % mot.length] : SIGNES[rang], x * l, y * h, PHOTOS.force * (.35 + .65 * v));
    }
    planche.montrer(c);
    c.globalCompositeOperation = "destination-over";   // le noir, derrière les lettres
    c.fillRect(0, 0, lettres.width, lettres.height);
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
      if (!petit.matches || !img.complete || !img.naturalWidth || !b.height || entiere || b.top > innerHeight + 400)
        return oublier(o);
      if (!o.lettres || o.W !== b.width || o.H !== b.height) {
        // la photo est décodée à part, d'avance : sinon le défilement se bloque un instant
        if (!o.decodee) {
          if (o.decodee === undefined) { o.decodee = false; img.decode().catch(() => {}).then(() => { o.decodee = true; redessiner(); }); }
          return;
        }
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

  // ---- ORDINATEUR : la photo tout en lettres, révélée au survol à partir de la souris ----
  const LETTRES = {
    largeur: 5, hauteur: 8,              // taille d'un caractère en px (plus petit = on reconnaît mieux la photo)
    teinte: .45,                         // gris posé derrière chaque lettre (0 = lettres seules)
    duree: 550                           // durée de la révélation en ms
  };
  const souris = matchMedia("(hover: hover) and (pointer: fine)");
  const surOrdi = () => souris.matches && !petit.matches;
  let ecrites = [], delai = 0, tailles = null;

  // une toile de w × ht px, dessinée z fois plus fine
  function toileDe(w, ht, z, lue = false) {
    const t = document.createElement("canvas");
    t.width = Math.round(w * z); t.height = Math.round(ht * z);
    const c = t.getContext("2d", { willReadFrequently: lue });
    c.scale(z, z);
    c.imageSmoothingQuality = "high";
    return [t, c];
  }

  // prépare les deux images : la photo recadrée comme à l'écran, et la même en lettres
  function preparer(o, W, H) {
    const { img, mot } = o, l = LETTRES.largeur, h = LETTRES.hauteur;
    const cols = Math.ceil(W / l), rangs = Math.ceil(H / h), net = Math.min(devicePixelRatio || 1, 2);
    const e = Math.max(W / img.naturalWidth, H / img.naturalHeight), lg = img.naturalWidth * e, ht = img.naturalHeight * e;
    const [mini, m] = toileDe(cols, rangs, 1, true);
    m.drawImage(img, (W - lg) / 2 / l, (H - ht) / 2 / h, lg / l, ht / h);
    const d = m.getImageData(0, 0, cols, rangs).data;   // refusé si la photo vient d'un autre site
    const gris = Float32Array.from({ length: cols * rangs }, (_, k) =>
      (d[k * 4] * .3 + d[k * 4 + 1] * .59 + d[k * 4 + 2] * .11) / 255);
    const tri = gris.slice().sort(), noir = tri[Math.floor(tri.length * .05)], blanc = tri[Math.floor(tri.length * .97)];

    const [photo, cp] = toileDe(W, H, net), [lettres, c] = toileDe(W, H, net);
    cp.drawImage(img, (W - lg) / 2, (H - ht) / 2, lg, ht);
    c.fillStyle = "#050505";                            // cache les lettres du fond de page
    c.fillRect(0, 0, W, H);
    c.font = "bold " + h + "px Consolas, Menlo, monospace";
    c.textBaseline = "top";
    for (let y = 0; y < rangs; y++) for (let x = 0; x < cols; x++) {
      const v = Math.pow(Math.max(0, Math.min(1, (gris[y * cols + x] - noir) / Math.max(.05, blanc - noir))), .75);
      if (v < .04) continue;
      const g = 60 + 170 * v, rang = Math.floor(v / .6 * SIGNES.length);
      c.fillStyle = `rgb(${g}, ${g}, ${g})`;
      c.globalAlpha = LETTRES.teinte * v;
      c.fillRect(x * l, y * h, l, h);
      c.globalAlpha = .25 + .75 * v;
      c.fillText(rang >= SIGNES.length ? mot[(x + y * 3) % mot.length] : SIGNES[rang], x * l, y * h);
    }
    const [toile, vue] = toileDe(W, H, net);
    toile.className = "photo-ecrite";
    toile.setAttribute("aria-hidden", "true");
    toile.style.cssText = `left: ${img.offsetLeft}px; top: ${img.offsetTop}px; width: ${W}px; height: ${H}px`;
    if (o.toile) o.toile.remove();
    img.after(toile);
    Object.assign(o, { toile, vue, photo, lettres, cols, rangs, net, W, H, vus: null });
  }

  // part : 0 = en lettres, 1 = la vraie photo
  function montrer(o) {
    const { vue, photo, lettres, cols, rangs, net, W, H, part } = o, l = LETTRES.largeur, h = LETTRES.hauteur;
    if (part <= 0 || part >= 1 || !o.vus) {
      vue.clearRect(0, 0, W, H);
      vue.drawImage(part >= 1 ? photo : lettres, 0, 0, W, H);
      o.vus = new Uint8Array(cols * rangs).fill(part >= 1 ? 1 : 0);   // les cases où l'on voit la photo
      if (part <= 0 || part >= 1) return;
    }
    const loin = Math.hypot(Math.max(o.x, W - o.x), Math.max(o.y, H - o.y));
    for (let y = 0; y < rangs; y++) for (let x = 0; x < cols; x++) {
      const hasard = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
      const voir = Math.hypot(x * l - o.x, y * h - o.y) / loin * .7 + hasard * .3 > part ? 0 : 1;
      if (o.vus[y * cols + x] === voir) continue;   // seules les cases qui changent sont redessinées
      o.vus[y * cols + x] = voir;
      vue.drawImage(voir ? photo : lettres, x * l * net, y * h * net, l * net, h * net, x * l, y * h, l, h);
    }
  }

  function avancer(o, t) {
    if (!o.toile) { o.bouge = false; return; }   // fenêtre rétrécie pendant l'animation
    const pas = immobile ? 1 : Math.min(50, t - o.avant) / LETTRES.duree;
    o.avant = t;
    o.part = o.but ? Math.min(1, o.part + pas) : Math.max(0, o.part - pas);
    montrer(o);
    if (o.part !== o.but && o.toile.isConnected) requestAnimationFrame(s => avancer(o, s));
    else o.bouge = false;
  }

  function aller(o, but, ev) {
    o.but = but;
    if (!o.toile) return;
    if (ev && ev.type.startsWith("mouse")) {
      const b = o.toile.getBoundingClientRect();
      o.x = ev.clientX - b.left; o.y = ev.clientY - b.top;
    }
    if (o.bouge || o.part === but) return;
    o.bouge = true;
    o.avant = performance.now();
    requestAnimationFrame(s => avancer(o, s));
  }

  // écrit (ou réécrit après un changement de taille) une photo ; sinon laisse la photo normale
  function ecrireUne(o) {
    const { img } = o, W = img.offsetWidth, H = img.offsetHeight;
    if (!surOrdi()) {
      if (o.toile) o.toile.remove();
      o.toile = null; o.W = 0;
      img.classList.remove("en-lettres");
      return;
    }
    img.classList.add("en-lettres");
    if (!img.complete || !W || (o.W === W && o.H === H)) return;
    try {
      preparer(o, W, H);
      if (!o.placee) { o.x = W / 2; o.y = H / 2; o.placee = true; }
      montrer(o);
      aller(o, o.lien.matches(":hover") ? 1 : o.but);
    } catch (e) {
      img.classList.remove("en-lettres");
      o.perdue = true;
    }
  }

  function refaire() {
    clearTimeout(delai);
    delai = setTimeout(() => {
      ecrites = ecrites.filter(o => o.img.isConnected && !o.perdue);
      ecrites.forEach(ecrireUne);
    }, 150);
  }

  function lettrer(images) {
    if (!tailles) {
      tailles = new ResizeObserver(refaire);   // la taille de chaque photo, plus sûr que celle de la fenêtre
      souris.addEventListener("change", refaire);
    }
    ecrites = ecrites.filter(o => o.img.isConnected);
    images.forEach(img => {
      const lien = img.closest("a"), titre = lien.querySelector("h3");
      const mot = (img.alt || (titre ? titre.textContent : "")).toUpperCase().replace(/[^\p{L}\p{N}]/gu, "") || "LAGNAQUE";
      const o = { img, lien, mot: [...mot], part: 0, but: 0 };
      ecrites.push(o);
      tailles.observe(img);
      lien.addEventListener("mouseenter", ev => aller(o, 1, ev));
      lien.addEventListener("mouseleave", ev => aller(o, 0, ev));
      lien.addEventListener("focus", () => { if (lien.matches(":focus-visible")) aller(o, 1); });
      lien.addEventListener("blur", () => aller(o, 0));
      img.addEventListener("load", () => ecrireUne(o), { once: true });
      ecrireUne(o);
    });
  }

  return { brancher, colorer, lettrer };
})();
