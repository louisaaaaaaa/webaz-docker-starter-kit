//INITIALISATION CARTE
// création carte Leaflet centrée sur Champs-sur-Marne, avec table de ping-pong
var map = L.map("map").setView([48.8407, 2.5929], 14);
var marqueurs = [];
// ajout fond de carte OSM
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution:
    '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
}).addTo(map);





//INITIALISATION INTERFACE VUE.JS
// création application Vue pour gérer éléments interface (messages et inventaire)
const interfaceJeu = Vue.createApp({
  data() {
    return {
      messageHtml: `
        <h2>Arriveras-tu à prendre leur place ?</h2>
        <p>
          Une table de ping-pong se trouve ici...
          Serait-ce celle pour tenter de battre Sidodo et Louisag ?
          Clique dessus pour le découvrir.
        </p>
      `,
      inventaire: []
    };
  }
}).mount("#interface-vue");

// inventaire géré par vue.js pour actualiser affichage des objets
var inventaire = interfaceJeu.inventaire;var codeTrouvé = false;
// mémorise id pour pas avoir plusieurs fois même marqueur
var dejaAffiche = []
// gestion du joueur et du chronomètre
var pseudo = "";
var debutChrono = null;
var intervalChrono = null;
var tempsFinal = 0;




//ZOOM
// affiche ou non marqueurs selon niveau de zoom défini pour chaque objet dans BDD
function zoom() {
  marqueurs.forEach(function(element) {
    if (map.getZoom() >= element.zoomMin) {
      if (!map.hasLayer(element.marker)) {
        element.marker.addTo(map);
      }
    } else {
      map.removeLayer(element.marker);
    }
  });
}
// fonction exécutée si changement du niveau de zoom
map.on("zoomend", zoom);





//SUPPRESSION OBJET CARTE
// supprime un objet de la carte et du tableau si objet récupéré ou obstacle débloqué
function retirerObjet(marker) {
  map.removeLayer(marker);

  marqueurs = marqueurs.filter(function(element) {
    return element.marker !== marker;
  });
}





//PSEUDO ET CHRONOMÈTRE
// demande au joueur un pseudo pour lancer la partie
// chronomètre démarre quand pseudo donné par le joueur
function demanderPseudo() {

  pseudo = prompt("Pour tenter ta chance, il te faut un pseudo");

// partie ne commence pas tant qu'il n'y a pas de pseudo
  while (pseudo === null || pseudo.trim() === "") {
    pseudo = prompt("Dévoile qui tu es !");
  }
// enlève espace inutiel
  pseudo = pseudo.trim();

// enregistre heure début de partie
  debutChrono = Date.now();
// actualise affichage chrono
  intervalChrono = setInterval(function() {
// calcul temps écoulé
    var tempsEcoule = Math.floor((Date.now() - debutChrono) / 1000);
// conversion en secondes
    var minutes = Math.floor(tempsEcoule / 60);
    var secondes = tempsEcoule % 60;
// format affichage du temps
    document.getElementById("chrono").textContent =
      "Temps : " +
      String(minutes).padStart(2, "0") + ":" +
      String(secondes).padStart(2, "0");

  }, 1000);
}
// demande pseudo quand page chargée
window.addEventListener("load", demanderPseudo);





