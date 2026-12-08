Crée un jeu où tu joues le gouvernement d'une planète. Il y a d'autres planètes dans un système stellaire, les planètes sont en guerre entre elles.

## Utilisations

3 langues doivent être possibles:
- Français (base)
- Allemand
- Anglais

## Audio

Le jeu doit avoir une petite musique typique de la guerre des étoiles, légère, un peu moins forte que les sons.

## Objectif
Le but est de conquérir toutes les planètes et détruire tous les vaisseaux adverses.

## Initialisation et règles générales
Chaque planète a au début 1 usine de vaisseaux spatiaux, 1 hangar à vaisseaux spatiaux, 1000 pièces et 1000 personnes.
Chaque planète a un espace sur terre (usines, hangars) et un espace orbital (vaisseaux stationnés en orbite).
Il est possible de construire plusieurs usines et plusieurs hangars sur une même planète, les deux étant indépendants.

## Gestion de la population
La population augmente au rythme suivant, défini pour 100 personnes:
- les personnes qui travaillent n'augmentent pas la population
- les personnes qui ne travaillent pas augmentent de 10%
- ce rythme est valable toutes les 15s

## Usines
Il faut 100 personnes pour opérer chaque usine, et 50 pour opérer chaque hangar.
Les usines produisent en permanence. Régulièrement, chaque usine fait un choix aléatoire 50/50:
- soit envoyer vers le hangar à vaisseaux le plus proche les vaisseaux actuellement stockés dans l'usine, 
- soit multiplier le nombre de vaisseaux actuellement stockés dans l'usine par 2, jusqu'à un maximum de 32 vaisseaux. Au-delà voir ci-dessous les destroyers.
Construire un vaisseau ou multiplier le nombre de vaisseaux a le même coût nul en pièces, et prend le même temps.

## Gestion des hangars
### 1. Capacité des hangars
Chaque hangar a une capacité finie de 100 vaisseaux. Si un hangar voit des vaisseaux lui arriver et qu'il est saturé, les vaisseaux supplémentaires sont automatiquement dirigés vers un autre hangar non saturé. Si tous les hangars sont saturés, les vaisseaux supplémenatires sont automatiquement envoyés dans l'espace orbital pour protéger la plantète.


## Vaisseaux
### 1. Position et déplacement
Les vaisseaux dans l'espace orbital tournent autour de la planète pour la protéger.
Un vaisseau sur N est automatiquement envoyé dans l'espace orbital. 
- Ce nombre N est défini par le joueur manuellement, par défaut à 3. 
- Les autres planètes sont opérés par des IA:
	- ce nombre N peut varier en fonction de leur propre stratégie. 
	- N doit toujours être un entier naturel entre 1 et 50, 
- Tout changement de N implique que le compteur de vaisseau est remis à 0 au prochain vaisseau produit, et le vaisseau envoyé dans l'espace est toujours le N-ième à partir de là.

