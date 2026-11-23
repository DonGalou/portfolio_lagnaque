// Prépare travail/photoshop/hall-tableaux.psd : 3 tableaux dans leurs cadres, posés sur le hall.
// Ne touche à aucun document déjà ouvert ; ferme sans enregistrer ceux qu'il ouvre.
#target photoshop
var RACINE = "E:/Projet_La Gnaque/Site/Site/";
var SRC = Folder(RACINE + "travail/sources/tableaux");
var LOG = File(Folder.temp + "/tableaux-hall.log");
LOG.encoding = "UTF-8"; LOG.open("w");
function log(s) { LOG.writeln(s); }

var ancienneUnite = app.preferences.rulerUnits;
app.preferences.rulerUnits = Units.PIXELS;
var ancienDialogue = app.displayDialogs;
app.displayDialogs = DialogModes.NO;

function trouver(motif) {
  var f = SRC.getFiles(function (x) { return x instanceof File && motif.test(decodeURI(x.name)); });
  if (!f.length) throw "fichier introuvable : " + motif;
  return f[0];
}
function px(v) { return v.as ? v.as("px") : Number(v); }
function cid(s) { return charIDToTypeID(s); }

function baguette(x, y, tol, ajout) {
  var d = new ActionDescriptor(), r = new ActionReference();
  r.putProperty(cid("Chnl"), cid("fsel"));
  d.putReference(cid("null"), r);
  var p = new ActionDescriptor();
  p.putUnitDouble(cid("Hrzn"), cid("#Pxl"), x);
  p.putUnitDouble(cid("Vrtc"), cid("#Pxl"), y);
  d.putObject(cid("T   "), cid("Pnt "), p);
  d.putInteger(cid("Tlrn"), tol);
  d.putBoolean(cid("AntA"), true);
  d.putBoolean(cid("Cntg"), true);
  executeAction(cid(ajout ? "AddT" : "setd"), d, DialogModes.NO);
}
function calqueParCoupe() { executeAction(cid("CtTL"), undefined, DialogModes.NO); }
function calqueParCopie() { executeAction(cid("CpTL"), undefined, DialogModes.NO); }
function enObjetDynamique() { executeAction(stringIDToTypeID("newPlacedLayer"), undefined, DialogModes.NO); }
function rect(x0, y0, x1, y1) { return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; }

// ouvre un cadre, le ramène à ~1200 px de haut, le détoure ; renvoie { doc, trou: [g, h, d, b] }
function preparerCadre(fichier, fondADetourer) {
  var doc = app.open(fichier);
  if (doc.mode != DocumentMode.RGB) doc.changeMode(ChangeMode.RGB);
  doc.bitsPerChannel = BitsPerChannelType.EIGHT;
  if (px(doc.height) > 1200) doc.resizeImage(null, UnitValue(1200, "px"), null, ResampleMethod.BICUBIC);
  var L = doc.activeLayer;
  if (L.isBackgroundLayer) L.isBackgroundLayer = false;
  L.name = "Cadre";
  var W = px(doc.width), H = px(doc.height);
  if (fondADetourer) {
    baguette(4, 4, 24, false);
    baguette(W - 5, 4, 24, true);
    baguette(4, H - 5, 24, true);
    baguette(W - 5, H - 5, 24, true);
    doc.selection.expand(UnitValue(2, "px"));
    doc.selection.clear();
  }
  // l'intérieur du cadre
  baguette(Math.round(W / 2), Math.round(H / 2), 36, false);
  var b = doc.selection.bounds;
  var trou = [px(b[0]), px(b[1]), px(b[2]), px(b[3])];
  doc.selection.expand(UnitValue(3, "px"));
  doc.selection.clear();
  doc.selection.deselect();
  log(fichier.name + " : " + W + "x" + H + ", trou " + trou.join(","));
  return { doc: doc, trou: trou };
}

