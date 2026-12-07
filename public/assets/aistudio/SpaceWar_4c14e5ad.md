Crée un jeu où tu joues le gouvernement d'une planète. Il y a d'autres planètes dans un système stellaire, les planètes sont en guerre entre elles.
Le but est de conquérir toutes les planètes.
Chaque planète a au début 1 usine de vaisseaux spatiaux, 1 hangar à vaisseaux spatiaux, 1000 pièces et 1000 personnes.
Chaque planète a un espace sur terre (usines, hangars) et un espace orbital (vaisseaux stationnés en orbite).
Il est possible de construire plusieurs usines et plusieurs hangars sur une même planète, les deux étant indépendants.
Il faut 100 personnes pour opérer chaque usine, et 50 pour opérer chaque hangar.
Les usines produisent en permanence. Régulièrement, chaque usine fait un choix aléatoire 50/50:
- soit envoyer vers le hangar à vaisseaux le plus proche les vaisseaux actuellement stockés dans l'usine, 
- soit multiplier le nombre de vaisseaux actuellement stockés dans l'usine par 2, jusqu'à un maximum de 32 vaisseaux. Au-delà voir ci-dessous les destroyers.
Construire un vaisseau ou multiplier le nombre de vaisseaux a le même coût nul en pièces, et prend le même temps.
Chaque hangar a une capacité finie de 100 vaisseaux. Si un hangar voit des vaisseaux lui arriver et qu'il est saturé, les vaisseaux supplémentaires sont automatiquement dirigés vers un autre hangar non saturé. Si tous les hangars sont saturés, les vaisseaux supplémenatires sont automatiquement envoyés dans l'espace orbital pour protéger la plantète.
Les vaisseaux dans l'espace orbital tournent autour de la planète pour la protéger.
Un vaisseau sur N est automatiquement envoyé dans l'espace orbital. 
- Ce nombre N est défini par le joueur manuellement, par défaut à 3. 
- Les autres planètes sont opérés par des IA:
	- ce nombre N peut varier en fonction de leur propre stratégie. 
	- N doit toujours être un entier naturel entre 1 et 50, 
- Tout changement de N implique que le compteur de vaisseau est remis à 0 au prochain vaisseau produit, et le vaisseau envoyé dans l'espace est toujours le N-ième à partir de là.

