// La page d'un membre, vue par Google et dans un lien partagé : son nom, une description (outils
// dans _page.js). L'image reste celle du collectif.

import { preparer, sansProvisoire } from "./_page.js";

export function onRequestGet(contexte) {
  return preparer(contexte, "/membre", "nom", ({ params, membres }) => {
    const membre = membres.find(m => m.id === params.get("id"));
    if (!membre) return null;
    const role = membre.role ? ` (${membre.role.toLowerCase()})` : "";
    return {
      titre: membre.nom,
      description: [`${membre.nom}${role}, membre du collectif d'artistes La Gnaque, à Toulouse.`,
        sansProvisoire(membre.bio)].filter(Boolean).join(" "),
      adresse: `membre?id=${encodeURIComponent(membre.id)}`
    };
  });
}
