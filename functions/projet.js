// L'aperçu de partage de chaque projet (WhatsApp, Instagram…) : son titre et son image.
// Ces applis ne lancent pas le JavaScript de la page : Cloudflare Pages écrit donc l'aperçu
// dans projet.html avant de l'envoyer, d'après data/ (un projet ajouté dans le /admin suit tout seul).
// Au moindre souci, la page part telle quelle, avec l'aperçu général du site.

import { slug } from "./sitemap.xml.js";

const SITE = "https://lagnaque.fr/";

// le texte d'attente du /admin, comme dans donnees.js
const PROVISOIRE = "Courte description du projet.";

// les mêmes consignes que dans _headers, si Cloudflare ne les met pas sur cette réponse
const SECURITE = {
  "Strict-Transport-Security": "max-age=31536000",
  "Content-Security-Policy": "frame-ancestors 'self'; object-src 'none'; base-uri 'self'",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()"
};

function echapper(texte) {
  return String(texte ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export async function onRequestGet({ request, env, next }) {
  try {
    const lire = async chemin => {
      const reponse = await env.ASSETS.fetch(new URL(chemin, request.url));
      if (!reponse.ok) throw new Error(`${chemin} introuvable`);
      return reponse;
    };
    const [page, { projets }, { membres }] = await Promise.all([
      lire("/projet"),
      lire("/data/projets.json").then(r => r.json()),
      lire("/data/membres.json").then(r => r.json())
    ]);
    const id = new URL(request.url).searchParams.get("projet");
    const projet = id && projets.findLast(p => slug(p.titre) === id);
    if (!projet) return next();

    // « Film, 2026, par Garl et Niemar. » puis la description, si quelqu'un l'a écrite
    const noms = (projet.equipe || [])
      .map(e => membres.find(m => m.id === e.membre)?.nom).filter(Boolean);
    const par = noms.length ? `par ${noms.join(", ").replace(/, ([^,]*)$/, " et $1")}` : "";
    const infos = [(projet.disciplines || []).join(", "), projet.date, par].filter(Boolean).join(", ");
    const texte = String(projet.description ?? "").trim();
    const description = [infos && infos + ".", texte !== PROVISOIRE && texte].filter(Boolean).join(" ");

    const metas = { "og:title": projet.titre, "og:description": description, "description": description };
    if (projet.image) metas["og:image"] = new URL(projet.image, SITE).href;

    let html = await page.text();
    html = html.replace(/<title>.*?<\/title>/, () => `<title>${echapper(projet.titre)} — La Gnaque</title>`);
    for (const [nom, valeur] of Object.entries(metas)) {
      if (!valeur) continue;
      html = html.replace(new RegExp(`(<meta (?:property|name)="${nom}" content=")[^"]*`),
        (_, debut) => debut + echapper(valeur));
    }

    const entetes = new Headers(page.headers);
    for (const nom of ["ETag", "Last-Modified", "Content-Length"]) entetes.delete(nom);   // la page a changé
    for (const [nom, valeur] of Object.entries(SECURITE)) if (!entetes.has(nom)) entetes.set(nom, valeur);
    return new Response(html, { headers: entetes });
  } catch (erreur) {
    return next();
  }
}
