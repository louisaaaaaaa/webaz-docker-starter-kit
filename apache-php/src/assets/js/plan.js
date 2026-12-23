var map = L.map("map").setView([48.8407, 2.5929], 14);
var marqueurs = [];

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution:
    '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
}).addTo(map);

var inventaire = [];
var codeTrouvé = false;
var dejaAffiche = []

var pseudo = "";
var debutChrono = null;
var intervalChrono = null;
var tempsFinal = 0;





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
map.on("zoomend", zoom);

function retirerObjet(marker) {
  map.removeLayer(marker);

  marqueurs = marqueurs.filter(function(element) {
    return element.marker !== marker;
  });
}





function demanderPseudo() {

  pseudo = prompt("Pour tenter ta chance, il te faut un pseudo");


  while (pseudo === null || pseudo.trim() === "") {
    pseudo = prompt("Dévoile qui tu es !");
  }

  pseudo = pseudo.trim();

  debutChrono = Date.now();

  intervalChrono = setInterval(function() {

    var tempsEcoule = Math.floor((Date.now() - debutChrono) / 1000);

    var minutes = Math.floor(tempsEcoule / 60);
    var secondes = tempsEcoule % 60;

    document.getElementById("chrono").textContent =
      "Temps : " +
      String(minutes).padStart(2, "0") + ":" +
      String(secondes).padStart(2, "0");

  }, 1000);
}

window.addEventListener("load", demanderPseudo);





function afficherInventaire() {
  var zoneInventaire = document.getElementById("objets_inventaire");
  zoneInventaire.innerHTML = "";

  inventaire.forEach(objet => {
    var image = document.createElement("img");
    image.src = objet.image_url;
    image.alt = objet.nom;
    image.title = objet.nom;
    zoneInventaire.appendChild(image);
  });
}





//afficher objet carte
function afficherObjet(objet, objets) {
  if (dejaAffiche.includes(Number(objet.id))) return;
  dejaAffiche.push(Number(objet.id));

  if (objet.geom === null) return;

  var long = objet.geom.coordinates[0];
  var lat = objet.geom.coordinates[1];

  var icone = L.icon({
    iconUrl: objet.image_url,
    iconSize: [objet.image_largeur * 3, objet.image_hauteur * 3],
    iconAnchor: [objet.image_largeur / 2, objet.image_hauteur]
  });

  var marker = L.marker([lat, long], {
    icon: icone
  }).bindPopup(objet.nom);

  marqueurs.push({
    marker: marker,
    zoomMin: Number(objet.zoom) || 0
  });

  zoom();


  marker.on("click", function() {


    if (objet.type_objet === "recuperable") {

      inventaire.push(objet);
      retirerObjet(marker);
      afficherInventaire();

      var message = "";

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

      document.getElementById("message_jeu").innerHTML = message;

      console.log(objet.nom + " récupéré !");

      objets.forEach(objetSuivant => {
        if (Number(objetSuivant.apparait_apres_id) === Number(objet.id)) {
          afficherObjet(objetSuivant, objets);
        }
      });
    }


    else if (objet.type_objet === "bloque_objet") {

      var cleInv = inventaire.some(objetInventaire =>
        Number(objetInventaire.id) === Number(objet.obj_requis_id)
      );

      if (cleInv) {

      retirerObjet(marker);

        document.getElementById("message_jeu").innerHTML = `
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

        document.getElementById("message_jeu").innerHTML = `
          <h2>Coffre verrouillé !</h2>
          <p>
            Elle n'est pas bête, ses chaussures sont verrouillées, il te faut une clé.
            Elle doit se trouver à l'endroit favori de Sidodo :
            Le Chamas Tacos du 5ème évidemment !
          </p>
        `;
      }
    }


    else if (objet.type_objet === "code") {

      codeTrouvé = true;

      document.getElementById("message_jeu").innerHTML = `
        <h2>Le code était bien là !</h2>
        <p>
          Tu as découvert le code secret : 0212.
          Leur jour de naissance, ce qu'elles peuvent être égocentriques ces deux-là !
        </p>
      `;

      retirerObjet(marker);
    }


    else if (objet.type_objet === "bloque_code") {

      if (codeTrouvé === false) {

        document.getElementById("message_jeu").innerHTML = `
          <h2>Arriveras-tu à prendre leur place ?</h2>
          <p>
            Pour accéder à la table de ping-pong, un code est nécessaire.
            Mais pour les battre, il va te falloir plus qu'une simple table !
            Le sabotage est ta seule chance.
            Rends-toi d'abord chez Louisag pour lui voler sa raquette de compétition.
          </p>
        `;

        objets.forEach(objetSuivant => {
          if (Number(objetSuivant.id) === 2) {
            afficherObjet(objetSuivant, objets);
          }
        });

      } else {

        var reponse = prompt("Quel est le code secret ?");

        if (reponse === "0212") {

      retirerObjet(marker);

          document.getElementById("message_jeu").innerHTML = `
            <h2>Code bon !</h2>
            <p>
              Bravo ! Tu as réussi à accéder à la table.
              Que le match commence...
              À qui va revenir ce trophée ? Clique dessus pour le découvrir.
            </p>
          `;

          objets.forEach(objetSuivant => {
            console.log("Objet affiché :", objetSuivant.id, objetSuivant.type_objet);
            if (Number(objetSuivant.apparait_apres_id) === Number(objet.id)) {
              afficherObjet(objetSuivant, objets);
            }
          });

        } else {

          document.getElementById("message_jeu").innerHTML = `
            <h2>Mauvais code !</h2>
            <p>
              Ce n'est pas le bon code !
              Retourne chercher des indices et réessaie.
            </p>
          `;
        }
      }
    }


    else if (Number(objet.id) === 7) {
      terminerPartie();
      document.getElementById("message_jeu").innerHTML = `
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

//manque lien acceuil

    }

  });
}





function terminerPartie() {

  clearInterval(intervalChrono);

  tempsFinal = Math.floor((Date.now() - debutChrono) / 1000);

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





//récupère objet depuis api
fetch("/api/objets")
  .then(response => response.json())
  .then(objets => {

    console.log("objets récupérés:", objets);

    objets.forEach(objet => {
      if (objet.geom !== null && objet.debut_jeu === true) {
        afficherObjet(objet, objets);
      }
    });

  });
