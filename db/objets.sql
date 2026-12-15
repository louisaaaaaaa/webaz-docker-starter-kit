-- Activer PostGIS
CREATE EXTENSION IF NOT EXISTS postgis;
DROP TABLE IF EXISTS objets CASCADE;


-- Créer une table objets avec un champ géométrie
CREATE TABLE objets (
    id SERIAL PRIMARY KEY,
    nom TEXT NOT NULL,
    type_objet TEXT NOT NULL CHECK (
        type_objet IN (
            'recuperable',
            'code',
            'bloque_objet',
            'bloque_code',
            'final')
        ),
    description TEXT,
    geom geometry(Point, 4326) NOT NULL,
    zoom INTEGER NOT NULL DEFAULT 14,
    image_url TEXT,
    image_largeur INTEGER NOT NULL DEFAULT 32,
    image_hauteur INTEGER NOT NULL DEFAULT 32,
    debut_jeu BOOLEAN NOT NULL DEFAULT FALSE,
    indice TEXT,
    code_requis TEXT,
    code_fourni TEXT,
    obj_requis_id INTEGER REFERENCES objets(id),
    obj_libere_id INTEGER REFERENCES objets(id),
    apparait_apres_id INTEGER REFERENCES objets(id),

    CONSTRAINT objet_necessaire CHECK (
        type_objet <> 'bloque_objet'
        OR obj_requis_id IS NOT NULL
    ),
    
    CONSTRAINT code_necessaire CHECK (
    type_objet <> 'bloque_code'
    OR code_requis IS NOT NULL
    ),

    CONSTRAINT code_fourni_necessaire CHECK (
        type_objet <> 'code'
        OR code_fourni IS NOT NULL
    )
);

CREATE INDEX index_objets_geom
ON objets
USING GIST (geom);

----------------------------------------------

--table de ping-pong
INSERT INTO objets (
    nom, type_objet, description, geom,
    zoom, image_url, debut_jeu,
    code_requis, indice
)
VALUES (
    'Table de ping-pong',
    'bloque_code',
    'brkjenekr',
    ST_SetSRID(ST_MakePoint(2.5929, 48.8407), 4326),
    14,
    'images/table.png',
    TRUE,
    '0212',
    'code pour ouvrir objet'
);
--raquette de ping-pong
INSERT INTO objets (
    nom, type_objet, description, geom,
    zoom, image_url, debut_jeu
)
VALUES (
    'Raquette',
    'recuperable',
    'jhbhbk',
    ST_SetSRID(ST_MakePoint(1.2559, 43.9923), 4326),
    13,
    'images/raquette.png',
    TRUE
);
--coffre
INSERT INTO objets (
    nom, type_objet, description, geom,
    zoom, image_url, debut_jeu,
    obj_requis_id, indice, apparait_apres_id
)
VALUES (
    'Coffre',
    'bloque_objet',
    'dkh"eudhe',
    ST_SetSRID(ST_MakePoint(4.5987, 45.8084), 4326),
    16,
    'images/coffre.png',
    FALSE,
    2,
    'manque objet pour ouvrir coffre',
    2
);
--clef
INSERT INTO objets (
    nom, type_objet, description, geom,
    zoom, image_url, debut_jeu, apparait_apres_id
)
VALUES (
    'Clef',
    'recuperable',
    'kehbdkhe',
    ST_SetSRID(ST_MakePoint(4.8156, 45.7569), 4326),
    15,
    'images/cle.png',
    FALSE,
    2
);
--chaussures de ping-pong
INSERT INTO objets (
    nom, type_objet, description, geom,
    zoom, image_url, debut_jeu, apparait_apres_id
)
VALUES (
    'Chaussures',
    'recuperable',
    'kehdkihue',
    ST_SetSRID(ST_MakePoint(4.5987, 45.8084), 4326),
    17,
    'images/chaussures.png',
    FALSE, 
    3
);
--code
INSERT INTO objets (
    nom, type_objet, description, geom,
    zoom, image_url, debut_jeu,
    code_fourni, apparait_apres_id
)
VALUES (
    'Énigme du code',
    'code',
    'uhedkuh',
    ST_SetSRID(ST_MakePoint(2.3706, 48.8347), 4326),
    13,
    'images/enigme.png',
    FALSE,
    '0212', 
    5
);
--trophée
INSERT INTO objets (
    nom, type_objet, description, geom,
    zoom, image_url, debut_jeu, apparait_apres_id
)
VALUES (
    'Trophée final',
    'final',
    'hdbeck',
    ST_SetSRID(ST_MakePoint(2.5929, 48.8407), 4326),
    17,
    'images/trophee.png',
    FALSE, 
    1
);

----------------------------------------------

--lien entre les objets
UPDATE objets
SET obj_libere_id=5
WHERE id=3;

UPDATE objets
SET obj_libere_id=7
WHERE id=1;

UPDATE objets
SET obj_requis_id = 4
WHERE id = 3;
