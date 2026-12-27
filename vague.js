// De l'accueil à la page d'un membre : les lettres inondent l'écran depuis les bords et se referment
// sur le clic, puis la page du membre s'ouvre depuis ce même point. Aux endroits pleins, elles écrivent son nom.
// Chargé dans le <head> de membre.html (l'écran doit être couvert dès le premier affichage).
const Vague = (() => {
  // ---- RÉGLAGES ----
  const VAGUE = {
    aller: 700, retour: 600,             // durées en ms
    seul: 700,                           // temps où le grand nom reste seul, une fois la page découverte, en ms
    attente: 8000,                       // il reste seul le temps que les photos chargent, mais jamais plus longtemps (ms)
    bord: .18,                           // largeur du bord effiloché (part de la distance totale)
    largeur: 8, hauteur: 13,             // taille d'un caractère en px (comme FOND dans accueil.js)
    largeurTel: 6, hauteurTel: 10        // la même, sur téléphone
  };
  const SIGNES = " ..,:;-=+*";           // du plus vide au plus plein

  const immobile = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let toile = null, enCours = false;

  function retirer() {
    if (toile) toile.remove();
    toile = null;
    enCours = false;
  }

  // prépare la toile ; rend une fonction qui dessine le mur, front de 0 à 1 :
  // il se referme sur le départ, ou (vide) s'ouvre à partir de lui
  function mur(nom, departX, departY) {
    retirer();
    toile = document.createElement("canvas");
    toile.id = "vague";
    document.documentElement.appendChild(toile);
    const W = innerWidth, H = innerHeight, net = Math.min(devicePixelRatio || 1, 2);
    const petit = matchMedia("(max-width: 700px)").matches;
    // en pixels entiers de l'écran, pour ne pas laisser de fentes entre les cases
    const l = Math.round((petit ? VAGUE.largeurTel : VAGUE.largeur) * net);
    const h = Math.round((petit ? VAGUE.hauteurTel : VAGUE.hauteur) * net);
    toile.width = W * net; toile.height = H * net;
    toile.style.width = W + "px"; toile.style.height = H + "px";
    const c = toile.getContext("2d");
    c.font = (h - net) + "px Consolas, Menlo, monospace";
    c.textBaseline = "top";

    const lettres = [...nom.toUpperCase().replace(/\s/g, "")];
    const cols = Math.ceil(toile.width / l), rangs = Math.ceil(toile.height / h);
    const ox = departX * toile.width, oy = departY * toile.height;
    const loin = Math.hypot(Math.max(ox, toile.width - ox), Math.max(oy, toile.height - oy));
    const cases = [];
    for (let y = 0; y < rangs; y++) for (let x = 0; x < cols; x++) {
      // hasard et nuages calculés d'après la place : le mur est le même sur les deux pages
      const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453, hasard = s - Math.floor(s);
      const u = x * l / net, v = y * h / net;
      const nuage = .5 + .25 * Math.sin(u * .011 + Math.sin(v * .009) * 2) + .25 * Math.sin(v * .017 - u * .006);
      cases.push({
        x: x * l, y: y * h,
        plein: .25 + .75 * nuage,
        lettre: lettres.length ? lettres[(x + y * 3) % lettres.length] : "*",
        loin: Math.hypot(x * l - ox, y * h - oy) / loin, hasard,
        etat: 0
      });
    }

    return (front, vide) => {
      cases.forEach(k => {
        const tour = (vide ? k.loin : 1 - k.loin) * .9 + k.hasard * .1;   // quand vient le tour de la case
        let a = Math.max(0, Math.min(1, (front * (1 + VAGUE.bord) - tour) / VAGUE.bord));
        if (vide) a = 1 - a;
        if (a === k.etat) return;        // seules les cases du bord sont redessinées
        k.etat = a;
        c.clearRect(k.x, k.y, l, h);
        if (!a) return;
        c.globalAlpha = Math.min(1, a * 1.6);
        c.fillStyle = "#000";
        c.fillRect(k.x, k.y, l, h);
        const rang = Math.floor(k.plein * a * 1.7 * SIGNES.length);
        c.globalAlpha = .25 + .45 * k.plein;
        c.fillStyle = "#fff";
        c.fillText(rang >= SIGNES.length ? k.lettre : SIGNES[rang], k.x, k.y);
      });
    };
  }

  function animer(duree, image, fin) {
    const debut = performance.now();
    let fini = false;
    const finir = () => { if (!fini) { fini = true; image(1); fin(); } };
    setTimeout(finir, duree + 400);      // si l'onglet est caché, les images s'arrêtent : on finit quand même
    (function suite() {
      if (fini) return;
      const t = Math.min((performance.now() - debut) / duree, 1);
      if (t === 1) return finir();
      image(t);
      requestAnimationFrame(suite);
    })();
  }

  // ---- L'ALLER : sur l'accueil, au clic sur une carte ----
  function brancher(cartes) {
    if (immobile) return;                // « moins d'animations » : des liens ordinaires
    cartes.forEach(carte => carte.addEventListener("click", e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;   // ouvrir dans un nouvel onglet
      e.preventDefault();
      if (enCours) return;
      // départ : l'endroit cliqué ; au clavier, le milieu de la carte
      const r = carte.getBoundingClientRect(), souris = e.detail > 0;
      const depart = {
        nom: carte.textContent.trim(),
        x: (souris ? e.clientX : r.left + r.width / 2) / innerWidth,
        y: (souris ? e.clientY : r.top + r.height / 2) / innerHeight
      };
      const dessiner = mur(depart.nom, depart.x, depart.y);
      enCours = true;
      animer(VAGUE.aller, t => dessiner(t), () => {
        try { sessionStorage.setItem("vague", JSON.stringify(depart)); } catch (e) {}
        location.href = carte.href;
        setTimeout(retirer, 20000);      // si la page suivante ne vient pas, on rend l'écran
      });
    }));
  }
  // retour en arrière : le navigateur peut rendre la page telle quelle, encore couverte
  addEventListener("pageshow", e => { if (e.persisted) retirer(); });

  // ---- L'ARRIVÉE : sur la page du membre ----
  // on voit d'abord le grand nom du fond, seul (classe « nom-seul », style.css et fond.js), puis ce qui va devant
  const racine = document.documentElement;
  let dessinerArrivee = null, ouverte = Promise.resolve();
  const devant = () => racine.classList.remove("nom-seul");
  function couvrir() {
    try {
      const depart = JSON.parse(sessionStorage.getItem("vague"));
      sessionStorage.removeItem("vague");
      if (!depart || immobile) return;
      dessinerArrivee = mur(depart.nom, depart.x, depart.y);
      dessinerArrivee(0, true);
      racine.classList.add("nom-seul");
      // filet de sécurité : la page se découvre quoi qu'il arrive
      setTimeout(() => { decouvrir(); devant(); }, VAGUE.attente);
    } catch (e) { retirer(); devant(); }
  }
  // montre ce qui va devant le nom, quand les photos du premier écran sont prêtes (ou introuvables)
  function montrer(images = []) {
    if (!racine.classList.contains("nom-seul")) return;
    const visibles = [...images].filter(i => i.getBoundingClientRect().top < innerHeight);
    Promise.all(visibles.map(i => i.decode().catch(() => {}))).then(() => ouverte).then(devant);
  }
  function decouvrir() {
    if (!dessinerArrivee) return;
    const dessiner = dessinerArrivee;
    dessinerArrivee = null;
    ouverte = new Promise(r => animer(VAGUE.retour, t => dessiner(t * t * (3 - 2 * t), true),
      () => { retirer(); setTimeout(r, VAGUE.seul); }));
  }

  return { brancher, couvrir, decouvrir, montrer };
})();
