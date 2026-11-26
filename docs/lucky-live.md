# Lucky Live autonome

La clarification finale du projet est prioritaire : version pour le fun, tirage au hasard sans logique financière, aucun accès au backend ni au dépôt Lucky en fonctionnement. Les deux dépôts d'origine ont été examinés en lecture seule et restent inchangés.

## Inspection du jeu d'origine

- `index.html` charge jQuery, CreateJS/SoundJS et TweenMax, puis `plugins.js`, `sound.js`, `canvas.js`, `game.js`, `mobile.js`, `main.js`, `loader.js`, `init.js`.
- `canvas.js` construit le frame, le tambour, les 35 emplacements, les boules et les conteneurs portrait/paysage. `main.js` définit un canvas paysage 1280×768 et portrait 768×1024 ; `resizeGameLayout()` place le tambour et les emplacements.
- `game.js:gameSettings` contient les couleurs, rayons, assets et vitesses. `revealBall()` réalise les trajectoires, rotations, rebonds et sons. `buildDrumBalls()` / `loopDrumBalls()` animent le tambour. Leur hasard est décoratif : il ne choisit pas les résultats.
- Les PNG du frame, du tambour et des boules, les deux fontes et les sons OGG/MP3 sont locaux. `loader.js` gère le chargement. Le son original passe par SoundJS.
- Le jeu d'origine ne génère pas les résultats dans son frontend : `initializeGame()` appelle `/initialize/`, les tickets passent par `/receipts/`, et `proceedStartDraw()` demande `action:draw_balls`. Ce flux manipule les vrais wallets : il est entièrement absent de cette version.
- L'ancien écran sélection valide exactement 6 boules ; les boutons 7–10 sont désactivés. Le backend examiné accepte cependant 1 à 10 nombres distincts entre 1 et 48. Le calcul financier exige au moins 6 correspondances. La mise était déjà un montant unique `bet` pour toute la liste `numbers`.
- Le moteur financier était dans `backend_vinparye/luckysix/utils.py`, avec budget de paiement, règles anti-populaires et plafond de round. Il n'est ni importé, ni copié, ni appelé ici. Seule la règle pure de calcul du gain des tickets de numéros est adaptée dans payout.js, après la demande de montants virtuels. Le générateur financier, ses plafonds et ses biais ne sont pas repris.
- Les animations d'origine utilisent `revealSpeed=0.5` et `delaySpeed=0.2`, soit 2.2 secondes par boule et environ 77 secondes pour 35 boules. Cette cadence est conservée.

## Architecture réellement livrée

```text
Connexion TikTok existante de server.js
  → Lucky Live service (événements réels côté serveur)
  → LuckyLiveRoundController par live / session de test
  → tirage uniforme autonome via node:crypto (aucune entrée financière)
  → Socket.IO
  → interface portrait + frame CreateJS local + panneaux latéraux
```

`scripts/import-lucky-visuals.mjs` a importé uniquement les assets, bibliothèques et fonctions de présentation dans `public/lucky/visual`. Le résultat est un snapshot local, accompagné de `provenance.json`. Ce script n'est pas exécuté au démarrage. Il n'y a pas de lien symbolique, de lecture des anciens dépôts ou de connexion à leur API en fonctionnement. Le snapshot omet les fonctions de pari, de paiement et de calcul de gains ; les anciennes pages financières sont masquées ; les emplacements du frame affichent leurs multiplicateurs x10000 à x1 depuis la table du serveur.

`lucky-live/config.js` est la configuration centrale de cette édition indépendante : 1–10 boules parmi 1–48, 35 boules tirées, 2 bonus de gain virtuel, mise vityèl initiale 10, phases et délais. Les valeurs de sélection proviennent de l'inspection ci-dessus ; il n'existe aucun chargement implicite de configuration financière.

## Règles de cette édition pour le fun

- Un seul ticket par identité TikTok et par round. Une correction remplace les boules sans multiplier les tickets.
- `10 GDS vityèl` est un seul montant fictif par combinaison. Ce montant ne débite aucun solde.
- Les boosts x1/x2/x3/x5/x10 modifient uniquement ce montant virtuel. Aucun montant, boost, ticket, numéro populaire ou score n'est transmis à la fonction qui tire les boules.
- Aucun point dans Lucky Live. Un ticket gagne seulement s’il a au moins 6 correspondances. Comme calculer_gain_luckysix(type=0), le dernier numéro sélectionné trouvé dans l’ordre du tirage détermine le taux de la table backend (positions 6 à 35 : x10000 à x1). Gain virtuel = mise totale × taux × (1 + nombre de bonus sélectionnés). Les taux par nombre de correspondances sont tous 1 dans le backend inspecté. Moins de 6 correspondances donne toujours 0 GDS. TOP LIVE cumule les montants gagnés, sans déduire de mise ni toucher un wallet.
- `linkedPlayerId=null`, `walletMode=none`, `moneyMode=virtual-only`. Il n'existe aucune route de débit, aucun token de compte joueur et aucun appel wallet.
- Le mode `mode=demo` a son propre contrôleur, ses propres tickets et son propre classement. Les commentaires TikTok ne lui sont pas envoyés. Les participants de test sont interdits dans la session live normale.

