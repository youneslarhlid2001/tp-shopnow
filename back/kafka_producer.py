"""
Module pour envoyer des événements vers Kafka
En mode simulation, les événements sont écrits dans des fichiers JSON
pour simuler l'envoi vers Kafka
"""

import json
import os
from datetime import datetime

# Dossier pour stocker les événements Kafka (simulation)
KAFKA_EVENTS_DIR = "../kafka/events"

def ensure_kafka_dir():
    """Crée le dossier pour les événements Kafka s'il n'existe pas"""
    os.makedirs(KAFKA_EVENTS_DIR, exist_ok=True)

def send_event_to_kafka(topic, event):
    """
    Envoie un événement vers un topic Kafka
    
    En production, on utiliserait kafka-python :
    from kafka import KafkaProducer
    producer = KafkaProducer(bootstrap_servers='localhost:9092')
    producer.send(topic, value=json.dumps(event).encode('utf-8'))
    
    Pour le TP, on simule en écrivant dans des fichiers JSON
    """
    ensure_kafka_dir()
    
    # Ajouter un timestamp si absent
    if "timestamp" not in event:
        event["timestamp"] = datetime.now().isoformat()
    
    # Créer un fichier par événement (simulation)
    # En production, Kafka gérerait cela automatiquement
    timestamp_str = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
    filename = f"{topic}_{timestamp_str}.json"
    filepath = os.path.join(KAFKA_EVENTS_DIR, filename)
    
    with open(filepath, 'w', encoding='utf-8') as f:
        json.dump(event, f, indent=2, ensure_ascii=False)
    
    print(f"[Kafka Simulation] Événement envoyé vers topic '{topic}': {event.get('type', 'unknown')}")
    
    # Également écrire dans un fichier de log par topic (pour faciliter la lecture)
    topic_log_file = os.path.join(KAFKA_EVENTS_DIR, f"{topic}_log.jsonl")
    with open(topic_log_file, 'a', encoding='utf-8') as f:
        f.write(json.dumps(event, ensure_ascii=False) + '\n')

