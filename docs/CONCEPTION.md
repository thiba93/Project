# Dossier de conception

## 1. Analyse du besoin

La cliente veut remplacer une caisse papier par une application desktop simple a installer et utilisable sur le PC de la boutique. Les fonctions essentielles sont :

- creer et maintenir un catalogue produits ;
- accelerer la saisie avec OpenFoodFacts quand le code-barres existe ;
- permettre la saisie manuelle quand l'API ne connait pas le produit ou quand Internet coupe ;
- encaisser une vente composee de plusieurs produits et quantites ;
- retrouver les ventes et les tickets ;
- exporter les donnees pour le comptable en CSV et PDF ;
- garder les preferences de langue et de theme ;
- fonctionner sans serveur distant.

Les cas limites traites sont : produit introuvable, erreur reseau OpenFoodFacts, code-barres invalide, panier vide, produit supprime apres une vente, sauvegarde/restauration et erreurs d'export.

## 2. Architecture

L'application suit la structure Electron vue en cours.

- Main process : fenetre, menus, tray, notifications, acces fichiers, SQLite, OpenFoodFacts et exports.
- Preload : expose une API limitee avec `contextBridge`, sans donner Node.js au renderer.
- Renderer : interface utilisateur. Il demande les actions au Main via IPC.
- Shared : logique metier pure, testee avec `node:test`.

La page n'a pas `nodeIntegration`. Les actions sensibles passent par des canaux IPC nommes par domaine : `products:list`, `sales:create`, `exports:sales-csv`, etc.

## 3. Modele de donnees

### `products`

- `id`
- `barcode`
- `name`
- `brand`
- `category`
- `price_cents`
- `tax_rate`
- `stock_quantity`
- `image_url`
- `source`
- `created_at`, `updated_at`

Le prix est stocke en centimes pour eviter les erreurs de flottants.

### `sales`

- `id`
- `ticket_number`
- `sold_at`
- `subtotal_cents`
- `tax_cents`
- `total_cents`
- `payment_method`
- `note`

### `sale_items`

- `id`
- `sale_id`
- `product_id`
- `product_name`
- `product_barcode`
- `quantity`
- `unit_price_cents`
- `tax_rate`
- `line_total_cents`

Les lignes de ticket conservent un snapshot du nom, du code-barres et du prix. Ainsi, un ancien ticket reste exact meme si le produit est modifie ou supprime ensuite.

## 4. Choix techniques

- Electron pour livrer une vraie application desktop installable.
- SQLite via `sql.js` pour une base locale relationnelle sans serveur ni compilation native.
- `app.getPath('userData')` pour stocker les donnees au bon endroit selon l'OS.
- `fetch` cote Main pour OpenFoodFacts : pas de CORS cote renderer et meilleure gestion des erreurs.
- PDF via `webContents.printToPDF`, donc sans service externe.
- Exports et sauvegardes par boites de dialogue natives.
- `electron-builder` pour produire un installeur Windows.

## 5. Robustesse et securite

- `contextIsolation: true`, `nodeIntegration: false`, preload limite.
- IPC centralise et donnees validees avant ecriture.
- Base sauvegardee apres chaque operation d'ecriture.
- Transaction SQL pour creer une vente et ses lignes en tout-ou-rien.
- Instance unique pour eviter deux caisses qui ecrivent dans le meme fichier local.
- Notifications systeme pour les ventes validees et operations importantes.
- Logs applicatifs via `electron-log`.

## 6. Decoupage livrable

1. Socle Electron : fenetre, preload, IPC et interface.
2. Catalogue et persistance SQLite.
3. OpenFoodFacts et saisie manuelle.
4. Encaissement et tickets.
5. Historique, exports CSV/PDF.
6. Preferences, theme, langue, sauvegarde/restauration.
7. Packaging et tests.
