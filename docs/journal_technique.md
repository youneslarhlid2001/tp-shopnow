# Rendu 2 - Journal Technique ShopNow+

## Introduction

Ce journal technique décrit les étapes de réalisation de chaque brique de l'architecture ShopNow+ : Front, Back, Kafka, HDFS et Spark. Pour chaque brique, nous décrivons ce qui a été fait, les commandes utilisées, et comment cela s'intègre dans le schéma d'architecture global.

---

## A. Frontend - Organisation de l'interface

### Étapes réalisées

1. **Création des pages principales**
   - `index.html` : Page catalogue affichant tous les produits
   - `produit.html` : Page de détail d'un produit avec stock
   - `panier.html` : Page du panier avec total
   - `commande.html` : Page de confirmation de commande

2. **Implémentation de la logique JavaScript**
   - `app.js` : Gestion du catalogue, panier, et communication avec le Back
   - Utilisation du localStorage pour persister le panier côté client
   - Gestion des événements utilisateur (clic, ajout panier, validation)

3. **Styles CSS**
   - `styles.css` : Interface moderne et responsive
   - Affichage visuel du stock (vert si OK, rouge si faible)

### But métier / technique

- **Catalogue** : Permet au client de découvrir les produits disponibles
- **Page produit** : Affiche les détails et le stock pour aider à la décision d'achat
- **Panier** : Permet de gérer les articles avant validation
- **Commande** : Confirme la commande et rassure le client

### Lien avec le schéma d'architecture

Le Front envoie des requêtes HTTP au Back (`http://localhost:3000/api`) et déclenche des événements métier qui seront envoyés à Kafka via le Back.

### Commandes / Actions

```bash
# Pour tester le Front, ouvrir simplement les fichiers HTML dans un navigateur
# Ou utiliser un serveur local :
cd front
python -m http.server 8000
# Puis ouvrir http://localhost:8000
```

### Captures d'écran à ajouter

1. **Capture 1 : Page catalogue**
   - Ce qu'on voit : Liste des produits avec prix et stock
   - À quoi ça sert : Montrer l'interface de consultation des produits
   - Étape du schéma : Front → Back (GET /api/produits)

2. **Capture 2 : Page produit**
   - Ce qu'on voit : Détails d'un produit avec indication du stock
   - À quoi ça sert : Montrer l'affichage du stock pour le client
   - Étape du schéma : Front → Back → Kafka (événement produit_consulté)

3. **Capture 3 : Panier**
   - Ce qu'on voit : Articles dans le panier avec total
   - À quoi ça sert : Montrer la gestion du panier
   - Étape du schéma : Front → Back → Kafka (événement article_ajouté_au_panier)

4. **Capture 4 : Commande validée**
   - Ce qu'on voit : Confirmation de commande avec numéro
   - À quoi ça sert : Montrer le flux complet jusqu'à la validation
   - Étape du schéma : Front → Back → Kafka (événement commande_validée)

### Réponses aux questions personnalisées - Partie Front

#### Quelles pages principales proposez-vous et pourquoi ?

Les pages principales sont :
- **Catalogue** : Point d'entrée pour découvrir les produits
- **Produit** : Détails nécessaires pour décider d'acheter
- **Panier** : Gestion des articles avant achat
- **Commande** : Confirmation et suivi

Ces pages couvrent le parcours client minimal : découverte → information → sélection → achat.

#### Comment organisez-vous l'affichage des stocks ?

Le stock est affiché de deux manières :
1. **Dans le catalogue** : Indication visuelle (vert si stock OK, rouge si faible) avec le nombre d'unités
2. **Sur la page produit** : Affichage détaillé avec message d'alerte si stock < 10

Le bouton "Ajouter au panier" est désactivé si stock = 0.

#### Quels événements utilisateur sont remontés au Back ?

- **Consultation de produit** : Événement `produit_consulté` (implicite lors du chargement de la page)
- **Ajout au panier** : Événement `article_ajouté_au_panier` (explicite via POST /api/evenements)
- **Validation de commande** : Événement `commande_validée` (via POST /api/commandes)

---

## B. Backend - Organisation de la logique métier

### Étapes réalisées

1. **Création de l'API REST avec Flask**
   - `app.py` : Application Flask avec endpoints pour produits, stocks, commandes
   - `kafka_producer.py` : Module pour envoyer les événements vers Kafka (simulé)