Chaque vaisseau a 4 caractéristiques: vitesse, attaque et un nombre de points de vie. Comment évoluent ces caractéristiques?
- Tous ont les mêmes valeurs initiales.
- Les vaisseaux stockés dans le hangar gagnent en performances de façon régulière. Le jeu fixe une durée standard Tup (temps d'upgrade). Ce temps est celui depuis l'arrivée du vaisseau dans le hangar. Au bout de 1 Tup, le vaisseau est upgradé automatiquement de 10% sur l'une des 3 caractéristiques du vaisseau: vitesse, attaque, vie. Le choix de la caractéristique upgradée est aléatoire. Ensuite, tous les Tup suivants, le vaisseau est à nouveau upgradé automatiquement de 10%, avec la règle de répartition de probabilité suivante: 50% de chance de renforcer la caractéristique du dernier upgrade, 25% pour chacune des 2 autres caractéristiques.
- Les vaisseaux partis dans l'espace orbital ou plus loin ne sont plus upgradés.
- Quand un vaisseau détruit un vaisseau adverse, sa caractéristique d'attaque augmente de 25%.
- Un vaisseau avec une caractéristique d'attaque de 200% doit avoir un petit chevron jaune, de 300% deux chevrons jaunes, et de 400% trois chevrons jaunes 

Les destroyers: c'est un gros vaisseau qui produit des petits vaisseaux standards.
Ils ont les caractéristiques suivantes: vitesse de mouvement, attaque, vie, vitesse de production des vaisseaux.
Comment sont-ils produits?
Quand l'usine arrive au stade 32 vaisseaux, alors la fois suivante, l'alternative devient:
- 50% de chance d'être envoyés tous au hangar
- 50% de chance d'être transformés tous en un seul destroyer
Dans le cas où ils seraient transformés en destroyer, chaque alternative suivante devient:
- 50% de chance d'être envoyé en espace orbital
- 50% de chance d'être upgradé
A chaque upgrade successif, les améliorations sont différentes. Elles sont les suivantes:
- Upgrade #1: le destroyer passe en destroyer de niveau 2 avec +50% en vitesse de mouvement, +25% en vie par rapport au niveau 1. Il est visible par le fait qu'il soit orangé.
- Upgrade #2: le destroyer passe en destroyer de niveau 3 avec +100% en vitesse de production, +50% en attaque par rapport au niveau 2. Il est visible par le fait qu'il soit argenté.
- Upgrade #3: le destroyer passe en destroyer de niveau 4 avec +100% en défense (bouclier de protection ajouté) par rapport au niveau 3. Il est visible par le fait qu'il soit doré et avec un contour plus visible.
Si un destroyer a été upgradé 3 fois, il a ensuite 100% de chances d'être envoyé en espace orbital.

Quand un vaisseau de notre flotte élimine :
- un vaisseau adverse sans chevron: on gagne 1 pièce.
- un vaisseau adverse avec 1 chevron: on gagne 4 pièces.
- un vaisseau adverse avec 2 chevrons: on gagne 10 pièces.
- un vaisseau adverse avec 3 chevrons: on gagne 25 pièces.
- un destroyer adverse: on gagne 100 pièces.

L'espace orbital est limité à 200 vaisseaux. Un destroyer compte comme 10 vaisseaux pour l'espace.
Quand il n'y a plus d'espace, les nouveaux vaisseaux produits qui ne peuvent pas aller dans un hangar ni dans l'espace orbital sont automatiquement envoyés au combat vers la planète adverse la plus proche.

Attaque:
Pour attaquer, on peut sélectionner avec la souris un nombre de vaisseaux en les entourant (même si la zone entoure des vaisseaux dans les hangars, tous les vaisseaux dans les hangars y restent). Il faut entourer complètement un vaisseau pour qu'il soit sélectionné.
Puis il suffit de faire un clic gauche standard sur une planète adverse pour envoyer les vaisseaux sélectionnés au combat.
Les destroyers sont de base plus lents que les autres vaisseaux.
Pour envoyer des vaisseaux depuis les hangars vers l'espace orbital, il suffit de double cliquer sur le hangar. Il est possible de le faire pendant une attaque adverse pour augmenter notre niveau de défense.
Quand on attaque une planète, on ne voit pas le nombre de vaisseaux dans les hangars. Cela vaut aussi pour les IA adverses.

Pour gagner une planète, il suffit qu'à un moment donné, on ait éliminé tous les vaisseaux adverses de l'espace orbital et qu'un de nos vaisseaux soit dans l'espace orbital. Dans ce cas, les usines, les hangars, les vaisseaux dans les hangars, les vaisseaux en construction dans les usines, la population, et l'argent.
Si des vaisseaux adverses s'approchent trop près l'un de l'autres pendant un trajet interplanétaire, alors ils engagent le combat automatiquement.

Les planètes tournent autour de l'étoile. Elles sont régulièrement espacées, et tournent à une vitesse adaptée à leur distance de l'étoile (calcule ici de façon simplifiée, pas besoin d'être astronomiquement juste, il suffit d'etre plus lent quand on est loin).

Pour la gestion de l'argent:
On gagne de l'argent :
- en détruisant des vaisseaux adverses, 
- en gagnant des planètes (on récupère l'argent qui y restait)
- par les gens qui ne travaillent pas et qui augmentent notre cagnotte régulièrement
Notre argent diminue :
- en perdant une planète (argent stocké sur cette planète)
- pour acheter des nouvelles usines et des nouveaux hangars (il y a un shop pour que le joueur achète sur la planète de son choix)
- pour payer les salaires des gens qui travaillent dans les usines et les hangars
Si on n'a plus d'argent, les gens des usines et des hangars se mettent en grève, ce qui interrompt la production et interrompt la capacité d'envoyer des vaisseaux dans l'espace. Les vaisseaux déjà dans l'espace ne sont pas impactés. Naturellement, cela va réduire les dépenses à 0, et les gens qui ne travaillent pas vont augmenter notre cagnotte. Les usines se remettent alors à travailler une par une, et arrêtent à nouveau dès qu'il n'y a plus d'argent. Cela équilibre naturellement le système.