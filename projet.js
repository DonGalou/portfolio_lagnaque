const params = new URLSearchParams(window.location.search);
const idMembre = params.get("membre");

Promise.all([chargerProjets(), chargerMembres()])
  .then(([projets, membres]) => {
    const projet = projets[params.get("projet")];

    if (!projet) {
      document.getElementById("titre").textContent = "Projet introuvable";
      return;
    }

    document.getElementById("titre").textContent = projet.titre;
    document.getElementById("retour").href =
      `membre.html?id=${encodeURIComponent(idMembre || "")}`;

    // une série photo : toutes les photos l'une sous l'autre
    const photos = projet.photos || [];
    document.getElementById("media").innerHTML = projet.video
      ? `<iframe src="${projet.video}" title="${echapper(projet.titre)}" allowfullscreen></iframe>`
      : photos.length
        ? photos.map((p, i) =>
            `<img class="photo-serie" src="${echapper(p)}" alt="${echapper(projet.titre)}, photo ${i + 1}" loading="lazy">`).join("")
        : `<img src="${echapper(projet.image)}" alt="${echapper(projet.titre)}">`;

    const equipe = Object.entries(projet.equipe)
      .filter(([id]) => membres[id])
      .map(([id, role]) =>
        `<li><a href="membre.html?id=${encodeURIComponent(id)}">${echapper(membres[id].nom)}</a> : ${echapper(role)}</li>`)
      .join("");

    document.getElementById("details").innerHTML = `
      <p>${echapper(projet.date)}</p>
      <p>${echapper(projet.description)}</p>
      <ul class="equipe">${equipe}</ul>
    `;
  })
  .catch(() => {
    document.getElementById("titre").textContent = "Projet introuvable";
  });