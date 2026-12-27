// Plan du site pour Google : https://lagnaque.fr/sitemap.xml
// Fabriqué par Cloudflare Pages à chaque demande, d'après les fichiers de data/ :
// un membre ou un projet ajouté dans le /admin y apparaît tout seul.

const SITE = "https://lagnaque.fr/";

// la même que dans donnees.js : à changer aux deux endroits
// (sert aussi à projet.js, à côté)
export function slug(texte) {
  return String(texte ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function onRequestGet({ request, env }) {
  const lire = async nom => {
    const reponse = await env.ASSETS.fetch(new URL(`/data/${nom}.json`, request.url));
    if (!reponse.ok) throw new Error(`data/${nom}.json introuvable`);
    return reponse.json();
  };
  const [{ membres }, { projets }, boutique] =
    await Promise.all([lire("membres"), lire("projets"), lire("boutique")]);

  const pages = ["", "musee/", "mentions"];
  if (boutique.ouverte) pages.push("boutique");   // fermée, sa page est vide
  for (const m of membres || []) pages.push(`membre?id=${encodeURIComponent(m.id)}`);
  // mêmes adresses que les liens de l'accueil (index.html)
  for (const p of projets || []) {
    const membre = encodeURIComponent(p.equipe?.[0]?.membre || "");
    pages.push(`projet?membre=${membre}&amp;projet=${slug(p.titre)}`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p => `  <url><loc>${SITE}${p}</loc></url>`).join("\n")}
</urlset>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
