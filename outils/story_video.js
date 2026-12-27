// Tire une vidéo de essais/story.html : Chrome (invisible) dessine chaque image, ffmpeg les assemble.
// Lancer depuis le dossier du site :   node outils/story_video.js ../teaser/story-ligne.mp4
// Des images seulement, pour vérifier : node outils/story_video.js dossier 0.5,2,4   (temps en secondes)
const { spawn } = require("child_process");
const fs = require("fs"), os = require("os"), path = require("path");

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe", PORT = 5533, DEBUG = 9333;
const [sortie, temps] = process.argv.slice(2);
if (!sortie) { console.error("Il manque le nom de la vidéo."); process.exit(1); }
const attendre = ms => new Promise(r => setTimeout(r, ms));

// branche un onglet ; rend une fonction qui y exécute du code
async function brancher(page) {
  const ws = new WebSocket(page.webSocketDebuggerUrl), attente = new Map();
  await new Promise((ok, non) => { ws.onopen = ok; ws.onerror = non; });
  let n = 0;
  ws.onmessage = m => { const r = JSON.parse(m.data); attente.get(r.id)?.(r); attente.delete(r.id); };
  const evaluer = async expression => {
    const r = await new Promise(ok => {
      attente.set(++n, ok);
      ws.send(JSON.stringify({ id: n, method: "Runtime.evaluate", params: { expression, awaitPromise: true, returnByValue: true } }));
    });
    if (r.error || r.result.exceptionDetails) throw new Error(JSON.stringify(r.error || r.result.exceptionDetails));
    return r.result.result.value;
  };
  for (let i = 0; i < 50 && await evaluer("typeof Story") !== "object"; i++) await attendre(200);
  await evaluer("Story.pret.then(() => 1)");
  return evaluer;
}

(async () => {
  const profil = fs.mkdtempSync(path.join(os.tmpdir(), "story-"));
  const serveur = spawn(process.execPath, [path.join(__dirname, "serveur-local.js"), path.join(__dirname, ".."), PORT]);
  const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${DEBUG}`, `--user-data-dir=${profil}`,
    "--no-first-run", "about:blank"]);
  const garde = setTimeout(() => { console.error("Trop long : arrêt."); chrome.kill(); serveur.kill(); process.exit(1); }, 80000);
  try {
    // quatre onglets se partagent les images, pour aller plus vite
    const adresse = `http://localhost:${PORT}/essais/story.html?export`;
    const ouvrir = () => fetch(`http://127.0.0.1:${DEBUG}/json/new?${adresse}`, { method: "PUT" }).then(r => r.json()).catch(() => null);
    let premier = null;
    for (let i = 0; i < 50 && !premier; i++) { await attendre(200); premier = await ouvrir(); }
    if (!premier) throw new Error("Chrome ne répond pas");
    const onglets = await Promise.all([premier, ...await Promise.all([ouvrir(), ouvrir(), ouvrir()])].map(brancher));
    const { duree, ips } = await onglets[0]("({ duree: Story.duree, ips: Story.ips })");
    const image = async (t, n) => Buffer.from((await onglets[n % onglets.length](
      `Story.image(${t}); document.getElementById("story").toDataURL("image/png")`)).split(",")[1], "base64");

    if (temps) {
      fs.mkdirSync(sortie, { recursive: true });
      await Promise.all(temps.split(",").map(async (t, n) => fs.writeFileSync(path.join(sortie, `story-${t}.png`), await image(+t, n))));
    } else {
      const ffmpeg = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", ips, "-c:v", "png", "-i", "-",
        "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "15",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", sortie],
        { stdio: ["pipe", "inherit", "inherit"] });
      const fini = new Promise((ok, non) => ffmpeg.on("close", code => code ? non(new Error("ffmpeg : " + code)) : ok()));
      const nombre = Math.round(duree * ips), avance = [];   // quelques images demandées d'avance, écrites dans l'ordre
      for (let i = 0; i < nombre; i++) {
        while (avance.length < 8 && i + avance.length < nombre) avance.push(image((i + avance.length) / ips, i + avance.length));
        if (!ffmpeg.stdin.write(await avance.shift())) await new Promise(r => ffmpeg.stdin.once("drain", r));
      }
      ffmpeg.stdin.end();
      await fini;
    }
    console.log("Fait : " + sortie);
  } finally {
    clearTimeout(garde); chrome.kill(); serveur.kill();
    await attendre(800);
    try { fs.rmSync(profil, { recursive: true, force: true }); } catch (e) {}
  }
})().catch(e => { console.error(e.message); process.exitCode = 1; }).finally(() => process.exit());
