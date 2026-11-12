const params = new URLSearchParams(window.location.search);
const idMembre = params.get("id");
const membre = membres[idMembre];

// date utilisée pour le tri (à défaut, l'année affichée)
function dateDe(p) {
  return p.dateTri || p.date;
}

function trier(liste, mode) {
  const copie = [...liste];

  if (mode === "recent") {
    copie.sort((a, b) => dateDe(b[1]).localeCompare(dateDe(a[1])));
  } else if (mode === "ancien") {
    copie.sort((a, b) => dateDe(a[1]).localeCompare(dateDe(b[1])));
  } else {
    // sélection : les favoris du membre dans son ordre, puis le reste du plus récent au plus ancien
    const favoris = membre.favoris || [];
    const rang = id => {
      const i = favoris.indexOf(id);
      return i === -1 ? favoris.length : i;
    };
    copie.sort((a, b) => {
      const diff = rang(a[0]) - rang(b[0]);
      return diff !== 0 ? diff : dateDe(b[1]).localeCompare(dateDe(a[1]));
    });
  }
  return copie;
}

if (membre) {
  document.getElementById("nom").textContent = membre.nom;

  document.getElementById("infos").innerHTML = `
  <p class="role">${membre.role}</p>
  <p>${membre.bio}</p>
  <ul class="liens">
    ${membre.liens.map(l => `<li><a href="${l.url}" target="_blank">${l.texte}</a></li>`).join("")}
  </ul>
`;

  const sesProjets = Object.entries(projets)
    .filter(([id, p]) => p.equipe[idMembre]);

  function afficherProjets(mode) {
    document.getElementById("projets").innerHTML = trier(sesProjets, mode)
      .map(([id, p]) => `
        <a class="projet" href="projet.html?membre=${idMembre}&projet=${id}">
          <img src="${p.image}" alt="${p.titre}">
          <span>${p.titre}</span>
        </a>`)
      .join("");

    document.querySelectorAll("#tri button").forEach(b =>
      b.classList.toggle("actif", b.dataset.mode === mode)
    );
  }

  // pas de favoris : pas de bouton « Sélection »
  if (!membre.favoris) {
    document.querySelector('#tri [data-mode="selection"]').remove();
  }

  document.querySelectorAll("#tri button").forEach(b =>
    b.addEventListener("click", () => afficherProjets(b.dataset.mode))
  );

  afficherProjets(membre.favoris ? "selection" : "recent");
} else {
  document.getElementById("nom").textContent = "Membre introuvable";
}