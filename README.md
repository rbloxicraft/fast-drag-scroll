# fast-drag-scroll

Extension [Spicetify](https://spicetify.app/) qui accélère le défilement quand on glisse des morceaux vers le haut (ou le bas) d'une longue playlist Spotify.

## Fonctionnalités

- **Bord haut ou bas de la liste** : le défilement automatique est accéléré (plus le curseur est proche du bord, plus c'est vite).
- **Maj maintenue pendant le drag** : la liste saute directement tout en haut.
- **Curseur dans le bandeau tout en haut de la liste** : même saut, sans touche.
- **Au milieu de la liste** : rien ne bouge.

Après un saut, amener le curseur sur la première ligne pour voir la barre d'insertion, puis lâcher.

## Installation

1. Copier `fast-drag-scroll.js` dans le dossier `Extensions` de Spicetify (`%APPDATA%\spicetify\Extensions` sur Windows).
2. Activer l'extension :

   ```sh
   spicetify config extensions fast-drag-scroll.js
   ```

   Si d'autres extensions sont déjà activées, ajouter le nom à la ligne `extensions` du fichier `config-xpui.ini`, séparé par `|` :

   ```ini
   extensions = autre-extension.js|fast-drag-scroll.js
   ```

3. Appliquer et redémarrer Spotify :

   ```sh
   spicetify apply
   ```

## Configuration

Les valeurs en haut du fichier `fast-drag-scroll.js` :

| Clé | Défaut | Rôle |
|---|---|---|
| `edgeZone` | `170` | Hauteur (px) de la zone de bord qui déclenche le défilement |
| `minSpeed` | `600` | Vitesse minimale (px/s) au bord de la zone |
| `maxSpeed` | `6000` | Vitesse maximale (px/s) collé au bord |
| `jumpKey` | `true` | Maj maintenue = saut direct en haut (`false` pour désactiver) |
| `barZone` | `40` | Hauteur (px) du bandeau en haut de la liste où glisser = saut |

Relancer `spicetify apply` après toute modification.

## Compatibilité

Testé sur Spotify 1.3.11 (Windows) avec Spicetify 2.46.7. Spotify change parfois sa structure interne : si l'extension cesse de fonctionner après une mise à jour, la détection du conteneur de défilement (`findScroller`) est le premier endroit à vérifier.
