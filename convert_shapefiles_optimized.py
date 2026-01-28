#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Convertir les shapefiles et optimiser pour le web
"""

import sys
import os
import json

try:
    import geopandas as gpd
except ImportError:
    os.system(f"{sys.executable} -m pip install geopandas shapely fiona pyproj -q")
    import geopandas as gpd

source_dir = r"C:\Users\LO\Desktop\CARTOGRAPHIE WEB\0. Data-20260110T153004Z-1-001\0. Data\Vecteur"
dest_dir = r"C:\xampp\tomcat\webapps\sig-sénégal\js"

shapefiles = {
    "Region.shp": ("Region_1", False),
    "Departement.shp": ("Departement_2", False),
    "Arrondissement.shp": ("Arrondissement_3", False),
    "Routes.shp": ("Routes_4", True),        # Simplifier
    "localites.shp": ("localites_5", True),  # Simplifier
}

print(f"📂 Optimisation des données géographiques\n")

for shp_file, (js_name, simplify) in shapefiles.items():
    shp_path = os.path.join(source_dir, shp_file)
    
    if not os.path.exists(shp_path):
        print(f"✗ {shp_file} non trouvé")
        continue
    
    print(f"📖 {shp_file}...", end=" ")
    
    try:
        gdf = gpd.read_file(shp_path)
        
        if gdf.crs != "EPSG:4326":
            gdf = gdf.to_crs("EPSG:4326")
        
        # Afficher TOUS les features sans limitation
        # (Les simplifications ont été retirées pour afficher la totalité des données)
        
        geojson = json.loads(gdf.to_json())
        js_content = f"window.{js_name} = {json.dumps(geojson, indent=2)};\n"
        
        js_path = os.path.join(dest_dir, f"{js_name}.js")
        with open(js_path, "w", encoding="utf-8") as f:
            f.write(js_content)
        
        file_size = len(js_content) / 1024  # KB
        feature_count = len(gdf)
        print(f"✓ {feature_count} features - {file_size:.1f}KB")
        
    except Exception as e:
        print(f"✗ Erreur: {str(e)}")

print("\n✅ Optimisation terminée!")
