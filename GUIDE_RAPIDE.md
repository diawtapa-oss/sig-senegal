# Guide Rapide - Application SIG Sénégal v2.0

## Accès Rapide aux Fonctionnalités

### 🏠 Navigation Principale

| Menu | Fonction |
|------|----------|
| **Accueil** | Page de bienvenue et présentation |
| **À propos** | Informations sur l'application |
| **Catalogue** | Liste complète des données disponibles |
| **Requêtes** | Accès aux requêtes spatiales et attributaires |
| **Télécharger** | Export en GeoJSON, CSV, Shapefile |
| **Imprimer** | Impression de la carte |
| **Aide** | Guide d'utilisation |

---

## 🗺️ Contrôles de Carte

### Toolbar Verticale (Haut-Droit)

```
┌─────────────┐
│    [+]      │  Zoom avant
├─────────────┤
│    [-]      │  Zoom arrière
├─────────────┤
│    [⌂]      │  Vue initiale
├─────────────┤
│             │  Séparateur
├─────────────┤
│   [📏]      │  Outil de mesure
└─────────────┘
```

### Commandes Clavier

- **Scroll Mouse** = Zoom
- **Click & Drag** = Panoramique
- **Double Click** = Zoom sur point

---

## 📍 Informations Affichées

### Barre de Coordonnées (Bas-Gauche)

```
Lat: 13.567890  |  Lon: -14.456789  |  Zoom: 8
```

- **Mise à jour**: En temps réel
- **Précision**: 6 décimales
- **Utilité**: Localisation exacte

### Échelle Dynamique

```
Affichée à côté des coordonnées
Exemple: "45.5 km" ou "1250 m"
```

- **Ajustée automatiquement** au niveau de zoom
- **Standard professionnel**

---

## 🗺️ Mini-Carte

### Localisation
- Position: **Bas-droit** de la carte principale
- Dimensions: **150x150 pixels** (adaptative)

### Utilisation
- **Voir l'orientation générale**
- **Cliquer-glisser pour naviguer** sur la carte principale
- **Synchronisée** avec la carte principale

---

## 📊 Panneaux Latéraux

### Panneau Gauche - Couches

- **Afficher/Masquer**: Clic sur `◄` (chevron)
- **Contrôler les couches**: Cocher/décocher les éléments
- **Couches disponibles**:
  - Régions
  - Départements
  - Arrondissements
  - Routes
  - Localités

### Panneau Droit - Fonds & Légende

- **Afficher/Masquer**: Clic sur `►` (chevron)
- **Onglets**:
  - 🗺️ **Fonds** - Choisir le fond de carte
  - 📖 **Légende** - Interpréter les couleurs

#### Fonds Disponibles
- OpenStreetMap (défaut)
- Satellite (imagerie)
- Terrain (topographie)
- Dark (thème sombre)
- Light (thème clair)

#### Légende
- Régions: 🟩 Jaune-vert
- Départements: 🟩 Vert clair
- Arrondissements: 🟦 Cyan
- Routes: 🟥 Rouge
- Localités: 🟫 Marron

---

## 🔍 Recherche Rapide

### Comment Chercher

1. **Cliquer** dans la barre de recherche (navbar)
2. **Taper** le terme à chercher
3. **Appuyer** sur `Entrée` ou cliquer 🔍

### Exemple
```
Recherche: "Dakar"
→ Localise et affiche Dakar sur la carte
```

---

## 📥 Télécharger les Données

### Via le Menu Télécharger

1. **Cliquer** sur "Télécharger" dans la navbar
2. **Sélectionner** le format:
   - **GeoJSON** - Format standard SIG (JSON)
   - **CSV** - Données tabulaires
   - **Shapefile** - Format ESRI (ZIP)

### Via le Catalogue

1. **Cliquer** sur "Catalogue" dans la navbar
2. **Sélectionner** une couche (ex: Régions)
3. **Cliquer** "Télécharger"

### Formats Disponibles par Couche
- Régions: GeoJSON, CSV, Shapefile
- Départements: GeoJSON, CSV, Shapefile
- Arrondissements: GeoJSON, CSV, Shapefile
- Routes: GeoJSON, CSV, Shapefile
- Localités: GeoJSON, CSV, Shapefile

