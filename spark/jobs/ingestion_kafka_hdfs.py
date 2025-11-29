"""
Job Spark : Ingestion des événements Kafka vers HDFS
Lit les événements depuis Kafka et les stocke dans HDFS (zone brut)
"""

from pyspark.sql import SparkSession
from pyspark.sql.functions import col, to_date, year, month, dayofmonth
from datetime import datetime

def ingest_kafka_to_hdfs():
    """
    Ingère les événements depuis Kafka et les stocke dans HDFS
    Partitionne par date pour faciliter les requêtes temporelles
    """
    # Initialiser Spark
    spark = SparkSession.builder \
        .appName("Ingestion_Kafka_HDFS") \
        .getOrCreate()
    
    # En production, on lirait depuis Kafka :
    # df = spark.readStream \
    #     .format("kafka") \
    #     .option("kafka.bootstrap.servers", "localhost:9092") \
    #     .option("subscribe", "produits,commandes,paiements,stocks,panier") \
    #     .load()
    
    # Pour le TP, on simule en lisant les fichiers JSON depuis le dossier kafka/events
    # On lit chaque topic séparément
    
    topics = ["produits", "commandes", "paiements", "stocks", "panier"]
    
    for topic in topics:
        print(f"Traitement du topic: {topic}")
        
        # Lire les événements depuis les fichiers JSON (simulation Kafka)
        events_df = spark.read \
            .json(f"../kafka/events/{topic}_log.jsonl")
        
        if events_df.count() == 0:
            print(f"Aucun événement pour le topic {topic}")
            continue
        
        # Ajouter des colonnes de partition (date)
        events_df = events_df.withColumn("timestamp_col", col("timestamp").cast("timestamp"))
        events_df = events_df.withColumn("year", year("timestamp_col"))
        events_df = events_df.withColumn("month", month("timestamp_col"))
        events_df = events_df.withColumn("day", dayofmonth("timestamp_col"))
        
        # Écrire dans HDFS (zone brut) avec partitionnement par date
        # En production : hdfs://namenode:9000/ecommerce/brut/events/{topic}/
        output_path = f"../hdfs/brut/events/{topic}/year=2024/month=01/day=15/"
        
        events_df.write \
            .mode("append") \
            .partitionBy("year", "month", "day") \
            .json(output_path)
        
        print(f"Événements du topic {topic} écrits dans HDFS")
    
    spark.stop()

if __name__ == "__main__":
    ingest_kafka_to_hdfs()

