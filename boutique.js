// La boutique du site classique (boutique.html).
// Les t-shirts sont dans data/boutique.json, le même fichier que la boutique du musée
// (explications des champs en haut de musee/musee.js).
// Tant que "ouverte" vaut false, la page dit seulement que la boutique ouvre bientôt
// (les liens « Boutique » restent visibles). Pour la voir ouverte en local : boutique.html?apercu
// Adresses : boutique.html = tous les t-shirts, boutique.html#t-shirt-exemple = une fiche.

const DOSSIER_PHOTOS = "images/musee/boutique/";
const MAIL = "contact@lagnaque.fr";
const APERCU = new URLSearchParams(location.search).has("apercu");

const zone = document.getElementById("boutique");
let tshirts = [];

const prixDe = t => t.prix || "Prix sur demande";
const photosDe = (t, c = 0) => (t.couleurs ? t.couleurs[c].photos : t.photos) || [];
const photo = (fichier, alt = "", classe = "") =>
  `<img src="${DOSSIER_PHOTOS + echapper(fichier)}" alt="${echapper(alt)}"` +
  `${classe ? ` class="${classe}"` : ""} loading="lazy" decoding="async">`;

// une photo qui manque : une case grise « Photo à venir » à sa place
function photosAVenir(racine) {
  racine.querySelectorAll("img").forEach(img => {
    img.onerror = () => {
      const c = document.createElement("span");
      c.className = "photo-a-venir " + img.className;
      c.textContent = "Photo à venir";
      img.replaceWith(c);
    };
  });
}

function afficher(html) {
  zone.innerHTML = html;
  photosAVenir(zone);
}

// pas encore ouverte : « Bientôt » en immense dans le fond (fond.js), le petit titre ne se voit que sur téléphone
function afficherBientot() {
  afficher(`
    <div class="boutique-bientot">
      <h1>Bientôt</h1>
      <p>La boutique ouvre prochainement : les t-shirts du collectif arrivent.</p>
    </div>`);
  Fond.nom("Bientôt");
}

// tous les t-shirts
function afficherCatalogue() {
  document.title = "Boutique — La Gnaque";
  afficher(`
    <h1 class="boutique-titre">Boutique</h1>
    <ul class="boutique-grille">
      ${tshirts.map(t => `
        <li><a href="#${slug(t.nom)}">
          ${photo(photosDe(t)[0], t.nom)}
          <span class="boutique-nom">${echapper(t.nom)}</span>
          <span class="boutique-prix">${t.nouveau ? "Nouveau · " : ""}${echapper(prixDe(t))}</span>
        </a></li>`).join("")}
    </ul>`);
}

