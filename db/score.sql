-- création d'une table score où sont enregistrées les données de la partie du joueur
CREATE TABLE score (
    id SERIAL PRIMARY KEY,
    pseudo VARCHAR(50) NOT NULL,
    temps INTEGER NOT NULL,
    date_partie TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);