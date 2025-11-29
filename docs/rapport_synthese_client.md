# Rendu 3 - Rapport de Synthèse Client ShopNow+

## Introduction

Ce document présente la plateforme e-commerce ShopNow+ à la direction de l'entreprise. Il explique de manière simple et non technique comment la plateforme fonctionne, quels sont les bénéfices pour l'entreprise, et comment chaque composant contribue à la réussite commerciale.

---

## Le flux complet : du client à l'analyse

### 1. Le client consulte le catalogue

Le client arrive sur le site web ShopNow+ et parcourt le catalogue des produits. Il peut voir les prix, les descriptions et surtout **le stock disponible** pour chaque produit. Cette information est cruciale : elle permet au client de savoir immédiatement s'il peut acheter le produit ou s'il doit attendre.

**Ce qui se passe en arrière-plan** : Chaque consultation de produit génère un événement qui est enregistré. Cela permet à ShopNow+ de savoir quels produits intéressent les clients.

### 2. Le client ajoute des articles au panier

Le client sélectionne les produits qu'il souhaite acheter et les ajoute à son panier. Il peut voir le total de sa commande avant de valider.

**Ce qui se passe en arrière-plan** : Chaque ajout au panier est enregistré. Cela permet d'analyser le comportement d'achat des clients (quels produits sont souvent ajoutés ensemble, quels produits sont abandonnés dans le panier, etc.).

### 3. Le client valide sa commande

Le client confirme sa commande. Le système vérifie automatiquement que les produits sont encore en stock et valide la commande.

**Ce qui se passe en arrière-plan** :
- Le stock est immédiatement mis à jour (décrémenté) pour éviter que deux clients achètent le dernier produit en même temps
- La commande est enregistrée dans le système
- Un événement est généré pour suivre cette commande

### 4. Le paiement est traité

Le paiement est accepté et la commande est confirmée.

**Ce qui se passe en arrière-plan** : Un événement de paiement est généré. C'est cet événement qui permet de calculer le chiffre d'affaires.

### 5. Les données sont collectées et analysées

Tous les événements (consultation, ajout au panier, commande, paiement, mise à jour de stock) sont collectés en continu dans un système appelé **Kafka**. C'est comme un journal qui enregistre tout ce qui se passe sur la plateforme.

Ces événements sont ensuite stockés de manière permanente dans **HDFS**, un système de stockage conçu pour gérer de très grandes quantités de données.

Enfin, **Spark** analyse ces données pour calculer des indicateurs business utiles :
- Le chiffre d'affaires quotidien
- Les produits les plus vendus
- Les alertes de rupture de stock

---

## Le rôle de chaque brique

### Le Front (Site Web)

**Rôle** : C'est l'interface que voient les clients. Le site web permet de :
- Consulter le catalogue des produits
- Voir les détails d'un produit (prix, description, stock)
- Gérer son panier
- Valider une commande

**Valeur pour ShopNow+** : C'est la vitrine de l'entreprise. Une interface claire et intuitive améliore l'expérience client et augmente les ventes.

### Le Back (Serveur)

**Rôle** : C'est le "cerveau" de la plateforme. Le serveur :
- Gère le catalogue des produits
- Vérifie et met à jour les stocks en temps réel
- Traite les commandes et les paiements
- Génère des événements pour chaque action importante

**Valeur pour ShopNow+** : Garantit que les stocks sont toujours à jour, que les commandes sont traitées correctement, et que les données sont collectées pour l'analyse.

### Kafka (Collecte d'événements)

**Rôle** : Kafka collecte tous les événements qui se produisent sur la plateforme en temps réel. C'est comme un journal qui enregistre :
- Chaque consultation de produit
- Chaque ajout au panier
- Chaque commande validée
- Chaque paiement
- Chaque mise à jour de stock

**Valeur pour ShopNow+** : Permet de suivre en temps réel l'activité de la plateforme et de collecter toutes les données nécessaires à l'analyse, sans ralentir le site web.

### HDFS (Stockage)

**Rôle** : HDFS stocke de manière permanente tous les événements et les résultats d'analyse. Les données sont organisées en trois zones :
- **Zone "brut"** : Tous les événements bruts, conservés pour l'historique
- **Zone "transformé"** : Données nettoyées et organisées pour l'analyse
- **Zone "historique"** : Indicateurs business calculés (CA, top produits, etc.)

**Valeur pour ShopNow+** : Permet de conserver l'historique complet de l'activité et de faire des analyses sur de longues périodes (tendances mensuelles, saisonnières, etc.).

### Spark (Analyse)

**Rôle** : Spark analyse les données stockées dans HDFS pour calculer des indicateurs business :
- **Chiffre d'affaires journalier** : Combien ShopNow+ gagne chaque jour
- **Top produits** : Quels sont les produits les plus vendus
- **Alertes de rupture de stock** : Quels produits risquent d'être en rupture

**Valeur pour ShopNow+** : Permet de prendre des décisions basées sur les données : quels produits promouvoir, quand réapprovisionner, comment optimiser le catalogue.

---

## Ce que la plateforme permet

