// Tout ce qui change d'un hôtel à l'autre est ici.
const CONFIG = {
  hotel: "Dar Sarout",            // nom fictif ("sarout" = clé). Ou dans le lien : index.html?nom=Nom de l'hôtel
  whatsapp: "212665115630",       // numéro qui reçoit les demandes (Yassine Studio pour la démo)
  // Prix d'exemple en dirhams, pour une nuit. "gland" = couleur du pompon de la clé.
  chambres: [
    { nom: "Majorelle", prix: 1150, gland: "#1746c4", photo: "1698752160561-ec7faca92b9f", pos: "50% 62%", texte: "Du bleu partout : les rideaux, le carrelage, et un petit salon sous la fenêtre en arc." },
    { nom: "Lanterne",  prix: 850,  gland: "#c9b38a", photo: "1559841644-08984562005a",    pos: "88% 50%", texte: "Un lit en bois sculpté, éclairé par deux lanternes." },
    { nom: "Arcade",    prix: 1300, gland: "#c2337a", photo: "1759472659432-3232e42d04d2", pos: "9% 60%", texte: "Une banquette sous la grande fenêtre en arc, face aux bougainvilliers." },
    { nom: "Tapis",     prix: 1400, gland: "#b3161f", photo: "1667054430237-2a2afe4cb863", pos: "60% 66%", texte: "La plus grande : un coin salon, des voûtes blanches et un tapis rouge noué." },
    { nom: "Safran",    prix: 1250, gland: "#e39a12", photo: "1719297493975-0fa857dcc8b8", pos: "50% 74%", texte: "Des rideaux dorés, des fauteuils et des lampes douces pour lire le soir." },
    { nom: "Rosée",     prix: 900,  gland: "#df8d84", photo: "1612645213559-6af1d4edeaf8", pos: "40% 50%", texte: "Des tons rose poudré, et un plateau pour le petit déjeuner au lit." },
    { nom: "Olivier",   prix: 950,  gland: "#4f6b4a", photo: "1731336250970-dc942b5e0746", pos: "50% 60%", texte: "Des murs gris-vert, un très grand lit et une lampe de chaque côté." },
    { nom: "Persienne", prix: 750,  gland: "#7a3f22", photo: "1797324565440-b7eba2a44f96", pos: "72% 60%", texte: "Le soleil passe entre les persiennes et dessine sur le lit." }
  ]
};