// rallonge le cadre en coupant au milieu et en répétant une bande des montants
function rallonger(c, ratio) {
  var doc = c.doc, t = c.trou, L = doc.activeLayer;
  var w = t[2] - t[0], h = t[3] - t[1];
  var W = px(doc.width), H = px(doc.height);
  if (w / h > ratio) {               // trop large : on rallonge en hauteur
    var d = Math.round(w / ratio - h);
    if (d < 2) return;
    var cy = Math.round(t[1] + h / 2);
    doc.resizeCanvas(UnitValue(W, "px"), UnitValue(H + d, "px"), AnchorPosition.BOTTOMCENTER);
    doc.activeLayer = L;
    doc.selection.select(rect(0, d, W, d + cy)); calqueParCoupe();
    doc.activeLayer.translate(0, -d);
    var haut = doc.activeLayer;
    doc.activeLayer = L;
    // bande prise juste sous la coupe, répétée autant que nécessaire
    var pose = 0;
    while (pose < d) {
      var e = Math.min(d - pose, Math.round(h / 2) - 4);
      doc.activeLayer = L;
      doc.selection.select(rect(0, cy + d, W, cy + d + e)); calqueParCopie();
      doc.activeLayer.translate(0, -(d - pose));
      pose += e;
    }
    doc.selection.deselect();
    doc.mergeVisibleLayers();
    c.trou = [t[0], t[1], t[2], t[3] + d];
    log("  rallongé en hauteur de " + d);
  } else {                          // trop haut : on rallonge en largeur
    var d2 = Math.round(h * ratio - w);
    if (d2 < 2) return;
    var cx = Math.round(t[0] + w / 2);
    doc.resizeCanvas(UnitValue(W + d2, "px"), UnitValue(H, "px"), AnchorPosition.MIDDLERIGHT);
    doc.activeLayer = L;
    doc.selection.select(rect(d2, 0, d2 + cx, H)); calqueParCoupe();
    doc.activeLayer.translate(-d2, 0);
    var pose2 = 0;
    while (pose2 < d2) {
      var e2 = Math.min(d2 - pose2, Math.round(w / 2) - 4);
      doc.activeLayer = L;
      doc.selection.select(rect(cx + d2, 0, cx + d2 + e2, H)); calqueParCopie();
      doc.activeLayer.translate(-(d2 - pose2), 0);
      pose2 += e2;
    }
    doc.selection.deselect();
    doc.mergeVisibleLayers();
    c.trou = [t[0], t[1], t[2] + d2, t[3]];
    log("  rallongé en largeur de " + d2);
  }
  doc.activeLayer.name = "Cadre";
}

// glisse la peinture sous le cadre, un peu plus grande que le trou (les bords passent sous le cadre)
function poserPeinture(c, fichier, nom, partMarge) {
  var p = app.open(fichier);
  if (p.mode != DocumentMode.RGB) p.changeMode(ChangeMode.RGB);
  p.bitsPerChannel = BitsPerChannelType.EIGHT;
  var t = c.trou, w = t[2] - t[0], h = t[3] - t[1];
  var marge = Math.round(w * partMarge);
  var pw = px(p.width), ph = px(p.height);
  var k = Math.max((w + 2 * marge) / pw, (h + 2 * marge) / ph);
  p.resizeImage(UnitValue(Math.round(pw * k), "px"), UnitValue(Math.round(ph * k), "px"), null, ResampleMethod.BICUBIC);
  app.activeDocument = p;
  var copie = p.activeLayer.duplicate(c.doc, ElementPlacement.PLACEATEND);
  p.close(SaveOptions.DONOTSAVECHANGES);
  app.activeDocument = c.doc;
  copie.name = nom;
  var b = copie.bounds;
  copie.translate((t[0] + t[2]) / 2 - (px(b[0]) + px(b[2])) / 2, (t[1] + t[3]) / 2 - (px(b[1]) + px(b[3])) / 2);
  copie.move(c.doc.artLayers.getByName("Cadre"), ElementPlacement.PLACEAFTER);
}

