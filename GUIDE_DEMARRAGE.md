# Guide de démarrage - ShopNow+

Ce guide vous explique comment démarrer et tester la plateforme ShopNow+.

## Structure du projet

```
ShopNow+/
├── front/              # Application web frontend
│   ├── index.html      # Page catalogue
│   ├── produit.html    # Page détail produit
│   ├── panier.html     # Page panier
│   ├── commande.html   # Page confirmation commande
│   ├── app.js          # Logique JavaScript
│   └── styles.css      # Styles CSS
├── back/               # API REST backend
│   ├── app.py          # Application Flask
│   ├── kafka_producer.py  # Module Kafka
│   └── requirements.txt
├── kafka/              # Configuration Kafka
│   └── events/         # Événements générés (créé automatiquement)
├── hdfs/               # Structure HDFS simulée
│   ├── brut/           # Données brutes
│   ├── transforme/     # Données transformées
│   └── historique/     # Indicateurs business
├── spark/              # Jobs Spark
│   └── jobs/           # Scripts d'analyse
└── docs/               # Rendu 1, 2 et 3
```

## Démarrage rapide

### 1. Démarrer le Backend

```bash
cd back
pip install -r requirements.txt
python app.py
```

Le serveur démarre sur `http://localhost:3000`

### 2. Ouvrir le Frontend

Ouvrez `front/index.html` dans votre navigateur, ou utilisez un serveur local :

```bash
cd front
python -m http.server 8000
```

Puis ouvrez `http://localhost:8000` dans votre navigateur.

### 3. Tester le flux complet

1. **Consulter le catalogue** : Ouvrez la page d'accueil
2. **Voir un produit** : Cliquez sur un produit pour voir les détails
3. **Ajouter au panier** : Cliquez sur "Ajouter au panier"
4. **Valider la commande** : Allez dans le panier et cliquez sur "Valider la commande"

### 4. Vérifier les événements Kafka

Les événements sont générés dans `kafka/events/` :
- `produits_log.jsonl` : Événements produits
- `commandes_log.jsonl` : Événements commandes
- `paiements_log.jsonl` : Événements paiements
- `stocks_log.jsonl` : Événements stocks
- `panier_log.jsonl` : Événements panier

### 5. Exécuter les jobs Spark (optionnel)

Si vous avez Spark installé :

```bash
cd spark
spark-submit jobs/ingestion_kafka_hdfs.py
spark-submit jobs/ca_journalier.py
spark-submit jobs/top_produits.py
spark-submit jobs/ruptures_stock.py
```

## Rendu du TP

Les 3 rendus demandés sont dans le dossier `docs/` :

1. **`schema_architecture.md`** : Schéma d'architecture global
2. **`journal_technique.md`** : Journal technique détaillé
3. **`rapport_synthese_client.md`** : Rapport de synthèse client

## Notes importantes

- Les événements Kafka sont simulés via des fichiers JSON (pas de Kafka réel nécessaire)
- La structure HDFS est simulée localement (pas de cluster HDFS nécessaire)
- Les jobs Spark peuvent être exécutés en local si Spark est installé
- Le Back utilise une base de données en mémoire (redémarrage = données perdues)

## Prochaines étapes

1. Tester le Front et le Back
2. Vérifier que les événements sont bien générés
3. Ajouter vos captures d'écran dans le journal technique
4. Personnaliser les documents selon votre profil (full pipeline ou spécialiste)

