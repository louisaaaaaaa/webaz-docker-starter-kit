# PROJET WEB
# SIDODO ET LOUISAG : ÉTOILES MONTANTES DU PING-PONG
PABIOU Sidonie et REMAUD Louisa

## I/ Présentation projet 
Dans le cadre de notre cours de web, nous avons du réaliser un jeu interactif sous forme d'escape game géographique.
Nous avons décidé de partir sur le thème de ping-pong étant donné notre grand niveau en ce sport. Et nous avons voulu que le jeu nous ressemble dans son ensemble, c'est pourquoi nous avons décidé qu'il se déroule dans la France entière, en allant dans nos villages respectifs. Notre jeu part donc de là, avec ce qui nous relie : l'école. Ceux sont les principaux thèmes du jeu, à partir de là nous pouvons comprendre le jeu.
L'objectif final est de nous battre au ping-pong en récupérant tous les objets nécessaires à cette épreuve à travers la France. Les objets vont  dans un inventaire, et certains sont nécessaires pour débloquer d'autres objets ou des codes. 
À la fin du jeu, le joueur trouve le trophée pour lequel il s'est battu, mais est-il vraiment pour lui ?

Le projet web consistait donc à mettre en lien plusieurs types de services, pour créer un escape game grand public, qui soit fonctionnel, avec un chrono (dans notre cas) et un tableau des scores par exemple. On retrouve plusieurs autres fonctionnalités principales, telles que : 
-une carte interractive, qui permet au joueur de se déplacer dans le monde, même si seulement la France est utile,
-plusieurs marqueurs permettent de visualiser les objets avec les images que nous avons téléchargée,
-un inventaire pour voir les objets récupérés,
-un tableau des scores, grâce au chronomètre pour voir qui sont les meilleurs joueurs.

## II/ Consignes d'installation et de déploiement 
Depuis le terminal du dossier qui contient docker-compose.yml et les autres parties du projet, il faut exécuter la commande 'docker compose up -d --build' pour tout démarrer, Docker doit bien être installé avant de lancer le projet. Cinq choses sont ouvertes : Apache, PostgresSQL, PGAdmin, GeoSerber et GDAL. On peut alors accéder au jeu et aux différents sites : localhost:1234 pour le jeu ; localhost:5050 pour les bases de données (user : admin@admin.com/password : admin) ; localhost:8080/geoserver pour les cartes.

Si certains objets ne s'affichent pas, peut-être que le niveau de zoom n'est pas celui requis pour que l'objet apparaisse sur la carte.

Les bases de données peuvent être exécutés grace à docker-compose.yml, où les trois bases (dont l'exemple donné au début du projet) permettent la première initialisation.

Pour la connexion à PGAdmin, voici les informations nécessaires : 

-hôte : db

-port : 5432

-base : mydb

-utilisateur : postgres

-mdp : postgres

Enfin pour l'arrêt de l'application il faut faire : docker compose down.

## III/ Justification des choix techniques 

### 1. BDD
Pour la base de données, nous avons réalisé dans VSCode un fichier nommé objets.sql, dans lequel nous avons implémenté les divers objets que nous souhaitions utiliser pour le jeu. Nous avons repris le modèle de base qui était donné, auquel nous avons ajouté des informatios qui étaient requises dans le cadre du jeu.
Nous avons donc ajouté plusieurs colonnes pour spécifier comment serait utilisé l'objet en question. 
Chacun a donc un nom, un identifiant, un type (parmis tous les objets utilisés et demandés : code, bloque_objet, bloque_code, final et recuperable), une description (finalement pas utilisée), une géométrie Point, un niveau de zoom à partir duquel il est visible sur la carte, un url qui correspond à son image, une largeur et une hauteur, un booléen pour savoir si l'objet est visible dès le début du jeu ou non (seulement ceux du début le sont), un indice (pas utilisé finalement), un code demandé ou donné si cela est le cas (pas pour tous les objets), et le lien entre un objet et un autre s'il n'est pas directement disponible.

Nous avons de plus ajouté des contraintes pour s'assurer que tout fonctionne correctement : 
Nous nous assurer pour trois endroits différents que les types d'objet aient les informations qu'ils ont besoin pour être corrects. Pour que le code focnitonne avec certains types d'objets, il est requis d'avoir certaines informations.
Par exemple, lorsqu'on a un objet de bloque_objet, l'objet a besoin d'un autre objet pour être fonctionnel, donc obj_requis_id ne doit pas être nul pour que tout fasse sens dans le code.

Cette création de la base de données, nous permet d'obtenir une table dans PGadmin, qui nous permet de vérifier nos données. Nous avons donc pu la remplir avec nos données que nous avions établies lors de la création des énigmes. Nous avons voulu créer une seule table pour toutes les informations car le traitement ensuite nous semblait plus évident de cette manière. Nous avons aussi pris la décision de mettre toutes les données associées à chaque objet directement dans ce tableau (même si certaines n'ont pas été utilisé au final), cela permet au final d'accéder aux informations depuis cette partie.

  ### 2. API