---

## 🖨️ Imprimer la Carte

### Étapes

1. **Cliquer** sur "Imprimer" dans la navbar
2. **Nouvelle fenêtre** s'ouvre avec la carte
3. **Configurer** les paramètres d'impression:
   - Format (A4, A3, etc.)
   - Orientation (Portrait/Paysage)
   - Marges
4. **Cliquer** "Imprimer" dans le navigateur

### Inclus dans l'Impression
- Titre: "Cartographie SIG Sénégal"
- Date d'édition
- Limites administratives actuellement visibles
- Fonds de carte sélectionné

---

## 🔍 Requêtes

### Requête Spatiale

1. **Cliquer** sur "Requêtes" → "Requête Spatiale"
2. **Mode activé**: Vous pouvez cliquer sur la carte
3. **Cliquer** sur un élément pour voir ses propriétés
4. **Popup** affiche les informations

### Requête Attributaire

1. **Cliquer** sur "Requêtes" → "Requête Attributaire"
2. **Mode activé**: Vous pouvez filtrer par attributs
3. **Saisir** les critères de recherche
4. **Résultats** mis en évidence sur la carte

---

## 📏 Outil de Mesure

### Mesurer une Distance

1. **Cliquer** sur le bouton 📏 (toolbar droit)
2. **Cliquer** sur le point de départ sur la carte
3. **Cliquer** sur les points suivants
4. **Distance** affichée en mètres/kilomètres

### Mesurer une Surface

1. **Cliquer** sur le bouton 📏
2. **Cliquer** sur les points formant un polygone
3. **Double-clic** pour terminer
4. **Surface** affichée en m² ou hectares

---

## 🎨 Personnaliser l'Affichage

### Changer le Fond de Carte

1. **Ouvrir** le panneau droit (clic sur `►`)
2. **Aller** à l'onglet 🗺️ "Fonds"
3. **Cliquer** sur le fond souhaité
4. **Carte** se met à jour instantanément

### Afficher/Masquer des Couches

1. **Ouvrir** le panneau gauche (clic sur `◄`)
2. **Cocher/Décocher** les couches
3. **Carte** s'actualise immédiatement

### Voir la Légende

1. **Ouvrir** le panneau droit (clic sur `►`)
2. **Aller** à l'onglet 📖 "Légende"
3. **Consulter** les couleurs et symboles

---

## 💡 Conseils Pratiques

### Pour une Vue Optimale
- ✅ Utilisez le zoom avant pour les détails locaux
- ✅ Consultez la mini-carte pour l'orientation générale
- ✅ Lisez l'échelle pour comprendre les distances
- ✅ Vérifiez les coordonnées pour les localisations précises

### Améliorer les Performances
- ✅ Réduisez le nombre de couches affichées
- ✅ Utilisez des fonds de carte adaptés à votre connexion
- ✅ Sur mobile, utilisez le mode portrait

### Imprimer Efficacement
- ✅ Zoomez sur la zone d'intérêt avant d'imprimer
- ✅ Choisissez "Paysage" pour les cartes larges
- ✅ Réglez les marges à 10-15mm pour les détails

---

## 🆘 Dépannage

### La Carte ne Charge pas
- Vérifiez votre connexion Internet
- Rafraîchissez la page (F5 ou Ctrl+R)
- Videz le cache (Ctrl+Shift+Delete)

### La Mini-Carte ne Fonctionne pas
- C'est normal sur certains navigateurs anciens
- Utilisez la barre de zoom pour naviguer
- La mini-carte est optionnelle

### Les Couches ne s'Affichent pas
- Vérifiez que elles sont cochées dans le panneau gauche
- Zoomez pour voir les détails
- Changez le fond de carte si besoin

### L'Impression n'Affiche rien
- Attendez que la nouvelle fenêtre charge complètement
- Assurez-vous que les pop-ups ne sont pas bloqués
- Réessayez en changeant de navigateur

---

## 📞 Informations Supplémentaires

- **Version**: 2.0
- **Date**: Janvier 2026
- **Navigateurs Supportés**: Chrome, Firefox, Safari, Edge (versions récentes)
- **Compatibilité Mobile**: Oui (iOS 12+, Android 6+)

---

**Bonne utilisation! 🗺️**
