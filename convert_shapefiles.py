#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Convertir les shapefiles du projet QGIS en GeoJSON pour la web app
"""

import sys
import os
import json

# Essayer d'importer les dépendances
try:
    import geopandas as gpd
    print("✓ GeoPandas trouvé")
except ImportError:
    print("✗ GeoPandas non installé. Installation...")
    os.system(f"{sys.executable} -m pip install geopandas shapely fiona pyproj -q")
    import geopandas as gpd

# Dossier source et destination
source_dir = r"C:\Users\LO\Desktop\CARTOGRAPHIE WEB\0. Data-20260110T153004Z-1-001\0. Data\Vecteur"
dest_dir = r"C:\xampp\tomcat\webapps\sig-sénégal\js"

# Mapping des fichiers shapefiles
shapefiles = {
    "Region.shp": ("Region_1", "0066CC"),
    "Departement.shp": ("Departement_2", "00CC66"),
    "Arrondissement.shp": ("Arrondissement_3", "FF6600"),
    "Routes.shp": ("Routes_4", "FF0000"),
    "localites.shp": ("localites_5", "FF0000"),
}

print(f"📂 Source: {source_dir}")
print(f"📂 Destination: {dest_dir}\n")

for shp_file, (js_name, color) in shapefiles.items():
    shp_path = os.path.join(source_dir, shp_file)
    
    if not os.path.exists(shp_path):
        print(f"✗ {shp_file} non trouvé")
        continue
    
    print(f"📖 Lecture: {shp_file}...", end=" ")
    
    try:
        # Lire le shapefile
        gdf = gpd.read_file(shp_path)
        
        # Convertir en WGS84 (EPSG:4326)
        if gdf.crs != "EPSG:4326":
            gdf = gdf.to_crs("EPSG:4326")
        
        # Convertir en GeoJSON
        geojson = json.loads(gdf.to_json())
        
        # Créer le fichier JavaScript
        js_content = f"window.{js_name} = {json.dumps(geojson, indent=2)};\n"
        
        js_path = os.path.join(dest_dir, f"{js_name}.js")
        with open(js_path, "w", encoding="utf-8") as f:
            f.write(js_content)
        
        feature_count = len(gdf)
        print(f"✓ {feature_count} features → {js_name}.js")
        
    except Exception as e:
        print(f"✗ Erreur: {str(e)}")

print("\n✅ Conversion terminée!")
print(f"📁 Fichiers créés dans: {dest_dir}")
