// =====================================
// Modern Senegal Map Application v2.0
// =====================================

// Global variables
let map;
let minimap;
let measureControl;
let currentBasemap = 'OpenStreetMap';
let leftPanelCollapsed = false;
let rightPanelCollapsed = false;
let basemapsAvailable = {};
let spatialQueryActive = false;
let attributeQueryActive = false;
let initialBounds;

// Layer storage
let layersData = {};
let mapLayers = {};

// Initialize the map when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    initializeMap();
    setupEventListeners();
    populateLayersPanel();
    populateBasemapsPanel();
    populateLegend();
});

/**
 * Initialize the Leaflet map
 */
function initializeMap() {
    // Create map instance
    map = L.map('map', {
        zoomControl: false,
        maxZoom: 20,
        minZoom: 1,
        attributionControl: true
    });

    // Set bounds for Senegal
    initialBounds = L.latLngBounds(
        L.latLng(11.412142675287374, -18.21716324255595),
        L.latLng(16.882388162278136, -8.994264229519443)
    );
    map.fitBounds(initialBounds, { padding: [50, 50] });

    // Create panes for layers
    createLayerPanes();

    // Setup basemaps
    setupBasemaps();

    // Add default basemap (OpenStreetMap)
    basemapsAvailable['OpenStreetMap'] = L.tileLayer(
        'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
        {
            pane: 'pane_OpenStreetMap_0',
            opacity: 1.0,
            attribution: '© OpenStreetMap contributors',
            minZoom: 1,
            maxZoom: 20,
            minNativeZoom: 0,
            maxNativeZoom: 19
        }
    );
    basemapsAvailable['OpenStreetMap'].addTo(map);

    // Setup zoom control (hidden, we have our custom toolbar)
    L.control.zoom({
        position: 'topleft'
    }).addTo(map);

    // Setup locate control
    L.control.locate({
        locateOptions: { maxZoom: 19 },
        position: 'topleft'
    }).addTo(map);

    // Setup measure control
    measureControl = new L.Control.Measure({
        position: 'topleft',
        primaryLengthUnit: 'meters',
        secondaryLengthUnit: 'kilometers',
        primaryAreaUnit: 'sqmeters',
        secondaryAreaUnit: 'hectares'
    });
    measureControl.addTo(map);

    // Initialize mini map
    initializeMiniMap();

    // Update coordinates on mouse move
    map.on('mousemove', updateCoordinates);
    map.on('zoomend', function() {
        updateCoordinates({ latlng: map.getCenter() });
        updateScaleBar();
    });

    // Hash support for bookmarking
    new L.Hash(map);

    // Initialize Photon search control
    initializePhotonControl();

    // Update scale bar
    updateScaleBar();
}

/**
 * Create layer panes for organized rendering
 */
function createLayerPanes() {
    const panes = [
        'pane_OpenStreetMap_0',
        'pane_Region_1',
        'pane_Departement_2',
        'pane_Arrondissement_3',
        'pane_Routes_4',
        'pane_localites_5'
    ];

    const zIndexes = [400, 401, 402, 403, 404, 405];

    panes.forEach((pane, index) => {
        if (!map.getPane(pane)) {
            map.createPane(pane);
        }
        map.getPane(pane).style.zIndex = zIndexes[index];
        map.getPane(pane).style['mix-blend-mode'] = 'normal';
    });
}

/**
 * Initialize mini map
 */
function initializeMiniMap() {
    try {
        const minimapContainer = document.getElementById('minimap');
        if (!minimapContainer) return;

        minimap = L.map('minimap', {
            attributionControl: false,
            zoomControl: false,
            dragging: true,
            tap: true,
            boxZoom: false,
            doubleClickZoom: false,
            scrollWheelZoom: false
        });

        // Add basemap to minimap
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap'
        }).addTo(minimap);

        // Set initial view
        minimap.setView(map.getCenter(), map.getZoom() - 4);

        // Sync minimap with main map
        map.on('move', function() {
            minimap.setView(map.getCenter());
        });

        map.on('zoom', function() {
            minimap.setZoom(map.getZoom() - 4);
        });

        // Update main map when minimap is dragged
        minimap.on('move', function() {
            if (!minimap.moveInProgress) {
                minimap.moveInProgress = true;
                map.setView(minimap.getCenter());
                minimap.moveInProgress = false;
            }
        });

        console.log('Mini map initialized successfully');
    } catch (e) {
        console.log('Mini map initialization note:', e);
    }
}

