# Navigation - ShopNow+

## Pages disponibles

### 1. **Accueil** (`home.html`)
- Page d'accueil avec hero section
- Présentation des fonctionnalités
- Statistiques en temps réel (produits, commandes, CA)
- Liens vers le catalogue et le dashboard

### 2. **Catalogue** (`index.html`)
- Liste de tous les produits
- Affichage des prix et stocks
- Navigation vers les détails produits

### 3. **Détails Produit** (`produit.html`)
- Informations complètes d'un produit
- Affichage du stock
- Bouton d'ajout au panier

### 4. **Panier** (`panier.html`)
- Liste des articles dans le panier
- Calcul du total
- Validation de commande

### 5. **Confirmation** (`commande.html`)
- Confirmation de commande
- Détails de la commande validée

### 6. **Dashboard Analytics** (`dashboard.html`)
- **Statistiques en temps réel** :
  - Nombre d'événements Kafka
  - Chiffre d'affaires total
  - Nombre de commandes
  - Alertes de stock
  
- **Graphiques** :
  - Événements par type (Kafka)
  - Top produits (Spark Analysis)
  
- **Tableaux** :
  - Derniers événements Kafka
  - Alertes de stock (Spark Analysis)
  
- **Architecture Big Data** :
  - Visualisation du flux : Frontend → Backend → Kafka → HDFS → Spark

### 7. **À propos** (`about.html`)
- Présentation de ShopNow+
- Mission et valeurs
- Technologies utilisées (Kafka, HDFS, Spark)

### 8. **Contact** (`contact.html`)
- Informations de contact
- Formulaire de contact

## Navigation

Toutes les pages ont un header avec navigation complète :
- Accueil
- Catalogue
- Panier (avec compteur)
- Analyses (Dashboard)
- À propos

## Fonctionnalités Big Data

Le dashboard (`dashboard.html`) affiche :
- Les événements collectés par Kafka
- Les analyses calculées par Spark
- Les données stockées dans HDFS
- Le flux complet de l'architecture

## Pour tester

1. Ouvrez `home.html` dans votre navigateur
2. Naviguez entre les pages via le menu
3. Consultez le dashboard pour voir les analyses
4. Testez le flux complet : Accueil → Catalogue → Produit → Panier → Commande

