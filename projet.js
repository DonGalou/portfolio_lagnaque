const params = new URLSearchParams(window.location.search);
const idMembre = params.get("membre");
const projet = projets[params.get("projet")];

if (projet) {
  document.getElementById("titre").textContent = projet.titre;
  document.getElementById("retour").href = `membre.html?id=${idMembre}`;

  document.getElementById("media").innerHTML = projet.video
    ? `<iframe src="${projet.video}" title="${projet.titre}" allowfullscreen></iframe>`
    : projet.lien
      ? `<a href="${projet.lien}" target="_blank"><img src="${projet.image}" alt="${projet.titre}"></a>`
      : `<img src="${projet.image}" alt="${projet.titre}">`;

  const equipe = Object.entries(projet.equipe)
    .map(([id, role]) => `<li><a href="membre.html?id=${id}">${membres[id].nom}</a> : ${role}</li>`)
    .join("");

  document.getElementById("details").innerHTML = `
    <p>${projet.date}</p>
    <p>${projet.description}</p>
    <ul class="equipe">${equipe}</ul>
  `;
} else {
  document.getElementById("titre").textContent = "Projet introuvable";
}