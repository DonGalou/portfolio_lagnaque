// Petit serveur local pour regarder le site sur ton ordinateur.
// Lancer (depuis le dossier du site) :   node outils/serveur-local.js
// puis ouvrir http://localhost:5500/musee/
const http = require("http");
const fs = require("fs");
const path = require("path");

const racine = path.resolve(process.argv[2] || path.join(__dirname, ".."));
const port = Number(process.argv[3] || 5500);
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg", ".jfif": "image/jpeg", ".svg": "image/svg+xml",
  ".gif": "image/gif", ".webp": "image/webp", ".mp4": "video/mp4"
};

http.createServer((req, res) => {
  let chemin = decodeURIComponent(req.url.split("?")[0]);
  if (chemin.endsWith("/")) chemin += "index.html";
  const fichier = path.join(racine, chemin);
  if (!fichier.startsWith(racine)) { res.writeHead(403); return res.end(); }
  fs.readFile(fichier, (err, data) => {
    if (err) {   // comme en ligne : la page 404.html
      res.writeHead(404, { "Content-Type": types[".html"] });
      return fs.readFile(path.join(racine, "404.html"), (e, page) => res.end(e ? "404" : page));
    }
    res.writeHead(200, { "Content-Type": types[path.extname(fichier).toLowerCase()] || "application/octet-stream" });
    res.end(data);
  });
}).listen(port, "127.0.0.1", () => console.log(`Site visible sur http://localhost:${port}`));
