"""
Job Spark : Calcul du chiffre d'affaires journalier
Lit les événements de commandes et paiements depuis HDFS et calcule le CA par jour
"""

from pyspark.sql import SparkSession
from pyspark.sql.functions import col, sum as spark_sum, date_format, to_date
from pyspark.sql.types import StructType, StructField, StringType, DoubleType, TimestampType

def calculate_daily_revenue():
    """
    Calcule le chiffre d'affaires journalier à partir des commandes payées
    """
    # Initialiser Spark
    spark = SparkSession.builder \
        .appName("CA_Journalier") \
        .getOrCreate()
    
    # Schéma pour les événements de paiement
    payment_schema = StructType([
        StructField("type", StringType(), True),
        StructField("id_commande", StringType(), True),
        StructField("id_client", StringType(), True),
        StructField("montant", DoubleType(), True),
        StructField("timestamp", StringType(), True)
    ])
    
    # Lire les événements de paiement depuis HDFS (zone brut)
    # En production : hdfs://namenode:9000/ecommerce/brut/events/paiements/
    # Pour le TP : simulation avec fichiers locaux
    payments_df = spark.read \
        .schema(payment_schema) \
        .json("../hdfs/brut/events/paiements/**/*.json")
    
    # Filtrer uniquement les paiements acceptés
    payments_df = payments_df.filter(col("type") == "paiement_accepté")
    
    # Convertir le timestamp en date
    payments_df = payments_df.withColumn(
        "date",
        to_date(col("timestamp"), "yyyy-MM-dd'T'HH:mm:ss")
    )
    
    # Calculer le CA par jour
    daily_revenue = payments_df \
        .groupBy("date") \
        .agg(spark_sum("montant").alias("ca_journalier")) \
        .orderBy("date")
    
    # Écrire le résultat dans HDFS (zone historique)
    # En production : hdfs://namenode:9000/ecommerce/historique/ca_journalier/
    daily_revenue.write \
        .mode("overwrite") \
        .parquet("../hdfs/historique/ca_journalier/year=2024/month=01/")
    
    # Afficher les résultats
    print("=== Chiffre d'affaires journalier ===")
    daily_revenue.show()
    
    spark.stop()

if __name__ == "__main__":
    calculate_daily_revenue()