### Suivi des ventes

La plateforme calcule automatiquement le **chiffre d'affaires journalier**. ShopNow+ peut ainsi :
- Suivre l'évolution des ventes jour après jour
- Identifier les jours de forte activité
- Comparer les performances d'une période à l'autre

**Exemple** : "Le lundi, nous avons réalisé 15 000 € de CA, contre 12 000 € la semaine dernière."

### Détection des ruptures de stock

La plateforme détecte automatiquement les produits en risque de rupture de stock :
- **Rupture** : Stock à zéro (produit indisponible)
- **Critique** : Stock inférieur à 5 unités (risque imminent)
- **Attention** : Stock inférieur à 10 unités (surveillance nécessaire)

**Exemple** : "Le produit 'Smartphone' est en alerte critique : il ne reste que 3 unités en stock."

### Produits les plus vus et achetés

La plateforme identifie :
- Les produits les plus consultés (ce qui intéresse les clients)
- Les produits les plus vendus (ce qui génère le plus de revenus)

**Exemple** : "Le 'Casque audio' est le produit le plus vendu ce mois-ci avec 150 unités."

### Analyse du comportement client

En analysant les événements (consultations, ajouts au panier, commandes), la plateforme permet de comprendre :
- Quels produits intéressent les clients
- Quels produits sont souvent abandonnés dans le panier
- Quels produits sont achetés ensemble

**Exemple** : "Les clients qui consultent 'Ordinateur portable' consultent aussi souvent 'Souris sans fil'."

---

## Mon rôle dans l'architecture

### Profil : Full Pipeline

J'ai développé l'ensemble de la plateforme ShopNow+ en couvrant toutes les briques :

1. **Front** : Interface web complète (catalogue, produit, panier, commande)
2. **Back** : API REST pour gérer produits, stocks et commandes
3. **Kafka** : Organisation des événements métier et simulation de l'envoi
4. **HDFS** : Structure de stockage organisée (brut, transformé, historique)
5. **Spark** : Jobs d'analyse pour calculer les indicateurs business

### Ma place dans l'architecture

Je suis responsable de l'**intégration complète** de toutes les briques. Mon travail consiste à :
- S'assurer que le Front communique correctement avec le Back
- Vérifier que le Back envoie bien les événements vers Kafka
- Organiser le stockage HDFS pour faciliter l'analyse
- Développer les jobs Spark qui calculent les indicateurs business
- Documenter l'architecture pour que l'équipe comprenne le système

**Valeur ajoutée** : Une vision globale de l'architecture permet de s'assurer que toutes les briques s'intègrent correctement et que le flux de données fonctionne de bout en bout.

---

## Pistes d'évolution

### 1. Dashboard temps réel

**Idée** : Créer un tableau de bord qui affiche en temps réel :
- Le nombre de commandes en cours
- Le chiffre d'affaires de la journée
- Les produits les plus consultés dans l'heure
- Les alertes de stock critiques

**Bénéfice** : Permet à la direction de suivre l'activité en direct et de réagir rapidement aux événements.

**Implémentation** : Utiliser Spark Streaming pour traiter les événements Kafka en temps réel et alimenter un dashboard web.

### 2. Système de recommandation de produits

**Idée** : Proposer automatiquement des produits aux clients en fonction de :
- Leurs consultations précédentes
- Les produits achetés ensemble par d'autres clients
- Les tendances du moment

**Bénéfice** : Augmente les ventes en suggérant des produits pertinents aux clients.

**Implémentation** : Analyser les données historiques avec Spark pour identifier les associations de produits et les tendances, puis intégrer ces recommandations dans le Front.

### 3. Alertes automatiques de stocks faibles

**Idée** : Envoyer automatiquement des alertes (email, SMS) aux responsables lorsqu'un produit est en risque de rupture.

**Bénéfice** : Permet de réapprovisionner à temps et d'éviter les ruptures de stock qui font perdre des ventes.

**Implémentation** : Utiliser le job Spark "ruptures_stock" pour générer des alertes et les envoyer via un système de notifications.

### 4. Analyse prédictive des ventes

**Idée** : Prédire les ventes futures en analysant les tendances historiques (saisonnalité, jours de la semaine, etc.).

**Bénéfice** : Permet d'anticiper les besoins en stock et d'optimiser les commandes aux fournisseurs.

**Implémentation** : Utiliser des algorithmes de machine learning avec Spark pour analyser les données historiques et prédire les ventes.

---

## Conclusion

La plateforme ShopNow+ est une solution complète qui permet de :
- **Vendre en ligne** avec une interface claire et intuitive
- **Gérer les stocks** en temps réel pour éviter les ruptures
- **Analyser les ventes** pour prendre des décisions basées sur les données
- **Évoluer** facilement grâce à une architecture modulaire

Chaque brique (Front, Back, Kafka, HDFS, Spark) joue un rôle précis et complémentaire pour créer une plateforme e-commerce performante et évolutive.

La plateforme est prête à être déployée et peut évoluer selon les besoins de ShopNow+ grâce aux pistes d'évolution proposées.

