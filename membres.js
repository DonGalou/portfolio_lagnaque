const membres = {
  membre1: {
    nom: "Garl",
    bio: "Écris ici la présentation du membre.",
    role: "Vidéo, photo",
    favoris: ["projet3", "projet4", "projet6", "projet2", "projet1", "projet5"],
    liens: [
      { texte: "Instagram", url: "https://www.instagram.com/garl35mm/" }
    ]
  },
  membre2: {
    nom: "Niemar",
    bio: "Écris ici la présentation du membre.",
    role: "Vidéo, photo",
    favoris: ["projet3", "projet1", "projet4", "projet2", "projet5", "projet6"],
    liens: [
      { texte: "Instagram", url: "https://www.instagram.com/__niemar/" }
    ]
  },
  membre3: {
    nom: "Vieille Branche",
    bio: "Écris ici la présentation du membre.",
    role: "Vidéo, photo",
    favoris: [],
    liens: [
      { texte: "Instagram", url: "https://www.instagram.com/aka.vieille.branche/" }
    ]
  }
};

const projets = {
  projet1: {
    titre: "Life",
    image: "images/projets/projet1.png",
    type: "video",
    date: "2026",
    dateTri: "2026-02",
    description: "Courte description du projet.",
    video: "https://www.youtube.com/embed/Zu1YHeufs30",
    equipe: {
      membre2: "Réalisation/cadrage/montage",
    }
  },
  projet2: {
    titre: "Teaser Fuck Silence",
    image: "images/projets/projet2.png",
    type: "video",
    date: "2026",
    dateTri: "2026-04",
    description: "Courte description du projet.",
    video: "https://www.youtube.com/embed/1mkN8tyl9mM",
    equipe: {
      membre1: "Réalisateur/Cadreur/Monteur",
      membre2: "Réalisatrice/Cadreuse/Etalonneuse",
    }
  },
  projet3: {
    titre: "LA GNAQUE",
    image: "images/projets/projet3.png",
    type: "video",
    date: "2025",
    dateTri: "2025-10",
    description: "Cette vidéo afin d'introduire le projet La Gnaque. Merci mamitianne et Nesty <3.",
    video: "https://www.youtube.com/embed/gzXr2zrnv50",
    equipe: {
      membre1: "Réalisateur/Monteur/FX Son",
      membre2: "Réalisatrice/Etalonneuse",
    }
  },
  projet4: {
    titre: "Aftermovie Ginesta",
    image: "images/projets/projet4.png",
    type: "video",
    date: "2026",
    dateTri: "2026-05",
    description: "Courte description du projet.",
    video: "https://www.youtube.com/embed/kaZNVLk64JU",
    equipe: {
      membre1: "Cadreuse/Monteuse",
      membre2: "Cadreuse/Etalonneuse",
    }
  },
  projet5: {
    titre: "Rose Marie",
    image: "images/projets/projet5.png",
    type: "video",
    date: "2025",
    dateTri: "2025-06",
    description: "Courte description du projet.",
    video: "https://www.youtube.com/embed/5qE-zwVjTIY",
    equipe: {
      membre1: "Réalisateur/Monteur",
      membre2: "Réalisatrice/Etalonneuse",
    }
  },
  projet6: {
    titre: "NIGHT FEVER",
    image: "images/projets/projet6.png",
    type: "video",
    date: "2026",
    dateTri: "2026-10",
    description: "Courte description du projet.",
    video: "https://www.youtube.com/embed/cL3gle0Tg54",
    equipe: {
      membre1: "Réalisateur/Monteur",
      membre2: "Réalisatrice/Monteuse/Etalonneuse",
    }
  },
  projet7: {
    titre: "AFTER DRAG RACE 4",
    image: "images/projets/projet7.png",
    type: "video",
    date: "2026",
    dateTri: "2026-10",
    description: "Courte description du projet.",
    video: "https://www.youtube.com/embed/rzOq_om6s8k",
    equipe: {
      membre2: "Réalisatrice/Cadreuse/Monteuse/",
    }
  },
  projet8: {
    titre: "RAVENSARE — CARNA",
    image: "images/projets/projet8.png",
    type: "video",
    date: "2026",
    dateTri: "2026-07",
    description: "Courte description du projet.",
    video: "https://www.youtube.com/embed/rzOq_om6s8k",
    equipe: {
      membre2: "Réalisatrice/Cadreuse/Monteuse/Etalonneuse",
    }
  },
  projet9: {
    titre: "Margot — CARNA",
    image: "images/projets/projet9.png",
    type: "video",
    date: "2026",
    dateTri: "2026-07",
    description: "Courte description du projet.",
    video: "https://www.youtube.com/embed/UcdBw7JUna4",
    equipe: {
      membre2: "Réalisatrice/Cadreuse/Monteuse/Etalonneuse",
    }
  },
  projet10: {
    titre: "Lucile — CARNA",
    image: "images/projets/projet10.png",
    type: "video",
    date: "2026",
    dateTri: "2026-07",
    description: "Courte description du projet.",
    video: "https://www.youtube.com/embed/8od1_ioJT-I",
    equipe: {
      membre2: "Réalisatrice/Cadreuse/Monteuse/Etalonneuse",
    }
  },
  projet11: {
    titre: "Anna — CARNA",
    image: "images/projets/projet11.png",
    type: "video",
    date: "2026",
    dateTri: "2026-07",
    description: "Courte description du projet.",
    video: "https://www.youtube.com/embed/Wj-S497ydg4",
    equipe: {
      membre2: "Réalisatrice/Cadreuse/Monteuse/Etalonneuse",
    }
  },
  projet12: {
    titre: "GLORIA",
    image: "images/projets/projet12.png",
    type: "video",
    date: "2026",
    dateTri: "2025-02",
    description: "Courte description du projet.",
    video: "https://www.youtube.com/embed/Wj-S497ydg4",
    equipe: {
      membre1: "Réalisateur/Monteur/Acteur",
      membre2: "Réalisatrice/Cadreuse/Etalonneuse/Monteuse/Actrice",
    }
  },
  projet13: {
    titre: "FUCK SILENCE",
    image: "images/projets/projet13.png",
    type: "video",
    date: "2026",
    dateTri: "2026-03",
    description: "Courte description du projet.",
    video: "https://www.youtube.com/embed/mdZsa8i9A3k",
    equipe: {
      membre1: "Réalisateur/Cadreur/Monteur/",
      membre2: "Etalonneuse",
    }
  },
  projet14: {
    titre: "CrashClub ",
    image: "images/projets/projet14.png",
    type: "video",
    date: "2026",
    dateTri: "2026-07",
    description: "Courte description du projet.",
    video: "https://www.youtube.com/embed/mdZsa8i9A3k",
    equipe: {
      membre1: "Réalisateur/Cadreur/Monteur/",
      membre2: "Réalisatrice/Cadreuse/Monteuse/Etalonneuse",
    }
  },
};
