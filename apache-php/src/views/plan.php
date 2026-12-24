<!DOCTYPE html>
<html lang="fr">
<!--ENTETE ET RESSOURCES-->
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>jeu louisag et sidodo</title>
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="crossorigin=""/>
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo="crossorigin=""></script>
    <link rel="stylesheet" href="/assets/css/style.css">
    <script src="https://unpkg.com/vue@3/dist/vue.global.prod.js"></script>
</head>

<body>
<!--JEU ET CHRONOMÈTRE-->
    <div id="entete">
        <h1>☆ Louisag et Sidodo, détentrices du titre d'Étoile Montante du Ping-pong ☆</h1>
        <!--actualisé par plan.js pendant le jeu-->
        <div id="chrono">Temps:00:00</div>    
    </div>
<!--JEU-->
    <div id="jeu">
        <!--leaflet y affcihe carte interactive et marqueurs objets-->
        <div id="map"></div>

        <div id="message">
            <!--mise à jour dynamique interface-->
            <div id="interface-vue">

                <div id="message_jeu" v-html="messageHtml"></div>

                <!--INVENTAIRE-->
                <div id="Inventaire">
                    <h2>Inventaire</h2>
                    <!--Eaffiche objets récupérés, parcours tavleau inventaire-->
                    <div id="objets_inventaire">
                        <img
                            v-for="objet in inventaire"
                            :key="objet.id"
                            :src="objet.image_url"
                            :alt="objet.nom"
                            :title="objet.nom"
                        >
                    </div>
                </div>

            </div>
        </div>

<!--OPTION TRICHE-->
    <div id='triche'>
        <label>
            <input type="checkbox" id='activer_triche'>
            tricher
        </label>
    </div>
    <script src="/assets/js/plan.js"></script>
</body>
</html>