/**
 * Setup available basemaps
 */
function setupBasemaps() {
    basemapsAvailable['Satellite'] = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
            opacity: 1.0,
            attribution: '© Esri, DigitalGlobe, Earthstar Geographics'
        }
    );

    basemapsAvailable['Terrain'] = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
        {
            opacity: 1.0,
            attribution: '© Esri'
        }
    );

    basemapsAvailable['Dark'] = L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
        {
            opacity: 1.0,
            attribution: '© CartoDB'
        }
    );

    basemapsAvailable['Light'] = L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
        {
            opacity: 1.0,
            attribution: '© CartoDB'
        }
    );
}

/**
 * Update coordinates display based on mouse position
 */
function updateCoordinates(e) {
    const lat = e.latlng.lat.toFixed(6);
    const lng = e.latlng.lng.toFixed(6);
    const zoom = map.getZoom();
    
    document.getElementById('lat').textContent = lat;
    document.getElementById('lon').textContent = lng;
    document.getElementById('zoom').textContent = zoom;
}

/**
 * Update dynamic scale bar
 */
function updateScaleBar() {
    const bounds = map.getBounds();
    const centerLat = bounds.getCenter().lat;
    
    // Calculate approximate km per pixel at equator
    const metersPerPixel = 40075017 / Math.pow(2, map.getZoom() + 8);
    
    // Calculate scale distance (default 100 pixels)
    const scalePixels = 100;
    const scaleMeters = metersPerPixel * scalePixels;
    const scaleKm = scaleMeters / 1000;
    
    const scaleLabel = scaleKm >= 1 
        ? (scaleKm).toFixed(1) + ' km'
        : (scaleMeters).toFixed(0) + ' m';
    
    document.getElementById('scale-label').textContent = scaleLabel;
    
    const scaleGraphic = document.getElementById('scale-graphic');
    scaleGraphic.style.width = scalePixels + 'px';
}

/**
 * Initialize Photon search control
 */
function initializePhotonControl() {
    try {
        const photonControl = L.control.photon({
            url: 'https://nominatim.openstreetmap.org/search?format=geojson&addressdetails=1&',
            feedbackLabel: '',
            position: 'topleft',
            includePosition: true,
            initial: true
        }).addTo(map);

        if (photonControl._container && photonControl._container.childNodes[0]) {
            photonControl._container.childNodes[0].style.borderRadius = '10px';
        }

        let searchMarker = null;

        photonControl.on('selected', function(e) {
            if (searchMarker) {
                map.removeLayer(searchMarker);
            }

            const geoJson = L.geoJSON(e.choice);
            const label = e.choice.properties.label || e.choice.properties.display_name;
            
            searchMarker = L.marker(
                geoJson.getLayers()[0].getLatLng()
            ).bindPopup(label).addTo(map);

            map.setView(geoJson.getLayers()[0].getLatLng(), 17);
        });
    } catch (e) {
        console.log('Photon control not available');
    }
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // Close modals when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.classList.remove('show');
        }
    });

    // Prevent closing modal on content click
    document.querySelectorAll('.modal-content').forEach(content => {
        content.addEventListener('click', function(event) {
            event.stopPropagation();
        });
    });

    // Handle Enter key in search input
    const searchInput = document.getElementById('quick-search');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performQuickSearch();
            }
        });
    }
}

/**
 * Populate layers panel with available layers
 */
function populateLayersPanel() {
    const layersPanel = document.getElementById('layers-panel');
    
    const layers = [
        { name: 'Localités', id: 'layer_localites', data: 'localites_5' },
        { name: 'Routes', id: 'layer_routes', data: 'Routes_4' },
        { name: 'Arrondissements', id: 'layer_arrondissements', data: 'Arrondissement_3' },
        { name: 'Départements', id: 'layer_departements', data: 'Departement_2' },
        { name: 'Régions', id: 'layer_regions', data: 'Region_1' }
    ];

    layers.forEach(layer => {
        const layerItem = document.createElement('div');
        layerItem.className = 'layer-item';
        layerItem.innerHTML = `
            <input type="checkbox" class="layer-checkbox" id="${layer.id}" checked>
            <label class="layer-label" for="${layer.id}">${layer.name}</label>
        `;
        const checkbox = layerItem.querySelector('input');
        checkbox.addEventListener('change', function() {
            toggleLayer(layer.data, this.checked);
        });
        layersPanel.appendChild(layerItem);
    });
    
    // Load all layers immediately
    console.log('Loading layers...');
    layers.forEach(layer => {
        console.log('About to load:', layer.data);
        loadLayer(layer.data);
    });
}

