// Outils partagés par les pages membre et projet :
// chargement des projets depuis data/projets.json (modifié via /admin)

// protège un texte venant du CMS avant de l'insérer dans la page
function echapper(texte) {
  return String(texte ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// "Aftermovie Ginesta" -> "aftermovie-ginesta" (sert d'identifiant dans les adresses)
function slug(texte) {
  return String(texte ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// accepte un lien YouTube normal, court, shorts ou intégré
// et le transforme en lien intégrable (sinon : pas de vidéo)
function urlYoutube(url) {
  if (!url) return "";
  const m = String(url).match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/
  );
  return m ? `https://www.youtube.com/embed/${m[1]}` : "";
}

// renvoie les projets au format { identifiant: { titre, image, equipe: { membre: rôle }, ... } }
async function chargerProjets() {
  const reponse = await fetch("data/projets.json", { cache: "no-cache" });
  if (!reponse.ok) throw new Error("data/projets.json introuvable");
  const donnees = await reponse.json();

  const resultat = {};
  (donnees.projets || []).forEach(p => {
    const equipe = {};
    (p.equipe || []).forEach(e => {
      equipe[e.membre] = e.role;
    });
    resultat[slug(p.titre)] = { ...p, video: urlYoutube(p.video), equipe };
  });
  return resultat;
}