2. **Endpoints implémentés**
   - `GET /api/produits` : Liste tous les produits
   - `GET /api/produits/<id>` : Détails d'un produit
   - `GET /api/stocks/<id>` : Stock d'un produit
   - `PUT /api/stocks/<id>` : Met à jour le stock
   - `POST /api/commandes` : Crée une commande
   - `GET /api/commandes/<id>` : Détails d'une commande
   - `POST /api/paiements` : Traite un paiement
   - `POST /api/evenements` : Reçoit un événement du Front

3. **Gestion des événements Kafka**
   - Chaque action métier importante envoie un événement vers Kafka
   - Simulation via écriture de fichiers JSON dans `kafka/events/`

### But métier / technique

- **Produits** : Exposer le catalogue au Front
- **Stocks** : Gérer la disponibilité des produits
- **Commandes** : Traiter les achats et décrémenter les stocks
- **Paiements** : Valider les transactions
- **Événements** : Transmettre les événements métier à Kafka pour l'analyse

### Lien avec le schéma d'architecture

Le Back est le point central qui :
- Reçoit les requêtes du Front (HTTP)
- Gère la logique métier (stocks, commandes)
- Envoie les événements vers Kafka (asynchrone)
- Maintient une base de données transactionnelle (simulée en mémoire)

### Commandes / Actions

```bash
# Installation des dépendances
cd back
pip install -r requirements.txt

# Démarrage du serveur
python app.py
# Le serveur démarre sur http://localhost:3000
```

### Captures d'écran à ajouter

1. **Capture 1 : Démarrage du serveur**
   - Ce qu'on voit : Logs du serveur Flask démarrant
   - À quoi ça sert : Montrer que le Back est opérationnel
   - Étape du schéma : Back prêt à recevoir les requêtes du Front

2. **Capture 2 : Test d'un endpoint (GET /api/produits)**
   - Ce qu'on voit : Réponse JSON avec la liste des produits
   - À quoi ça sert : Montrer que l'API fonctionne
   - Étape du schéma : Front → Back

3. **Capture 3 : Création d'une commande (POST /api/commandes)**
   - Ce qu'on voit : Réponse JSON avec la commande créée
   - À quoi ça sert : Montrer le traitement d'une commande
   - Étape du schéma : Front → Back → Kafka

4. **Capture 4 : Événements Kafka générés**
   - Ce qu'on voit : Fichiers JSON dans `kafka/events/`
   - À quoi ça sert : Montrer que les événements sont bien envoyés
   - Étape du schéma : Back → Kafka

### Réponses aux questions personnalisées - Partie Back

#### Quels sont les endpoints / services minimum pour gérer produits, stocks, commandes ?

**Produits** :
- `GET /api/produits` : Liste tous les produits
- `GET /api/produits/<id>` : Détails d'un produit

**Stocks** :
- `GET /api/stocks/<id>` : Consulter le stock
- `PUT /api/stocks/<id>` : Mettre à jour le stock

**Commandes** :
- `POST /api/commandes` : Créer une commande (vérifie les stocks, décrémente)
- `GET /api/commandes/<id>` : Consulter une commande

**Paiements** :
- `POST /api/paiements` : Traiter un paiement

#### À quel moment le Back envoie-t-il des événements vers Kafka ?

- **Lors de la consultation d'un produit** : Événement `produit_consulté`
- **Lors de l'ajout au panier** : Événement `article_ajouté_au_panier` (reçu du Front via POST /api/evenements)
- **Lors de la validation d'une commande** : Événement `commande_validée`
- **Lors d'un paiement** : Événement `paiement_accepté`
- **Lors d'une mise à jour de stock** : Événement `stock_mis_à_jour`

#### Comment garantissez-vous que les stocks restent cohérents ?

Pour le TP, la cohérence est garantie par :
1. **Vérification avant commande** : Le Back vérifie que le stock est suffisant avant de valider
2. **Décrémentation atomique** : Le stock est décrémenté immédiatement après validation de la commande
3. **Transaction simulée** : En production, on utiliserait des transactions SQL ou des verrous (locks) pour éviter les race conditions lors d'achats simultanés

En production, on utiliserait une base de données avec transactions ACID ou un système de verrous distribués (Redis, etc.).

---

## C. Kafka - Organisation des événements

### Étapes réalisées

