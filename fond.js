// Le fond des pages membre, projet et boutique, en petits caractères qui vivent, comme le logo sur l'accueil
// (accueil.js) : le nom du membre (ou « Bientôt ») en immense, ou l'image du projet. Il s'efface autour des textes.
const Fond = (() => {
  // ---- RÉGLAGES ----
  const FOND = {
    largeur: 8, hauteur: 13,             // taille d'un caractère en px (comme FOND dans accueil.js)
    largeurTel: 6, hauteurTel: 10,       // la même, sur téléphone
    part: .94, partHaut: .8,             // place prise par le nom : part de la largeur, de la hauteur (au plus)
    etire: 1.7,                          // étirement maximal des lettres en hauteur (1 = aucun)
    force: .5,                           // intensité du nom (0 = invisible, 1 = blanc)
    forceImage: .34,                     // la même, pour l'image d'un projet
    plein: .26,                          // part de l'écran remplie par une image, au plus (les images claires sont calmées)
    infos: .22,                          // ce qui reste du fond derrière la colonne des infos d'un projet (1 = tout)
    images: 15, imagesTel: 8,            // dessins par seconde
    vitesse: .5,                         // vitesse des nuages
    souris: 130                          // rayon de l'effet de la souris en px (0 = sans)
  };
  const SIGNES = " ..,:;-=+*";           // du plus vide au plus plein ; les endroits pleins écrivent le nom ou le titre
  const CAPITALE = .7;                   // hauteur d'une majuscule de Jost, en part de la taille de police
  // les textes autour desquels le fond s'efface
  const TEXTES = ".logo, #nom, #infos p, #infos a, .tri button, .pied > *, " +
    "#retour, #titre, .projet-meta, .projet-texte, .equipe a, .equipe span, .projet-nav a, .boutique-bientot h1, .boutique-bientot p";

  const immobile = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const petit = matchMedia("(max-width: 700px)");
  const police = "500 100px Jost, sans-serif";

  let toile, c, mots, image = null, lettres, forme = null, cols, rangs, l, h, W = 0, H = 0;
  let temps = 0, sourisX = -999, sourisY = -999;

  // le nom ou l'image, ramené à la grille : ce qu'il remplit dans chaque case
  function preparer() {
    // sur téléphone, la barre d'adresse qui se cache change la hauteur : on ne refait rien
    if (forme && petit.matches && innerWidth === W) return;
    W = innerWidth; H = innerHeight;
    l = petit.matches ? FOND.largeurTel : FOND.largeur;
    h = petit.matches ? FOND.hauteurTel : FOND.hauteur;
    cols = Math.ceil(W / l); rangs = Math.ceil(H / h);
    const net = Math.min(devicePixelRatio || 1, 2);
    toile.width = W * net; toile.height = H * net;
    toile.style.width = W + "px"; toile.style.height = H + "px";

    const t = document.createElement("canvas");
    t.width = cols; t.height = rangs;
    const p = t.getContext("2d", { willReadFrequently: true });
    forme = image ? dessinerImage(p) : dessinerNom(p);
    c.setTransform(net, 0, 0, net, 0, 0);
    dessiner();
  }

  // l'image couvre tout l'écran ; ses gris sont étalés du noir au blanc, pour qu'une photo sombre se voie aussi
  function dessinerImage(p) {
    const e = Math.max(W / image.naturalWidth, H / image.naturalHeight);
    const lg = image.naturalWidth * e / l, ht = image.naturalHeight * e / h;
    p.imageSmoothingQuality = "high";
    p.drawImage(image, (cols - lg) / 2, (rangs - ht) / 2, lg, ht);
    const d = p.getImageData(0, 0, cols, rangs).data;
    const gris = Float32Array.from({ length: cols * rangs }, (_, k) =>
      (d[k * 4] * .3 + d[k * 4 + 1] * .59 + d[k * 4 + 2] * .11) / 255);
    const tri = gris.slice().sort(), noir = tri[Math.floor(tri.length * .1)], blanc = tri[Math.floor(tri.length * .97)];
    const etale = gris.map(v => Math.max(0, Math.min(1, (v - noir) / Math.max(.05, blanc - noir))));
    // image claire : on creuse les gris moyens jusqu'à ce qu'elle ne remplisse plus trop l'écran
    const moyenne = g => etale.reduce((t, v) => t + Math.pow(v, g), 0) / etale.length;
    let creux = 1;
    while (creux < 4 && moyenne(creux) > FOND.plein) creux += .25;
    return etale.map(v => Math.pow(v, creux));
  }

  // un mot par ligne, chacun sur toute la largeur
  function dessinerNom(p) {
    p.font = police;
    // sur téléphone tenu droit, le nom est couché : il se lit de haut en bas, sur toute la hauteur
    const couche = petit.matches && H > W, L = couche ? H : W, B = couche ? W : H;
    const lignes = mots.map(mot => {
      const m = p.measureText(mot);
      const ex = L * FOND.part / (m.actualBoundingBoxRight + m.actualBoundingBoxLeft);
      return { mot, ex, gauche: m.actualBoundingBoxLeft, cap: ex * 100 * CAPITALE };
    });
    // étirées en hauteur pour remplir l'écran, sans dépasser ni trop déformer
    const espace = B * .05, dispo = B * FOND.partHaut - espace * (lignes.length - 1);
    const etire = Math.min(FOND.etire, dispo / lignes.reduce((s, k) => s + k.cap, 0));
    let y = (B - lignes.reduce((s, k) => s + k.cap * etire, 0) - espace * (lignes.length - 1)) / 2;
    lignes.forEach(k => {
      y += k.cap * etire;
      const x = L * (1 - FOND.part) / 2 + k.gauche * k.ex;
      if (couche) p.setTransform(0, k.ex / h, -k.ex * etire / l, 0, (W - y) / l, x / h);
      else p.setTransform(k.ex / l, 0, 0, k.ex * etire / h, x / l, y / h);
      p.fillText(k.mot, 0, 0);
      y += espace;
    });
    const d = p.getImageData(0, 0, cols, rangs).data;
    return Float32Array.from({ length: cols * rangs }, (_, k) => d[k * 4 + 3] / 255);
  }

  // derrière les textes, le fond s'éclaircit en douceur (0 = vide, 1 = normal)
  function placeDesTextes() {
    const place = new Float32Array(cols * rangs).fill(1), zone = document.createRange();
    const effacer = (b, marge, reste) => {
      if (!b.width || b.bottom < -marge || b.top > H + marge) return;
      const y1 = Math.min(rangs, Math.ceil((b.bottom + marge) / h)), x1 = Math.min(cols, Math.ceil((b.right + marge) / l));
      for (let y = Math.max(0, Math.floor((b.top - marge) / h)); y < y1; y++)
        for (let x = Math.max(0, Math.floor((b.left - marge) / l)); x < x1; x++) {
          const dx = Math.max(b.left - x * l, x * l - b.right, 0), dy = Math.max(b.top - y * h, y * h - b.bottom, 0);
          const v = reste + (1 - reste) * Math.max(0, Math.min(1, (Math.hypot(dx, dy) - 4) / (marge - 4)));
          if (v < place[y * cols + x]) place[y * cols + x] = v;
        }
    };
    document.querySelectorAll(".projet-infos").forEach(e => effacer(e.getBoundingClientRect(), 110, FOND.infos));
    document.querySelectorAll(TEXTES).forEach(e => {
      if (e.firstChild) zone.selectNodeContents(e);
      for (const b of e.firstChild ? zone.getClientRects() : [e.getBoundingClientRect()]) effacer(b, 24, 0);
    });
    return place;
  }

  function dessiner() {
    if (!forme) return;
    const place = placeDesTextes(), r2 = FOND.souris * FOND.souris;
    c.clearRect(0, 0, W, H);
    c.fillStyle = "#fff";
    c.globalAlpha = image ? FOND.forceImage : FOND.force;
    const calme = image ? .6 : .2;       // les nuages mangent moins l'image que le nom : elle doit se reconnaître
    c.font = (h - 1) + "px Consolas, Menlo, monospace";
    c.textBaseline = "top";
    for (let y = 0; y < rangs; y++) for (let x = 0; x < cols; x++) {
      const k = y * cols + x, X = x * l, Y = y * h, plein = forme[k];
      const dx = X - sourisX, dy = Y - sourisY, pres = dx * dx + dy * dy;
      const lueur = pres < r2 * 4 ? Math.exp(-pres / r2) : 0;
      if (plein < .1 && lueur < .03) continue;
      const nuage = .5 + .25 * Math.sin(X * .006 + Math.sin(Y * .009 + temps) * 2 - temps * .6)
                       + .25 * Math.sin(Y * .013 - X * .004 + temps * .9);
      const v = (plein * (calme + (1 - calme) * nuage) + lueur * (.18 + .5 * plein)) * place[k];
      if (v < .06) continue;
      const rang = Math.floor(v * 1.45 * SIGNES.length);
      c.fillText(rang >= SIGNES.length ? lettres[(x + y * 3) % lettres.length] : SIGNES[rang], X, Y);
    }
  }

  function poser(texte) {
    mots = texte.trim().toUpperCase().split(/\s+/).filter(Boolean);
    lettres = [...mots.join("")];
    toile = document.createElement("canvas");
    c = toile.getContext("2d");
    if (!c || !lettres.length) return false;
    toile.className = "fond-page";
    toile.setAttribute("aria-hidden", "true");
    document.body.prepend(toile);
    return true;
  }

  // le nom d'un membre ; la promesse est tenue quand il est dessiné
  function nom(texte) {
    if (!poser(texte)) return Promise.resolve();
    // la police d'abord, sans l'attendre plus d'une seconde
    const jost = document.fonts.load(police, lettres.join("")).catch(() => {});
    jost.then(() => { if (forme) { forme = null; preparer(); } });
    return Promise.race([jost, new Promise(r => setTimeout(r, 1000))]).then(animer);
  }

  // l'image d'un projet, écrite avec les lettres de son titre ; sans image lisible, pas de fond
  function photo(adresse, titre) {
    if (!adresse || !poser(titre)) return;
    toile.classList.add("attend");
    const i = new Image();
    i.src = adresse;
    i.decode().then(() => {
      image = i;
      animer();
      toile.classList.remove("attend");
    }).catch(() => toile.remove());
  }

  function animer() {
    preparer();
    addEventListener("resize", preparer);
    let demande = 0;
    addEventListener("scroll", () => {
      cancelAnimationFrame(demande);
      demande = requestAnimationFrame(dessiner);
    }, { passive: true });
    if (immobile) return;
    if (matchMedia("(pointer: fine)").matches && FOND.souris) {
      addEventListener("pointermove", e => { sourisX = e.clientX; sourisY = e.clientY; }, { passive: true });
      document.documentElement.addEventListener("pointerleave", () => { sourisX = sourisY = -999; });
    }
    const images = petit.matches ? FOND.imagesTel : FOND.images;
    setInterval(() => {
      if (document.hidden) return;
      temps += FOND.vitesse / images;
      dessiner();
    }, 1000 / images);
  }

  return { nom, photo };
})();
