<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Jeu et score</title>
</head>
<body>
    <div id='tableau'>
        <h1>Tableau des scores</h1>
        <h2>Nom</h2>
    </div>
    <div id='score'>
        <h2>Score</h2>
        <?php
        $scores = mysqli_query($link, "SELECT name, mail FROM users WHERE id=$id");
        ?>
    </div>
</body>
</html>