1. **Définition des événements métier**
   - `produit_consulté` : Quand un client consulte un produit
   - `article_ajouté_au_panier` : Quand un article est ajouté au panier
   - `commande_validée` : Quand une commande est validée
   - `paiement_accepté` : Quand un paiement est accepté
   - `stock_mis_à_jour` : Quand le stock d'un produit change

2. **Organisation des topics**
   - `produits` : Événements liés aux produits
   - `panier` : Événements du panier
   - `commandes` : Événements de commandes
   - `paiements` : Événements de paiement
   - `stocks` : Événements de stock

3. **Simulation Kafka**
   - Les événements sont écrits dans des fichiers JSON dans `kafka/events/`
   - Un fichier `.jsonl` par topic pour faciliter le replay

### But métier / technique

- **Collecte des événements** : Tous les événements métier sont centralisés
- **Découplage** : Le Back n'a pas besoin d'attendre que l'analyse soit faite
- **Replay** : Possibilité de rejouer les événements en cas d'incident
- **Scalabilité** : Kafka peut gérer de très gros volumes d'événements

### Lien avec le schéma d'architecture

Kafka est le bus d'événements entre le Back (producteur) et HDFS/Spark (consommateurs). Il permet un découplage temporel : le Back continue de fonctionner même si Spark est en maintenance.

### Commandes / Actions

```bash
# Les événements sont générés automatiquement par le Back
# Pour visualiser les événements :
cd kafka/events
cat produits_log.jsonl
cat commandes_log.jsonl
```

### Captures d'écran à ajouter

1. **Capture 1 : Structure des topics**
   - Ce qu'on voit : Dossiers/fichiers pour chaque topic
   - À quoi ça sert : Montrer l'organisation des événements
   - Étape du schéma : Kafka (organisation des topics)

2. **Capture 2 : Exemple d'événement JSON**
   - Ce qu'on voit : Contenu d'un fichier d'événement
   - À quoi ça sert : Montrer le format des événements
   - Étape du schéma : Back → Kafka (format JSON)

3. **Capture 3 : Log d'événements (fichier .jsonl)**
   - Ce qu'on voit : Ligne par ligne les événements d'un topic
   - À quoi ça sert : Montrer le replay possible
   - Étape du schéma : Kafka → HDFS (ingestion)

### Réponses aux questions personnalisées - Partie Kafka

#### Comment organisez-vous vos topics et pourquoi ?

Les topics sont organisés par **domaine métier** :
- `produits` : Tous les événements liés aux produits (consultation, etc.)
- `commandes` : Tous les événements de commandes
- `paiements` : Tous les événements de paiement
- `stocks` : Tous les événements de gestion de stock
- `panier` : Événements spécifiques au panier

Cette organisation permet :
- **Séparation des préoccupations** : Chaque domaine est indépendant
- **Scalabilité** : On peut scaler chaque topic indépendamment
- **Consommation ciblée** : Spark peut consommer uniquement les topics nécessaires

#### Quelle clé de partition choisiriez-vous et quel est l'intérêt ?

- **produits** : Clé = `id_produit` → Tous les événements d'un même produit arrivent dans la même partition
- **commandes** : Clé = `id_commande` → Tous les événements d'une même commande sont groupés
- **paiements** : Clé = `id_commande` → Lié à la commande
- **stocks** : Clé = `id_produit` → Historique d'un produit dans la même partition
- **panier** : Clé = `id_client` → Comportement d'un client groupé

**Intérêt** : Garantit l'ordre des événements pour une même clé et facilite le traitement par lot.

#### Comment votre organisation Kafka aide-t-elle à rejouer ou analyser les historiques ?

Les événements sont stockés dans des fichiers `.jsonl` (un par topic) qui permettent :
- **Replay** : Rejouer tous les événements depuis le début
- **Analyse historique** : Analyser les tendances sur une période
- **Debugging** : Retracer un incident en rejouant les événements d'une période donnée

En production, Kafka conserve les événements pendant une période configurée (retention), permettant de rejouer n'importe quelle période.

---

## D. HDFS - Organisation du stockage

### Étapes réalisées

1. **Création de l'arborescence HDFS**
   - Zone `brut/` : Données brutes depuis Kafka
   - Zone `transforme/` : Données transformées par Spark
   - Zone `historique/` : Indicateurs business calculés

2. **Partitionnement par date**
   - Structure : `year=2024/month=01/day=15/`
   - Permet des requêtes temporelles efficaces