Pour ce qui est de l'API, ce dernier permet le lien entre la BDD et l'interface web, nous avons donc réalisé ces commandes dans le fichier index.php. Nous avons chargé FlightPHP avec la ligne : require_once 'flight/Flight.php', et FlightPHP fait le lien entre les requêtes HTTP et les traitements PHP. Nous avons alors créé plusieurs routes API pour le service web. Nous nous assurons de plus que les résultats sont renvoyés en JSON avce la commande :     Flight::json($result).

Nous avons une première route qui récupère les objets (api/objets), elle passe par plusieurs étapes pour réaliser ce qui est demandé. D'abord, on se connecte à PostgresSQL où elle récupère les objets et grâce à la foncion qui est créée au début du fichier index, elle transforme les objets selon cette fonction, les objets sont ensuite renvoyés en JSON. Dans notre cas, les objets sont ici tous récupérés et ensuite dans un autre fichier (plan.js) nous ferons appel uniquement à ceux qui sont demandés au début du jeu (grâce à debut_jeu, si la donnée est true ou non). Nous avons fait ce choix car dans le fichier, on accède aux interactions du jeu, et nous trouvions une cohérence à ce qu'il y ai l'appel aux objets présents dès le début du jeu dans cette partie, cela faisait une ensemble qui faisait sens.

La seconde route permet de récupérer un objet grâce à son identifiant, implémenté dans la partie SQL (api/objets/N). Cela permet ensuite de pouvoir appeler les objets spécifiquement selon leur identifiant associé. La fonction PHP pg_query_admin permet d'exécuter une requête SQL en envoyant les identifiants comme paramètres de la requête SQL, pour éviter de construire directement la requête SQL avce une valeur de l'utilisateur.

Finalement, le format JSON facilite les échanges entre serveur PHP et interface javascript. Pour ce qui est des géométries, nous avons créé une fonction Objet() qui convertie la géométrie en GeoJSON. On passe grâce à une fonction SQL de données PostGIS en représentation JSON (ST_AsGeoJSON(geom)), puis on transforme le GeoJSON en tableau PHP pour l'ajouter au résultat JSON. Cela permet d'accéder aux coordonnées en longitude et latitude, les coordonnées géographiques seront au format GeoJSON car cela est une structure facilement exploitable par LeafLet.

  ### 3. Interface web
L'interface web de notre est la combinaison de HTML, CSS, JavaScript, Leaflet et Vue.js.
Cette combinaison nous permet une organisation compréhensive de notre travail. 

En effet, d'abord le choix de Leaflet s'est fait, car cela permet d'afficher une carte interactive, et dans le cadre de l'escape game géographique cela répondait aux attentes. Le positionnement des marqueurs selon les coordonnées géograohques et les interactions ont été possible grâce à ce choix.
Le fond de carte lui est OpenStreetMap qui permet d'avoir des données cartographiques pour visualiser de manière assez précise les lieux que nous avons choisi, qui sont des lieux réels.
Nous avons mis un place un système de niveau de zoom, qui fait que tous les objets ne sont pas visibles au même niveau, pour augmenter la difficulté.

La mise à jour des messages affichés sur le côté droit de l'écran pour le joueur et de l'inventaire sont garantie par Vue.js qui gère ces interfaces. Les affichages sont automatiquement actualisés grâce à cela. Cela permet de ne pas reconstruire la partie HTML à chaque fois. Ces mises à jour dépendent de l'avancement du joueur selon où il clique.
D'autre part, Leaflet gère la carte et les marqueurs qui s'y trouvent.

Les interactions dans le jeu sont gérées par le fichier plan.js. Il prend en compte les différents types d'objets et leur déblocage, fait apparaitre les objets ou gère le chronomètre.
Il existe comme nous l'avons dit différents types d'objets.
-un objet récupérable pourra être récupéré par le joueur et être mis dans son inventaire en cliquant dessus,
-un objet bloque _objet doit être débloqué par un autre objet présent dans l'inventaire du joueur (exemple : un clef pour un coffre),
-un objet code donne un code au joueur lorsqu'il clique dessus,
-un objet bloque_code nécessite un code pour être débloqué
Cette logique répond aux attentes du projet et nous permet de céer un escape game qui a du sens avec certaines contraintes pour le joueur.

L'organisation de cette manière permet de séparer les différents aspects du jeu pour uen meilleure compréhension.
Finalement, sur les fichiers concernés, vous trouverez des commentaires qui expliquent nos choix d'organisation des différents parties du code.

  ### 4. Méthode de calcul du score
