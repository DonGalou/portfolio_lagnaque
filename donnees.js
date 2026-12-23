// Outils partagés par les pages du site :
// chargement des membres (data/membres.json) et des projets (data/projets.json),
// tous deux modifiés via /admin

// textes d'attente du /admin : pas affichés tant que personne ne les a remplacés
const TEXTES_PROVISOIRES = ["Écris ici la présentation du membre.", "Courte description du projet."];
function sansProvisoire(texte) {
  return TEXTES_PROVISOIRES.includes(String(texte ?? "").trim()) ? "" : texte;
}

// renvoie les membres au format { membre1: { id, nom, role, bio, photo, liens }, ... },
// dans l'ordre du fichier.  racine : "../" pour une page rangée dans un sous-dossier (le musée)
async function chargerMembres(racine = "") {
  const reponse = await fetch(racine + "data/membres.json", { cache: "no-cache" });
  if (!reponse.ok) throw new Error("data/membres.json introuvable");
  const donnees = await reponse.json();
  const resultat = {};
  (donnees.membres || []).forEach(m => { resultat[m.id] = { ...m, bio: sansProvisoire(m.bio) }; });
  return resultat;
}

// protège un texte venant du CMS avant de l'insérer dans la page
function echapper(texte) {
  return String(texte ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// adresse d'un lien venant du CMS : seulement http(s) ou mail (un « javascript:… » exécuterait
// du code chez le visiteur) ; sinon le lien ne mène nulle part
function lienSur(url) {
  const u = String(url ?? "").trim();
  return /^(https?:\/\/|mailto:)/i.test(u) ? u : "#";
}

// "Aftermovie Ginesta" -> "aftermovie-ginesta" (sert d'identifiant dans les adresses)
// la même dans functions/sitemap.xml.js : à changer aux deux endroits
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
    resultat[slug(p.titre)] = {
      ...p, description: sansProvisoire(p.description), video: urlYoutube(p.video), equipe
    };
  });
  return resultat;
}

// site classique : les liens « Boutique » (pied de page, bouton en haut à gauche de l'accueil)
// sont toujours là ; boutique fermée ("ouverte": false dans data/boutique.json) = la page dit
// « bientôt ». Avec ?apercu dans l'adresse, ils mènent à la boutique telle qu'elle sera ouverte.
if (new URLSearchParams(location.search).has("apercu")) {
  document.querySelectorAll('a[href="boutique.html"]').forEach(a => { a.href = "boutique.html?apercu"; });
}
