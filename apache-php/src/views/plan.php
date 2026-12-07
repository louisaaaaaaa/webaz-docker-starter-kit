<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>jeu louisag et sidodo</title>
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="crossorigin=""/>
    <!-- permet de chrger le css de leaflet puis le js-->
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo="crossorigin=""></script>
    <!-- pas rigoureux mais pour aller vite le css en dessous -->
    <style>
        #map{
            height:500px
        }
    </style>
    <link rel="stylesheet" href="assets/css/style_leaf.css">
    <script src="https://cdn.jsdelivr.net/npm/vue"></script>
</head>

<body>
    <div id="entete">
        <h1>La carte de louisag et sidodo</h1>
    </div>
    <div id="map"></div>
    <script src="assets/js/plan.js"></script>
</body>
</html>