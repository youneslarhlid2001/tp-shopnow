// Application Frontend ShopNow+
// Gère l'affichage du catalogue, du panier et les interactions avec le Back

// Données en dur pour les produits (en attendant le Back)
const PRODUCTS_DATA = [
    { id: 1, nom: 'Ordinateur portable', prix: 899.99, stock: 15, description: 'Ordinateur portable haute performance' },
    { id: 2, nom: 'Smartphone', prix: 599.99, stock: 8, description: 'Smartphone dernière génération' },
    { id: 3, nom: 'Casque audio', prix: 129.99, stock: 25, description: 'Casque audio sans fil' },
    { id: 4, nom: 'Tablette', prix: 399.99, stock: 12, description: 'Tablette 10 pouces' },
    { id: 5, nom: 'Souris sans fil', prix: 29.99, stock: 50, description: 'Souris ergonomique sans fil' }
];

// Initialisation : charger le panier depuis le localStorage
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Fonction pour mettre à jour le compteur du panier
function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantite, 0);
    const cartCountElements = document.querySelectorAll('#cart-count');
    cartCountElements.forEach(el => {
        if (el) el.textContent = count;
    });
}

// Charger le catalogue des produits
function loadProducts() {
    const productsList = document.getElementById('products-list');
    if (!productsList) return;
    
    // Utiliser les données en dur
    displayProducts(PRODUCTS_DATA);
}

// Afficher les produits dans le catalogue
function displayProducts(products) {
    const productsList = document.getElementById('products-list');
    if (!productsList) return;

    productsList.innerHTML = '';
    products.forEach((product, index) => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.style.animationDelay = `${index * 0.1}s`;
        productCard.onclick = () => window.location.href = `produit.html?id=${product.id}`;
        
        const stockClass = product.stock < 10 ? 'stock-low' : 'stock-ok';
        const stockText = product.stock < 10 ? `Stock faible (${product.stock})` : `En stock (${product.stock})`;
        
        // Icônes SVG selon le type de produit
        const icons = {
            1: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="4" width="20" height="16" rx="2" stroke="currentColor" stroke-width="2"/><path d="M2 8H22" stroke="currentColor" stroke-width="2"/><path d="M6 12H8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
            2: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="5" y="2" width="14" height="20" rx="2" stroke="currentColor" stroke-width="2"/><path d="M12 18H12.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
            3: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 14C3 9.02944 7.02944 5 12 5C16.9706 5 21 9.02944 21 14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12 5V2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 12C6 10.3431 7.34315 9 9 9H15C16.6569 9 18 10.3431 18 12V19C18 20.6569 16.6569 22 15 22H9C7.34315 22 6 20.6569 6 19V12Z" stroke="currentColor" stroke-width="2"/></svg>`,
            4: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="4" y="2" width="16" height="20" rx="2" stroke="currentColor" stroke-width="2"/><path d="M4 7H20" stroke="currentColor" stroke-width="2"/><path d="M10 12H14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
            5: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 13L4 9L8 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 9H16C18.2091 9 20 10.7909 20 13V20C20 22.2091 18.2091 24 16 24H4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
        };
        const icon = icons[product.id] || `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" stroke-width="2"/><path d="M3 9H21" stroke="currentColor" stroke-width="2"/></svg>`;
        
        productCard.innerHTML = `
            <div class="product-image">
                <div class="product-icon-wrapper">${icon}</div>
            </div>
            <div class="product-content">
                <h3>${product.nom}</h3>
                <div class="price">${product.prix.toFixed(2)} €</div>
                <div class="stock ${stockClass}">${stockText}</div>
            </div>
        `;
        productsList.appendChild(productCard);
    });
}

