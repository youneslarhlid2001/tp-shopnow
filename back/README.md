# Backend API ShopNow+

API REST pour gérer les produits, stocks et commandes.

## Installation

```bash
pip install -r requirements.txt
```

## Démarrage

```bash
python app.py
```

L'API sera disponible sur `http://localhost:3000`

## Endpoints

- `GET /api/produits` : Liste tous les produits
- `GET /api/produits/<id>` : Détails d'un produit
- `GET /api/stocks/<id>` : Stock d'un produit
- `PUT /api/stocks/<id>` : Met à jour le stock
- `POST /api/commandes` : Crée une commande
- `GET /api/commandes/<id>` : Détails d'une commande
- `POST /api/paiements` : Traite un paiement
- `POST /api/evenements` : Reçoit un événement du Front

## Événements Kafka

Les événements sont envoyés vers Kafka (simulé via fichiers JSON) :
- `produit_consulté`
- `article_ajouté_au_panier`
- `commande_validée`
- `paiement_accepté`
- `stock_mis_à_jour`