### 2. Caractéristiques
Chaque vaisseau a 4 caractéristiques: vitesse, attaque et un nombre de points de vie. Comment évoluent ces caractéristiques?
- Tous ont les mêmes valeurs initiales.
- Les vaisseaux stockés dans le hangar gagnent en performances de façon régulière. 
	- Un vaisseau qui est entré dans un hangar obtient automatiquement la capacité de régénérer ses points de vie avec le temps. Ainsi, un vaisseau "blessé" peut regagner l'ensemble de ses points de vie avec le temps qui passe. Un vaisseau peut se régénérer à la vitesse de +100% en 20s
	- Le jeu fixe une durée standard Tup (temps d'upgrade) de 4s. Ce temps est celui depuis l'arrivée du vaisseau dans le hangar. 
	- Au bout de 1 Tup, le vaisseau est upgradé automatiquement de 10% sur l'une des 3 caractéristiques du vaisseau: vitesse, attaque, vie. Le choix de la caractéristique upgradée est aléatoire. 
	- Ensuite, tous les Tup suivants, le vaisseau est à nouveau upgradé automatiquement de 10%, avec la règle de répartition de probabilité suivante: 50% de chance de renforcer la caractéristique du dernier upgrade, 25% pour chacune des 2 autres caractéristiques.
- Les vaisseaux partis dans l'espace orbital ou plus loin ne sont plus upgradés.
- Quand un vaisseau détruit un vaisseau adverse, sa caractéristique d'attaque augmente de 25%.
- Un vaisseau avec une caractéristique d'attaque de 200% doit avoir un petit chevron jaune, de 300% deux chevrons jaunes, et de 400% trois chevrons jaunes 

### 3. Cas des destroyers/ usines à destroyer / étoile de la mort
Les destroyers: c'est un gros vaisseau qui produit des petits vaisseaux standards.
Ils ont les caractéristiques suivantes: vitesse de mouvement, attaque, vie, vitesse de production des vaisseaux.
Comment sont-ils produits?
Quand l'usine arrive au stade 32 vaisseaux, alors la fois suivante, l'alternative devient:
- 50% de chance d'être envoyés tous au hangar
- 50% de chance d'être transformés tous en un seul destroyer de niveau 0
Dans le cas où ils seraient transformés en destroyer, chaque alternative suivante devient:
- 50% de chance d'être envoyé en espace orbital
- 50% de chance d'être upgradé
A chaque upgrade successif, les améliorations sont différentes. Elles sont les suivantes:
- Upgrade #1: le destroyer passe au niveau 1 en acquérant la **capacité de se régénérer** à la vitesse de +100% en 30s (cela signifie qu'un destroyer peut passer de 50% de vie à 100% en 15s)
- Upgrade #2: le destroyer passe au niveau 2 avec **+50% en vitesse de mouvement, +25% en vie** par rapport au niveau 1. Il est visible par le fait qu'il soit orangé.
- Upgrade #3: le destroyer passe au niveau 3 avec **+100% en vitesse de production, +50% en attaque** par rapport au niveau 2. Il est visible par le fait qu'il soit argenté.
- Upgrade #4: le destroyer passe au niveau 4 avec **+100% en défense (bouclier de protection ajouté)** par rapport au niveau 3. Il est visible par le fait qu'il soit doré et avec un cercle doré autour de lui.
- Upgrade #5: le destroyer passe au niveau 5 avec **+100% par rapport au niveau 4 sur toutes les caractéristiques** : cela signifie qu'il doit avoir 3 cercles dorés visibles
- Upgrade #6: le destroyer passe au niveau 6 en gagnant la **capacité d'être invisible** tant qu'il n'est pas proche d'une distance de combat (il n'est pas à distance de tir d'un adversaire +15%)
- Upgrade #7: au niveau 7, le destroyer devient une **usine à destroyer** en orbite
	- elle sera ronde et argentée
	- elle a la capacité de produire des destroyers de la même façon qu'une usine produit des vaisseaux: au même rythme que les usines, on calcule une alternative entre 50% de chance que le destroyer soit produit et envoyé en orbite, et 50% de chances d'être upgradé comme déjà décrit ci-dessus. Ainsi, cette usine à destroyer est comme une usine classique commençant au niveau "32 vaisseaux".  Le destroyer maximal qu'elle peut produire est un destroyer de niveau 6.
	- Les caractéristiques de l'usine sont les suivantes: 
		- attaque et vie égales à celles d'un destroyer de niveau 5.
		- vitesse de déplacement: non pertinent, car l'usine à destroyer reste en orbite et ne peut pas se déplacer vers une autre planète
- Upgrade #8: au niveau 8, l'usine à destroyer devient une **"étoile de la mort"**
	- elle est ronde et dorée
	- elle a les mêmes caractéristiques d'attaque et de vie que l'usine de niveau 7
	- elle est une usine avec le même process de production qu'une usine standard de planète, mais avec une vitesse de production 2x
	- elle possède aussi de base un hangar de capacité de 100 vaisseaux (qui s'upgradent comme dans des hangars normaux) 
	- elle a maintenant la capacité de se déplacer entre les planètes pour attaquer, à la vitesse d'un destroyer de niveau 5
	- elle peut détruire une planète complète: 
		- pour cela, elle a besoin d'être chargée (déclenchement manuel par double-clic sur l'étoile de la mort) pendant 10s. Cela n'est possible que quand elle est en-dehors de l'orbite d'une planète amie
		- une fois le tir déclenché, la planète est détruite immédiatement, ainsi que tout ce qui s'y trouve (usines, hangars, personnes, argent, vaisseaux stockés dans les hangars)
		- les vaisseaux en orbite restent en vie
		- quand une planète explose:
			- cela fait un bruit d'explosion, 
			- on voit un bref éclair lumineux se propager dans tout le système planétaire
			- la planète vole en éclats, créant quelques astéroides et comètes (mais aucune ne part en direction de l'étoile de la mort)
	- Comment la détruire?
		- elle peut être prise pour cible comme une planète par les adversaires
		- chaque tir adverse a une probabilité de 1 pour 1000 de toucher le "point faible" de l'étoile de la mort, qui fait exploser l'étoile de la mort. Dans ce cas, les conséquences sont les suivantes:
			- animation spéciale montrant une explosion 
			- bruit spécial d'explosion
			- tous les vaisseaux de l'équipe qui a détruit l'étoile de la mort obtiennent immédiatement un upgrade gratuit aléatoire
			- le vaisseau qui a détruit l'étoile de la mort obtient 1 petite étoile (au lieu de chevrons): 400% de capacité d'attaque et 400% de vie (et vie pleine). 
Le niveau de l'upgrade "étoile de la mort" est le niveau d'upgrade maximal, et elle doit alors être envoyée en espace orbital avec 100% de probabilité au tour suivant.

## Argent
Quand un vaisseau de notre flotte élimine :
- un vaisseau adverse sans chevron: on gagne 1 pièce.
- un vaisseau adverse avec 1 chevron: on gagne 4 pièces.
- un vaisseau adverse avec 2 chevrons: on gagne 10 pièces.
- un vaisseau adverse avec 3 chevrons: on gagne 25 pièces.
- un destroyer adverse: on gagne 100 pièces.
- une usine à destroyer: on gagne 400 pièces.
- une étoile de la mort: on gagne 2000 pièces.

Pour la gestion de l'argent:
On gagne de l'argent :
- en détruisant des vaisseaux adverses, 
- en gagnant des planètes (on récupère l'argent qui y restait),
- par les gens qui ne travaillent pas et qui augmentent notre cagnotte régulièrement,
- en vendant une usine ou un hangar pour la moitié de son prix d'achat.
Notre argent diminue :
- en perdant une planète (argent stocké sur cette planète),
- pour acheter des nouvelles usines et des nouveaux hangars (il y a un shop pour que le joueur achète sur la planète de son choix),
- pour payer les salaires des gens qui travaillent dans les usines et les hangars.
Si on n'a plus d'argent, les gens des usines et des hangars se mettent en grève, ce qui interrompt la production et interrompt la capacité d'envoyer des vaisseaux dans l'espace. Les vaisseaux déjà dans l'espace ne sont pas impactés. Naturellement, cela va réduire les dépenses à 0, et les gens qui ne travaillent pas vont augmenter notre cagnotte. Les usines se remettent alors à travailler une par une, et arrêtent à nouveau dès qu'il n'y a plus d'argent. Cela équilibre naturellement le système.

L'argent d'un joueur est cumulé et utilisable sur l'ensemble des planètes qu'il possède.
- cet argent est géré par planète
- toute dépense ou recette fait partie d'un total pour le joueur
- chaque planète possède une part égale du total
- si un joueur perd une planète parmi plusieurs, il perd la fraction associée de son argent, qui passe au joueur gagnant.

## Limites de l'espace orbital
L'espace orbital est limité à 200 vaisseaux. Un destroyer compte comme 10 vaisseaux pour l'espace.
Quand il n'y a plus d'espace, les nouveaux vaisseaux produits qui ne peuvent pas aller dans un hangar ni dans l'espace orbital sont automatiquement envoyés au combat vers la planète adverse la plus proche.

## Attaque
Pour attaquer, on peut sélectionner avec la souris un nombre de vaisseaux en les entourant (même si la zone entoure des vaisseaux dans les hangars, tous les vaisseaux dans les hangars y restent). Il faut entourer complètement un vaisseau pour qu'il soit sélectionné.
Puis il suffit de faire un clic gauche standard sur une planète adverse pour envoyer les vaisseaux sélectionnés au combat.
Les destroyers sont de base plus lents que les autres vaisseaux.
Pour envoyer des vaisseaux depuis les hangars vers l'espace orbital, il suffit de double cliquer sur le hangar. Il est possible de le faire pendant une attaque adverse pour augmenter notre niveau de défense.
Quand on attaque une planète, on ne voit pas le nombre de vaisseaux dans les hangars. Cela vaut aussi pour les IA adverses.

## Planètes
### 1. Gagner une planète
Pour gagner une planète, il suffit qu'à un moment donné, on ait éliminé tous les vaisseaux adverses de l'espace orbital et qu'un de nos vaisseaux soit dans l'espace orbital. Dans ce cas, les usines, les hangars, les vaisseaux dans les hangars, les vaisseaux en construction dans les usines, la population, et l'argent.
Si des vaisseaux adverses s'approchent trop près l'un de l'autres pendant un trajet interplanétaire, alors ils engagent le combat automatiquement.

### 2. Mouvement des planètes
Les planètes tournent autour de l'étoile. Elles sont régulièrement espacées, et tournent à une vitesse adaptée à leur distance de l'étoile (calcule ici de façon simplifiée, pas besoin d'être astronomiquement juste, il suffit d'etre plus lent quand on est loin).

### 3. Bouclier planétaire
On peut à tout instant acheter un bouclier planétaire pour 1000 pièces.
Ce bouclier a 5x les points de vie d'un destroyer de niveau 0.
Lors de l'attaque d'une planète avec bouclier, un adversaire qui a détruit tous les vaisseaux en orbite doit ensuite attaquer et détruire le bouclier planétaire pour gagner la planète.
Si une comète touche la planète avec un bouclier, le bouclier est réduit de 50% et la comète éliminée. 


## Comètes
Des comètes passent aléatoirement dans l'espace interplanétaire, en ligne droite.
Si une comète frappe une planète, 
- une usine ou un hangar est détruit (choix aléatoire).
	- si c'est une usine, les vaisseaux en construction sont immédiatement éliminés.
	- si c'est un hangar, tous les vaisseaux qui sont dedans sont détruits instantanément.
- tous les travailleurs de l'usine ou du hangar touché sont morts instantanément.
- la comète ne va évidemment pas plus loin.
- un bruit de crash est émis par le jeu, ainsi qu'une explosion visible à la surface de la planète.
A chaque fois qu'une comète frappe un petit vaisseau: 
- elle le détruit, 
- elle continue sa route, 
- elle ralentit d'une valeur fixe équivalente à 10% de sa vitesse initiale,
- un bruit de crash est émis par le jeu, ainsi qu'une explosion visible à l'endroit de la rencontre.
A chaque fois qu'une comète frappe un destroyer: 
- elle réduit sa vie d'une quantité égale à 200% des points de vie d'un destroyer de niveau 0, 
- elle continue sa route, 
- elle ralentit d'une valeur fixe équivalente à 50% de sa vitesse initiale,
- un bruit de crash est émis par le jeu, ainsi qu'une explosion visible à l'endroit de la rencontre.
Si une comète frappe une usine à destroyer ou une étoile de la mort,
- la comète est détruite,
- l'usine perd 200% des points de vie d'un destroyer de niveau 0,
- un bruit de crash est émis par le jeu, ainsi qu'une explosion visible à l'endroit de la rencontre.


## Astéroides
Il y a des astéroides répartis aléatoirement dans l'espace
- leur nombre est fixé au début du jeu par le joueur
- leur distance au soleil est aléatoire mais de sorte à ne jamais toucher une planète en orbitant autour du soleil
- leur vitesse est calculée comme celle des planètes, en fonction de leur distance au soleil
Lorsqu'un vaisseau ou destroyer ou étoile de la mort rencontre un astéroide:
- l'astéroide est détruit
- si c'est un vaisseau: il est détruit
- si c'est un destroyer ou l'étoile de la mort: sa vie est réduite de 50% de la vie initiale d'un destroyer de niveau 0

## Notes intégrées et à conserver :
- un travailleur doit couter autant qu'un non travailleur produit **0,06 pièce/s**
-  à chaque nouvelle partie, les factions sont réparties aléatoirement entre les planètes du système, de sorte que le joueur démarre sur une orbite et une planète choisies au hasard (et celle-ci est sélectionnée automatiquement dès le lancement).
- Le contrôle par le joueur doit séparer clairement deux actions :
	- **Mode Sélection (actif par défaut, touche V)** : le cliquer-glisser gauche trace **partout** le rectangle de sélection et capture tous les vaisseaux entièrement englobés, y compris simultanément sur plusieurs des planètes et dans l'espace. 
	- **Déplacement de la vue** : il reste disponible à tout moment par **clic droit glissé** (ou Alt + glisser gauche, ou ZQSD/Flèches), et le joueur peut basculer en **mode Caméra (M ou Tab)** via le sélecteur en haut de l'écran s'il souhaite déplacer la vue au clic gauche.
- Le rectangle de sélection doit être calculé et tracé directement en coordonnées du monde avec le point exact du clic (getWorldPoint), garantissant une correspondance parfaite entre le cadre affiché et les vaisseaux sélectionnés, même en haut de l'écran et à n'importe quel niveau de zoom.