## Événements, concurrence et reconnexion

Les phases sont `WAITING → BETTING → BOOST → LOCKED → DRAWING → RESULT → NEXT_ROUND`. Les durées sont décidées côté serveur. La durée du résultat est configurable, avec un délai supplémentaire avant le round suivant. `bettingDuration` est le total, boost inclus : avec 30 et 10, le compteur va de 30 à 0, la phase BOOST commence à 10 secondes restantes. Les nouveaux réglages ne déplacent pas la fermeture d’un round déjà ouvert. Le serveur verrouille une copie des tickets et vérifie la deadline avant chaque commentaire/boost, même si son timer est en retard. Les handlers modifient l'état synchroniquement, sans attente intermédiaire. Chaque round possède un UUID. Les événements datés d'avant le round, les anciens roundIds et les doublons avec ID sont refusés ; la mémoire de déduplication survit aux rounds et reste bornée.

Socket.IO émet `lucky:round-state`, `lucky:countdown`, `lucky:ticket-created`, `lucky:ticket-updated`, `lucky:ticket-rejected`, `lucky:boost-changed`, `lucky:betting-locked`, `lucky:draw-started`, `lucky:draw-event`, `lucky:result`, `lucky:next-round`, `lucky:announcement`. Les snapshots incluent tickets, numéros populaires et classement. La reconnexion redemande un snapshot complet. Les mises et états reçus du frontend ne sont jamais utilisés comme vérité.

Les commandes host demandent une autorisation et un token lié à la socket, puis le roundId actuel. L'autorisation suit les `ACCESS_PIN` / `HOST_PINS` existants ; sans PIN configuré, l'application conserve le mode host ouvert existant. Aucune deuxième connexion TikTok n'est créée.

Le connecteur installé expose `WebcastLikeMessage.user`, `common.msgId`, `common.createTime`, `likeCount` et `totalLikeCount`. Seuls les batches ayant une identité TikTok réelle, un ID d'événement et un `likeCount` positif sont comptés pour ce joueur. Les totaux agrégés, les événements anonymes et les fallbacks inventés ne sont jamais utilisés. Si ces champs manquent, le boost est ignoré ; le panneau propose un boost manuel. Sans ID amont, un commentaire identique peut être reçu deux fois : il ne crée toujours qu'un seul ticket et sa mise ne double pas.

## Utilisation