// Charger les détails d'un produit
function loadProductDetails(productId) {
    const productDetails = document.getElementById('product-details');
    const stockInfo = document.getElementById('stock-info');
    const addToCartBtn = document.getElementById('add-to-cart-btn');
    
    if (!productDetails) return;

    const product = PRODUCTS_DATA.find(p => p.id === parseInt(productId));
    if (product) {
        const icons = {
            1: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="4" width="20" height="16" rx="2" stroke="currentColor" stroke-width="2"/><path d="M2 8H22" stroke="currentColor" stroke-width="2"/><path d="M6 12H8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
            2: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="5" y="2" width="14" height="20" rx="2" stroke="currentColor" stroke-width="2"/><path d="M12 18H12.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
            3: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 14C3 9.02944 7.02944 5 12 5C16.9706 5 21 9.02944 21 14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12 5V2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 12C6 10.3431 7.34315 9 9 9H15C16.6569 9 18 10.3431 18 12V19C18 20.6569 16.6569 22 15 22H9C7.34315 22 6 20.6569 6 19V12Z" stroke="currentColor" stroke-width="2"/></svg>`,
            4: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="4" y="2" width="16" height="20" rx="2" stroke="currentColor" stroke-width="2"/><path d="M4 7H20" stroke="currentColor" stroke-width="2"/><path d="M10 12H14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
            5: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 13L4 9L8 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 9H16C18.2091 9 20 10.7909 20 13V20C20 22.2091 18.2091 24 16 24H4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
        };
        const icon = icons[product.id] || `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" stroke-width="2"/><path d="M3 9H21" stroke="currentColor" stroke-width="2"/></svg>`;
        
        productDetails.innerHTML = `
            <div class="product-image-large">
                <div class="product-icon-large-wrapper">${icon}</div>
            </div>
            <div>
                <h2>${product.nom}</h2>
                <p class="product-description">${product.description}</p>
                <div class="price">${product.prix.toFixed(2)} €</div>
            </div>
        `;
        const stockClass = product.stock < 10 ? 'stock-low' : 'stock-ok';
        stockInfo.innerHTML = `
            <strong>Stock disponible :</strong> <span class="${stockClass}">${product.stock} unités</span>
        `;
        
        if (product.stock === 0) {
            addToCartBtn.disabled = true;
            addToCartBtn.textContent = 'Rupture de stock';
        }
    }
}

// Ajouter un produit au panier
function addToCart() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'));
    
    if (!productId) return;

    const product = PRODUCTS_DATA.find(p => p.id === productId);
    if (product && product.stock > 0) {
        const existingItem = cart.find(item => item.id_produit === productId);
        if (existingItem) {
            existingItem.quantite += 1;
        } else {
            cart.push({
                id_produit: productId,
                nom: product.nom,
                prix: product.prix,
                quantite: 1
            });
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        showNotification('Produit ajouté au panier', 'success');
        
        // Créer et stocker l'événement "article_ajouté_au_panier"
        const events = JSON.parse(localStorage.getItem('kafka_events')) || [];
        events.push({
            type: 'article_ajouté_au_panier',
            id_client: getClientId(),
            id_produit: productId,
            nom_produit: product.nom,
            quantite: existingItem ? existingItem.quantite : 1,
            prix: product.prix,
            topic: 'panier',
            timestamp: new Date().toISOString()
        });
        localStorage.setItem('kafka_events', JSON.stringify(events));
    } else {
        alert('Produit en rupture de stock');
    }
}

