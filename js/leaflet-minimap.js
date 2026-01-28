/*!
 * Leaflet MiniMap
 * A simple minimap control for Leaflet maps
 */

L.Control.MiniMap = L.Control.extend({
    options: {
        position: 'bottomright',
        toggleDisplay: false,
        width: 150,
        height: 150,
        collapsedWidth: 25,
        collapsedHeight: 25,
        zoomLevelOffset: -5,
        zoomAnimation: false,
        autoToggleDisplay: false,
        minimapTooltip: 'Cliquer pour agrandir/réduire',
        position: 'bottomright'
    },

    onAdd: function (map) {
        var self = this;
        this._mainMap = map;

        // Create the container
        var container = L.DomUtil.create('div', 'leaflet-control-minimap');
        this._container = container;
        container.style.width = this.options.width + 'px';
        container.style.height = this.options.height + 'px';
        container.style.position = 'relative';
        container.style.border = '2px solid #ccc';
        container.style.borderRadius = '4px';
        container.style.zIndex = '999';

        // Create the minimap
        this._miniMap = L.map(container, {
            attributionControl: false,
            zoomControl: false,
            dragging: true,
            tap: true,
            boxZoom: true,
            doubleClickZoom: true
        });

        // Add the same basemap to minimap
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap'
        }).addTo(this._miniMap);

        // Set initial view
        this._miniMap.setView(map.getCenter(), map.getZoom() + this.options.zoomLevelOffset);

        // Sync minimap with main map
        map.on('move', this._onMainMapMoved, this);
        map.on('zoom', this._onMainMapZoomed, this);

        // Update main map when minimap is moved
        this._miniMap.on('move', this._onMiniMapMoved, this);

        return container;
    },

    _onMainMapMoved: function (e) {
        if (!this._miniMapMoving) {
            this._miniMap.setView(this._mainMap.getCenter(), this._mainMap.getZoom() + this.options.zoomLevelOffset);
        }
    },

    _onMainMapZoomed: function (e) {
        if (!this._miniMapMoving) {
            this._miniMap.setZoom(this._mainMap.getZoom() + this.options.zoomLevelOffset);
        }
    },

    _onMiniMapMoved: function (e) {
        if (!this._mainMapMoving) {
            this._mainMapMoving = true;
            this._mainMap.setView(this._miniMap.getCenter(), this._mainMap.getZoom());
            this._mainMapMoving = false;
        }
    }
});

L.control.minimap = function (options) {
    return new L.Control.MiniMap(options);
};
