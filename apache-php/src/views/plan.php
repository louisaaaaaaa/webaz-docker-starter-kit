<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>jeu louisag et sidodo</title>
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="crossorigin=""/>
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo="crossorigin=""></script>
    <link rel="stylesheet" href="/assets/css/style.css">
    <script src="https://cdn.jsdelivr.net/npm/vue"></script>
</head>

<body>
    <div id="entete">
        <h1>☆ Louisag et Sidodo, détentrices du titre d'Étoile Montante du Ping-pong ☆</h1>
        <div id="chrono">Temps:00:00</div>    
    </div>

    <div id="jeu">
        <div id="map"></div>

        <div id="message">
            <div id="message_jeu">
            <h2>Arriveras-tu à prendre leur place ?</h2>
            <p>
                Une table de ping-pong se trouve ici...
                Serait-ce celle pour tenter de battre Sidodo et Louisag ?
                Clique dessus pour le découvrir.
            </p>
        </div>

        <div id="Inventaire">
            <h2>Inventaire</h2>
            <div id="objets_inventaire"></div>
        </div>
    </div>
    <div id='triche'>
        <label>
            <input type="checkbox" id='activer_triche'>
            tricher
        </label>
    </div>
    <script src="/assets/js/plan.js"></script>
</body>
</html>