// Charger le panier
function loadCart() {
    const cartItems = document.getElementById('cart-items');
    const totalPrice = document.getElementById('total-price');
    
    if (!cartItems) return;

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M3 3H5L5.4 5M7 13H17L21 5H5.4M7 13L5.4 5M7 13L4.7 15.3C4.3 15.7 4.6 16.5 5.1 16.5H17M17 13V19C17 19.5304 16.7893 20.0391 16.4142 20.4142C16.0391 20.7893 15.5304 21 15 21H9C8.46957 21 7.96086 20.7893 7.58579 20.4142C7.21071 20.0391 7 19.5304 7 19V13" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </div>
                <p>Votre panier est vide.</p>
                <p style="margin-top: 1rem;"><a href="index.html">Continuer vos achats</a></p>
            </div>
        `;
        if (totalPrice) totalPrice.textContent = '0.00';
        return;
    }

    cartItems.innerHTML = '';
    let total = 0;
    
    cart.forEach((item, index) => {
        const itemTotal = item.prix * item.quantite;
        total += itemTotal;
        
        const icons = {
            1: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="4" width="20" height="16" rx="2" stroke="currentColor" stroke-width="2"/><path d="M2 8H22" stroke="currentColor" stroke-width="2"/><path d="M6 12H8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
            2: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="5" y="2" width="14" height="20" rx="2" stroke="currentColor" stroke-width="2"/><path d="M12 18H12.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
            3: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 14C3 9.02944 7.02944 5 12 5C16.9706 5 21 9.02944 21 14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12 5V2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 12C6 10.3431 7.34315 9 9 9H15C16.6569 9 18 10.3431 18 12V19C18 20.6569 16.6569 22 15 22H9C7.34315 22 6 20.6569 6 19V12Z" stroke="currentColor" stroke-width="2"/></svg>`,
            4: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="4" y="2" width="16" height="20" rx="2" stroke="currentColor" stroke-width="2"/><path d="M4 7H20" stroke="currentColor" stroke-width="2"/><path d="M10 12H14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
            5: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 13L4 9L8 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 9H16C18.2091 9 20 10.7909 20 13V20C20 22.2091 18.2091 24 16 24H4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
        };
        const icon = icons[item.id_produit] || `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" stroke-width="2"/><path d="M3 9H21" stroke="currentColor" stroke-width="2"/></svg>`;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-icon-wrapper">
                ${icon}
            </div>
            <div class="cart-item-info">
                <h3>${item.nom}</h3>
                <p>${item.prix.toFixed(2)} € × ${item.quantite}</p>
            </div>
            <div class="cart-item-actions">
                <span class="item-price">${itemTotal.toFixed(2)} €</span>
                <button class="remove-item-btn" onclick="removeFromCart(${index})">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M3 6H5H21M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6H19Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    Retirer
                </button>
            </div>
        `;
        cartItems.appendChild(cartItem);
    });
    
    if (totalPrice) totalPrice.textContent = total.toFixed(2);
    updateCartCount();
}

// Retirer un article du panier
function removeFromCart(index) {
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    loadCart();
}

// Valider la commande
function validateOrder() {
    if (cart.length === 0) {
        alert('Votre panier est vide');
        return;
    }

    // Créer une commande locale
    const orderId = 'CMD_' + Date.now();
    const total = cart.reduce((sum, item) => sum + (item.prix * item.quantite), 0);
    const order = {
        id: orderId,
        id_client: getClientId(),
        articles: cart,
        total: total,
        timestamp: new Date().toISOString()
    };
    
    // Sauvegarder la commande dans localStorage
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));
    
    // Créer et stocker les événements Kafka dans localStorage
    const events = JSON.parse(localStorage.getItem('kafka_events')) || [];
    
    // Événement 1: commande_validée
    events.push({
        type: 'commande_validée',
        id_commande: orderId,
        id_client: order.id_client,
        articles: cart,
        total: total,
        topic: 'commandes',
        timestamp: new Date().toISOString()
    });
    
    // Événement 2: stock_mis_à_jour pour chaque article
    cart.forEach(article => {
        events.push({
            type: 'stock_mis_à_jour',
            id_produit: article.id_produit,
            nom_produit: article.nom,
            quantite: article.quantite,
            topic: 'stocks',
            timestamp: new Date().toISOString()
        });
    });
    
    // Événement 3: paiement_accepté
    events.push({
        type: 'paiement_accepté',
        id_commande: orderId,
        montant: total,
        topic: 'paiements',
        timestamp: new Date().toISOString()
    });
    
    localStorage.setItem('kafka_events', JSON.stringify(events));
    
    // Vider le panier
    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    
    // Rediriger vers la page de confirmation
    window.location.href = `commande.html?id=${orderId}`;
}

// Charger les détails d'une commande
function loadOrderDetails(orderId) {
    const orderConfirmation = document.getElementById('order-confirmation');
    if (!orderConfirmation) return;

    // Charger depuis localStorage
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const order = orders.find(o => o.id === orderId);
    
    if (order) {
        const total = order.articles.reduce((sum, item) => sum + (item.prix * item.quantite), 0);
        
        orderConfirmation.innerHTML = `
            <div class="success-icon">✓</div>
            <h3>Commande #${order.id}</h3>
            <div class="order-info">
                <p><strong>Date :</strong> ${new Date(order.timestamp).toLocaleString('fr-FR')}</p>
                <p><strong>Total :</strong> <span style="font-size: 1.5rem; color: var(--success); font-weight: 700;">${total.toFixed(2)} €</span></p>
            </div>
            <p>Votre commande a été validée et sera traitée sous peu.</p>
            <p style="font-size: 0.95rem; color: var(--text-secondary); margin-top: 1rem;">Vous recevrez un email de confirmation dans quelques instants.</p>
        `;
    } else {
        orderConfirmation.innerHTML = '<p class="error">Commande introuvable.</p>';
    }
}

// Obtenir un ID client (simulation - en production, ce serait géré par l'authentification)
function getClientId() {
    let clientId = localStorage.getItem('client_id');
    if (!clientId) {
        clientId = 'client_' + Date.now();
        localStorage.setItem('client_id', clientId);
    }
    return clientId;
}

// Fonction pour afficher des notifications stylisées
function showNotification(message, type = 'success') {
    // Supprimer les notifications existantes
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'};
        color: white;
        border-radius: 12px;
        box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3);
        z-index: 10000;
        font-weight: 600;
        animation: slideInRight 0.3s ease-out;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Ajouter les animations CSS pour les notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialisation au chargement de la page
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    if (document.getElementById('products-list')) {
        loadProducts();
    }
});

