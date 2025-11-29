# Script de test pour l'API ShopNow+
# Utilisation: .\test_api.ps1

Write-Host "=== Test de l'API ShopNow+ ===" -ForegroundColor Cyan
Write-Host ""

# Test 1: Lister les produits
Write-Host "Test 1: Liste des produits" -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/api/produits" -UseBasicParsing
    $produits = $response.Content | ConvertFrom-Json
    Write-Host "✓ Succès: $($produits.Count) produits trouvés" -ForegroundColor Green
    $produits | ForEach-Object { Write-Host "  - $($_.nom): $($_.prix)€ (Stock: $($_.stock))" }
} catch {
    Write-Host "✗ Erreur: Le backend n'est pas démarré ou inaccessible" -ForegroundColor Red
    Write-Host "  Assurez-vous d'avoir lancé: python back/app.py" -ForegroundColor Yellow
    exit 1
}

Write-Host ""

# Test 2: Détails d'un produit
Write-Host "Test 2: Détails du produit ID 1" -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/api/produits/1" -UseBasicParsing
    $produit = $response.Content | ConvertFrom-Json
    Write-Host "✓ Succès: $($produit.nom) - $($produit.prix)€" -ForegroundColor Green
} catch {
    Write-Host "✗ Erreur lors de la récupération du produit" -ForegroundColor Red
}

Write-Host ""

# Test 3: Vérifier les événements Kafka
Write-Host "Test 3: Vérification des événements Kafka" -ForegroundColor Yellow
$eventsDir = "kafka\events"
if (Test-Path $eventsDir) {
    $eventFiles = Get-ChildItem "$eventsDir\*.jsonl" -ErrorAction SilentlyContinue
    if ($eventFiles) {
        Write-Host "✓ Succès: $($eventFiles.Count) fichiers d'événements trouvés" -ForegroundColor Green
        $eventFiles | ForEach-Object { 
            $lineCount = (Get-Content $_.FullName | Measure-Object -Line).Lines
            Write-Host "  - $($_.Name): $lineCount événements" 
        }
    } else {
        Write-Host "⚠ Aucun événement généré pour le moment" -ForegroundColor Yellow
        Write-Host "  Les événements seront créés lors de l'utilisation du Front" -ForegroundColor Yellow
    }
} else {
    Write-Host "⚠ Le dossier kafka/events n'existe pas encore" -ForegroundColor Yellow
}

Write-Host ""

# Test 4: Créer une commande de test
Write-Host "Test 4: Création d'une commande de test" -ForegroundColor Yellow
$commandeBody = @{
    id_client = "client_test_script"
    articles = @(
        @{
            id_produit = 3
            nom = "Casque audio"
            prix = 129.99
            quantite = 1
        }
    )
    timestamp = (Get-Date).ToString("o")
} | ConvertTo-Json

try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/api/commandes" `
        -Method POST `
        -ContentType "application/json" `
        -Body $commandeBody `
        -UseBasicParsing
    $commande = $response.Content | ConvertFrom-Json
    Write-Host "✓ Succès: Commande #$($commande.id) créée - Total: $($commande.total)€" -ForegroundColor Green
    
    # Vérifier que le stock a été mis à jour
    $response = Invoke-WebRequest -Uri "http://localhost:3000/api/produits/3" -UseBasicParsing
    $produit = $response.Content | ConvertFrom-Json
    Write-Host "  Stock mis à jour: $($produit.stock) unités restantes" -ForegroundColor Cyan
} catch {
    Write-Host "✗ Erreur lors de la création de la commande" -ForegroundColor Red
    Write-Host "  $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "=== Tests terminés ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "Pour tester le Frontend:" -ForegroundColor Yellow
Write-Host "  1. Ouvrez front/index.html dans votre navigateur" -ForegroundColor White
Write-Host "  2. Ou utilisez: cd front && python -m http.server 8000" -ForegroundColor White