/**
 * Get color for each region (14 regions of Senegal)
 */
function getRegionColor(regionName) {
    if (!regionName) return '#0066CC';
    
    // Normaliser le nom (majuscules)
    const normalizedName = regionName.toString().toUpperCase().trim();
    
    // Couleurs distinctes pour les 14 régions du Sénégal
    const regionColors = {
        'DAKAR': '#FF6B6B',           // Rouge vif
        'THIÈS': '#4ECDC4',           // Turquoise
        'KAOLACK': '#45B7D1',         // Bleu ciel
        'KOLDA': '#96CEB4',           // Vert menthe
        'SÉDHIOU': '#FFEAA7',         // Jaune pâle
        'ZIGUINCHOR': '#DDA15E',      // Marron doré
        'FATICK': '#BC6C25',          // Marron foncé
        'LOUGA': '#8E9AAF',           // Bleu-gris
        'SAINT-LOUIS': '#C1666B',     // Rouge-brun
        'MATAM': '#D4A5A5',           // Rose-brun
        'TAMBACOUNDA': '#9D84B7',     // Violet
        'KÉDOUGOU': '#A8DADC',        // Bleu clair
        'DIOURBEL': '#FFB703',        // Orange
        'MBACKÉ': '#FB5607'           // Orange-rouge
    };
    
    return regionColors[normalizedName] || '#0066CC';
}

/**
 * Load GeoJSON layer from global data
 */
function loadLayer(layerName) {
    console.log('Attempting to load layer:', layerName);
    
    if (typeof window[layerName] === 'undefined') {
        console.warn('Layer data not found:', layerName);
        return;
    }
    
    const geoJsonData = window[layerName];
    console.log('Layer data loaded:', layerName, geoJsonData);
    
    // Define symbology for each layer type
    const layerSymbology = {
        'Region_1': {
            color: '#0066CC',
            weight: 2.5,
            opacity: 0.8,
            fillOpacity: 0.35,
            pointRadius: 8,
            description: 'Régions',
            byFeature: true  // Utiliser les couleurs spécifiques par région
        },
        'Departement_2': {
            color: '#00CC66',
            weight: 2,
            opacity: 0.8,
            fillOpacity: 0.3,
            pointRadius: 7,
            description: 'Départements'
        },
        'Arrondissement_3': {
            color: '#FF6600',
            weight: 1.5,
            opacity: 0.7,
            fillOpacity: 0.25,
            pointRadius: 6,
            description: 'Arrondissements'
        },
        'Routes_4': {
            color: '#CC0000',
            weight: 3,
            opacity: 0.9,
            fillOpacity: 0,
            pointRadius: 5,
            description: 'Routes'
        },
        'localites_5': {
            color: '#FF0000',
            weight: 1,
            opacity: 1,
            fillOpacity: 0.8,
            pointRadius: 6,
            description: 'Localités'
        }
    };
    
    const symbology = layerSymbology[layerName] || {
        color: '#0066CC',
        weight: 2,
        opacity: 0.7,
        fillOpacity: 0.4,
        pointRadius: 6,
        description: 'Couche'
    };
    
    // Create GeoJSON layer with appropriate styling
    const geoJsonLayer = L.geoJSON(geoJsonData, {
        style: function(feature) {
            const geomType = feature.geometry.type;
            let style = {
                weight: symbology.weight,
                opacity: symbology.opacity
            };
            
            // Pour les régions, utiliser une couleur différente pour chaque région
            if (layerName === 'Region_1' && feature.properties) {
                // L'attribut s'appelle "Région" dans les données
                const regionName = feature.properties['Région'] || feature.properties.Région || feature.properties.name || '';
                const regionColor = getRegionColor(regionName);
                style.color = regionColor;
                style.fillColor = regionColor;
                style.fillOpacity = symbology.fillOpacity;
            } else {
                style.color = symbology.color;
                style.fillColor = symbology.color;
                style.fillOpacity = symbology.fillOpacity;
            }
            
            // Routes: LineStrings
            if (geomType === 'LineString' || geomType === 'MultiLineString') {
                return {
                    color: style.color,
                    weight: style.weight,
                    opacity: style.opacity
                };
            }
            
            // Polygones (Régions, Départements, Arrondissements)
            if (geomType === 'Polygon' || geomType === 'MultiPolygon') {
                return style;
            }
            
            return {};
        },
        pointToLayer: function(feature, latlng) {
            // Points (Localités)
            return L.circleMarker(latlng, {
                radius: symbology.pointRadius,
                fillColor: symbology.color,
                color: '#fff',
                weight: 2,
                opacity: 1,
                fillOpacity: symbology.fillOpacity
            });
        },
        onEachFeature: function(feature, layer) {
            // Create popup content
            let popupContent = `<div style="font-size: 13px; min-width: 200px;">`;
            popupContent += `<strong style="color: ${symbology.color}; font-size: 14px;">${symbology.description}</strong><br>`;
            popupContent += '<hr style="margin: 5px 0;">';
            
            if (feature.properties) {
                let propCount = 0;
                Object.keys(feature.properties).forEach(key => {
                    if (propCount < 10) {
                        const value = feature.properties[key];
                        if (value !== null && value !== undefined && value !== '') {
                            popupContent += `<strong>${key}:</strong> ${value}<br>`;
                            propCount++;
                        }
                    }
                });
            }
            popupContent += '</div>';
            layer.bindPopup(popupContent);
        }
    });
    
    // Store reference
    mapLayers[layerName] = geoJsonLayer;
    
    // Add to map
    geoJsonLayer.addTo(map);
    console.log('Layer added to map:', layerName);
}

