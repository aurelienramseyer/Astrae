# Spécification complète — Space War

Ce document décrit l'ensemble des règles et paramètres de la version actuelle de **Space War**, en incluant toutes les valeurs numériques, formules et comportements choisis dans l'implémentation (signalés par `[Choix d'implémentation]` lorsqu'ils ne figuraient pas dans le cahier des charges initial).

version du 20.12.2026, 14h00

---

## 1. Vue d'ensemble, Langues et Audio

### 1.1 Langues et interface
- **Titre du jeu** : `Space War`
- **3 langues** : Français (`fr`, langue par défaut), Allemand (`de`), Anglais (`en`).
  - `[Choix d'implémentation]` La langue sélectionnée est mémorisée dans `localStorage` (`astraea_language`) et met à jour instantanément toute l'interface, les notifications, le manuel tactique, les libellés du canvas (`GRÈVE` / `STREIK` / `STRIKE`) et les noms de factions.
- **Adaptation PC / Mobile / Tablette** `[Choix d'implémentation]` :
  - Mode compact/tactile activé si largeur d'écran `< 768 px`, ou appareil mobile/tactile (y compris iPadOS) avec largeur `< 1024 px`.
  - À partir de `1024 px` (PC et iPad en mode paysage), l'interface complète affiche la liste des planètes à gauche et l'inspecteur détaillé à droite, tout en conservant la gestion multi-touch et le zoom à 2 doigts.

### 1.2 Audio (synthèse Web Audio API) `[Choix d'implémentation]`
- **Musique de fond** : thème héroïque en Ré mineur / Fa majeur (mélodie cuivrée + nappes graves), bouclé à **430 ms par pas** dès le lancement d'une partie (désactivable indépendamment des bruitages).
- **Volumes relatifs (gains)** :
  - **Musique** : gain maître **`0.032`** (enveloppe crête `0.52` pour les cuivres, `0.40` pour les basses), volontairement plus douce que les bruitages.
  - **Bruitages** : lasers (`0.035` léger, `0.055` lourd, anti-saturation `65 ms`), explosions (`0.06` standard, `0.14` destroyer, anti-saturation `75 ms`), ordres (`0.06`), vente (`0.065`), construction (`0.075`), déploiement (`0.08`), capture (`0.095`), crash comète/astéroïde (`0.15`), explosion Étoile de la mort (`0.10–0.16`), tir destructeur de planète (`0.18`).

---

## 2. Objectif et Initialisation du Système Stellaire

### 2.1 Conditions de victoire et de défaite
- **Victoire** : contrôler **100 % des planètes** survivantes du système **et** avoir détruit **tous les vaisseaux adverses** restants (en orbite ou en transit).
- **Défaite** : perdre sa dernière planète (`0` planète contrôlée par le joueur).

### 2.2 Paramètres de partie (écran titre) `[Choix d'implémentation]`
- **Nombre de planètes** : `4`, **`5` (défaut)** ou `6`.
- **Difficulté IA** : `Normale`, **`Tactique` (défaut)** ou `Acharnée`.
- **Nombre d'astéroïdes initiaux** : `0`, **`15` (défaut)**, `30` ou `50`.
- **Vitesse de simulation** : bascule `1x` / `2x` (`dt` plafonné à **`0.05 s`** par image ; rafraîchissement HUD toutes les **`0.1 s`**).
- **Écran titre animé** : `5` vaisseaux d'ambiance en orbite autour de chaque planète, vitesse de rotation à **`0.65×`**.

### 2.3 Factions et Géométrie du système `[Choix d'implémentation]`
- **Factions (jusqu'à 6)** :
  1. `PLAYER` — République Solaire / Solar Republic / Sonnenrepublik (`#38BDF8`)
  2. `AI_1` — Empire Kaelen (`#F43F5E`)
  3. `AI_2` — Ligue Solari (`#F59E0B`)
  4. `AI_3` — Syndicat Vex (`#10B981`)
  5. `AI_4` — Conclave Nyx (`#A855F7`)
  6. `AI_5` — Hégémonie Orion (`#F97316`)
- **Noms des planètes** (par ordre d'orbite) : `Astraea`, `Kaelen IV`, `Solari Prime`, `Vexis`, `Nyx Major`, `Orionis`.
- **Répartition** : à chaque nouvelle partie, les factions actives sont **mélangées aléatoirement** sur les orbites `0 .. planetCount - 1` ; la planète de départ du joueur est sélectionnée et centrée automatiquement au lancement.
- **Étoile centrale** : rayon **`64 px`** au centre `(0, 0)`.
- **Orbites des planètes** :
  - Rayon de la 1ʳᵉ orbite : **`285 px`**
  - Pas entre deux orbites : **`295 px`** (`orbitRadius = 285 + i × 295`)
  - Rayon de la planète (surface) : **`58 px`**
  - Zone orbitale des vaisseaux : de **`78 px` à `110 px`** du centre de la planète (`orbitZoneRadius = 110 px`)
  - Vitesse angulaire orbitale : $\omega = \dfrac{0.045}{(orbitRadius / 285)^{1.15}}\ \text{rad/s}$ (les planètes éloignées tournent plus lentement).
- **État initial de chaque planète** : `1` usine, `1` hangar, `1` canon, `0` fabrique à missiles, `0` lance-missile, `1000` pièces, `1000` habitants, `N = 3`.

---

## 3. Économie, Population, Bâtiments et Grèves

### 3.1 Trésorerie et Partage entre planètes
- **Trésorerie partagée** : l'argent total d'une faction est réparti à **parts égales** entre toutes ses planètes (`total / nbPlanètes`).
- Si une faction perd 1 planète sur $k$, exactement $1/k$ de son trésor est transféré au vainqueur.

### 3.2 Revenus, Salaires et Coûts
- **Revenu d'un habitant sans emploi** : **`+0.06 pièce/s`**
- **Salaire d'un travailleur actif** (usine ou hangar non en grève) : **`-0.06 pièce/s`**
- **Croissance de population** : **`+10 %`** toutes les **`15.0 s`** sur les personnes qui ne travaillent pas (`Math.round(inactifs × 0.1)`). Les travailleurs n'augmentent pas. `[Choix d'implémentation]` Plafond technique à `1 000 000 000`.
- **Achats et main-d'œuvre** :
  - **Usine** : **`400 pièces`**  + **`100` ouvriers**
  - **Hangar** : **`250 pièces`**  + **`50` ouvriers**
  - **Bouclier planétaire** : **`1000 pièces`** + `0` ouvrier
  - **Canon** :  **`500 pièces`** + `0` ouvrier
  - **Fabrique à missiles** : **`200 pièces`**  + **`50` ouvriers**
  - **Lance-missiles** : **`100 pièces`**  + **`20` ouvriers**
- **Vente d'usine, hangar, fabrique à missiles, lance-missiles** : remboursement à **50 %** des pièces utilisées pour l'acheter ; les ouvriers redeviennent disponibles.

### 3.3 Grèves et Reprise
- Quand la trésorerie totale d'une faction atteint `0`, toutes ses usines et hangars passent **en grève** (`onStrike = true`) : production, envoi en orbite et salaires s'arrêtent (`0` dépense), tandis que les inactifs continuent à générer `+0.06 pièce/s`. Les vaisseaux déjà dans l'espace ne sont pas affectés.
- `[Choix d'implémentation]` **Reprise progressive** : dès que la trésorerie atteint **`45 pièces`** (`STRIKE_RESUME_BUFFER`), les bâtiments reprennent le travail **un par un toutes les `0.75 s`** (hangars puis usines).

### 3.4 Bouclier planétaire
- Coût : **`1000 pièces`**, PV max : **`3000 PV`** .
-  Dôme visuel de rayon `72 px` (`planet.radius + 14`).
- En attaque : une fois tous les défenseurs en orbite détruits, les attaquants doivent détruire le bouclier avant de capturer la planète.
- Contre une comète : détruit la comète et perd **50 % de ses PV actuels** (`Math.floor(shieldHp * 0.5)`).

### 3.5 Canons
- Chaque planète dispose dès le début de **1 canon planétaire intégré**, actif tant qu'elle conserve au moins un vaisseau allié en orbite ou un bouclier actif.
- Quelle que soit leur position affichée sur la planète, **chaque canon couvre uniformément tout le pourtour à 300 px de la surface** (rayon + 300 = 358 px depuis le centre, mesuré jusqu'au centre du vaisseau cible). Un ennemi à 80 px de la surface peut donc être engagé par tous les canons prêts, même ceux représentés à l'opposé de la planète ; visuellement, le tir part du point du périmètre faisant face à la cible.
- Attaque : **36** — Cadence : **1.0 s** — Détection : identique à la visibilité de la faction (ne révèle pas seul un Destroyer Niv. 5 camouflé).


### 3.6 Limite de bâtiments
Chaque planète a un nombre maximal possible de `50` bâtiments.
Les bâtiments sont: usines, hangars, canons, fabriques à missiles, lance-missiles.

---

## 4. Production, Hangars et Vaisseaux

### 4.1 Usines et Ratio `1 sur N`
- **Durée d'un cycle d'usine** : **`2.8 s`**.
- À chaque cycle :
  - `0` vaisseau stocké → passe à `1`.
  - Entre `1` et `16` → 50 % d'envoyer au hangar le plus proche, 50 % de doubler (`×2`, max `16`).
  - À `16` → 50 % d'envoyer les `16` au hangar, 50 % de transformer en **Destroyer Niv. 0**.
  - Si un destroyer (`0..7`) est en baie → 50 % de l'envoyer en orbite, 50 % de l'améliorer au niveau suivant.
  - À **Niv. 7 (Étoile de la mort)** → niveau maximal atteint, envoyé en orbite avec **100 % de probabilité** au cycle suivant.
- **Règle `1 sur N`** : `N` entier de **`1` à `50`** (défaut **`3`**). Changer `N` remet le compteur de vaisseaux de la planète à `0`.

### 4.2 Hangars et Espace orbital
- **Capacité d'un hangar** : **`100` vaisseaux**. En cas de saturation, redirection vers un autre hangar libre de la planète, puis vers l'espace orbital.
- **Capacité orbitale** : **`200` places** par planète (`1` place par petit vaisseau, **`10` places** par destroyer / usine à destroyer / Étoile de la mort). Si l'orbite est pleine, tout vaisseau supplémentaire est envoyé immédiatement attaquer la planète ennemie la plus proche.
- **Régénération en hangar** : **`+100 %` des PV max en `20.0 s`** (`maxHp / 20` par seconde).
- **Amélioration en hangar** : tous les **`Tup = 4.0 s`**, `+10 %` sur une des 3 caractéristiques (`vitesse`, `attaque`, `PV max`). 1ᵉʳ upgrade uniforme (`1/3`), puis `50 %` sur la dernière stat améliorée et `25 % / 25 %` sur les deux autres.
- **Brouillard sur les hangars** : le contenu exact des hangars ennemis reste masqué (`?`) pour le joueur comme pour les IA.

### 4.3 Caractéristiques de base et Chevrons `[Choix d'implémentation]`
- **Petit vaisseau standard (Niv. 0 sans upgrade)** :
  - Vitesse : **`100 px/s`**
  - Attaque : **`10`**
  - PV max : **`32`**
  - Portée de tir : **`76 px`**
  - Cadence de tir : **`0.75 s`**
  - Vitesse angulaire en orbite : aléatoire entre `±0.55` et `±0.90 rad/s`
- **Bonus d'élimination et Chevrons** :
  - Chaque élimination augmente l'attaque du tireur de **`+25 %` de son attaque de base** et ses PV de **+5% de ses PV max de base**.
  - Chevrons jaunes affichés à : **`200 %`** (`1` chevron), **`300 %`** (`2` chevrons), **`400 %`** (`3` chevrons).

### 4.4 Fabriques à missiles
- **Durée d'un cycle de fabrique** : **`1.0 s`**.
- À chaque cycle :
  - `0` missile stocké → passe à `1` missile de base MB.
  - Entre `1` et `8` → 50 % d'envoyer les MB à un lance-missile, 50 % de doubler (`×2`, max `8` MB).
  - À `8` les missiles se renforcent à chaque step:
	  - step 1 → 50 % d'envoyer les `8` MB à un lance-missile, 50% de devenir des missiles d'assaut MA
	  - step 2 → 50 % d'envoyer les `8` MA à un lance-missile, 50% de devenir des split-missiles SM
	  - step 3 → 50 % d'envoyer les `8` SM à un lance-missile, 50% de devenir des missiles nucléaires MN
	  - step 4 → 50 % d'envoyer les `8` MN à un lance-missile, 50% de devenir des missiles à hydrogène MH
	  - step 5 → 100 % d'envoyer les `8` MH à un lance-missile

### 4.5 Lance-missiles
- **Capacité d'un lance-missiles** : **`100` missiles**. En cas de saturation, redirection vers un autre lance-missiles libre de la planète, puis vers un vaisseau ennemi.
- **Brouillard sur les lance-missiles** : le contenu exact des lance-missiles ennemis reste masqué (`?`) pour le joueur comme pour les IA.
- **Lancement des missiles** : le lancement des missiles est manuel par clic sur un bouton dédié. Ce clic lance tous les missiles de la planète, à la cadence de 1 missile tous les `0.05s`.

### 4.6 Caractéristiques des missiles

Stockage = place prise en lance-missile
- MB = Missile de base
	- Place prise en lance-missile : `1`
	- Attaque : `50`
	- PV max : `1`
	- Vitesse : `200 px/s`
	- Cibles : tous vaisseaux et missiles ennemis
	- Caractéristiques particulières : -
- MA = Missile d'assaut
	- Place prise en lance-missile : `2`
	- Attaque : `100`
	- PV max : `1`
	- Vitesse : `300 px/s`
	- Cibles : tous vaisseaux et missiles ennemis, avec priorité sur les versions avancées de missiles et vaisseaux
	- Caractéristiques particulières : -
- SM = Split-Missile
	- Place prise en lance-missile : `3`
	- Attaque : `0`
	- PV max : `30`
	- Vitesse : `180 px/s`
	- Cibles : flotte ennemie la plus proche
	- Caractéristiques particulières : c'est un bus à MB qui fait des aller-retours entre sa planète et l'ennemis
		- arrivé à moins de 200px d'un ennemi, il libère 5 MB à une cadence de 1 toutes les `0.05s`. Une fois que c'est fait, il fait demi-tour et retourne vers sa planète d'origine
		- arrivé sur sa planète, il est 100% réparé (100% de ses PV max) et il est rechargé avec 5 missiles de base (pris sur le stock de missiles de la planète). S'il n'y a plus de missiles de bases, il attend sur la planète jusqu'à pouvoir être rechargé complètement.
- MN = Missile Nucléaire
	- Place prise en lance-missile : `5`
	- Attaque : `500`
	- PV max : `50`
	- Vitesse : `170 px/s`
	- Cibles : Tous types de destroyers et bâtiments de planètes ennemies. Priorité sur les bâtiments. Si un bâtiment est atteint, il est immédiatement et intégralement détruit.
	- Caractéristiques particulières : 
		- en explosant sur un bâtiment, il fait une explosion nucléaire (type champignon nucléaire avec symbole de danger nucléaire) et un bruit particulier
		- en explosant dans l'espace (sur un ennemi ou détruit par un tir ennemi), il fait une déflagration nucléaire en cercle, visible, audible, et son attaque est de `100` sur tout vaisseau ami ou ennemi présent dans un cercle de `100px` autour de lui.
- MH = Missile à Hydrogène
	- Place prise en lance-missile : `10`
	- Attaque : `2000`
	- PV max : `100`
	- Vitesse : `170 px/s`
	- Cibles : Bâtiments uniquement. Si un bâtiment est atteint, il est immédiatement et intégralement détruit.
	- Caractéristiques particulières : 
		- en explosant sur un bâtiment, il détruit en fait 2 bâtiments, il fait une explosion nucléaire (type champignon nucléaire). Cette explosion est plus grande que l'autre et avec un symbole d'atome (noyau et plusieurs électrons)
		- en explosant dans l'espace (sur un ennemi ou détruit par un tir ennemi), il fait une déflagration nucléaire en cercle, visible, et son attaque est de `500` sur tout vaisseau ami ou ennemi présent dans un cercle de `200px` autour de lui.
		- bruit plus sourd qu'un MN, et `2x` plus long.
  

---

## 5. Destroyers (Niv. 0 à 6), Usine à Destroyer (Niv. 7) et Étoile de la Mort (Niv. 8)

### 5.1 Caractéristiques de base du Destroyer (Niv. 0) `[Choix d'implémentation]`
- Vitesse : **`50 px/s`** (plus lent qu'un petit vaisseau)
- Attaque : **`36`**
- PV max : **`260`**
- Bouclier : **`0`**
- Portée de tir : **`104 px`**
- Cadence de tir : **`0.65 s`**
- Production automatique d'un petit vaisseau : toutes les **`3.0 s`**
- Orbite autour d'une planète : rayon **`92 à 106 px`**, vitesse angulaire **`0.32 à 0.46 rad/s`** (`0.22 rad/s` pour le Niv. 7).

### 5.2 Tableau d'évolution (Niveaux 0 à 8)

| Niveau     | Apparence            | Vitesse            | Attaque       | Portée de tir | PV Max         | Bouclier         | Prod. petit vaisseau                            | Particularité                                                                                                                  |
| ---------- | -------------------- | ------------------ | ------------- | ------------- | -------------- | ---------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| **Niv. 0** | Flèche faction       | `50`               | `36`          | `104`         | `260`          | `0`              | `3.00 s`                                        | Base                                                                                                                           |
| **Niv. 1** | **Orangé**           | `75` (`+50%`)      | `36`          | `110`         | `325` (`+25%`) | `0`              | `3.00 s`                                        | Régénère                                                                                                                       |
| **Niv. 2** | **Argenté**          | `75`               | `54` (`+50%`) | `120`         | `325`          | `0`              | `2.10 s` (`+100%` cadence)                      | Régénère                                                                                                                       |
| **Niv. 3** | **Doré + 1 cercle**  | `75`               | `54`          | `130`         | `325`          | **`325`**        | `2.10 s`                                        | Régénère ; Bouclier absorbant avant PV                                                                                         |
| **Niv. 4** | **Doré + 3 cercles** | `100`              | `108` (`×2`)  | `140`         | `650` (`×2`)   | **`650`** (`×2`) | `1.05 s` (`×2` cadence)                         | Régénère                                                                                                                       |
| **Niv. 5** | **Doré + 3 cercles** | `100`              | `108`         | `150`         | `650`          | `650`            | `1.05 s`, vaisseaux produits ont tous 1 chevron | **Invisible** hors portée tir ennemi `+15 %` (`87.4 px` / `119.6 px`) ; semi-transparent (`alpha 0.44`) pour le joueur         |
| **Niv. 6** | **Ronde argentée**   | **`0`** (immobile) | `200`         | `150`         | `3000`         | `1500`           | — (produit destroyers)                          | **Usine à destroyer** fixe en orbite : cycle `2 s`, commence en Niv. 0 (`50%` sortie / `50%` upgrade), **plafonnée au Niv. 5** |
| **Niv. 7** | **Ronde dorée**      | `100`              | `200`         | `150`         | `6000`         | `3000`           | — (usine interne `2×`)                          | **Étoile de la mort** mobile + hangar intégré (`100` vaisseaux) + super-arme                                                   |

### 5.3 Mécaniques spécifiques de l'Étoile de la Mort (Niv. 8)
- **Usine interne `2×`** : suit exactement le cycle d'une usine planétaire (`1 → 16 → Niv. 0..7`), mais deux fois plus vite (`1.4 s` par cycle). Les petits vaisseaux produits utilisent `1/N` et remplissent son **hangar intégré de 100 places** (qui régénère et upgrade comme un hangar normal).
- **Super-arme destructrice de planète** :
  - Déclenchement manuel par **double-clic** (ou bouton HUD) pendant **`10.0 s`**, **uniquement hors de l'orbite d'une planète amie** (`distance > orbitZoneRadius + 18 = 128 px`).
  - `[Choix d'implémentation]` **Portée de tir sur la planète cible** : `orbitZoneRadius + 235 = 345 px`.
  - Détruit immédiatement la planète, ses bâtiments, sa population, son argent et ses vaisseaux en hangar. Les vaisseaux déjà en orbite survivent et passent en transit (les Usines Niv. 6 restent fixes sur place).
  - **Effets de destruction** `[Choix d'implémentation]` : son de tir lourd, secousse caméra (`0.02`), **éclair lumineux sur tout l'écran (`420 ms`)**, onde de choc sur tout le système, **`2` comètes** (`200 à 255 px/s`, lancées à au moins `0.85 rad ≈ 49°` de la direction de l'Étoile de la mort) et **`4` astéroïdes** sur l'ancienne orbite (hors trajectoire de l'Étoile de la mort).
- **Point faible (`1 / 1000` par tir ennemi)** :
  - Chaque tir reçu a `0.001` de probabilité de détruire instantanément l'Étoile de la mort.
  - Animation double onde de choc (`140 px` or, `90 px` blanc), son d'explosion spécial, secousse (`0.02`).
  - Tous les vaisseaux de la faction gagnante (espace + hangars) reçoivent `+1` upgrade gratuit aléatoire.
  - Le vaisseau auteur du coup reçoit **1 étoile dorée (`★`)** remplaçant ses chevrons, **`400 %` attaque**, **`400 %` PV max** et PV restaurés à 100 %.

---

## 6. Combat Spatial, Primes et Dangers (Comètes & Astéroïdes)

### 6.1 Combat spatial `[Choix d'implémentation]`
- **Aggro en transit** : un vaisseau en transit intercepte tout ennemi visible dans un rayon de **`115 px`** (`×1.9 = 218.5 px` pour cibler une Étoile de la mort).
- **Distance de maintien en combat** : s'approche jusqu'à `portée × 0.72` (`54.7 px` petit vaisseau, `74.9 px` destroyer).
- **Capture de planète** : une planète dont l'orbite n'a plus de défenseurs (et dont le bouclier est à `0`) est capturée dès qu'un vaisseau attaquant entre dans `orbitZoneRadius` (`110 px`).

### 6.2 Primes d'élimination
- Petit vaisseau `0` chevron : **`1` pièce**
- Petit vaisseau `1` chevron : **`4` pièces**
- Petit vaisseau `2` chevrons : **`10` pièces**
- Petit vaisseau `3` chevrons : **`25` pièces**
- Destroyer (Niv. `0..6`) : **`100` pièces**
- Usine à destroyer (Niv. `7`) : **`400` pièces**
- Étoile de la mort (Niv. `8`) : **`2000` pièces**

### 6.3 Comètes `[Choix d'implémentation]`
- **Apparition** : 1ʳᵉ comète après `9 à 19 s`, puis toutes les `14 à 28 s`, maximum **`3` comètes simultanées**.
- **Trajectoire & Taille** : ligne droite traversant le système, vitesse initiale **`195 à 260 px/s`**, rayon **`11 px`** (disparaît si vitesse `<= 12 px/s` ou hors système).
- **Collisions** :
  - *Planète avec bouclier* : comète détruite, bouclier réduit de `50 %`.
  - *Planète sans bouclier* : comète détruite, détruit `1` usine ou `1` hangar au hasard (ainsi que ses vaisseaux en cours/stockés et ses `100` ou `50` travailleurs).
  - *Petit vaisseau* (hitbox `7 px`) : vaisseau détruit, comète continue et ralentit de `10 %` de sa vitesse initiale.
  - *Destroyer Niv. 0–6* (hitbox `14 px`) : perd **`520 PV`** (`200 %` d'un Destroyer Niv. 0), comète continue et ralentit de `50 %` de sa vitesse initiale.
  - *Usine Niv. 7 / Étoile de la mort* (hitbox `20 px`) : comète détruite, l'unité perd **`520 PV`** (`200 %` d'un Destroyer Niv. 0).

### 6.4 Astéroïdes `[Choix d'implémentation]`
- **Placement** : répartis dans les couloirs inter-orbitaux avec une marge de sécurité de **`16 px`** autour de la zone orbitale des planètes (et de `26 à 150 px` au-delà de la dernière planète), rayon **`7 à 12 px`**, même formule de vitesse orbitale que les planètes.
- **Collisions** : l'astéroïde est détruit ; un petit vaisseau est détruit ; un destroyer / usine Niv. 7 / Étoile de la mort perd **`130 PV`** (`50 %` d'un Destroyer Niv. 0).

---

## 7. Intelligence Artificielle `[Choix d'implémentation]`

- **Cadence de décision** :
  - `Normale` : `4.5 s` (+ `0..1.1 s`)
  - `Tactique` : `3.0 s` (+ `0..1.1 s`)
  - `Acharnée` : `2.0 s` (+ `0..1.1 s`)
- **Défense sous attaque** (`underAttackTimer = 3.0 s`) : passe automatiquement `N = 1` et déploie les vaisseaux des hangars en orbite (si pas de grève).
- **Réglage dynamique de `N`** (hors attaque) : `2` si puissance orbitale `< 18`, `4` si `< 45`, sinon `3` (Acharnée) ou `6` (Normale/Tactique).
- **Développement économique** :
  - Achète le bouclier (hors `Normale`) si `>= 2` usines et trésor `>= 1450` pièces.
  - Construit jusqu'à `3` usines (`Normale`) ou `5` usines (`Tactique`/`Acharnée`) si trésor `>= 560` et `100` ouvriers libres.
  - Construit jusqu'à `3` hangars si un hangar dépasse `65` vaisseaux, trésor `>= 390` et `50` ouvriers libres.
- **Décisions d'attaque** :
  - Seuil de puissance orbitale minimal : `24` (`Normale`), `18` (`Tactique`), `14` (`Acharnée`), avec au moins `10` vaisseaux mobiles.
  - Déploie la moitié des hangars s'il y a plus de `12` vaisseaux dont au moins 1 vétéran (`>= 4 s`).
  - Lance `60 %` de sa flotte mobile sur une cible si `puissanceAttaque × 0.65 > puissanceVisibleCible × 1.25 + 4` (sans voir les hangars ni les Destroyers Niv. 6 camouflés).
  - **Étoile de la mort IA** : déclenche automatiquement sa charge de `10 s` dès qu'elle quitte l'orbite amie en transit vers une cible, et déploie les vaisseaux vétérans (`>= 4 s`) de son hangar intégré.

---

## 8. Contrôles, Caméra et Ergonomie `[Choix d'implémentation]`

- **Caméra** :
  - Zoom autorisé : **`0.16` à `2.2`** (vue système auto-cadrée entre `0.14` et `0.72` ; focus planète en `260 ms` avec zoom à `0.92` si `< 0.75`).
  - Déplacement clavier (`ZQSD` / `WASD` / `Flèches`) : **`560 / zoom` px/s**.
  - Mode `Sélection (V)` par défaut ; mode `Caméra (M / Tab)` ; clic droit glissé (ou `Alt`/`Ctrl` + glissé) toujours actif sur PC ; pincement à 2 doigts sur écran tactile (iPad, iPhone, Android).
- **Sélection & Tolérances** :
  - Boîte de sélection calculée en coordonnées du monde exactes (`getWorldPoint`) ; seuil de glissement : **`7 px`** à la souris, **`14 px`** au tactile.
  - Rayon de clic : planète `120 px` (`orbitZoneRadius + 10`), hangar `18 px` (double-clic `< 420 ms`), Étoile de la mort `26 px` (double-clic `< 450 ms`), vaisseau ennemi isolé `18 px` (`26 px` pour destroyer).
  - Raccourcis PC : `Espace`/`P` (Pause), `V` (Sélection), `M`/`Tab` (Caméra), `H` (Planète mère), `0` (Vue système), `1–6` (Planète 1 à 6), `Échap` (Désélection / Pause).
- **Résilience perte de planète sélectionnée** :
  - Lorsqu'une planète sélectionnée est perdue (capture ou destruction), la sélection bascule automatiquement vers une autre planète contrôlée par le joueur, le panneau mobile se replie proprement et les états tactiles/multi-doigts se réinitialisent automatiquement sur interruption (`pointercancel` / `touchcancel`).
