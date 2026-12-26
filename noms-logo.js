// Écrit un nom entre les dents du logo de l'accueil, à la place de « LA GNAQUE » (accueil.js s'en sert).
// Les membres connus : leur nom avec la police du logo, déjà converti en formes (noms-formes.js, outils/noms_logo.ps1).
// Un nom pas encore converti : des lettres tracées au trait, penchées et irrégulières.
const NomLogo = (() => {
  // ---- RÉGLAGES (en pixels de images/logo-grand.webp, 1600 × 1067) ----
  const NOM = {
    gauche: 365, droite: 1385,           // la place du nom, entre les dents
    haut: 372, penteHaut: .1,            // le haut des lettres à gauche, et sa descente vers la droite
    bas: 572, penteBas: .17,             // pareil pour le bas
    penche: 34,                          // de combien le haut des lettres part vers la droite
    largeur: 165,                        // largeur d'une lettre, au plus (noms courts)
    etire: 1.35,                         // nom en formes : élargissement, au plus (noms courts)
    trait: 34,                           // épaisseur du trait, au plus
    tremble: 5                           // irrégularité du trait
  };
  // chaque lettre : des traits, faits de points « xy » (x de 0 à 4, y de 0 en haut à 6 en bas)
  const LETTRES = {
    A: "062046 1434", B: "0006 003041423303 033344453606", C: "4130100105163645", D: "0006 002041452606",
    E: "40000646 0333", F: "400006 0333", G: "41301001051636454323", H: "0006 4046 0343", I: "1016",
    J: "3035261605", K: "0006 400346", L: "000646", M: "0600234046", N: "06004640", O: "103041453616050110",
    P: "06003041423303", Q: "103041453616050110 2446", R: "06003041423303 2346", S: "413010010213334445361605",
    T: "0040 2026", U: "000516364540", V: "002640", W: "0016223640", X: "0046 4006", Y: "002340 2326", Z: "00400646",
    0: "103041453616050110", 1: "022026", 2: "01103041420646", 3: "003041423313 3344453606", 4: "36300444",
    5: "4000023243453606", 6: "40100105163645443303", 7: "004016", 8: "103041423313020110 133344453616050413",
    9: "43130201103041453606", "-": "1333"
  };
  const ESPACE = .6, ENTRE = .46;        // largeur d'une espace, vide entre deux lettres (1 = une lettre)

  // le nom converti en formes, posé sur la pente entre les dents et penché comme le logo
  function tracerFormes(p, contours) {
    const points = contours.flat(), xs = points.map(q => q[0]), ys = points.map(q => q[1]);
    const x0 = Math.min(...xs), l = Math.max(...xs) - x0;
    // la hauteur courante des lettres : quelques-unes (I, H) dépassent, comme dans le logo
    const tri = ys.sort((a, b) => a - b), y0 = tri[Math.floor(tri.length * .08)], h = tri[Math.floor(tri.length * .93)] - y0;
    const place = NOM.droite - NOM.gauche - NOM.penche;
    const large = Math.min(place, l / h * (NOM.bas - NOM.haut) * NOM.etire), debut = NOM.gauche + (place - large) / 2;
    p.beginPath();
    contours.forEach(c => {
      c.forEach(([x, y], i) => {
        const X = debut + (x - x0) / l * large, d = X - NOM.gauche, v = (y - y0) / h;
        const haut = NOM.haut + d * NOM.penteHaut, bas = NOM.bas + d * NOM.penteBas;
        p[i ? "lineTo" : "moveTo"](X + NOM.penche * (1 - v), haut + (bas - haut) * v);
      });
      p.closePath();
    });
    p.fillStyle = "#fff";
    p.fill();
  }

  // p : un contexte de canvas déjà réglé sur les pixels du logo
  function tracer(p, nom) {
    const formes = typeof NOMS_FORMES === "object" && NOMS_FORMES[nom.trim().toUpperCase()];
    if (formes) return tracerFormes(p, formes.split("|").map(c => c.split(" ").map(q => q.split(",").map(Number))));
    const signes = [...nom.normalize("NFD").replace(/\p{M}/gu, "").toUpperCase()]
      .map(s => LETTRES[s] ? LETTRES[s].split(" ").map(t => t.match(/../g).map(q => [+q[0], +q[1]])) : null);
    const large = s => s ? Math.max(.5, ...s.flat().map(q => q[0] / 4)) : ESPACE;
    const total = signes.reduce((t, s) => t + large(s) + ENTRE, -ENTRE);
    const u = Math.min(NOM.largeur, (NOM.droite - NOM.gauche - NOM.penche) / total);   // une lettre, en px
    let graine = 7;                      // un hasard toujours pareil : le nom ne bouge pas d'une fois à l'autre
    const hasard = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647 - .5; };

    p.strokeStyle = "#fff";
    p.lineCap = p.lineJoin = "round";
    let x0 = (NOM.gauche + NOM.droite - NOM.penche - total * u) / 2;
    signes.forEach(s => {
      const saut = hasard() * 24;        // les lettres ne sont pas bien alignées
      const place = ([x, y]) => {
        const X = x0 + x / 4 * u, d = X - NOM.gauche;
        const haut = NOM.haut + d * NOM.penteHaut, bas = NOM.bas + d * NOM.penteBas;
        return [X + NOM.penche * (1 - y / 6), haut + (bas - haut) * y / 6 + saut];
      };
      (s || []).forEach(trait => trait.slice(1).forEach((fin, i) => {
        const [ax, ay] = place(trait[i]), [bx, by] = place(fin);
        const n = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / 22));
        let x = ax, y = ay;
        for (let k = 1; k <= n; k++) {
          const flou = k < n ? NOM.tremble * 2 : 0;
          const X = ax + (bx - ax) * k / n + hasard() * flou, Y = ay + (by - ay) * k / n + hasard() * flou;
          p.lineWidth = Math.min(NOM.trait, u * .24) * (1 + hasard() * .4);
          p.beginPath(); p.moveTo(x, y); p.lineTo(X, Y); p.stroke();
          x = X; y = Y;
        }
      }));
      x0 += (large(s) + ENTRE) * u;
    });
  }
  return { tracer };
})();
