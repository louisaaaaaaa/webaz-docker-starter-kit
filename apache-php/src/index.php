<?php

declare(strict_types=1);

require_once 'flight/Flight.php';

function Objet($objet)
{
    $champsNumeriques = [
        'id',
        'zoom',
        'image_largeur',
        'image_hauteur',
        'obj_requis_id',
        'obj_libere_id',
        'apparait_apres_id'
    ];

    foreach ($champsNumeriques as $champ) {
        if ($objet[$champ] !== null) {
            $objet[$champ] = (int) $objet[$champ];
        }
    }

    $objet['debut_jeu'] = $objet['debut_jeu'] === 't';

    $objet['geom'] = $objet['geom_geojson'] !== null
        ? json_decode($objet['geom_geojson'], true)
        : null;

    unset($objet['geom_geojson']);

    return $objet;
}

Flight::route('/', function() {
    Flight::render('accueil');
});

Flight::route('/test-db', function () {
    $host = 'db';
    $port = 5432;
    $dbname = 'mydb';
    $user = 'postgres';
    $pass = 'postgres';

    // Connexion BDD
    $link = pg_connect("host=$host port=$port dbname=$dbname user=$user password=$pass");

    $sql = "SELECT * FROM objets";
    $query = pg_query($link, $sql);
    $results = pg_fetch_all($query);
    Flight::json($results);
});

Flight::route('/api/objets', function () {
    $host = 'db';
    $port = 5432;
    $dbname = 'mydb';
    $user = 'postgres';
    $pass = 'postgres';

    // Connexion BDD
    $link = pg_connect("host=$host port=$port dbname=$dbname user=$user password=$pass");

    $sql = "SELECT *, ST_AsGeoJSON(geom) AS geom_geojson
    FROM objets WHERE debut_jeu=TRUE";
    $query = pg_query($link, $sql);
    $results = pg_fetch_all($query);

    foreach ($results as &$objet) {
        $objet=Objet($objet);
    }
    unset($objet);
    Flight::json($results);
});

Flight::route('/api/objets/@id', function ($id) {
    $host = 'db';
    $port = 5432;
    $dbname = 'mydb';
    $user = 'postgres';
    $pass = 'postgres';

    // Connexion BDD
    $link = pg_connect("host=$host port=$port dbname=$dbname user=$user password=$pass");

    $sql = "SELECT *, ST_AsGeoJSON(geom) AS geom_geojson
    FROM objets WHERE id=$1";
    $query = pg_query_params($link, $sql,[$id]);
    $result = pg_fetch_assoc($query);
    $result=Objet($result);
    Flight::json($result);
});

Flight::start();

?>