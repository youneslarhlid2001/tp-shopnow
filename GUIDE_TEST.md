# Guide de Test - ShopNow+

Ce guide vous explique comment tester la plateforme étape par étape.

## Prérequis

- Python 3.7+ installé
- Navigateur web (Chrome, Firefox, Edge)
- Terminal/PowerShell

## Étape 1 : Installer les dépendances du Backend

Ouvrez un terminal dans le dossier du projet et exécutez :

```powershell
cd back
pip install -r requirements.txt
```

Cela installe Flask et flask-cors nécessaires pour l'API.

## Étape 2 : Démarrer le Backend

Toujours dans le dossier `back`, démarrez le serveur :

```powershell
python app.py
```

Vous devriez voir :
```
Démarrage du serveur Backend ShopNow+
API disponible sur http://localhost:3000
 * Running on http://0.0.0.0:3000
```

**Important** : Laissez ce terminal ouvert ! Le serveur doit rester actif.

## Étape 3 : Tester l'API Backend (optionnel mais recommandé)

Dans un **nouveau terminal**, testez que l'API fonctionne :

### Test 1 : Lister les produits
```powershell
# Avec PowerShell (Invoke-WebRequest)
Invoke-WebRequest -Uri "http://localhost:3000/api/produits" | Select-Object -ExpandProperty Content

# Ou avec curl si installé
curl http://localhost:3000/api/produits
```

Vous devriez voir une liste JSON des 5 produits.

### Test 2 : Voir un produit spécifique
```powershell
Invoke-WebRequest -Uri "http://localhost:3000/api/produits/1" | Select-Object -ExpandProperty Content
```

### Test 3 : Vérifier les événements Kafka générés

Les événements sont créés dans `kafka/events/`. Vérifiez qu'ils sont bien générés :

```powershell
# Lister les fichiers d'événements
dir kafka\events\*.jsonl

# Voir le contenu d'un fichier (exemple)
Get-Content kafka\events\produits_log.jsonl -Tail 5
```

## Étape 4 : Ouvrir le Frontend

### Option A : Ouvrir directement dans le navigateur

1. Ouvrez l'explorateur de fichiers
2. Naviguez vers le dossier `front`
3. Double-cliquez sur `index.html`

**Note** : Cette méthode peut avoir des limitations CORS. Si ça ne fonctionne pas, utilisez l'Option B.

### Option B : Utiliser un serveur local (recommandé)

Dans un **nouveau terminal** :

```powershell
cd front
python -m http.server 8000
```

Puis ouvrez votre navigateur et allez sur : **http://localhost:8000**

## Étape 5 : Tester le flux complet dans le navigateur

### Test 1 : Consulter le catalogue
1. Ouvrez http://localhost:8000 (ou le fichier index.html)
2. Vous devriez voir 5 produits affichés avec leur prix et stock
3. **Vérification** : Regardez dans `kafka/events/produits_log.jsonl` - des événements `produit_consulté` devraient être créés

### Test 2 : Voir les détails d'un produit
1. Cliquez sur un produit (ex: "Ordinateur portable")
2. Vous devriez voir la page de détail avec le stock
3. **Vérification** : Un nouvel événement `produit_consulté` devrait être ajouté

### Test 3 : Ajouter un produit au panier
1. Sur la page produit, cliquez sur "Ajouter au panier"
2. Une alerte devrait confirmer l'ajout
3. Le compteur du panier (en haut à droite) devrait s'incrémenter
4. **Vérification** : Vérifiez `kafka/events/panier_log.jsonl` - un événement `article_ajouté_au_panier` devrait être présent

### Test 4 : Voir le panier
1. Cliquez sur "Panier" dans le menu
2. Vous devriez voir le produit ajouté avec le total
3. Vous pouvez ajouter plusieurs fois le même produit

### Test 5 : Valider une commande
1. Dans le panier, cliquez sur "Valider la commande"
2. Vous devriez être redirigé vers la page de confirmation avec un numéro de commande
3. **Vérification** : 
   - Vérifiez `kafka/events/commandes_log.jsonl` - un événement `commande_validée` devrait être présent
   - Vérifiez `kafka/events/stocks_log.jsonl` - un événement `stock_mis_à_jour` devrait être présent (stock décrémenté)

