# Kafka - Transport d'événements ShopNow+

## Organisation des topics

Les événements sont organisés par domaine métier :

- **produits** : événements liés aux produits (consultation, ajout panier)
- **commandes** : événements de commandes (validation)
- **paiements** : événements de paiement (acceptation)
- **stocks** : événements de gestion de stock (mise à jour)
- **panier** : événements spécifiques au panier (ajout article)

## Clé de partition

Pour chaque topic, la clé de partition est choisie selon le domaine :

- **produits** : `id_produit` (permet de regrouper tous les événements d'un même produit)
- **commandes** : `id_commande` (permet de regrouper tous les événements d'une même commande)
- **paiements** : `id_commande` (lié à la commande)
- **stocks** : `id_produit` (permet de suivre l'historique d'un produit)
- **panier** : `id_client` (permet de suivre le comportement d'un client)

## Simulation

Pour le TP, les événements sont simulés via des fichiers JSON dans le dossier `events/`.

En production, on utiliserait Apache Kafka avec :
- Bootstrap servers : `localhost:9092`
- Format des messages : JSON
- Retention : 7 jours (configurable)

## Replay d'événements

Les événements sont stockés dans des fichiers `.jsonl` (un par topic) pour permettre le replay :
- `events/produits_log.jsonl`
- `events/commandes_log.jsonl`
- `events/paiements_log.jsonl`
- `events/stocks_log.jsonl`
- `events/panier_log.jsonl`

