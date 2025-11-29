"""
Job Spark : Détection des ruptures de stock
Analyse les événements de stock et les commandes pour détecter les produits en risque
"""

from pyspark.sql import SparkSession
from pyspark.sql.functions import col, min as spark_min, max as spark_max, count
from pyspark.sql.types import StructType, StructField, StringType, IntegerType

def detect_stock_shortages():
    """
    Détecte les produits en risque de rupture de stock
    Règle métier : produit en risque si stock < 10 unités
    """
    # Initialiser Spark
    spark = SparkSession.builder \
        .appName("Ruptures_Stock") \
        .getOrCreate()
    
    # Schéma pour les événements de stock
    stock_schema = StructType([
        StructField("type", StringType(), True),
        StructField("id_produit", IntegerType(), True),
        StructField("ancien_stock", IntegerType(), True),
        StructField("nouveau_stock", IntegerType(), True),
        StructField("timestamp", StringType(), True)
    ])
    
    # Lire les événements de stock depuis HDFS (zone brut)
    # En production : hdfs://namenode:9000/ecommerce/brut/events/stocks/
    stocks_df = spark.read \
        .schema(stock_schema) \
        .json("../hdfs/brut/events/stocks/**/*.json")
    
    # Filtrer uniquement les mises à jour de stock
    stocks_df = stocks_df.filter(col("type") == "stock_mis_à_jour")
    
    # Pour chaque produit, récupérer le stock actuel (dernière mise à jour)
    # On prend le maximum de timestamp pour chaque produit
    latest_stocks = stocks_df \
        .groupBy("id_produit") \
        .agg(
            spark_max("timestamp").alias("derniere_maj"),
            spark_max("nouveau_stock").alias("stock_actuel")
        )
    
    # Détecter les produits en risque (stock < 10)
    stock_alerts = latest_stocks \
        .filter(col("stock_actuel") < 10) \
        .select(
            col("id_produit"),
            col("stock_actuel"),
            col("derniere_maj")
        ) \
        .withColumn("niveau_alerte", 
            col("stock_actuel").when(col("stock_actuel") == 0, "RUPTURE")
            .when(col("stock_actuel") < 5, "CRITIQUE")
            .otherwise("ATTENTION")
        )
    
    # Écrire le résultat dans HDFS (zone historique)
    # En production : hdfs://namenode:9000/ecommerce/historique/ruptures_stock/
    stock_alerts.write \
        .mode("overwrite") \
        .parquet("../hdfs/historique/ruptures_stock/year=2024/month=01/")
    
    # Afficher les résultats
    print("=== Alertes de rupture de stock ===")
    stock_alerts.show()
    
    spark.stop()

if __name__ == "__main__":
    detect_stock_shortages()