### Test 6 : Vérifier que le stock a été mis à jour
1. Retournez au catalogue
2. Cliquez sur le produit que vous avez acheté
3. Le stock devrait avoir diminué de la quantité achetée

## Étape 6 : Vérifier tous les événements générés

Dans un terminal, listez tous les événements :

```powershell
# Voir tous les fichiers d'événements
Get-ChildItem kafka\events\*.jsonl

# Voir le contenu de chaque fichier
Write-Host "=== Événements PRODUITS ===" -ForegroundColor Green
Get-Content kafka\events\produits_log.jsonl

Write-Host "`n=== Événements PANIER ===" -ForegroundColor Green
Get-Content kafka\events\panier_log.jsonl

Write-Host "`n=== Événements COMMANDES ===" -ForegroundColor Green
Get-Content kafka\events\commandes_log.jsonl

Write-Host "`n=== Événements STOCKS ===" -ForegroundColor Green
Get-Content kafka\events\stocks_log.jsonl
```

## Étape 7 : Tester les endpoints API directement

Vous pouvez aussi tester l'API avec des requêtes POST :

### Créer une commande via l'API
```powershell
$body = @{
    id_client = "client_test"
    articles = @(
        @{
            id_produit = 1
            nom = "Ordinateur portable"
            prix = 899.99
            quantite = 1
        }
    )
    timestamp = (Get-Date).ToString("o")
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3000/api/commandes" `
    -Method POST `
    -ContentType "application/json" `
    -Body $body
```

### Traiter un paiement
```powershell
$body = @{
    id_commande = 1
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3000/api/paiements" `
    -Method POST `
    -ContentType "application/json" `
    -Body $body
```

## Étape 8 : Vérifier la structure HDFS

La structure HDFS est déjà créée. Vérifiez-la :

```powershell
# Voir l'arborescence
tree hdfs /F

# Ou avec PowerShell
Get-ChildItem -Path hdfs -Recurse -Directory
```

## Étape 9 : Tester les jobs Spark (si Spark est installé)

Si vous avez Spark installé sur votre machine :

```powershell
cd spark

# Ingestion Kafka -> HDFS
spark-submit jobs/ingestion_kafka_hdfs.py

# Calcul du CA journalier
spark-submit jobs/ca_journalier.py

# Top produits
spark-submit jobs/top_produits.py

# Ruptures de stock
spark-submit jobs/ruptures_stock.py
```

**Note** : Si Spark n'est pas installé, ce n'est pas grave. Les jobs sont documentés et peuvent être présentés comme du pseudo-code.

## Checklist de test complète

- [ ] Backend démarre sans erreur
- [ ] API répond sur http://localhost:3000/api/produits
- [ ] Frontend s'affiche correctement
- [ ] Catalogue affiche les 5 produits
- [ ] Page produit affiche les détails et le stock
- [ ] Ajout au panier fonctionne
- [ ] Panier affiche les articles et le total
- [ ] Validation de commande fonctionne
- [ ] Événements Kafka sont générés (fichiers .jsonl)
- [ ] Stock est décrémenté après commande
- [ ] Structure HDFS est présente

## Dépannage

### Le Front ne peut pas communiquer avec le Back
- Vérifiez que le Back est bien démarré (terminal avec `python app.py`)
- Vérifiez l'URL dans `front/app.js` : `const API_BASE_URL = 'http://localhost:3000/api';`
- Le Front utilise un fallback sur des données en dur si le Back n'est pas disponible

### Les événements Kafka ne sont pas créés
- Vérifiez que le dossier `kafka/events/` existe
- Vérifiez les logs du Back (dans le terminal où `app.py` tourne)
- Les événements sont créés dans `kafka/events/*_log.jsonl`

### Erreur CORS dans le navigateur
- Utilisez un serveur local pour le Front (Option B de l'Étape 4)
- Ou modifiez les paramètres CORS dans `back/app.py` si nécessaire

## Prochaines étapes

Une fois les tests réussis :
1. Prenez des captures d'écran pour le journal technique
2. Documentez les résultats dans `docs/journal_technique.md`
3. Personnalisez les documents selon votre profil

