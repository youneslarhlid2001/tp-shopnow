// Page d'accueil - Chargement des statistiques

// Charger les statistiques depuis localStorage
function loadStats() {
    // Produits en dur
    const PRODUCTS_DATA = [
        { id: 1, nom: 'Ordinateur portable', prix: 899.99, stock: 15, description: 'Ordinateur portable haute performance' },
        { id: 2, nom: 'Smartphone', prix: 599.99, stock: 8, description: 'Smartphone dernière génération' },
        { id: 3, nom: 'Casque audio', prix: 129.99, stock: 25, description: 'Casque audio sans fil' },
        { id: 4, nom: 'Tablette', prix: 399.99, stock: 12, description: 'Tablette 10 pouces' },
        { id: 5, nom: 'Souris sans fil', prix: 29.99, stock: 50, description: 'Souris ergonomique sans fil' }
    ];
    
    document.getElementById('total-products').textContent = PRODUCTS_DATA.length;

    // Charger les commandes depuis localStorage
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    document.getElementById('total-orders').textContent = orders.length;

    // Calculer le CA total
    const totalRevenue = orders.reduce((sum, order) => {
        if (order.articles && Array.isArray(order.articles)) {
            return sum + order.articles.reduce((articleSum, article) => articleSum + (article.prix * article.quantite), 0);
        }
        return sum;
    }, 0);
    document.getElementById('total-revenue').textContent = totalRevenue.toFixed(2);
}

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    loadStats();
});

