// Outils communs à projet.js et membre.js (ce fichier n'est pas une page) : écrire le titre, la
// description, l'aperçu de partage et l'adresse officielle dans une page avant de l'envoyer.
// Google et WhatsApp les lisent ainsi sans attendre le JavaScript.
// Au moindre souci, la page part telle quelle, avec les textes généraux du site.

export const SITE = "https://lagnaque.fr/";

// les textes d'attente du /admin, comme dans donnees.js
const PROVISOIRES = ["Écris ici la présentation du membre.", "Courte description du projet."];
export function sansProvisoire(texte) {
  const t = String(texte ?? "").trim();
  return PROVISOIRES.includes(t) ? "" : t;
}

// les mêmes consignes que dans _headers, si Cloudflare ne les met pas sur cette réponse
export const SECURITE = {
  "Strict-Transport-Security": "max-age=31536000",
  "Content-Security-Policy": "frame-ancestors 'self'; object-src 'none'; base-uri 'self'",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()"
};

function echapper(texte) {
  return String(texte ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// chemin : la page ("/projet") ; h1 : l'id de son grand titre ;
// decrire({ params, projets, membres }) rend { titre, description, image, adresse }, ou rien si introuvable
export async function preparer({ request, env, next }, chemin, h1, decrire) {
  try {
    const lire = async c => {
      const reponse = await env.ASSETS.fetch(new URL(c, request.url));
      if (!reponse.ok) throw new Error(`${c} introuvable`);
      return reponse;
    };
    const [page, { projets }, { membres }] = await Promise.all([
      lire(chemin),
      lire("/data/projets.json").then(r => r.json()),
      lire("/data/membres.json").then(r => r.json())
    ]);
    const infos = decrire({ params: new URL(request.url).searchParams, projets, membres });
    if (!infos) return next();

    const metas = { "og:title": infos.titre, "og:description": infos.description, "description": infos.description };
    if (infos.image) metas["og:image"] = new URL(infos.image, SITE).href;

    let html = await page.text();
    html = html.replace(/<title>.*?<\/title>/, () => `<title>${echapper(infos.titre)} — La Gnaque</title>
  <link rel="canonical" href="${echapper(SITE + infos.adresse)}">`);
    html = html.replace(`<h1 id="${h1}"></h1>`, () => `<h1 id="${h1}">${echapper(infos.titre)}</h1>`);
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
