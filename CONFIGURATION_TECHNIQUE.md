# Configuration Technique

## Architecture

```
index.html          - HTML restructuré avec interface moderne
├── css/
│   ├── modern-style.css    - Styles modernes principaux
│   ├── leaflet.css         - Styles Leaflet
│   └── [...autres CSS]     - Styles des librairies externes
├── js/
│   ├── app.js              - Logique principale de l'application
│   ├── leaflet.js          - Leaflet (cartographie)
│   ├── leaflet-measure.js  - Outil de mesure
│   └── [...autres JS]      - Librairies externes
└── data/
    ├── Region_1.js         - Données GeoJSON des régions
    ├── Departement_2.js    - Données GeoJSON des départements
    ├── Arrondissement_3.js - Données GeoJSON des arrondissements
    ├── Routes_4.js         - Données GeoJSON des routes
    └── localites_5.js      - Données GeoJSON des localités
```

## Points d'Extension

### 1. Ajouter une Nouvelle Couche

**Dans `js/app.js` :**

```javascript
// Dans la fonction initializeMap()
map.createPane('pane_NouvelleCouche');
map.getPane('pane_NouvelleCouche').style.zIndex = 406;

const nouvelleCouche = L.geoJson(data_nouvelleCouche, {
    attribution: '',
    interactive: true,
    pane: 'pane_NouvelleCouche',
    style: styleFunction,
    onEachFeature: popupFunction
});
nouvelleCouche.addTo(map);
```

### 2. Ajouter un Nouveau Fond de Carte

**Dans la fonction `setupBasemaps()` :**

```javascript
basemapsAvailable['NomDuFond'] = L.tileLayer(
    'URL_DU_TILESET/{z}/{x}/{y}.png',
    {
        opacity: 1.0,
        attribution: '© Crédit'
    }
);
```

### 3. Personnaliser les Styles

**Modifier `css/modern-style.css` :**
- Palette de couleurs : Cherchez `#1e3c72`
- Largeurs des panneaux : `width: 300px`
- Hauteur de la navbar : `height: 60px`
- Police principale : `font-family` dans `html, body`

## Variables Globales Importantes

```javascript
let map;                    // Instance Leaflet
let measureControl;         // Outil de mesure
let currentBasemap;         // Fond actuel
let leftPanelCollapsed;     // État du panneau gauche
let rightPanelCollapsed;    // État du panneau droit
let basemapsAvailable;      // Dictionnaire des fonds
let spatialQueryActive;     // Mode requête spatiale
let attributeQueryActive;   // Mode requête attributaire
```

## Fonctions Principales

### Gestion de la Carte
- `initializeMap()` - Initialisation complète de la carte
- `createLayerPanes()` - Création des panes de rendu
- `updateCoordinates(e)` - Mise à jour des coordonnées
- `updateScaleBar()` - Mise à jour de l'échelle

### Gestion des Fonds de Carte
- `setupBasemaps()` - Configuration des fonds disponibles
- `switchBasemap(name)` - Changement de fond
- `populateBasemapsPanel()` - Remplissage du panneau des fonds

### Gestion des Panneaux
- `toggleLeftPanel()` - Afficher/Masquer le panneau gauche
- `toggleRightPanel()` - Afficher/Masquer le panneau droit
- `switchTab(tab)` - Basculer entre les onglets

### Requêtes et Outils
- `activateSpatialQuery()` - Activer mode requête spatiale
- `activateAttributeQuery()` - Activer mode requête attributaire
- `toggleMeasure()` - Activer l'outil de mesure
- `downloadData()` - Télécharger les données

### Modales
- `showModal(id)` - Afficher une modale
- `closeModal(id)` - Fermer une modale

## Events Leaflet Utilisés

```javascript
map.on('mousemove', updateCoordinates);  // Suivi des coordonnées
map.on('zoomend moveend', updateScaleBar); // Mise à jour échelle
map.on('click', ...) // Clic sur la carte
```

## Personnalisation des Couleurs

### Palette Actuelle
```css
--primary: #1e3c72;      /* Bleu foncé primaire */
--primary-light: #2a5298; /* Bleu clair */
--secondary: #ffffff;    /* Blanc */
--text: #333333;         /* Texte sombre */
--border: #e0e0e0;       /* Bordures légères */
--hover: #f9f9f9;        /* Fond au survol */
```

### Modification dans `modern-style.css`
Remplacez les valeurs de couleur :
```css
.navbar {
    background: linear-gradient(135deg, NOUVEAU_BLEU1, NOUVEAU_BLEU2);
}
```

## Intégration avec Serveur Externe

Pour intégrer une API ou une base de données :

```javascript
// Dans app.js
fetch('/api/endpoint')
    .then(response => response.json())
    .then(data => {
        // Ajouter la couche à la carte
        L.geoJson(data).addTo(map);
    });
```

## Performance

### Optimisations Appliquées
1. **Clustering de marqueurs** : Utilisation de MarkerClusterGroup pour localités
2. **Panes séparés** : Rendu optimisé par pane
3. **Lazy loading** : Chargement à la demande des ressources
4. **Responsive** : CSS media queries pour adaptation d'écran

### Conseils de Performance
- Limiter le nombre de marqueurs visibles avec clustering
- Utiliser `onEachFeature` plutôt que des événements globaux
- Cacher les couches non essentielles
- Utiliser des tiles pré-cachées pour fonds personnalisés

## Déploiement

### Fichiers Requis Minimum
```
index.html
css/modern-style.css
js/app.js
data/*.js
```

### Configuration Serveur
- Serveur HTTP simple (Apache, Nginx, Node.js)
- Support CORS si données externes
- Compression gzip recommandée

### Variables d'Environnement
Ajouter dans un fichier `config.js` si nécessaire :
```javascript
const CONFIG = {
    API_URL: 'https://api.example.com',
    DEFAULT_ZOOM: 7,
    BOUNDS: [[11.4, -18.2], [16.9, -9.0]]
};
```

## Débogage

### Console Navigateur
```javascript
console.log(map);           // Inspecter la map
console.log(basemapsAvailable); // Voir les fonds
map.getZoom();              // Niveau de zoom actuel
map.getCenter();            // Centre actuel
```

### Outils Recommandés
- Chrome DevTools (F12)
- Leaflet.markercluster.js plugin debugging
- Leaflet Debug Extension

## Maintenance

### Mise à Jour des Données
1. Remplacer les fichiers `data/*.js`
2. Tester dans navigateur
3. Redéployer

### Mise à Jour des Librairies
```html
<!-- Vérifier les versions actuelles -->
<script src="https://cdn.example.com/leaflet@latest/leaflet.js"></script>
```

### Logs de Production
Ajouter tracking si nécessaire :
```javascript
function logEvent(eventName, data) {
    fetch('/api/logs', {
        method: 'POST',
        body: JSON.stringify({event: eventName, data: data})
    });
}
```

## Support et Contribution

Pour contribuer :
1. Fork du dépôt
2. Créer une branche feature
3. Tester les modifications
4. Soumettre une pull request

---

**Version** : 2.0  
**Dernière mise à jour** : 21 janvier 2026