//AFFICHAGE OBJETS ET INTERACTIONS
// création marqueur carte pour les objets
// tableau a objets récupérés depuis API pour faire apparaitre au bon moment
function afficherObjet(objet, objets) {
  if (dejaAffiche.includes(Number(objet.id))) return;
  dejaAffiche.push(Number(objet.id));
// si objet n'a pas de coordonnées on ne l'affiche pas
  if (objet.geom === null) return;
  var long = objet.geom.coordinates[0];
  var lat = objet.geom.coordinates[1];
// création icône à partir de l'image et dimensions
  var icone = L.icon({
    iconUrl: objet.image_url,
    iconSize: [objet.image_largeur * 3, objet.image_hauteur * 3],
    iconAnchor: [objet.image_largeur / 2, objet.image_hauteur]
  });
// création marqueur leaflet et afichage nom objet si cliqué
  var marker = L.marker([lat, long], {
    icon: icone
  }).bindPopup(objet.nom);
//stockage marqueurs et informations
  marqueurs.push({
    marker: marker,
    zoomMin: Number(objet.zoom) || 0
  });
  zoom();

// gestion des actions si joueur clique sur un objet
  marker.on("click", function() {

// objet récupérable
// objet ajouté à l'inventaire et supprimé de la carte
    if (objet.type_objet === "recuperable") {

      inventaire.push(objet);
      retirerObjet(marker);

      var message = "";
// message dépend de l'objet récupéré
      if (Number(objet.id) === 2) {
        message = `
          <h2>La raquette de Louisag !</h2>
          <p>
            Tu as réussi à récupérer la raquette de compétition de Louisag !
            Mais ce n'est que le début de ton sabotage...
            Rends-toi maintenant chez Sidodo pour retrouver ses chaussures de compétition.
          </p>
        `;

      }

      else if (Number(objet.id) === 4) {
        message = `
          <h2>Une clé trouvée !</h2>
          <p>
            Bravo tu as trouvé une clé.
            À quoi peut-elle bien servir ?
          </p>
        `;
      }

      else if (Number(objet.id) === 5) {
        message = `
          <h2>Les chaussures de Sidodo !</h2>
          <p>
            Tu as maintenant les éléments les plus importants pour réussir le match.
            Il semble qu'il manque encore quelque chose pour accéder à la table de ping-pong.
            Les deux sont sacrément gourmandes, auraient-elles pu cacher un indice à la Felicità au milieu des pizzas ?
          </p>
        `;
      }

      interfaceJeu.messageHtml = message;

      console.log(objet.nom + " récupéré !");

      objets.forEach(objetSuivant => {
        if (Number(objetSuivant.apparait_apres_id) === Number(objet.id)) {
          afficherObjet(objetSuivant, objets);
        }
      });
    }

// objet bloqué par objet
    else if (objet.type_objet === "bloque_objet") {
// vérification de l'inventaire pour voir s'il contient objet nécessaire pour débloquer
      var cleInv = inventaire.some(objetInventaire =>
        Number(objetInventaire.id) === Number(objet.obj_requis_id)
      );

      if (cleInv) {
// obstacle supprimé si objet requis est dans l'inventaire
      retirerObjet(marker);

        interfaceJeu.messageHtml = `
          <h2>Coffre ouvert !</h2>
          <p>
            Bravo ! Tu as réussi à ouvrir le coffre grâce à la clé.
            Mais que peut-il bien cacher ?
          </p>
        `;

        objets.forEach(objetSuivant => {
          if (Number(objetSuivant.apparait_apres_id) === Number(objet.id)) {
            afficherObjet(objetSuivant, objets);
          }
        });

      } else {
// sinon joueur n'a pas l'objet, alors nouveau message
        interfaceJeu.messageHtml =  `
          <h2>Coffre verrouillé !</h2>
          <p>
            Elle n'est pas bête, ses chaussures sont verrouillées, il te faut une clé.
            Elle doit se trouver à l'endroit favori de Sidodo :
            Le Chamas Tacos du 5ème évidemment !
          </p>
        `;
      }
    }

// objet code
    else if (objet.type_objet === "code") {
// code secret découvert
      codeTrouvé = true;

      interfaceJeu.messageHtml = `
        <h2>Le code était bien là !</h2>
        <p>
          Tu as découvert le code secret : 0212.
          Leur jour de naissance, ce qu'elles peuvent être égocentriques ces deux-là !
        </p>
      `;

      retirerObjet(marker);
    }

// objet bloqué par code
    else if (objet.type_objet === "bloque_code") {
// vérification si joueur a trouvé le code
      if (codeTrouvé === false) {
// message reste tant que ce n'est pas le cas
        interfaceJeu.messageHtml =  `
          <h2>Arriveras-tu à prendre leur place ?</h2>
          <p>
            Pour accéder à la table de ping-pong, un code est nécessaire.
            Mais pour les battre, il va te falloir plus qu'une simple table !
            Le sabotage est ta seule chance.
            Rends-toi d'abord chez Louisag pour lui voler sa raquette de compétition.
          </p>
        `;
// afficher raquette si ce n'est pas encore fait (premier clic sur la table)
        objets.forEach(objetSuivant => {
          if (Number(objetSuivant.id) === 2) {
            afficherObjet(objetSuivant, objets);
          }
        });

      } else {
// si code découvert, on le demande au joueur
        var reponse = prompt("Quel est le code secret ?");

        if (reponse === "0212") {

      retirerObjet(marker);

          interfaceJeu.messageHtml = `
            <h2>Code bon !</h2>
            <p>
              Bravo ! Tu as réussi à accéder à la table.
              Que le match commence...
              À qui va revenir ce trophée ? Clique dessus pour le découvrir.
            </p>
          `;
// nouvel objet apparait
          objets.forEach(objetSuivant => {
            console.log("Objet affiché :", objetSuivant.id, objetSuivant.type_objet);
            if (Number(objetSuivant.apparait_apres_id) === Number(objet.id)) {
              afficherObjet(objetSuivant, objets);
            }
          });

        } else {
// mauvais code, alors obstacle reste
          interfaceJeu.messageHtml =  `
            <h2>Mauvais code !</h2>
            <p>
              Ce n'est pas le bon code !
              Retourne chercher des indices et réessaie.
            </p>
          `;
        }
      }
    }

// objet final : trophée
    else if (Number(objet.id) === 7) {
// termine la partie si cliqué, arrête et enregistre le chrono
      terminerPartie();
      interfaceJeu.messageHtml =  `
        <h2>Tu as trouvé le trophée ! 🏆</h2>

        <p>
          Malheureusement tous ces efforts ont été vain.
          Elles sont bien trop fortes pour toi !
          Tu peux retenter ta chance, à tes risques et péril ...
        </p>

        <button id="bouton_accueil">
          Retour à l'accueil
        </button>
      `;

      retirerObjet(marker);

//LIEN ACCEUILLLLLL!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!

    }

  });
}





//FIN ET SCORE
// arrête le chrono et calcule temps final, envoie du pseudo et du temps à API
function terminerPartie() {
// arrêt chrono
  clearInterval(intervalChrono);
// calcul temps
  tempsFinal = Math.floor((Date.now() - debutChrono) / 1000);
//envoi score
  fetch("/api/score", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      pseudo: pseudo,
      temps: tempsFinal
    })
  })
  .then(response => response.json())
  .then(data => {
    console.log("Score enregistré", data);
  })
}





//RÉCUPÉRATION OBJETS API
// envoie requête GET à API pour récupérer objets du jeu
fetch("/api/objets")
  .then(response => response.json())
  .then(objets => {

    console.log("objets récupérés:", objets);
// seuls les objets avce coordonnées et debut_jeu TRUE sont affichés
    objets.forEach(objet => {
      if (objet.geom !== null && objet.debut_jeu === true) {
        afficherObjet(objet, objets);
      }
    });

  });
