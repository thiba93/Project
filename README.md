# Quartier Caisse

Application desktop Electron pour une epicerie de quartier. Elle couvre le besoin du projet final : catalogue produits, enrichissement OpenFoodFacts, encaissement, historique des ventes, exports CSV/PDF, preferences FR/EN et clair/sombre, persistance locale et packaging.

## Installation

```bash
npm install
```

## Lancement en developpement

```bash
npm start
```

## Tests

```bash
npm test
```

## Generation de l'installeur Windows

```bash
npm run dist
```

L'installeur est genere dans `dist/`.

## Fonctionnalites principales

- Catalogue produits avec recherche, ajout, modification et suppression.
- Recherche par code-barres via l'API publique OpenFoodFacts, avec saisie manuelle si le produit est introuvable ou si Internet est indisponible.
- Encaissement hors-ligne a partir du catalogue local.
- Historique des ventes, detail des tickets, export CSV et export PDF.
- Ticket PDF imprimable pour une vente.
- Tableau de bord avec chiffre d'affaires du jour, nombre de ventes, panier moyen et meilleures ventes.
- Preferences persistantes : langue FR/EN, theme clair/sombre, taille/position de fenetre.
- APIs natives Electron : menu applicatif, boites de dialogue, notifications, raccourcis, tray, instance unique.
- Sauvegarde et restauration de la base locale.

## Architecture

- `src/main/` : processus principal Electron, acces disque, SQLite, OpenFoodFacts, exports et IPC.
- `src/preload.js` : API exposee au renderer via `contextBridge`.
- `src/renderer/` : interface HTML/CSS/JS sans acces direct a Node.js.
- `src/shared/` : logique metier testable hors Electron.
- `tests/` : tests unitaires Node.
- `docs/CONCEPTION.md` : dossier de conception demande dans le sujet.

## Donnees locales

Les donnees applicatives sont stockees dans le dossier utilisateur Electron (`app.getPath('userData')`) :

- `quartier-caisse.sqlite` : base SQLite locale.
- `settings.json` : langue, theme et etat de fenetre.

## Captures d'ecran

Les captures a remettre peuvent etre faites apres lancement de l'application :

1. Tableau de bord.
2. Catalogue avec une recherche OpenFoodFacts.
3. Ecran d'encaissement ou detail d'un ticket.

Elles sont a placer dans `docs/screenshots/` si vous rendez un zip ou un depot.
