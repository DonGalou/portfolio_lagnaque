// La Gnaque — rond du CD (teaser/travail/photoshop/cd.psd, ouvert dans Photoshop) :
// refait le masque du groupe « Encre » = anneau r 205-539, MOINS la forme du logo
// (calque masqué « Logo (forme découpée…) ») : le logo n'est pas imprimé, on y voit l'argent.
// Régler W (largeur du logo en px) et CY (hauteur de son centre), puis lancer par COM.
// Il exporte aussi un PNG de contrôle dans le scratchpad de Claude (chemin en bas).
// Refait le masque d'Encre : anneau r205-539, moins la forme du logo (largeur W, centre CY)
var W=900, CY=600;
function c(s){return charIDToTypeID(s);}
app.preferences.rulerUnits=Units.PIXELS;
var C=600;
function ellipse(r,mode){var d=new ActionDescriptor();var ref=new ActionReference();ref.putProperty(c('Chnl'),c('fsel'));d.putReference(c('null'),ref);
 var e=new ActionDescriptor();e.putUnitDouble(c('Top '),c('#Pxl'),C-r);e.putUnitDouble(c('Left'),c('#Pxl'),C-r);e.putUnitDouble(c('Btom'),c('#Pxl'),C+r);e.putUnitDouble(c('Rght'),c('#Pxl'),C+r);
 d.putObject(c('T   '),c('Elps'),e);d.putBoolean(c('AntA'),true);executeAction(c(mode),d,DialogModes.NO);}
function couleur(v){var s=new SolidColor(); s.rgb.red=s.rgb.green=s.rgb.blue=v; return s;}
var cd=null; for(var i=0;i<app.documents.length;i++) if(app.documents[i].name=="cd.psd") cd=app.documents[i];
app.activeDocument=cd;
var enc=cd.layerSets.getByName("Encre (ce qui est imprimé)");
var l=enc.artLayers.getByName("Logo (forme découpée dans le masque d'Encre)");
l.visible=true; var b=l.bounds; var pct=W/(b[2].value-b[0].value)*100; l.resize(pct,pct,AnchorPosition.MIDDLECENTER);
b=l.bounds; l.translate(C-(b[0].value+b[2].value)/2, CY-(b[1].value+b[3].value)/2); b=l.bounds;
cd.activeLayer=enc;
var d3=new ActionDescriptor(); var r4=new ActionReference(); r4.putEnumerated(c('Chnl'),c('Chnl'),c('Msk ')); d3.putReference(c('null'),r4); d3.putBoolean(c('MkVs'),false); executeAction(c('slct'),d3,DialogModes.NO);
cd.selection.selectAll(); cd.selection.fill(couleur(0));
ellipse(539,'setd'); ellipse(205,'SbtF'); cd.selection.fill(couleur(255));
cd.activeLayer=l;
var d2=new ActionDescriptor(); var r2=new ActionReference(); r2.putProperty(c('Chnl'),c('fsel')); d2.putReference(c('null'),r2);
var r3=new ActionReference(); r3.putEnumerated(c('Chnl'),c('Chnl'),c('Trsp')); d2.putReference(c('T   '),r3); executeAction(c('setd'),d2,DialogModes.NO);
cd.activeLayer=enc; executeAction(c('slct'),d3,DialogModes.NO);
cd.selection.fill(couleur(0)); cd.selection.deselect();
var d4=new ActionDescriptor(); var r5=new ActionReference(); r5.putEnumerated(c('Chnl'),c('Chnl'),c('RGB ')); d4.putReference(c('null'),r5); executeAction(c('slct'),d4,DialogModes.NO);
l.visible=false; cd.save();
var t=cd.duplicate("t",false); t.layerSets.getByName("Gabarit (à masquer avant export)").visible=false;
t.saveAs(new File("C:/Users/luffy/AppData/Local/Temp/claude/s/993080181999/scratchpad/cd/t/teaser/JACQUETTE/cd.png"),new PNGSaveOptions(),true); t.close(SaveOptions.DONOTSAVECHANGES);
app.activeDocument=cd;
var f=new File("C:/Users/luffy/AppData/Local/Temp/claude/s/993080181999/scratchpad/cd/logo.txt"); f.open("w"); f.write("b="+b); f.close();
