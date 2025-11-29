# Rendu 1 - Schéma d'Architecture ShopNow+

## Schéma d'architecture global

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           FRONTEND (Web)                                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐              │
│  │Catalogue │  │ Produit  │  │  Panier  │  │ Commande │              │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘              │
│       │              │              │              │                    │
│       └──────────────┴──────────────┴──────────────┘                    │
│                              │                                           │
│                    HTTP/REST │                                           │
└──────────────────────────────┼───────────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                      BACKEND (API REST)                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                │
│  │  Produits    │  │    Stocks    │  │  Commandes   │                │
│  │  /api/       │  │  /api/       │  │  /api/       │                │
│  │  produits    │  │  stocks      │  │  commandes   │                │
│  └──────────────┘  └──────────────┘  └──────────────┘                │
│       │                    │                    │                        │
│       └────────────────────┴────────────────────┘                        │
│                              │                                           │
│                    Événements│ métier                                    │
└──────────────────────────────┼───────────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         KAFKA (Topics)                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐              │
│  │ produits │  │ commandes│  │ paiements │  │  stocks  │              │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘              │
│       │              │              │              │                    │
│       └──────────────┴──────────────┴──────────────┘                    │
│                              │                                           │
│                    Format: JSON                                         │
└──────────────────────────────┼───────────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    HDFS (Stockage)                                      │
│  ┌──────────────────────────────────────────────────────────────┐     │
│  │  Zone BRUT                                                    │     │
│  │  /ecommerce/brut/events/                                     │     │
│  │    ├── produits/ (JSON, partitionné par date)                 │     │
│  │    ├── commandes/ (JSON, partitionné par date)                │     │
│  │    ├── paiements/ (JSON, partitionné par date)                │     │
│  │    └── stocks/ (JSON, partitionné par date)                   │     │
│  └──────────────────────────────────────────────────────────────┘     │
│                              │                                           │
│                    Spark lit │ et transforme                             │
│                              ▼                                           │
│  ┌──────────────────────────────────────────────────────────────┐     │
│  │  Zone TRANSFORMÉ                                             │     │
│  │  /ecommerce/transforme/                                     │     │
│  │    ├── commandes_journalieres/ (Parquet)                    │     │
│  │    ├── produits_vendus/ (Parquet)                           │     │
│  │    └── stocks_historique/ (Parquet)                         │     │
│  └──────────────────────────────────────────────────────────────┘     │
│                              │                                           │
│                    Spark calcule │ les indicateurs                       │
│                              ▼                                           │
│  ┌──────────────────────────────────────────────────────────────┐     │
│  │  Zone HISTORIQUE                                             │     │
│  │  /ecommerce/historique/                                     │     │
│  │    ├── ca_journalier/ (Parquet)                             │     │
│  │    ├── top_produits/ (Parquet)                              │     │
│  │    └── ruptures_stock/ (Parquet)                             │     │
│  └──────────────────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    SPARK (Analyse)                                      │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐    │
│  │ Ingestion        │  │ CA Journalier    │  │ Top Produits     │    │
│  │ Kafka → HDFS     │  │                  │  │                  │    │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘    │
│  ┌──────────────────┐                                                 │
│  │ Ruptures Stock   │                                                 │
│  └──────────────────┘                                                 │
└─────────────────────────────────────────────────────────────────────────┘
```

## Flux de données

### 1. Consultation d'un produit
**Client** → **Front** (page produit) → **Back** (`GET /api/produits/{id}`) → **Kafka** (topic `produits`, événement `produit_consulté`) → **HDFS** (zone brut)

### 2. Ajout au panier
**Client** → **Front** (clic "Ajouter au panier") → **Back** (`POST /api/evenements`) → **Kafka** (topic `panier`, événement `article_ajouté_au_panier`) → **HDFS** (zone brut)

### 3. Validation de commande
**Client** → **Front** (validation panier) → **Back** (`POST /api/commandes`) → **Kafka** (topic `commandes`, événement `commande_validée`) → **HDFS** (zone brut)

### 4. Paiement
**Back** (`POST /api/paiements`) → **Kafka** (topic `paiements`, événement `paiement_accepté`) → **HDFS** (zone brut)

### 5. Mise à jour de stock
**Back** (décrémente stock après commande) → **Kafka** (topic `stocks`, événement `stock_mis_à_jour`) → **HDFS** (zone brut)

### 6. Analyse Spark
**Spark** lit depuis **HDFS** (zone brut) → Transforme et agrège → Écrit dans **HDFS** (zones transformé et historique)

## Formats de données

- **Front ↔ Back** : JSON via HTTP/REST
- **Back → Kafka** : JSON (événements métier)
- **Kafka → HDFS (brut)** : JSON (un fichier par événement ou batch)
- **HDFS (transformé/historique)** : Parquet (optimisé pour Spark)

## Interactions

1. **Front ↔ Back** : Communication synchrone via API REST
2. **Back → Kafka** : Communication asynchrone (événements)
3. **Kafka → HDFS** : Ingestion par batch via Spark
4. **Spark → HDFS** : Lecture/écriture pour transformation et analyse

## Explication (orienté client)

La plateforme ShopNow+ fonctionne comme suit :

1. **Le client** navigue sur le site web (Front) pour consulter les produits, ajouter des articles au panier et passer des commandes.

2. **Le serveur web (Back)** gère les demandes du client, vérifie les stocks disponibles et traite les commandes. Chaque action importante (consultation, ajout au panier, commande, paiement) génère un événement.

3. **Kafka** collecte tous ces événements en temps réel. C'est comme un journal qui enregistre tout ce qui se passe sur la plateforme.

4. **HDFS** stocke de manière permanente tous ces événements, organisés par date. Les données sont ensuite transformées et analysées.

5. **Spark** analyse ces données pour calculer des indicateurs business : chiffre d'affaires quotidien, produits les plus vendus, alertes de rupture de stock, etc.

Cette architecture permet à ShopNow+ de :
- Suivre en temps réel l'activité de la plateforme
- Analyser les tendances de vente
- Détecter les problèmes de stock avant qu'ils n'affectent les clients
- Prendre des décisions basées sur les données