3. **Formats de données**
   - Zone brut : JSON (format d'origine depuis Kafka)
   - Zones transformé/historique : Parquet (optimisé pour Spark)

### But métier / technique

- **Zone brut** : Conservation de l'historique complet des événements
- **Zone transformé** : Données nettoyées et agrégées pour l'analyse
- **Zone historique** : Indicateurs business prêts à l'emploi

### Lien avec le schéma d'architecture

HDFS est le système de stockage distribué qui :
- Reçoit les données depuis Kafka (via Spark ingestion)
- Stocke les données transformées par Spark
- Permet l'analyse historique et les requêtes temporelles

### Commandes / Actions

```bash
# Visualiser l'arborescence HDFS (simulation locale)
cd hdfs
tree -L 4

# En production, on utiliserait :
# hdfs dfs -ls /ecommerce/brut/events/
# hdfs dfs -cat /ecommerce/brut/events/produits/year=2024/month=01/day=15/part-00000.json
```

### Captures d'écran à ajouter

1. **Capture 1 : Arborescence HDFS complète**
   - Ce qu'on voit : Structure des dossiers brut/transforme/historique
   - À quoi ça sert : Montrer l'organisation du stockage
   - Étape du schéma : HDFS (organisation des zones)

2. **Capture 2 : Zone brut avec partitionnement par date**
   - Ce qu'on voit : Dossiers year/month/day
   - À quoi ça sert : Montrer le partitionnement temporel
   - Étape du schéma : Kafka → HDFS (ingestion)

3. **Capture 3 : Zone historique avec indicateurs**
   - Ce qu'on voit : Dossiers ca_journalier, top_produits, ruptures_stock
   - À quoi ça sert : Montrer les résultats de l'analyse Spark
   - Étape du schéma : Spark → HDFS (écriture des résultats)

### Réponses aux questions personnalisées - Partie HDFS

#### Proposez une arborescence HDFS pour ShopNow+

```
/ecommerce/
├── brut/
│   └── events/
│       ├── produits/year=2024/month=01/day=15/
│       ├── commandes/year=2024/month=01/day=15/
│       ├── paiements/year=2024/month=01/day=15/
│       └── stocks/year=2024/month=01/day=15/
├── transforme/
│   ├── commandes_journalieres/year=2024/month=01/day=15/
│   ├── produits_vendus/year=2024/month=01/
│   └── stocks_historique/year=2024/month=01/
└── historique/
    ├── ca_journalier/year=2024/month=01/
    ├── top_produits/year=2024/month=01/
    └── ruptures_stock/year=2024/month=01/
```

**Logique** :
- **brut** : Données brutes, partitionnées par date pour faciliter les requêtes temporelles
- **transforme** : Données nettoyées et agrégées (par jour ou par mois selon l'indicateur)
- **historique** : Indicateurs business finaux, partitionnés par mois pour l'analyse long terme

#### Comment organiser les données pour retrouver facilement toutes les commandes d'un jour donné ?

Avec le partitionnement `year=2024/month=01/day=15/`, on peut directement accéder aux commandes d'un jour :
```sql
SELECT * FROM commandes WHERE year=2024 AND month=01 AND day=15
```

Spark/Hive utilise automatiquement le partitionnement pour ne lire que les partitions nécessaires.

#### Comment organiser pour l'historique des ventes d'un produit précis ?

Les données sont organisées en deux niveaux :
1. **Zone brut** : Tous les événements de commande avec `id_produit` dans les articles
2. **Zone transformé** : Agrégation `produits_vendus` avec `id_produit` comme clé

Pour l'historique d'un produit, on filtre par `id_produit` dans la zone transformé.

#### Quels formats utiliser et pourquoi ?

- **JSON (zone brut)** : Format d'origine depuis Kafka, facile à lire et déboguer
- **Parquet (zones transformé/historique)** : Format colonnaire optimisé pour Spark, compression efficace, requêtes rapides

---

## E. Spark - Organisation des traitements

### Étapes réalisées

1. **Job d'ingestion Kafka → HDFS**
   - `ingestion_kafka_hdfs.py` : Lit les événements depuis Kafka et les stocke dans HDFS (zone brut)

2. **Job CA Journalier**
   - `ca_journalier.py` : Calcule le chiffre d'affaires par jour à partir des paiements

3. **Job Top Produits**
   - `top_produits.py` : Calcule les produits les plus vendus (quantité totale)

4. **Job Ruptures de Stock**
   - `ruptures_stock.py` : Détecte les produits en risque de rupture (stock < 10)

### But métier / technique

- **Ingestion** : Alimenter HDFS avec les événements Kafka
- **CA Journalier** : Indicateur business clé pour suivre les ventes
- **Top Produits** : Identifier les best-sellers pour optimiser le catalogue
- **Ruptures de Stock** : Alertes pour éviter les ruptures

### Lien avec le schéma d'architecture

Spark lit depuis HDFS (zone brut), transforme les données, et écrit les résultats dans HDFS (zones transformé et historique). C'est le moteur d'analyse de la plateforme.

### Commandes / Actions

```bash
# Exécution des jobs Spark (en local)
cd spark

# Ingestion Kafka → HDFS
spark-submit jobs/ingestion_kafka_hdfs.py

# Calcul du CA journalier
spark-submit jobs/ca_journalier.py

# Calcul du top produits
spark-submit jobs/top_produits.py

# Détection des ruptures de stock
spark-submit jobs/ruptures_stock.py
```

### Captures d'écran à ajouter

1. **Capture 1 : Exécution d'un job Spark**
   - Ce qu'on voit : Logs de Spark avec les étapes de traitement
   - À quoi ça sert : Montrer l'exécution d'un job
   - Étape du schéma : Spark lit depuis HDFS

2. **Capture 2 : Résultats du job CA Journalier**
   - Ce qu'on voit : Tableau avec le CA par jour
   - À quoi ça sert : Montrer un indicateur business calculé
   - Étape du schéma : Spark → HDFS (écriture des résultats)

3. **Capture 3 : Résultats du job Top Produits**
   - Ce qu'on voit : Liste des produits les plus vendus
   - À quoi ça sert : Montrer un autre indicateur business
   - Étape du schéma : Spark → HDFS

4. **Capture 4 : Alertes de rupture de stock**
   - Ce qu'on voit : Liste des produits en risque avec niveau d'alerte
   - À quoi ça sert : Montrer la détection de problèmes
   - Étape du schéma : Spark → HDFS (alertes)

### Réponses aux questions personnalisées - Partie Spark

#### Quels indicateurs business mettriez-vous en place en priorité ?

1. **CA Journalier** : Indicateur clé pour suivre les ventes quotidiennes
2. **Top Produits** : Identifier les best-sellers pour optimiser le catalogue et les stocks
3. **Ruptures de Stock** : Alertes pour éviter les pertes de ventes

Ces indicateurs permettent de :
- Suivre la performance commerciale
- Optimiser le catalogue
- Éviter les ruptures de stock

#### Donner un exemple de règle métier que Spark peut calculer

**Règle** : "Un produit est en risque de rupture si son stock est inférieur à 10 unités"

**Implémentation** :
- Spark lit les événements `stock_mis_à_jour` depuis HDFS
- Pour chaque produit, récupère le stock actuel (dernière mise à jour)
- Classe les produits selon le niveau de risque :
  - **RUPTURE** : stock = 0
  - **CRITIQUE** : stock < 5
  - **ATTENTION** : stock < 10

**Valeur métier** : Permet d'anticiper les ruptures et de réapprovisionner à temps.

#### Préférez-vous des traitements quasi temps réel ou par lots ?

Pour ce cas e-commerce, je préfère des **traitements par lots (quotidiens)** :

**Justification** :
- Les indicateurs business (CA, top produits) n'ont pas besoin d'être en temps réel pour la prise de décision
- Un traitement quotidien suffit pour identifier les tendances
- Plus simple à maintenir et moins coûteux en ressources
- Les alertes de rupture peuvent être calculées plusieurs fois par jour si nécessaire

**Exception** : Pour des alertes critiques (rupture de stock), on pourrait utiliser Spark Streaming pour un traitement quasi temps réel, mais pour le TP, on reste sur du batch.

---

## Conclusion

Ce journal technique décrit l'implémentation complète de la plateforme ShopNow+ avec toutes ses briques : Front, Back, Kafka, HDFS et Spark. Chaque brique a été conçue pour s'intégrer dans l'architecture globale et répondre aux besoins métier de l'e-commerce.

Les captures d'écran à ajouter permettront de visualiser concrètement le fonctionnement de chaque composant.

