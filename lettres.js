// Les petits caractères des fonds et des photos, dessinés vite : chaque signe est gravé une seule fois,
// puis recopié en pixels, au lieu d'être réécrit des milliers de fois par image (fillText faisait ramer le défilement).
// Sert à accueil.js, fond.js et photos.js : à charger avant eux.
const Lettres = (() => {
  const GRIS = 0xffffff;                 // blanc ; l'opacité de chaque pixel s'ajoute devant

  // une planche de W × H px (dessinée net fois plus fine) pour des cases de l × h
  function planche(W, H, l, h, net) {
    const gl = Math.ceil(l * net) + 1, gh = Math.ceil(h * net) + 1;   // place d'un signe
    const L = Math.floor(W * net) + gl, R = Math.floor(H * net) + gh; // un peu plus grand, pour les cases du bord
    const image = new ImageData(L, R), pixels = new Uint32Array(image.data.buffer), signes = {};
    const t = document.createElement("canvas");
    t.width = gl; t.height = gh;
    const g = t.getContext("2d", { willReadFrequently: true });
    g.scale(net, net);
    g.fillStyle = "#fff";
    g.font = (h - 1) + "px Consolas, Menlo, monospace";
    g.textBaseline = "top";

    // les pixels allumés d'un signe : leur place dans la planche, leur opacité
    function graver(signe) {
      g.clearRect(0, 0, l + 9, h + 9);
      g.fillText(signe, 0, 0);
      const d = g.getImageData(0, 0, gl, gh).data, place = [], force = [];
      for (let k = 0; k < gl * gh; k++) if (d[k * 4 + 3]) {
        place.push(Math.floor(k / gl) * L + k % gl);
        force.push(d[k * 4 + 3]);
      }
      return signes[signe] = { place: Int32Array.from(place), force: Float32Array.from(force) };
    }

    return {
      vider() { pixels.fill(0); },
      poser(signe, x, y, opacite) {
        const X = Math.round(x * net), Y = Math.round(y * net);
        if (X < 0 || Y < 0 || X + gl > L || Y + gh > R) return;
        const { place, force } = signes[signe] || graver(signe), coin = Y * L + X;
        for (let i = 0; i < place.length; i++)
          pixels[coin + place[i]] = (force[i] * opacite << 24 | GRIS) >>> 0;
      },
      montrer(c) { c.putImageData(image, 0, 0); }
    };
  }

  // appelle dessiner() n fois par seconde, au rythme de l'écran (plus régulier que setInterval)
  function rythmer(n, dessiner) {
    let avant = 0;
    requestAnimationFrame(function suite(t) {
      requestAnimationFrame(suite);
      const ecart = t - avant;
      if (ecart < 1000 / n - 2) return;
      avant = t;
      dessiner(Math.min(ecart, 200) / 1000);   // temps passé en secondes
    });
  }

  return { planche, rythmer };
})();