/**
 * Toggle layer visibility
 */
function toggleLayer(layerName, visible) {
    if (!mapLayers[layerName]) return;
    
    if (visible) {
        mapLayers[layerName].addTo(map);
    } else {
        map.removeLayer(mapLayers[layerName]);
    }
}

/**
 * Populate basemaps panel
 */
function populateBasemapsPanel() {
    const basemapsList = document.getElementById('basemaps-list');
    basemapsList.innerHTML = '';

    Object.keys(basemapsAvailable).forEach(name => {
        const basemapOption = document.createElement('div');
        basemapOption.className = 'basemap-option' + (name === currentBasemap ? ' active' : '');
        basemapOption.textContent = name;
        basemapOption.onclick = () => switchBasemap(name);
        basemapsList.appendChild(basemapOption);
    });
}

/**
 * Switch basemap
 */
function switchBasemap(name) {
    // Remove current basemap from main map
    if (currentBasemap && basemapsAvailable[currentBasemap]) {
        map.removeLayer(basemapsAvailable[currentBasemap]);
    }

    // Add new basemap to main map
    currentBasemap = name;
    basemapsAvailable[name].addTo(map);

    // Update UI
    document.querySelectorAll('.basemap-option').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent === name) {
            btn.classList.add('active');
        }
    });

    // Update minimap basemap if needed
    if (minimap) {
        try {
            // Remove all tile layers from minimap
            minimap.eachLayer(function(layer) {
                if (layer instanceof L.TileLayer && layer !== minimap._baseLayer) {
                    minimap.removeLayer(layer);
                }
            });
            
            // Create a NEW instance of the same basemap for minimap
            let minimapBasemap;
            switch(name) {
                case 'Satellite':
                    minimapBasemap = L.tileLayer(
                        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
                        { opacity: 1.0, attribution: '© Esri' }
                    );
                    break;
                case 'Terrain':
                    minimapBasemap = L.tileLayer(
                        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
                        { opacity: 1.0, attribution: '© Esri' }
                    );
                    break;
                case 'Dark':
                    minimapBasemap = L.tileLayer(
                        'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
                        { opacity: 1.0, attribution: '© CartoDB' }
                    );
                    break;
                case 'Light':
                    minimapBasemap = L.tileLayer(
                        'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
                        { opacity: 1.0, attribution: '© CartoDB' }
                    );
                    break;
                default: // OpenStreetMap
                    minimapBasemap = L.tileLayer(
                        'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
                        { attribution: '© OpenStreetMap' }
                    );
            }
            
            if (minimapBasemap) {
                minimapBasemap.addTo(minimap);
            }
        } catch (e) {
            console.log('Minimap update note:', e);
        }
    }
}

/**
 * Populate legend
 */
