const params = new URLSearchParams(window.location.search);
const idMembre = params.get("id");
let membre = null;   // rempli plus bas, depuis data/membres.json

// date utilisée pour le tri (à défaut, l'année affichée)
function dateDe(p) {
  return String(p.dateTri || p.date || "");
}

function trier(liste, mode) {
  const copie = [...liste];

  if (mode === "ancien") {
    copie.sort((a, b) => dateDe(a[1]).localeCompare(dateDe(b[1])));
  } else {
    copie.sort((a, b) => dateDe(b[1]).localeCompare(dateDe(a[1])));
  }
  return copie;
}

function introuvable() {
  document.getElementById("nom").textContent = "Membre introuvable";
  Vague.decouvrir();
}

chargerMembres().then(membres => {
  membre = membres[idMembre];
  if (!membre) return introuvable();

  document.getElementById("nom").textContent = membre.nom;
  const nomEcrit = Fond.nom(membre.nom, document.querySelector("header"));   // immense, en fond (fond.js)
  document.title = `${membre.nom} — La Gnaque`;

  document.getElementById("infos").innerHTML = `
  <p class="role">${echapper(membre.role)}</p>
  ${membre.bio ? `<p>${echapper(membre.bio)}</p>` : ""}
  <ul class="liens">
    ${(membre.liens || []).map(l => `<li><a href="${echapper(lienSur(l.url))}" target="_blank" rel="noopener">${echapper(l.texte)}</a></li>`).join("")}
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
        Photos.brancher(document.querySelectorAll(".projet img"));   // téléphone : les photos en lettres
        Photos.colorer(document.querySelectorAll(".projet img"));    // et en couleur au milieu de l'écran
        Photos.lettrer(document.querySelectorAll(".projet img"));    // ordinateur : tout en lettres, la photo au survol

        document.querySelectorAll("#tri button").forEach(b =>
          b.classList.toggle("actif", b.dataset.mode === mode)
        );
      }

      document.querySelectorAll("#tri button").forEach(b =>
        b.addEventListener("click", () => afficherProjets(b.dataset.mode))
      );

      afficherProjets("recent");
      nomEcrit.then(Vague.decouvrir);
    })
    .catch(() => {
      document.getElementById("projets").innerHTML =
        "<p>Les projets n'ont pas pu être chargés.</p>";
      Vague.decouvrir();
    });
}).catch(introuvable);