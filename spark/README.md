# Spark - Analyse des données ShopNow+

## Jobs Spark

### 1. Ingestion Kafka -> HDFS
**Fichier** : `jobs/ingestion_kafka_hdfs.py`

Lit les événements depuis Kafka et les stocke dans HDFS (zone brut) avec partitionnement par date.

### 2. CA Journalier
**Fichier** : `jobs/ca_journalier.py`

Calcule le chiffre d'affaires journalier à partir des paiements acceptés.

**Indicateur** : CA par jour

### 3. Top Produits
**Fichier** : `jobs/top_produits.py`

Calcule les produits les plus vendus (quantité totale vendue).

**Indicateur** : Top produits par quantité vendue

### 4. Ruptures de Stock
**Fichier** : `jobs/ruptures_stock.py`

Détecte les produits en risque de rupture de stock.

**Règle métier** : Produit en risque si stock < 10 unités
- **RUPTURE** : stock = 0
- **CRITIQUE** : stock < 5
- **ATTENTION** : stock < 10

## Exécution

```bash
# Avec Spark en local
spark-submit jobs/ca_journalier.py
spark-submit jobs/top_produits.py
spark-submit jobs/ruptures_stock.py
```

## Traitements

Les jobs sont conçus pour être exécutés en **batch** (par lot) :
- **Fréquence** : Quotidienne (traitement des données de la veille)
- **Justification** : Pour un e-commerce, les indicateurs business (CA, top produits) n'ont pas besoin d'être en temps réel. Un traitement quotidien suffit pour la prise de décision.

Pour des alertes temps réel (ruptures de stock), on pourrait utiliser Spark Streaming, mais pour le TP, on reste sur du batch.

