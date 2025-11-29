# HDFS - Stockage des données ShopNow+

## Arborescence HDFS

```
/ecommerce/
├── brut/
│   ├── events/
│   │   ├── produits/
│   │   │   └── year=2024/month=01/day=15/
│   │   ├── commandes/
│   │   │   └── year=2024/month=01/day=15/
│   │   ├── paiements/
│   │   │   └── year=2024/month=01/day=15/
│   │   └── stocks/
│   │       └── year=2024/month=01/day=15/
│   └── commandes/
│       └── year=2024/month=01/day=15/
├── transforme/
│   ├── commandes_journalieres/
│   │   └── year=2024/month=01/day=15/
│   ├── produits_vendus/
│   │   └── year=2024/month=01/
│   └── stocks_historique/
│       └── year=2024/month=01/
└── historique/
    ├── ca_journalier/
    │   └── year=2024/month=01/
    ├── top_produits/
    │   └── year=2024/month=01/
    └── ruptures_stock/
        └── year=2024/month=01/
```

## Organisation

### Zone "brut"
Contient les données brutes provenant de Kafka :
- Format : JSON (un fichier par événement ou batch)
- Partitionnement : par date (year/month/day) pour faciliter les requêtes temporelles
- Retention : 90 jours

### Zone "transformé"
Contient les données transformées par Spark :
- Format : Parquet (optimisé pour l'analyse)
- Agrégations : commandes journalières, produits vendus, historique des stocks
- Partitionnement : par date

### Zone "historique"
Contient les indicateurs business calculés :
- Format : Parquet
- Indicateurs : CA journalier, top produits, ruptures de stock
- Partitionnement : par mois

## Formats de données

- **JSON** : Zone brut (événements Kafka)
- **Parquet** : Zones transformé et historique (optimisé pour Spark)
- **CSV** : Optionnel pour export/externalisation

