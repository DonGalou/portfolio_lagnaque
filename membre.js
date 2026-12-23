const params = new URLSearchParams(window.location.search);
const idMembre = params.get("id");
let membre = null;   // rempli plus bas, depuis data/membres.json

// date utilisée pour le tri (à défaut, l'année affichée)
function dateDe(p) {
  return String(p.dateTri || p.date || "");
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

// lance l'animation d'arrivée une fois les projets affichés
function lancerArrivee() {
  const s = document.createElement("script");
  s.src = "arrivee.js?v=20261223";
  document.body.appendChild(s);
}

function introuvable() {
  document.getElementById("nom").textContent = "Membre introuvable";
  document.documentElement.classList.remove("arrivee");
}

chargerMembres().then(membres => {
  membre = membres[idMembre];
  if (!membre) return introuvable();

  document.getElementById("nom").textContent = membre.nom;
  document.title = `${membre.nom} — La Gnaque`;

  document.getElementById("infos").innerHTML = `
  <p class="role">${echapper(membre.role)}</p>
  ${membre.bio ? `<p>${echapper(membre.bio)}</p>` : ""}
  <ul class="liens">
    ${(membre.liens || []).map(l => `<li><a href="${echapper(l.url)}" target="_blank">${echapper(l.texte)}</a></li>`).join("")}
  </ul>
`;

  chargerProjets()
    .then(projets => {
      const sesProjets = Object.entries(projets)
        .filter(([id, p]) => p.equipe[idMembre]);

      function afficherProjets(mode) {
        document.getElementById("projets").innerHTML = trier(sesProjets, mode)
          .map(([id, p]) => `
            <a class="projet" href="projet.html?membre=${idMembre}&projet=${id}">
              <img src="${echapper(p.image)}" alt="${echapper(p.titre)}">
              <span>${echapper(p.titre)}</span>
            </a>`)
          .join("");

        document.querySelectorAll("#tri button").forEach(b =>
          b.classList.toggle("actif", b.dataset.mode === mode)
        );
      }

      // pas de favoris : pas de bouton « Sélection »
      if (!membre.favoris?.length) {
        document.querySelector('#tri [data-mode="selection"]')?.remove();
      }

      document.querySelectorAll("#tri button").forEach(b =>
        b.addEventListener("click", () => afficherProjets(b.dataset.mode))
      );

      afficherProjets(membre.favoris?.length ? "selection" : "recent");
      lancerArrivee();
    })
    .catch(() => {
      document.getElementById("projets").innerHTML =
        "<p>Les projets n'ont pas pu être chargés.</p>";
      document.documentElement.classList.remove("arrivee");
    });
}).catch(introuvable);