- Live : `/lucky?room=bout_prepre`.
- Test séparé : `/lucky?room=bout_prepre&mode=demo`.
- Capture seule : ajouter `&view=capture`.
- Le dashboard existant sert toujours à connecter le compte TikTok.
- Les panneaux sont disposés comme Sumo : musique à gauche, manipulation à droite. Sur petit écran, les boutons Mizik / Kontwòl les ouvrent.
- Le bouton « Kache panèl yo » masque les panneaux sur la même page. La touche H les réaffiche.
- Pendant DRAWING, le compteur est masqué. Le serveur termine automatiquement le tirage à la fin de la durée des 35 animations (77 secondes avec les vitesses actuelles), sans attendre aucun navigateur. L’accusé du frame est uniquement informatif. Quitter une page ou fermer tous les onglets ne suspend pas les contrôleurs en mémoire. Au retour sur un onglet, lucky:sync fournit un snapshot sans réinitialiser l’autorisation host ; le frame rattrape les boules déjà révélées. Pause/reprise reste une commande explicite de l’animateur. Node doit rester lancé et la machine éveillée.
- Le lecteur audio est partagé avec Sumo (`live-audio.js`) : fichiers locaux, playlist, précédent/suivant, play/pause/stop, seek, ±10 s, loop, volumes indépendants, mute global, ducking.
- Les sons d'animation d'origine (tambour, passage dans le tube, révélation, chute et fin) passent par SoundJS et le réglage « Efè jwèt ». Le navigateur peut bloquer l'audio automatique : le bouton « Aktive son animasyon yo » active le contexte audio au premier clic, puis disparaît du frame. Le volume affiché correspond au volume maître des effets, sans réduction cachée.
- La création d'un ticket, sa modification et un boost ont chacun un son discret distinct, repris des assets d'origine. Ces sons sont déclenchés seulement par les événements reçus en direct, jamais par un snapshot ou une reconnexion. Ils respectent le mute et le volume des effets, sont suspendus en pause/après fermeture et espacés d'au moins 350 ms pour éviter une avalanche sonore.
- Le début de BOOST a son propre signal, suivi de trois clics doux dans les trois dernières secondes, chacun joué une seule fois. Chaque tirage terminé joue le son de fin, même sans participant, une seule fois. Le résultat ajoute le son de victoire si au moins un participant a un gain virtuel positif, ou le son sans victoire si tous ont un gain nul. Il ne s'agit jamais d'un gain/perte d'argent.
- Les fichiers musicaux restent propres au navigateur. Pour Lucky, les niveaux musique/effets/voix et le mute global sont partagés par Socket.IO avec les pages capture de la même room ; seuls les contrôles host autorisés les modifient. Pour garder la musique choisie tout en cachant les panneaux, capturer le frame central de la page host ou masquer les panneaux sur cette même page. Un onglet capture séparé ne reçoit pas les fichiers audio locaux d'un autre onglet.
- La voix est facultative et utilise la synthèse vocale du navigateur ; la présence d'une voix créole et sa prononciation dépendent du système. Aucun service payant n'est requis pour jouer. Les annonces passent aussi en texte.
- Les rounds/classements sont conservés en mémoire pendant l'exécution du serveur, sans persistance financière. Un redémarrage les réinitialise.

Lancer avec `npm run dev` ou `npm start`. Tests : `npm test`.

## Gamification Sumo

Le petit TOP LIVE de Sumo affiche les points existants au premier plan (classement par points), avec victoires et éliminations en complément. Les points restent associés au joueur entre les rounds et lors de son retour dans l’arène. Le stockage est limité à l’onglet navigateur et à sa room, et survit au rechargement de cet onglet. Il ne s’agit ni d’argent ni d’un classement serveur partagé entre plusieurs navigateurs.

Le bandeau « LIVE · FUN » a été remplacé par les informations utiles BOUL CHO et TOP LIVE. La section basse des tickets est supprimée pour donner toute la place au frame.

Les instructions sont centrées sur un fond légèrement flouté pendant les choix. L’exemple 1 2 3 4 est explicitement présenté comme quatre boules séparées par des espaces, à compléter avec au moins deux autres pour pouvoir gagner. Les commentaires et likes réutilisent les événements Socket.IO chat/like de Sumo et son principe de notifications temporaires (six maximum, disparition après quatre secondes). Aucun ticket actif ne reste affiché en bas. Pendant RESULT seulement, un popup liste tous les tickets par gain virtuel décroissant, avec noms et gains, zéro compris. Il défile automatiquement sur la durée du résultat, garde un court temps de lecture au début et à la fin, puis se ferme. Les tickets restent inspectables dans le panneau host. Aucun nouveau test lancé après la demande explicite de ne plus tester.

Dès la fin du tirage, le serveur règle le round terminé puis ouvre immédiatement BETTING avec un nouveau roundId et des tickets vides. Le résultat précédent est conservé séparément avec sa propre expiration et défile en popup pendant les paris du nouveau round. Pause/reprise décale aussi cette expiration. Les commentaires restent traités côté serveur pour les sélections ; seules les notifications de likes sont affichées. Les instructions distinguent l’exemple de quatre nombres, la sélection complète de six et le calcul du gain virtuel. Aucun nouveau test lancé conformément à la demande.

Le frame reçoit maintenant la progression serveur depuis chaque lucky:countdown pendant DRAWING. Un retard de plus d’une boule déclenche un rattrapage visuel, sans changer le résultat. Les événements visibilitychange/focus/pageshow/resume du parent et du frame demandent un snapshot ; une demande sans réponse reconnecte la socket. La reconnexion force aussi le rattrapage de l’animation. Les scripts Lucky portent une version pour recharger cette correction. Aucun test lancé à la demande de l’utilisateur.

Règles Live mises à jour sur demande : minimum 6 nombres distincts, maximum 10, entre 1 et 48. Le parseur serveur refuse les sélections de 1 à 5 nombres après déduplication, avant création ou remplacement du ticket. Le seuil du calcul de gain reste six correspondances. L’exemple affiché est une sélection valide de six nombres. La durée de mise par défaut est 60 secondes au total, dont les 10 dernières en BOOST. Aucun nouveau test lancé.