function populateLegend() {
    const legendContent = document.getElementById('legend-content');
    legendContent.innerHTML = ''; // Clear existing content

    // Define legend categories with more details
    const legendCategories = [
        {
            title: '🗺️ Limites Administratives',
            icon: 'fa-map',
            items: [
                { 
                    name: 'Régions', 
                    color: '#c9e778',
                    type: 'polygon',
                    symbol: '◆',
                    description: '14 régions du Sénégal'
                },
                { 
                    name: 'Départements', 
                    color: '#80e82e',
                    type: 'polygon',
                    symbol: '■',
                    description: 'Divisions des régions'
                },
                { 
                    name: 'Arrondissements', 
                    color: '#23dbe5',
                    type: 'polygon',
                    symbol: '▢',
                    description: 'Subdivisions administratives'
                }
            ]
        },
        {
            title: '🛣️ Infrastructure',
            icon: 'fa-road',
            items: [
                { 
                    name: 'Routes Principales', 
                    color: '#e31a1c',
                    type: 'line',
                    symbol: '━━━',
                    description: 'Réseau routier majeur'
                },
                { 
                    name: 'Autres Routes', 
                    color: '#ff7f00',
                    type: 'line',
                    symbol: '╌╌╌',
                    description: 'Routes secondaires'
                }
            ]
        },
        {
            title: '📍 Points d&#39;Intérêt',
            icon: 'fa-location-dot',
            items: [
                { 
                    name: 'Localités', 
                    color: '#915238',
                    type: 'point',
                    symbol: '●',
                    description: 'Villes et villages'
                }
            ]
        }
    ];

    // Create legend structure with categories
    legendCategories.forEach(category => {
        // Create category container
        const categoryDiv = document.createElement('div');
        categoryDiv.className = 'legend-category';

        // Create category title
        const titleDiv = document.createElement('div');
        titleDiv.className = 'legend-category-title';
        titleDiv.innerHTML = category.title;
        categoryDiv.appendChild(titleDiv);

        // Create items for this category
        category.items.forEach(item => {
            const legendItem = document.createElement('div');
            legendItem.className = 'legend-item';
            
            // Determine icon styling based on type
            let iconClass = 'legend-icon';
            let iconStyle = `background-color: ${item.color}; opacity: 0.8;`;
            let symbolHTML = '';
            
            if (item.type === 'line') {
                iconClass += ' line';
                iconStyle = `background-color: ${item.color}; height: 3px;`;
                symbolHTML = '';
            } else if (item.type === 'point') {
                iconClass += ' point';
                iconStyle = `background-color: ${item.color}; border: 2px solid ${item.color};`;
                symbolHTML = '';
            } else {
                iconClass += ' polygon';
                symbolHTML = '';
            }

            legendItem.innerHTML = `
                <div class="legend-icon-wrapper">
                    <div class="${iconClass}" style="${iconStyle}"></div>
                </div>
                <div>
                    <div class="legend-label">${item.name}</div>
                    <div class="legend-label-small">${item.description}</div>
                </div>
            `;
            categoryDiv.appendChild(legendItem);
        });

        legendContent.appendChild(categoryDiv);
    });
}

/**
 * Switch between tabs
 */
function switchTab(tab) {
    // Hide all sections
    document.querySelectorAll('.tab-section').forEach(section => {
        section.classList.remove('active');
    });

    // Remove active class from all buttons
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.classList.remove('active');
    });

    // Show selected section
    if (tab === 'basemaps') {
        document.getElementById('basemaps-section').classList.add('active');
        document.getElementById('panel-title').innerHTML = '<i class="fas fa-map"></i> Fonds de Carte';
        document.querySelectorAll('.tab-button')[0].classList.add('active');
    } else if (tab === 'legend') {
        document.getElementById('legend-section').classList.add('active');
        document.getElementById('panel-title').innerHTML = '<i class="fas fa-book"></i> Légende';
        document.querySelectorAll('.tab-button')[1].classList.add('active');
    }
}

/**
 * Toggle left panel
 */
function toggleLeftPanel() {
    const leftPanel = document.querySelector('.left-panel');
    leftPanelCollapsed = !leftPanelCollapsed;
    leftPanel.classList.toggle('collapsed');
}

/**
 * Toggle right panel
 */
function toggleRightPanel() {
    const rightPanel = document.querySelector('.right-panel');
    rightPanelCollapsed = !rightPanelCollapsed;
    rightPanel.classList.toggle('collapsed');
}

/**
 * Zoom in
 */
function zoomIn() {
    map.zoomIn();
}

/**
 * Zoom out
 */
function zoomOut() {
    map.zoomOut();
}

/**
 * Zoom to initial view
 */
function zoomToInitial() {
    map.fitBounds(initialBounds);
}

/**
 * Activate spatial query mode
 */
