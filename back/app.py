"""
Backend API REST pour ShopNow+
Gère les produits, stocks, commandes et envoie les événements vers Kafka
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import os
from datetime import datetime
from kafka_producer import send_event_to_kafka

app = Flask(__name__)
CORS(app)  # Permet au front de communiquer avec le back

# Base de données en mémoire (simulation)
# En production, on utiliserait une vraie base de données
produits_db = {
    1: {"id": 1, "nom": "Ordinateur portable", "prix": 899.99, "stock": 15, "description": "Ordinateur portable haute performance"},
    2: {"id": 2, "nom": "Smartphone", "prix": 599.99, "stock": 8, "description": "Smartphone dernière génération"},
    3: {"id": 3, "nom": "Casque audio", "prix": 129.99, "stock": 25, "description": "Casque audio sans fil"},
    4: {"id": 4, "nom": "Tablette", "prix": 399.99, "stock": 12, "description": "Tablette 10 pouces"},
    5: {"id": 5, "nom": "Souris sans fil", "prix": 29.99, "stock": 50, "description": "Souris ergonomique sans fil"}
}

commandes_db = {}
commande_counter = 0

# ========== ENDPOINTS PRODUITS ==========

@app.route('/api/produits', methods=['GET'])
def get_produits():
    """
    Récupère la liste de tous les produits
    Note: L'événement "produit_consulté" n'est envoyé QUE lors de la consultation
    d'un produit spécifique (GET /api/produits/<id>), pas lors du chargement du catalogue
    """
    produits = list(produits_db.values())
    return jsonify(produits)

@app.route('/api/produits/<int:produit_id>', methods=['GET'])
def get_produit(produit_id):
    """
    Récupère les détails d'un produit spécifique
    Événement métier : produit_consulté
    """
    if produit_id not in produits_db:
        return jsonify({"error": "Produit non trouvé"}), 404
    
    produit = produits_db[produit_id]
    
    # Envoyer l'événement "produit_consulté" vers Kafka
    event = {
        "type": "produit_consulté",
        "id_client": request.headers.get('X-Client-Id', 'anonymous'),
        "id_produit": produit_id,
        "timestamp": datetime.now().isoformat()
    }
    send_event_to_kafka("produits", event)
    
    return jsonify(produit)

# ========== ENDPOINTS STOCKS ==========

@app.route('/api/stocks/<int:produit_id>', methods=['GET'])
def get_stock(produit_id):
    """
    Récupère le stock d'un produit
    """
    if produit_id not in produits_db:
        return jsonify({"error": "Produit non trouvé"}), 404
    
    return jsonify({
        "id_produit": produit_id,
        "stock": produits_db[produit_id]["stock"]
    })

@app.route('/api/stocks/<int:produit_id>', methods=['PUT'])
def update_stock(produit_id):
    """
    Met à jour le stock d'un produit
    Événement métier : stock_mis_à_jour
    """
    if produit_id not in produits_db:
        return jsonify({"error": "Produit non trouvé"}), 404
    
    data = request.json
    ancien_stock = produits_db[produit_id]["stock"]
    nouveau_stock = data.get("stock", ancien_stock)
    
    produits_db[produit_id]["stock"] = nouveau_stock
    
    # Envoyer l'événement "stock_mis_à_jour" vers Kafka
    event = {
        "type": "stock_mis_à_jour",
        "id_produit": produit_id,
        "ancien_stock": ancien_stock,
        "nouveau_stock": nouveau_stock,
        "timestamp": datetime.now().isoformat()
    }
    send_event_to_kafka("stocks", event)
    
    return jsonify({
        "id_produit": produit_id,
        "stock": nouveau_stock
    })

# ========== ENDPOINTS COMMANDES ==========

@app.route('/api/commandes', methods=['POST'])
def create_commande():
    """
    Crée une nouvelle commande
    Événement métier : commande_validée
    """
    global commande_counter
    
    data = request.json
    id_client = data.get("id_client")
    articles = data.get("articles", [])
    
    if not articles:
        return jsonify({"error": "Le panier est vide"}), 400
    
    # Vérifier les stocks et calculer le total
    total = 0
    for article in articles:
        id_produit = article.get("id_produit")
        quantite = article.get("quantite", 0)
        
        if id_produit not in produits_db:
            return jsonify({"error": f"Produit {id_produit} non trouvé"}), 404
        
        stock_disponible = produits_db[id_produit]["stock"]
        if quantite > stock_disponible:
            return jsonify({"error": f"Stock insuffisant pour le produit {id_produit}"}), 400
        
        total += article.get("prix", 0) * quantite
    
    # Créer la commande
    commande_counter += 1
    commande = {
        "id": commande_counter,
        "id_client": id_client,
        "articles": articles,
        "total": total,
        "statut": "validée",
        "timestamp": datetime.now().isoformat()
    }
    
    commandes_db[commande_counter] = commande
    
    # Décrémenter les stocks
    for article in articles:
        id_produit = article.get("id_produit")
        quantite = article.get("quantite", 0)
        produits_db[id_produit]["stock"] -= quantite
        
        # Envoyer l'événement "stock_mis_à_jour" pour chaque produit
        event_stock = {
            "type": "stock_mis_à_jour",
            "id_produit": id_produit,
            "ancien_stock": produits_db[id_produit]["stock"] + quantite,
            "nouveau_stock": produits_db[id_produit]["stock"],
            "timestamp": datetime.now().isoformat()
        }
        send_event_to_kafka("stocks", event_stock)
    
    # Envoyer l'événement "commande_validée" vers Kafka
    event = {
        "type": "commande_validée",
        "id_commande": commande_counter,
        "id_client": id_client,
        "articles": articles,
        "total": total,
        "timestamp": datetime.now().isoformat()
    }
    send_event_to_kafka("commandes", event)
    
    return jsonify(commande), 201

@app.route('/api/commandes/<int:commande_id>', methods=['GET'])
def get_commande(commande_id):
    """
    Récupère les détails d'une commande
    """
    if commande_id not in commandes_db:
        return jsonify({"error": "Commande non trouvée"}), 404
    
    return jsonify(commandes_db[commande_id])

@app.route('/api/commandes', methods=['GET'])
def get_commandes():
    """
    Récupère toutes les commandes (pour l'administration)
    """
    return jsonify(list(commandes_db.values()))

# ========== ENDPOINT PAIEMENTS ==========

@app.route('/api/paiements', methods=['POST'])
def process_payment():
    """
    Traite un paiement pour une commande
    Événement métier : paiement_accepté
    """
    data = request.json
    id_commande = data.get("id_commande")
    
    if id_commande not in commandes_db:
        return jsonify({"error": "Commande non trouvée"}), 404
    
    commande = commandes_db[id_commande]
    
    # Simulation du paiement (toujours accepté pour le TP)
    # En production, on intégrerait un vrai système de paiement
    
    # Envoyer l'événement "paiement_accepté" vers Kafka
    event = {
        "type": "paiement_accepté",
        "id_commande": id_commande,
        "id_client": commande["id_client"],
        "montant": commande["total"],
        "timestamp": datetime.now().isoformat()
    }
    send_event_to_kafka("paiements", event)
    
    return jsonify({
        "id_commande": id_commande,
        "statut": "payé",
        "timestamp": datetime.now().isoformat()
    })

# ========== ENDPOINT ÉVÉNEMENTS ==========

@app.route('/api/evenements', methods=['POST'])
def receive_event():
    """
    Reçoit un événement depuis le Front et le transmet à Kafka
    Utilisé pour les événements comme "article_ajouté_au_panier"
    """
    event = request.json
    event_type = event.get("type")
    
    # Déterminer le topic Kafka selon le type d'événement
    topic = "produits"  # par défaut
    if "panier" in event_type:
        topic = "panier"
    elif "commande" in event_type:
        topic = "commandes"
    elif "stock" in event_type:
        topic = "stocks"
    elif "paiement" in event_type:
        topic = "paiements"
    
    # Envoyer vers Kafka
    send_event_to_kafka(topic, event)
    
    return jsonify({"status": "event_sent", "topic": topic}), 200

# ========== ENDPOINT ANALYTICS ==========

@app.route('/api/analytics/stats', methods=['GET'])
def get_analytics_stats():
    """
    Retourne les statistiques pour le dashboard
    """
    # Compter les événements Kafka (simulation)
    kafka_events_dir = "../kafka/events"
    total_events = 0
    events_by_type = {}
    
    try:
        import os
        if os.path.exists(kafka_events_dir):
            for filename in os.listdir(kafka_events_dir):
                if filename.endswith('.jsonl'):
                    topic = filename.replace('_log.jsonl', '')
                    filepath = os.path.join(kafka_events_dir, filename)
                    try:
                        with open(filepath, 'r', encoding='utf-8') as f:
                            count = sum(1 for line in f if line.strip())
                            total_events += count
                            events_by_type[topic] = count
                    except Exception as e:
                        print(f"Erreur lecture fichier {filename}: {e}")
    except Exception as e:
        print(f"Erreur lecture événements: {e}")
    
    # Calculer le CA total
    total_revenue = sum(order.get("total", 0) for order in commandes_db.values())
    
    # Compter les alertes de stock
    stock_alerts = sum(1 for p in produits_db.values() if p["stock"] < 10)
    
    return jsonify({
        "total_events": total_events,
        "events_by_type": events_by_type,
        "total_revenue": total_revenue,
        "total_orders": len(commandes_db),
        "stock_alerts": stock_alerts,
        "total_products": len(produits_db)
    })

@app.route('/api/analytics/kafka-events', methods=['GET'])
def get_kafka_events():
    """
    Retourne les derniers événements Kafka (limité à 20 pour l'affichage dans le tableau)
    Note: Pour le total de tous les événements, utiliser /api/analytics/stats
    """
    events = []
    kafka_events_dir = "../kafka/events"
    
    try:
        import os
        import json
        if os.path.exists(kafka_events_dir):
            for filename in os.listdir(kafka_events_dir):
                if filename.endswith('.jsonl'):
                    topic = filename.replace('_log.jsonl', '')
                    filepath = os.path.join(kafka_events_dir, filename)
                    try:
                        with open(filepath, 'r', encoding='utf-8') as f:
                            for line in f:
                                line = line.strip()
                                if line:  # Ignorer les lignes vides
                                    try:
                                        event = json.loads(line)
                                        events.append({
                                            "type": event.get("type", "unknown"),
                                            "topic": topic,
                                            "timestamp": event.get("timestamp", ""),
                                            "data": event
                                        })
                                    except json.JSONDecodeError as e:
                                        print(f"Erreur parsing JSON ligne: {e}")
                                        continue
                    except Exception as e:
                        print(f"Erreur lecture fichier {filename}: {e}")
                        continue
    except Exception as e:
        print(f"Erreur lecture événements: {e}")
    
    # Trier par timestamp (plus récent en premier) et limiter à 20
    try:
        events.sort(key=lambda x: x.get("timestamp", ""), reverse=True)
    except:
        pass  # Si le tri échoue, on retourne tel quel
    
    return jsonify(events[:20])

if __name__ == '__main__':
    print("Démarrage du serveur Backend ShopNow+")
    print("API disponible sur http://localhost:3000")
    app.run(host='0.0.0.0', port=3000, debug=True)

