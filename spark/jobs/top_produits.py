"""
Job Spark : Calcul des produits les plus vendus
Lit les événements de commandes depuis HDFS et calcule le top des produits
"""

from pyspark.sql import SparkSession
from pyspark.sql.functions import col, sum as spark_sum, explode
from pyspark.sql.types import StructType, StructField, StringType, IntegerType, DoubleType, ArrayType

def calculate_top_products():
    """
    Calcule le top des produits les plus vendus
    """
    # Initialiser Spark
    spark = SparkSession.builder \
        .appName("Top_Produits") \
        .getOrCreate()
    
    # Schéma pour les événements de commande
    order_schema = StructType([
        StructField("type", StringType(), True),
        StructField("id_commande", StringType(), True),
        StructField("id_client", StringType(), True),
        StructField("articles", ArrayType(StructType([
            StructField("id_produit", IntegerType(), True),
            StructField("nom", StringType(), True),
            StructField("prix", DoubleType(), True),
            StructField("quantite", IntegerType(), True)
        ])), True),
        StructField("timestamp", StringType(), True)
    ])
    
    # Lire les événements de commande depuis HDFS (zone brut)
    # En production : hdfs://namenode:9000/ecommerce/brut/events/commandes/
    orders_df = spark.read \
        .schema(order_schema) \
        .json("../hdfs/brut/events/commandes/**/*.json")
    
    # Filtrer uniquement les commandes validées
    orders_df = orders_df.filter(col("type") == "commande_validée")
    
    # Exploser les articles pour avoir une ligne par article
    articles_df = orders_df \
        .select(explode(col("articles")).alias("article")) \
        .select(
            col("article.id_produit").alias("id_produit"),
            col("article.nom").alias("nom_produit"),
            col("article.quantite").alias("quantite")
        )
    
    # Calculer le total vendu par produit
    top_products = articles_df \
        .groupBy("id_produit", "nom_produit") \
        .agg(spark_sum("quantite").alias("total_vendu")) \
        .orderBy(col("total_vendu").desc())
    
    # Écrire le résultat dans HDFS (zone historique)
    # En production : hdfs://namenode:9000/ecommerce/historique/top_produits/
    top_products.write \
        .mode("overwrite") \
        .parquet("../hdfs/historique/top_produits/year=2024/month=01/")
    
    # Afficher les résultats
    print("=== Top 10 des produits les plus vendus ===")
    top_products.show(10)
    
    spark.stop()

if __name__ == "__main__":
    calculate_top_products()