function activateSpatialQuery() {
    spatialQueryActive = !spatialQueryActive;
    const btn = event.target.closest('a');
    
    if (spatialQueryActive) {
        btn.style.color = '#ffc107';
        alert('Mode requête spatiale activé. Cliquez sur la carte pour sélectionner des éléments.');
        map.dragging.disable();
    } else {
        btn.style.color = 'white';
        map.dragging.enable();
    }
}

/**
 * Activate attribute query mode
 */
function activateAttributeQuery() {
    attributeQueryActive = !attributeQueryActive;
    if (attributeQueryActive) {
        alert('Mode requête attributaire activé. Saisissez les critères de recherche dans le panneau des couches.');
    }
}

/**
 * Download data in specified format
 */
function downloadData(format) {
    let url = '';
    let filename = '';

    switch(format) {
        case 'geojson':
            filename = 'senegal_data.geojson';
            alert(`Téléchargement en format GeoJSON: ${filename}`);
            break;
        case 'csv':
            filename = 'senegal_data.csv';
            alert(`Téléchargement en format CSV: ${filename}`);
            break;
        case 'shapefile':
            filename = 'senegal_data.zip';
            alert(`Téléchargement en format Shapefile: ${filename}`);
            break;
        case 'regions_geojson':
            filename = 'regions.geojson';
            downloadFile('data/Region_1.js', filename);
            break;
        case 'departements_geojson':
            filename = 'departements.geojson';
            downloadFile('data/Departement_2.js', filename);
            break;
        case 'arrondissements_geojson':
            filename = 'arrondissements.geojson';
            downloadFile('data/Arrondissement_3.js', filename);
            break;
        case 'routes_geojson':
            filename = 'routes.geojson';
            downloadFile('data/Routes_4.js', filename);
            break;
        case 'localites_geojson':
            filename = 'localites.geojson';
            downloadFile('data/localites_5.js', filename);
            break;
    }
}

/**
 * Download file helper
 */