Pour ce qui est du calcul du score, nous sommes parties sur un score dépendant du temps de résolution de l'ensemble des énigmes par le joueur. Cela nous semblait le plus simple et intéressant à mettre en oeuvre quant aux énigmes que nous avons proposés. Nous avons commencé par créer une nouvelle table dans le dossier db, dans laquelle nous y ajouteron suatomatiqument les scores réalisés par les joueurs, cela permet de les enregistrer et d'avoir une base de données plus fournies. Les données enregistrées dans le fichier sont utiles pour ensuite créer le tableau Hall of Fame des meilleurs chronos, nous avons donc mis : un identifiant, le pseudo entré par le joueur, le chrono et la date de la partie.

Le chrono se lance dès lors qu'un pseudo a été entré par le joueur et il s'arrête quand le dernier objet est cliqué. Cela est possible dans le fichier plan.js, grâce à la fonction terminerPartie(), qui arrête le chrono et calcul temps final en secondes. Le score est envoyé  POST api/score, dans index.php, et la route qui s'y trouve sauvegarde le score dans postgresSQL. Les données enregistrées dans le tableau crée en amont pourront donc être réutilisées, d'où l'intérêt de cette table.

AJOUTER AFFICHAGE DANS TABLEAU DES SCORES

## IV/ Présentation et solutions des énigmes
AFAIRE





























# Docker Starter Kit

Construit un environnement Docker avec Apache+PHP+Flight, Postgres/PostGIS, pgAdmin, GeoServer.

## Structure générale

L’environnement est composé de 5 services (définis dans `docker-compose.yml`) :

| Service                | Nom interne | Rôle                                    | Ports exposés (hôte:docker) | Volume principal                         |
| ---------------------- | ----------- | --------------------------------------- | --------------------------- | ---------------------------------------- |
| **Apache+PHP**         | web         | Serveur web pour application Flight PHP | `1234:80`                   | `./apache-php/src:/var/www/html`         |
| **PostgreSQL+PostGIS** | db          | Base de données spatiale                | `5432`                      | `pg_data:/var/lib/postgresql/data`       |
| **pgAdmin**            | pgadmin     | Interface web pour gérer Postgres       | `5050:80`                   | `pgadmin_data:/var/lib/pgadmin`          |
| **GeoServer**          | geoserver   | Serveur cartographique (WMS, WFS, WCS)  | `8080:8080`                 | `geoserver_data:/opt/geoserver/data_dir` |
| **GDAL**               | gdal        | Librairie de conversion de données géo  |                             | `./data:/data`

## Détails des services

### Apache+PHP+Flight

- basé sur `./apache-php/Dockerfile`
- fichiers sources dans `./apache-php/src`
- http://localhost:1234

### Postgres+PostGIS

- user: `postgres`, pass: `postgres`, base: `mydb`, port: `5432`
- exécute `./db/init.sql` au premier démarrage (contruit une table points, avec 3 points)

### pgadmin

- user: `admin@admin.com`, pass: `admin`
- permet de se connecter à postgres si besoin (host `db`, port `5432`, user/pass, sans SSL)
- http://localhost:5050

### GeoServer

- user: `admin`, pass: `geoserver`
- http://localhost:8080/geoserver

### GDAL

- permet de faire des transformations de rasters ou vecteurs
- accède au dossier `./data`
- ouvrir un shell dans le conteneur: `docker compose run --rm -it gdal sh`
- exécuter des commandes GDAL

## Volumes & persistance

Les volumes Docker permettent de conserver les données même si le conteneur est supprimé et/ou relancé :

- un volume pour Apache+PHP (monté sur le dossier `./apache-php/src`)
- trois autres volumes Docker pour les données (attention, les données de ces volumes ne sont pas accessibles en local, voir «Sauvegarde» plus loin)
- un volume pour les données géospatiales (`./data`)

```yml
volumes:
  pg_data:
  pgadmin_data:
  geoserver_data:
```

- `pg_data` stocke la base PostGIS (schémas, données, utilisateurs)
- `pgadmin_data` stocke les données pgadmin (connexions)
- `geoserver_data` stocke la configuration GeoServer (workspaces)

## Commandes de base

```sh
# lance la stack Docker
docker compose up
docker compose up -d # en mode daemon

# arrête la stack
docker compose down
docker compose down -v # supprime en plus les volumes
```

## Sauvegarde

Pour récupérer en local les données de la BDD et de GeoServer, exécutez les scripts respectifs depuis la racine du projet

```sh
# Copie des workspaces GeoServer
# docker compose cp <container>:<from> <to>
docker compose cp geoserver:/opt/geoserver/data_dir/workspaces/. ./geoserver-workspaces/

# Export SQL de la base (dump)
docker compose exec -t db pg_dump --inserts -U postgres -d mydb > "./db/backup.sql"
```

- un dossier `./geoserver-workspaces` est créé pour les données des workspaces GeoServer
- un fichier `./db/backup.sql` est créé pour un dump de la BDD
