# Kontwòl FunClass

Panèl pèsonaj ak kesyon sou bò gòch; kamera ak mouvman sou bò dwat. Sou telefòn, bouton Pèsonaj / Kontwòl ouvri panèl yo. H kache/retabli panèl yo; view=capture ouvri ekran san panèl.

- Poz/kontinye kesyon, pwochen kesyon, montre bon repons, dire 5–120 segonn.
- Chwazi elèv, klike avatar 3D oswa non nan klasman an pou focus; dezyèm klik retounen sou plan laj la. Distans kamera reglabl.
- Danse, mache, kouri, chita, pale, ekri, sote, kout, pwoteksyon, tonbe; dire ak repetisyon, chwa tout clip ki disponib, retounen chita.
- 10 avatar defini: mannequin, 6 pèsonaj KayKit, DJT/NEO/VP. Se sèlman avatar ki chaje yo ki parèt nan lis la. Chwa pou nouvo jwè, ajout manyèl, chanjman pou jwè chwazi san chanje pwen li.
- Modèl ak animasyon Sumo yo sèvi dirèkteman ak menm chemen ak manifest sumo-avatars.js. Fichye GLB orijinal yo rete entak. KayKit/mannequin sèvi ak playback UAL; Sumo sèvi ak pwòp mixer/animasyon li ak yon poz chita adapte.
- Chak modèl kenbe pwòp dimansyon ak pwopòsyon li; pa gen wotè inik fòse sou yo. Yo santre epi alinye ak planche a nan yon gwoup endepandan. Non ak bul mesaj yo gen menm dimansyon. Kopi clip Sumo pou FunClass yo pa gen tracks echèl, pou evite chanjman gwosè nan animasyon VP Running. Yon reglaj 50–200% anrejistre pou chak modèl separeman nan navigatè a, aplike sou avatar ki sèvi ak modèl sa a sèlman, epi reprann lè yon nouvo jwè itilize li. Bouton reset retabli pwopòsyon orijinal modèl la.
- Demonstrasyon manyèl, afichaj klasman/notifikasyon, lyen capture, detay teknik nan panèl host sèlman.

Pa gen tès otomatik, simulation oswa validasyon navigatè ki lanse, selon demann itilizatè a. Poz chita ak rann final nouvo avatar yo mande verifikasyon vizyèl nan navigatè itilizatè a.

## Son ak anbyans

FunClass pataje son pwosediral Sumo yo atravè `live-sounds.js`, ak yon nivo son pi dous ak limit repetisyon. Son pou nouvo jwè, bon repons, dènye twa segonn, rezilta, etap pwen, premye plas, kado ak aksyon avatar yo soti nan evènman jwèt la. Rechaje lis moun ki deja la pa rejwe son antre yo.

Efè yo genyen konfeti nan yon sèl buffer 240 patikil, sèk limyè limite a 10, kè pou likes ak yon ti limyè dous. Efè pa bay pwen, pa kreye patisipan ni envante rezilta. Bouton Tout klas la danse ak Aplodisman disponib; anbyans otomatik bay ti envitasyon ak dans ant kesyon yo, san entèwonp batay oswa mouvman animatè a deja chwazi.

Panèl gòch la gen menm `live-audio.js` ak Sumo/Lucky: playlist fichye lokal, jwe/poz/kanpe, seek, ±10 segonn, anvan/pwochen, loop, volim mizik/efè/vwa, mute ak ducking pandan vwa a ap pale. Klike yon fwa pou aktive AudioContext. Vwa a opsyonèl, sèvi ak sentèz navigatè a (kreyòl si sistèm nan genyen li, sinon franse), epi pa rele okenn sèvis AI peye. Fichye mizik lokal yo rete nan navigatè ki chwazi yo; yon lòt onglet capture pa resevwa fichye sa yo.

Pa gen tès otomatik oswa sesyon navigatè ki lanse pou chanjman sa yo.