function downloadFile(path, filename) {
    const link = document.createElement('a');
    link.href = path;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

/**
 * Print map
 */
function printMap() {
    // Get the map container
    const mapContainer = document.getElementById('map');
    const originalParent = mapContainer.parentElement;
    
    // Create a new window for printing
    const printWindow = window.open('', '_blank');
    
    // Create the print content
    const printContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Carte Sénégal</title>
            <link rel="stylesheet" href="css/leaflet.css">
            <style>
                body { font-family: Arial, sans-serif; margin: 0; }
                #printMap { width: 100%; height: 100vh; }
                .print-info { 
                    position: absolute; 
                    top: 20px; 
                    left: 20px; 
                    background: white; 
                    padding: 15px; 
                    border-radius: 4px;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
                    z-index: 999;
                }
                .print-footer {
                    position: absolute;
                    bottom: 20px;
                    left: 20px;
                    background: white;
                    padding: 10px 15px;
                    border-radius: 4px;
                    font-size: 0.9rem;
                    color: #666;
                }
            </style>
        </head>
        <body>
            <div id="printMap"></div>
            <div class="print-info">
                <h3>Cartographie SIG Sénégal</h3>
                <p>Édition du: ${new Date().toLocaleDateString('fr-FR')}</p>
            </div>
            <div class="print-footer">Limites administratives du Sénégal</div>
            <script src="js/leaflet.js"><\/script>
            <script>
                var printMap = L.map('printMap').setView([${map.getCenter().lat}, ${map.getCenter().lng}], ${map.getZoom()});
                L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(printMap);
                setTimeout(() => window.print(), 1000);
            <\/script>
        </body>
        </html>
    `;
    
    printWindow.document.write(printContent);
    printWindow.document.close();
}

/**
 * Perform quick search
 */
function performQuickSearch() {
    const searchInput = document.getElementById('quick-search');
    const query = searchInput.value.trim();
    
    if (!query) {
        alert('Veuillez entrer un terme de recherche');
        return;
    }
    
    // Search in layers or properties
    alert(`Recherche pour: "${query}"\n\nFonctionnalité disponible bientôt`);
}

/**
 * Toggle measure tool
 */
function toggleMeasure() {
    // The measure tool is already integrated
    alert('Outil de mesure activé. Cliquez sur la carte pour commencer à mesurer.');
}

/**
 * Show modal
 */
function showModal(modalId) {
    const modal = document.getElementById(modalId + '-modal');
    if (modal) {
        modal.classList.add('show');
    }
}

/**
 * Close modal
 */
function closeModal(modalId) {
    const modal = document.getElementById(modalId + '-modal');
    if (modal) {
        modal.classList.remove('show');
    }
}

// Helper function for highlight feature (compatibility with QGIS2Web)
var highlightLayer;
function highlightFeature(e) {
    highlightLayer = e.target;

    if (e.target.feature.geometry.type === 'LineString' || e.target.feature.geometry.type === 'MultiLineString') {
        highlightLayer.setStyle({
            color: 'rgba(255, 255, 0, 1.00)',
        });
    } else {
        highlightLayer.setStyle({
            fillColor: 'rgba(255, 255, 0, 1.00)',
            fillOpacity: 1
        });
    }
    highlightLayer.openPopup();
}

// Make sure the map is responsive
window.addEventListener('resize', function() {
    if (map) {
        map.invalidateSize();
    }
    if (minimap) {
        minimap.invalidateSize();
    }
});

/**
 * Open Query Panel
 */
function openQueryPanel(event) {
    event.preventDefault();
    const panel = document.getElementById('query-panel');
    panel.style.display = 'block';
}

/**
 * Close Query Panel
 */
function closeQueryPanel() {
    const panel = document.getElementById('query-panel');
    panel.style.display = 'none';
}

/**
 * Switch Query Tab
 */
function switchQueryTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.query-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.query-tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    const tab = document.getElementById(tabName + '-tab');
    if (tab) {
        tab.classList.add('active');
    }
    
    // Mark button as active
    event.target.classList.add('active');
    
    // Open query panel if not already open
    const panel = document.getElementById('query-panel');
    if (panel.style.display === 'none' || panel.style.display === '') {
        openQueryPanel(event);
    }
}

/**
 * Set Spatial Query Mode
 */
function setSpatialMode(mode) {
    spatialQueryMode = mode;
}

/**
 * Toggle Spatial Query
 */
let spatialQueryMode = 'click';
let spatialQueryResults = [];

function toggleSpatialQuery() {
    spatialQueryActive = !spatialQueryActive;
    const btn = event.target;
    
    if (spatialQueryActive) {
        btn.textContent = '⏹ Arrêter Requête Spatiale';
        btn.style.background = '#d32f2f';
        map.dragging.disable();
        map.on('click', handleSpatialQuery);
        alert('Mode requête spatiale activé. Cliquez sur la carte pour sélectionner des éléments.');
    } else {
        btn.textContent = '▶ Activer Requête Spatiale';
        btn.style.background = 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)';
        map.dragging.enable();
        map.off('click', handleSpatialQuery);
    }
}

/**
 * Handle Spatial Query Click
 */
function handleSpatialQuery(e) {
    const latlng = e.latlng;
    spatialQueryResults = [];
    
    // Check each layer for features at this location
    Object.keys(mapLayers).forEach(layerName => {
        const layer = mapLayers[layerName];
        if (layer && layer.getLayers) {
            layer.eachLayer(function(feature) {
                if (feature.feature && feature.feature.geometry) {
                    // Simple point-in-bounds check for now
                    if (isPointInFeature(latlng, feature)) {
                        spatialQueryResults.push({
                            layer: layerName,
                            feature: feature.feature,
                            latlng: latlng
                        });
                    }
                }
            });
        }
    });
    
    displaySpatialResults(spatialQueryResults);
}

/**
 * Check if point is in feature
 */
function isPointInFeature(latlng, feature) {
    // Simplified check - just check the popup bounds
    if (feature.getBounds && typeof feature.getBounds === 'function') {
        try {
            return feature.getBounds().contains(latlng);
        } catch (e) {
            return false;
        }
    }
    return false;
}

/**
 * Display Spatial Query Results
 */
function displaySpatialResults(results) {
    const resultsDiv = document.getElementById('spatial-results');
    const resultsList = document.getElementById('results-list');
    
    resultsList.innerHTML = '';
    
    if (results.length === 0) {
        resultsList.innerHTML = '<p style="color: #999; font-size: 0.9rem;">Aucun résultat trouvé.</p>';
        resultsDiv.style.display = 'block';
        return;
    }
    
    results.forEach((result, index) => {
        const item = document.createElement('div');
        item.className = 'result-item';
        
        const layerName = result.layer;
        let title = layerName;
        if (layerName === 'Region_1') title = 'Région';
        if (layerName === 'Departement_2') title = 'Département';
        if (layerName === 'Arrondissement_3') title = 'Arrondissement';
        if (layerName === 'Routes_4') title = 'Route';
        if (layerName === 'localites_5') title = 'Localité';
        
        let html = `<strong>${title}</strong>`;
        if (result.feature.properties) {
            const props = result.feature.properties;
            const firstProp = Object.keys(props)[0];
            if (firstProp) {
                html += `<br><span style="color: #666;">${firstProp}: ${props[firstProp]}</span>`;
            }
        }
        
        item.innerHTML = html;
        item.onclick = () => zoomToFeature(result.feature);
        resultsList.appendChild(item);
    });
    
    resultsDiv.style.display = 'block';
}

/**
 * Zoom to Feature
 */
function zoomToFeature(feature) {
    if (!feature.geometry) return;
    
    const bounds = L.geoJSON(feature).getBounds();
    if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [50, 50] });
    }
}

/**
 * Execute Attribute Query
 */
function executeAttributeQuery() {
    const layerSelect = document.getElementById('layer-select');
    const attributeSelect = document.getElementById('attribute-select');
    const operatorSelect = document.getElementById('operator-select');
    const valueInput = document.getElementById('value-input');
    
    const layerName = layerSelect.value;
    const attribute = attributeSelect.value;
    const operator = operatorSelect.value;
    const value = valueInput.value;
    
    if (!layerName || !attribute || !value) {
        alert('Veuillez remplir tous les champs');
        return;
    }
    
    const layer = mapLayers[layerName];
    if (!layer) {
        alert('Couche non trouvée');
        return;
    }
    
    let results = [];
    
    layer.eachLayer(function(geoJsonLayer) {
        if (geoJsonLayer.feature && geoJsonLayer.feature.properties) {
            const props = geoJsonLayer.feature.properties;
            if (props[attribute]) {
                const propValue = String(props[attribute]).toLowerCase();
                const searchValue = value.toLowerCase();
                
                let match = false;
                switch(operator) {
                    case '=':
                        match = propValue === searchValue;
                        break;
                    case '!=':
                        match = propValue !== searchValue;
                        break;
                    case 'contains':
                        match = propValue.includes(searchValue);
                        break;
                    case 'starts':
                        match = propValue.startsWith(searchValue);
                        break;
                }
                
                if (match) {
                    results.push({
                        layer: layerName,
                        feature: geoJsonLayer.feature,
                        properties: props
                    });
                }
            }
        }
    });
    
    displayAttributeResults(results);
}

/**
 * Display Attribute Query Results
 */
function displayAttributeResults(results) {
    const resultsDiv = document.getElementById('attribute-results');
    const resultsList = document.getElementById('attribute-results-list');
    
    resultsList.innerHTML = '';
    
    if (results.length === 0) {
        resultsList.innerHTML = '<p style="color: #999; font-size: 0.9rem;">Aucun résultat trouvé.</p>';
        resultsDiv.style.display = 'block';
        return;
    }
    
    results.forEach((result) => {
        const item = document.createElement('div');
        item.className = 'result-item';
        
        let html = '<strong>Résultat</strong>';
        const props = result.properties;
        const firstKeys = Object.keys(props).slice(0, 2);
        
        firstKeys.forEach(key => {
            html += `<br><span style="font-size: 0.85rem; color: #666;">${key}: ${props[key]}</span>`;
        });
        
        item.innerHTML = html;
        item.onclick = () => zoomToFeature(result.feature);
        resultsList.appendChild(item);
    });
    
    resultsDiv.style.display = 'block';
}

/**
 * Update attributes when layer changes
 */
document.addEventListener('DOMContentLoaded', function() {
    const layerSelect = document.getElementById('layer-select');
    if (layerSelect) {
        layerSelect.addEventListener('change', function() {
            const layerName = this.value;
            const attributeSelect = document.getElementById('attribute-select');
            attributeSelect.innerHTML = '<option value="">-- Sélectionner un attribut --</option>';
            
            if (layerName && mapLayers[layerName]) {
                const layer = mapLayers[layerName];
                let attributes = new Set();
                
                layer.eachLayer(function(geoJsonLayer) {
                    if (geoJsonLayer.feature && geoJsonLayer.feature.properties) {
                        Object.keys(geoJsonLayer.feature.properties).forEach(key => {
                            attributes.add(key);
                        });
                    }
                });
                
                attributes.forEach(attr => {
                    const option = document.createElement('option');
                    option.value = attr;
                    option.textContent = attr;
                    attributeSelect.appendChild(option);
                });
            }
        });
    }
});