// la fiche d'un t-shirt : photos à gauche, infos et commande à droite
function afficherFiche(t) {
  document.title = t.nom + " — Boutique — La Gnaque";
  let couleur = 0;
  const seul = tshirts.length === 1;
  const option = v => `<option>${echapper(v)}</option>`;

  const photosHtml = photos => `
    ${photos.length ? photo(photos[0], t.nom, "boutique-grande") : `<span class="photo-a-venir boutique-grande">Photo à venir</span>`}
    ${photos.length > 1 ? `<div class="boutique-miniatures">
      ${photos.map((p, n) => `
        <button type="button" data-photo="${n}" aria-label="Photo ${n + 1} sur ${photos.length}"
                aria-pressed="${n === 0}">${photo(p)}</button>`).join("")}
    </div>` : ""}`;

  afficher(`
    <div class="boutique-fiche">
      <div class="boutique-photos">${photosHtml(photosDe(t))}</div>
      <div class="boutique-infos">
        <h1>${echapper(t.nom)}</h1>
        <p class="projet-meta">${t.nouveau ? "Nouveau · " : ""}${echapper(prixDe(t))}</p>
        ${t.texte ? `<p class="projet-texte">${echapper(t.texte)}</p>` : ""}
        <div class="boutique-choix">
          ${t.couleurs ? `
            <span class="boutique-libelle">Couleur</span>
            <div class="boutique-couleurs">
              ${t.couleurs.map((c, n) => `
                <button type="button" class="boutique-pastille" data-couleur="${n}" aria-pressed="${n === 0}"
                        title="${echapper(c.nom)}" aria-label="${echapper(c.nom)}"
                        style="--fond:${echapper(c.fond)}; --encre:${echapper(c.encre)}"></button>`).join("")}
              <span class="boutique-couleur-nom">${echapper(t.couleurs[0].nom)}</span>
            </div>` : ""}
          ${t.tailles && t.tailles.length ? `
            <label class="boutique-libelle" for="choix-taille">Taille</label>
            <select id="choix-taille">${t.tailles.map(option).join("")}</select>`
            : `<span class="boutique-libelle">Taille</span><span>Unique</span>`}
          <label class="boutique-libelle" for="choix-nombre">Quantité</label>
          <select id="choix-nombre">${[1, 2, 3, 4, 5].map(option).join("")}</select>
        </div>
        <a class="boutique-commander" href="#">Commander par mail</a>
        <p class="boutique-note">Un mail tout prêt s'ouvre : nous vous répondons pour le paiement et l'envoi.</p>
      </div>
    </div>
    ${seul ? "" : `<nav class="projet-nav"><a href="boutique.html${APERCU ? "?apercu" : ""}"><small>Retour</small>Tous les t-shirts</a></nav>`}`);

  // le mail suit la couleur, la taille et la quantité choisies
  const commander = zone.querySelector(".boutique-commander");
  const taille = document.getElementById("choix-taille");
  const nombre = document.getElementById("choix-nombre");
  const majMail = () => {
    const c = t.couleurs ? `, ${t.couleurs[couleur].nom.toLowerCase()}` : "";
    const ta = taille ? `, taille ${taille.value}` : "";
    const corps = `Bonjour La Gnaque,\n\nJe voudrais commander :\n` +
                  `- ${t.nom}${c}${ta}, × ${nombre.value}\n\n` +
                  `Mon nom :\nMon adresse :\n\nMerci !`;
    commander.href = `mailto:${MAIL}?subject=${encodeURIComponent("Commande : " + t.nom)}` +
                     `&body=${encodeURIComponent(corps)}`;
  };
  taille?.addEventListener("change", majMail);
  nombre.addEventListener("change", majMail);
  majMail();

  // clics : une miniature, ou une autre couleur (ses photos à la place)
  zone.querySelector(".boutique-fiche").addEventListener("click", e => {
    const mini = e.target.closest("button[data-photo]");
    if (mini) {
      zone.querySelector(".boutique-grande").src = DOSSIER_PHOTOS + photosDe(t, couleur)[mini.dataset.photo];
      zone.querySelectorAll("button[data-photo]").forEach(b => b.setAttribute("aria-pressed", b === mini));
      return;
    }
    const pastille = e.target.closest(".boutique-pastille");
    if (!pastille) return;
    couleur = Number(pastille.dataset.couleur);
    zone.querySelectorAll(".boutique-pastille").forEach(b => b.setAttribute("aria-pressed", b === pastille));
    zone.querySelector(".boutique-couleur-nom").textContent = t.couleurs[couleur].nom;
    const cadre = zone.querySelector(".boutique-photos");
    cadre.innerHTML = photosHtml(photosDe(t, couleur));
    photosAVenir(cadre);
    majMail();
  });
}

// la page à montrer selon l'adresse
function aller() {
  const t = tshirts.find(x => "#" + slug(x.nom) === location.hash);
  if (t) afficherFiche(t);
  else if (tshirts.length === 1) afficherFiche(tshirts[0]);   // un seul : droit sur sa fiche
  else afficherCatalogue();
  window.scrollTo(0, 0);
}

fetch("data/boutique.json", { cache: "no-cache" })
  .then(r => r.json())
  .then(d => {
    tshirts = d.tshirts || [];
    if ((d.ouverte !== true && !APERCU) || !tshirts.length) return afficherBientot();
    window.addEventListener("hashchange", aller);
    aller();
  })
  .catch(afficherBientot);