var ouverts = [];
// le montage vide laissé par un essai précédent (jamais enregistré)
for (var z = app.documents.length - 1; z >= 0; z--) { var dz = app.documents[z]; var dejaEnregistre = true; try { dz.fullName; } catch (ez) { dejaEnregistre = false; } if (dz.name == "hall-tableaux" && !dejaEnregistre) dz.close(SaveOptions.DONOTSAVECHANGES); }
var montage = null;
try {
  var TABLEAUX = [
    // cadre, fond à détourer ?, peinture, nom, ratio de la peinture, centre dans le hall, hauteur ou largeur visée
    { cadre: /cadre 2/, fond: true, peinture: /aquelarre/i, nom: "El aquelarre (Goya)", cx: 258, cy: 405, haut: 230 },
    { cadre: /cadre 3/, fond: true, marge: 0.012, peinture: /Toteninsel/i, nom: "L'Île des morts (Böcklin)", cx: 655, cy: 395, large: 300 },
    { cadre: /cadre 1/, fond: true, peinture: /hechizado/i, nom: "La lampe du diable (Goya)", cx: 1077, cy: 405, haut: 250 }
  ];

  montage = app.documents.add(UnitValue(1920, "px"), UnitValue(1080, "px"), 72, "hall-tableaux",
                                  NewDocumentMode.RGB, DocumentFill.TRANSPARENT);
  var vide = montage.activeLayer;
  var hall = app.open(File(RACINE + "images/musee/salles/salle-hall.png"));
  app.activeDocument = hall;
  var fond = hall.activeLayer.duplicate(montage, ElementPlacement.PLACEATEND);
  hall.close(SaveOptions.DONOTSAVECHANGES);
  app.activeDocument = montage;
  fond.name = "Hall (efface les tableaux gris au Tampon ici)";
  vide.remove();   // le calque vide de départ

  for (var i = 0; i < TABLEAUX.length; i++) {
    var T = TABLEAUX[i];
    var peinture = trouver(T.peinture);
    var pdoc = app.open(peinture);
    var ratio = px(pdoc.width) / px(pdoc.height);
    pdoc.close(SaveOptions.DONOTSAVECHANGES);

    var c = preparerCadre(trouver(T.cadre), T.fond);
    ouverts.push(c.doc);
    rallonger(c, ratio);
    poserPeinture(c, peinture, "Peinture", T.marge || 0.05);

    // les deux calques vont dans un groupe du montage, en objets dynamiques
    app.activeDocument = montage;
    var g = montage.layerSets.add();
    g.name = T.nom;
    app.activeDocument = c.doc;
    var peint = c.doc.artLayers.getByName("Peinture").duplicate(montage, ElementPlacement.PLACEATBEGINNING);
    app.activeDocument = c.doc;
    var cad = c.doc.artLayers.getByName("Cadre").duplicate(montage, ElementPlacement.PLACEATBEGINNING);
    app.activeDocument = montage;
    // ordre : cadre au-dessus de la peinture
    cad.move(g, ElementPlacement.INSIDE);
    peint.move(cad, ElementPlacement.PLACEAFTER);
    montage.activeLayer = peint; enObjetDynamique(); montage.activeLayer.name = "Peinture";
    montage.activeLayer = g.artLayers[0]; enObjetDynamique(); montage.activeLayer.name = "Cadre";

    var b = g.bounds;
    var gw = px(b[2]) - px(b[0]), gh = px(b[3]) - px(b[1]);
    var pct = T.haut ? T.haut / gh * 100 : T.large / gw * 100;
    g.resize(pct, pct, AnchorPosition.MIDDLECENTER);
    b = g.bounds;
    g.translate(T.cx - (px(b[0]) + px(b[2])) / 2, T.cy - (px(b[1]) + px(b[3])) / 2);
    log(T.nom + " posé, échelle " + Math.round(pct) + " %");
  }

  for (var j = 0; j < ouverts.length; j++) ouverts[j].close(SaveOptions.DONOTSAVECHANGES);
  ouverts = [];

  var sortie = File(RACINE + "travail/photoshop/hall-tableaux.psd");
  if (sortie.exists) throw "hall-tableaux.psd existe déjà, je ne l'écrase pas";
  var opt = new PhotoshopSaveOptions(); opt.layers = true; opt.embedColorProfile = true;
  montage.saveAs(sortie, opt, false);
  log("OK enregistré : " + sortie.fsName);
} catch (e) {
  log("ERREUR : " + e + (e.line ? " (ligne " + e.line + ")" : ""));
  for (var k = 0; k < ouverts.length; k++) try { ouverts[k].close(SaveOptions.DONOTSAVECHANGES); } catch (e2) {}
  log("(le montage reste ouvert pour voir où ça a coincé)");
}
app.preferences.rulerUnits = ancienneUnite;
app.displayDialogs = ancienDialogue;
LOG.close();
