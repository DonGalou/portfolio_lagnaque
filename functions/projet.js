// La page d'un projet, vue par Google et dans un lien partagé (WhatsApp, Instagram…) :
// son titre, son image, une description (outils dans _page.js).

import { slug } from "./sitemap.xml.js";
import { preparer, sansProvisoire } from "./_page.js";

export function onRequestGet(contexte) {
  return preparer(contexte, "/projet", "titre", ({ params, projets, membres }) => {
    const id = params.get("projet");
    const projet = id && projets.findLast(p => slug(p.titre) === id);
    if (!projet) return null;

    // « Film, 2026, par Garl et Niemar. » puis la description, si quelqu'un l'a écrite
    const noms = (projet.equipe || [])
      .map(e => membres.find(m => m.id === e.membre)?.nom).filter(Boolean);
    const par = noms.length ? `par ${noms.join(", ").replace(/, ([^,]*)$/, " et $1")}` : "";
    const infos = [(projet.disciplines || []).join(", "), projet.date, par].filter(Boolean).join(", ");
    const membre = encodeURIComponent(projet.equipe?.[0]?.membre || "");
    return {
      titre: projet.titre,
      description: [infos && infos + ".", sansProvisoire(projet.description)].filter(Boolean).join(" "),
      image: projet.image,
      adresse: `projet?membre=${membre}&projet=${id}`   // une seule adresse officielle, celle du plan du site
    };
  });
}
