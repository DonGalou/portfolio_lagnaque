const params = new URLSearchParams(window.location.search);
const idMembre = params.get("membre");
const idProjet = params.get("projet");

// date utilisée pour le tri (à défaut, l'année affichée), comme sur la page membre
function dateDe(p) {
  return String(p.dateTri || p.date || "");
}

function introuvable() {
  document.getElementById("titre").textContent = "Projet introuvable";
}

Promise.all([chargerProjets(), chargerMembres()])
  .then(([projets, membres]) => {
    const projet = projets[idProjet];
    if (!projet) return introuvable();

    document.title = `${projet.titre} — La Gnaque`;
    document.getElementById("titre").textContent = projet.titre;
    document.getElementById("retour").href =
      membres[idMembre] ? `membre.html?id=${encodeURIComponent(idMembre)}` : "index.html";

    Fond.photo(projet.image, projet.titre);   // l'image en petits caractères, derrière la page (fond.js)

    // une série photo : toutes les photos l'une sous l'autre
    const photos = projet.photos || [];
    document.getElementById("media").innerHTML = projet.video
      ? `<iframe src="${projet.video}" title="${echapper(projet.titre)}" allowfullscreen></iframe>`
      : photos.length
        ? photos.map((p, i) =>
            `<img class="photo-serie" src="${echapper(p)}" alt="${echapper(projet.titre)}, photo ${i + 1}" loading="lazy">`).join("")
        : `<img src="${echapper(projet.image)}" alt="${echapper(projet.titre)}">`;
    Photos.brancher(document.querySelectorAll("#media img"), projet.titre);   // téléphone : les photos en lettres

    // « Clip · 2026 · 1:46 » : seulement ce qui est rempli
    const meta = [(projet.disciplines || []).join(", "), projet.date, projet.duree]
      .filter(Boolean).map(echapper).join(" · ");

    const equipe = Object.entries(projet.equipe)
      .filter(([id]) => membres[id])
      .map(([id, role]) => `
        <li>
          <a href="membre.html?id=${encodeURIComponent(id)}">${echapper(membres[id].nom)}</a>
          <span>${echapper(role)}</span>
        </li>`)
      .join("");

    document.getElementById("details").innerHTML = `
      ${meta ? `<p class="projet-meta">${meta}</p>` : ""}
      ${projet.description ? `<p class="projet-texte">${echapper(projet.description)}</p>` : ""}
      ${equipe ? `<ul class="equipe">${equipe}</ul>` : ""}
    `;

    // projet précédent / suivant : parmi les projets du membre d'où l'on vient (sinon tous),
    // du plus récent au plus ancien, comme sur sa page
    const liste = Object.entries(projets)
      .filter(([, p]) => !membres[idMembre] || p.equipe[idMembre])
      .sort((a, b) => dateDe(b[1]).localeCompare(dateDe(a[1])));
    const rang = liste.findIndex(([id]) => id === idProjet);
    const lien = (entree, texte, classe) => {
      if (!entree) return `<span class="${classe}"></span>`;
      const membre = idMembre ? `membre=${encodeURIComponent(idMembre)}&` : "";
      return `<a class="${classe}" href="projet.html?${membre}projet=${encodeURIComponent(entree[0])}">
        <small>${texte}</small>${echapper(entree[1].titre)}</a>`;
    };
    document.getElementById("projet-nav").innerHTML =
      lien(liste[rang - 1], "← Projet précédent", "precedent") +
      lien(liste[rang + 1], "Projet suivant →", "suivant");
  })
  .catch(introuvable);
