var map = L.map("map").setView([48.854, 2.347], 13);
// le L c'est la biblio leaflet avec une fonction map  et je l'injecte dans la balise avec l'id 'map' puis lat lon et niveau de zoom pour londres
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution:
    '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
}).addTo(map);
