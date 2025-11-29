// Dashboard Analytics - Visualisation des données Kafka, HDFS, Spark


// Variables globales pour les graphiques
let eventsChart = null;
let productsChart = null;
let isInitialized = false;

// Charger les données d'analyse
function loadDashboardData() {
    try {
        console.log('Chargement des données du dashboard...');
        
        // Afficher un indicateur de chargement
        showLoadingIndicator();
        
        // Charger les commandes depuis localStorage
        const orders = JSON.parse(localStorage.getItem('orders')) || [];
        
        // Calculer le chiffre d'affaires total
        const totalRevenue = orders.reduce((sum, order) => {
            if (order.articles && Array.isArray(order.articles)) {
                return sum + order.articles.reduce((articleSum, article) => {
                    return articleSum + (article.prix * article.quantite);
                }, 0);
            }
            return sum;
        }, 0);
        
        // Compter le nombre de commandes
        const totalOrders = orders.length;
        
        // Compter les événements depuis localStorage
        const eventsList = JSON.parse(localStorage.getItem('kafka_events')) || [];
        const totalEvents = eventsList.length;
        
        // Charger les alertes de stock (cette fonction met à jour stock-alerts)
        const alerts = loadStockAlerts();
        const stockAlertsCount = alerts.length;
        
        // Créer l'objet stats avec les vraies valeurs
        const stats = {
            total_events: totalEvents,
            total_revenue: totalRevenue,
            total_orders: totalOrders,
            stock_alerts: stockAlertsCount
        };
        
        // Mettre à jour les stats cards
        updateStatCard('total-events', stats.total_events || 0);
        updateStatCard('total-revenue-dash', (stats.total_revenue || 0).toFixed(2) + ' €');
        updateStatCard('total-orders-dash', stats.total_orders || 0);
        updateStatCard('stock-alerts', stats.stock_alerts || 0);
        
        // Charger les événements Kafka pour le tableau et les graphiques
        const events = loadKafkaEvents();
        
        // Mettre à jour les graphiques
        updateCharts(events, stats);
        
        // Masquer l'indicateur de chargement
        hideLoadingIndicator();
        
    } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
        hideLoadingIndicator();
        // Ne pas afficher d'erreur, juste utiliser les données par défaut
        loadFallbackData();
    }
}

// Charger des données de fallback si l'API n'est pas disponible
function loadFallbackData() {
    console.log('Chargement des données de fallback...');
    
    // Stats par défaut
    updateStatCard('total-events', 0);
    updateStatCard('total-revenue-dash', '0.00 €');
    updateStatCard('total-orders-dash', 0);
    updateStatCard('stock-alerts', 0);
    
    // Graphiques avec données vides
    const emptyEvents = {};
    updateEventsChart(emptyEvents);
    updateProductsChart();
    
    // Tableaux vides
    const tbody = document.getElementById('events-tbody');
    if (tbody) {
        tbody.innerHTML = '<tr><td colspan="3" style="text-align: center; color: var(--text-secondary);">Aucun événement pour le moment. Créez des commandes pour voir les données.</td></tr>';
    }
    
    const stockTbody = document.getElementById('stock-alerts-tbody');
    if (stockTbody) {
        stockTbody.innerHTML = '<tr><td colspan="3" style="text-align: center; color: var(--text-secondary);">Aucune alerte de stock</td></tr>';
    }
}

// Fonction pour mettre à jour une stat card avec animation
function updateStatCard(id, value) {
    const element = document.getElementById(id);
    if (element) {
        // Animation de mise à jour
        element.style.transform = 'scale(1.1)';
        element.style.transition = 'transform 0.2s';
        element.textContent = value;
        setTimeout(() => {
            element.style.transform = 'scale(1)';
        }, 200);
    }
}

// Charger les événements Kafka
function loadKafkaEvents() {
    // Charger depuis localStorage
    const eventsList = JSON.parse(localStorage.getItem('kafka_events')) || [];
    
    // Compter par type (pour les graphiques)
    const events = {};
    eventsList.forEach(event => {
        const type = event.type || 'unknown';
        events[type] = (events[type] || 0) + 1;
    });
    
    // Mettre à jour le compteur d'événements
    updateStatCard('total-events', eventsList.length);
    
    // Remplir le tableau des événements (10 derniers, triés par timestamp décroissant)
    const tbody = document.getElementById('events-tbody');
    if (tbody) {
        tbody.innerHTML = '';
        
        if (eventsList.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3" style="text-align: center; color: var(--text-secondary); padding: 2rem;">Aucun événement pour le moment.<br><small>Créez des commandes depuis le catalogue pour générer des événements Kafka.</small></td></tr>';
        } else {
            // Trier par timestamp décroissant et prendre les 10 derniers
            const sortedEvents = [...eventsList].sort((a, b) => {
                const timeA = new Date(a.timestamp || 0).getTime();
                const timeB = new Date(b.timestamp || 0).getTime();
                return timeB - timeA;
            }).slice(0, 10);
            
            sortedEvents.forEach(event => {
                const row = document.createElement('tr');
                const eventType = event.type || 'unknown';
                const topic = event.topic || 'N/A';
                const timestamp = event.timestamp ? new Date(event.timestamp).toLocaleString('fr-FR') : 'N/A';
                
                row.innerHTML = `
                    <td>${eventType}</td>
                    <td>${topic}</td>
                    <td>${timestamp}</td>
                `;
                tbody.appendChild(row);
            });
        }
    }
    
    return events;
}

// Charger les alertes de stock
function loadStockAlerts() {
    // Utiliser les données en dur depuis app.js
    const PRODUCTS_DATA = [
        { id: 1, nom: 'Ordinateur portable', prix: 899.99, stock: 15, description: 'Ordinateur portable haute performance' },
        { id: 2, nom: 'Smartphone', prix: 599.99, stock: 8, description: 'Smartphone dernière génération' },
        { id: 3, nom: 'Casque audio', prix: 129.99, stock: 25, description: 'Casque audio sans fil' },
        { id: 4, nom: 'Tablette', prix: 399.99, stock: 12, description: 'Tablette 10 pouces' },
        { id: 5, nom: 'Souris sans fil', prix: 29.99, stock: 50, description: 'Souris ergonomique sans fil' }
    ];
    
    const alerts = PRODUCTS_DATA.filter(p => p.stock < 10);
    updateStatCard('stock-alerts', alerts.length);
    
    // Remplir le tableau des alertes
    const tbody = document.getElementById('stock-alerts-tbody');
    if (tbody) {
        tbody.innerHTML = '';
        
        if (alerts.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3" style="text-align: center; color: var(--text-secondary); padding: 2rem;">Aucune alerte de stock.<br><small>Tous les produits ont un stock suffisant.</small></td></tr>';
        } else {
            alerts.forEach(product => {
                const level = product.stock === 0 ? 'RUPTURE' : product.stock < 5 ? 'CRITIQUE' : 'ATTENTION';
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${product.nom}</td>
                    <td>${product.stock}</td>
                    <td><span style="padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.75rem; font-weight: 600; ${level === 'RUPTURE' ? 'background: #fee2e2; color: #dc2626;' : level === 'CRITIQUE' ? 'background: #fef3c7; color: #d97706;' : 'background: #dbeafe; color: #2563eb;'}">${level}</span></td>
                `;
                tbody.appendChild(row);
            });
        }
    }
    
    return alerts;
}

// Mettre à jour les graphiques
function updateCharts(events, stats) {
    // Mettre à jour le graphique des événements Kafka
    updateEventsChart(events);
    
    // Mettre à jour le graphique des produits
    updateProductsChart();
}

// Mettre à jour le graphique des événements
function updateEventsChart(events) {
    const eventsCtx = document.getElementById('eventsChart');
    if (!eventsCtx) {
        console.warn('Canvas eventsChart non trouvé');
        return;
    }
    
    const labels = Object.keys(events).length > 0 ? Object.keys(events) : ['Aucun événement'];
    const data = Object.keys(events).length > 0 ? Object.values(events) : [1];
    
    if (eventsChart) {
        // Mettre à jour les données existantes
        eventsChart.data.labels = labels;
        eventsChart.data.datasets[0].data = data;
        eventsChart.update('none'); // Animation désactivée pour mise à jour rapide
    } else {
        // Créer le graphique pour la première fois
        try {
            eventsChart = new Chart(eventsCtx, {
                type: 'doughnut',
                data: {
                    labels: labels,
                    datasets: [{
                        data: data,
                        backgroundColor: [
                            '#6366f1',
                            '#3b82f6',
                            '#10b981',
                            '#f59e0b',
                            '#ef4444',
                            '#6b7280'
                        ],
                        borderColor: [
                            '#4f46e5',
                            '#2563eb',
                            '#059669',
                            '#d97706',
                            '#dc2626',
                            '#4b5563'
                        ],
                        borderWidth: 2,
                        hoverOffset: 8
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                padding: 15,
                                font: {
                                    size: 12,
                                    weight: '600',
                                    family: "'Inter', sans-serif"
                                },
                                usePointStyle: true,
                                pointStyle: 'circle'
                            }
                        },
                        tooltip: {
                            backgroundColor: 'rgba(0, 0, 0, 0.8)',
                            padding: 12,
                            titleFont: {
                                size: 14,
                                weight: '600'
                            },
                            bodyFont: {
                                size: 13
                            },
                            borderColor: 'rgba(99, 102, 241, 0.5)',
                            borderWidth: 1,
                            cornerRadius: 8,
                            displayColors: true
                        }
                    },
                    animation: {
                        animateRotate: true,
                        animateScale: true,
                        duration: 1000,
                        easing: 'easeOutQuart'
                    },
                    cutout: '60%'
                }
            });
        } catch (error) {
            console.error('Erreur création graphique événements:', error);
        }
    }
}

// Mettre à jour le graphique des produits
function updateProductsChart() {
    const productsCtx = document.getElementById('productsChart');
    if (!productsCtx) {
        console.warn('Canvas productsChart non trouvé');
        return;
    }
    
    // Utiliser les données en dur
    const PRODUCTS_DATA = [
        { id: 1, nom: 'Ordinateur portable', prix: 899.99, stock: 15, description: 'Ordinateur portable haute performance' },
        { id: 2, nom: 'Smartphone', prix: 599.99, stock: 8, description: 'Smartphone dernière génération' },
        { id: 3, nom: 'Casque audio', prix: 129.99, stock: 25, description: 'Casque audio sans fil' },
        { id: 4, nom: 'Tablette', prix: 399.99, stock: 12, description: 'Tablette 10 pouces' },
        { id: 5, nom: 'Souris sans fil', prix: 29.99, stock: 50, description: 'Souris ergonomique sans fil' }
    ];
    
    // Charger les commandes depuis localStorage
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    
    // Compter les ventes par produit
    const productSales = {};
    PRODUCTS_DATA.forEach(p => productSales[p.id] = { name: p.nom, sales: 0 });
    
    orders.forEach(order => {
        if (order.articles && Array.isArray(order.articles)) {
            order.articles.forEach(article => {
                if (productSales[article.id_produit]) {
                    productSales[article.id_produit].sales += article.quantite || 0;
                }
            });
        }
    });
    
    const salesArray = Object.values(productSales)
        .sort((a, b) => b.sales - a.sales)
        .slice(0, 5);
    
    const labels = salesArray.length > 0 ? salesArray.map(p => p.name) : PRODUCTS_DATA.slice(0, 5).map(p => p.nom);
    const data = salesArray.length > 0 ? salesArray.map(p => p.sales) : [0, 0, 0, 0, 0];
    
    updateProductsChartData(labels, data);
}

// Mettre à jour les données du graphique produits
function updateProductsChartData(labels, data) {
    const productsCtx = document.getElementById('productsChart');
    if (!productsCtx) return;
    
    if (productsChart) {
        productsChart.data.labels = labels;
        productsChart.data.datasets[0].data = data;
        productsChart.update('none');
    } else {
        try {
            productsChart = new Chart(productsCtx, {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Ventes',
                        data: data,
                        backgroundColor: [
                            '#6366f1',
                            '#3b82f6',
                            '#10b981',
                            '#f59e0b',
                            '#ef4444'
                        ],
                        borderColor: [
                            '#4f46e5',
                            '#2563eb',
                            '#059669',
                            '#d97706',
                            '#dc2626'
                        ],
                        borderWidth: 2,
                        borderRadius: 8,
                        borderSkipped: false
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: {
                            display: false
                        },
                        tooltip: {
                            backgroundColor: 'rgba(0, 0, 0, 0.8)',
                            padding: 12,
                            titleFont: {
                                size: 14,
                                weight: '600'
                            },
                            bodyFont: {
                                size: 13
                            },
                            borderColor: 'rgba(99, 102, 241, 0.5)',
                            borderWidth: 1,
                            cornerRadius: 8,
                            displayColors: true,
                            callbacks: {
                                label: function(context) {
                                    return 'Ventes: ' + context.parsed.y;
                                }
                            }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            grid: {
                                color: 'rgba(0, 0, 0, 0.05)',
                                drawBorder: false
                            },
                            ticks: {
                                font: {
                                    size: 11,
                                    weight: '600'
                                },
                                color: 'var(--text-secondary)'
                            }
                        },
                        x: {
                            grid: {
                                display: false
                            },
                            ticks: {
                                font: {
                                    size: 11,
                                    weight: '600'
                                },
                                color: 'var(--text-primary)'
                            }
                        }
                    },
                    animation: {
                        duration: 1000,
                        easing: 'easeOutQuart'
                    }
                }
            });
        } catch (error) {
            console.error('Erreur création graphique produits:', error);
        }
    }
}

// Indicateur de chargement
function showLoadingIndicator() {
    let indicator = document.getElementById('loading-indicator');
    if (!indicator) {
        indicator = document.createElement('div');
        indicator.id = 'loading-indicator';
        indicator.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: var(--primary);
            color: white;
            padding: 0.75rem 1.5rem;
            border-radius: 8px;
            box-shadow: var(--shadow-lg);
            z-index: 10000;
            font-size: 0.875rem;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        `;
        indicator.innerHTML = '<span class="loading"></span> Mise à jour...';
        document.body.appendChild(indicator);
    }
    indicator.style.display = 'flex';
}

function hideLoadingIndicator() {
    const indicator = document.getElementById('loading-indicator');
    if (indicator) {
        indicator.style.display = 'none';
    }
}

// Afficher une erreur
function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: var(--danger);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: var(--shadow-lg);
        z-index: 10000;
        max-width: 300px;
    `;
    errorDiv.textContent = message;
    document.body.appendChild(errorDiv);
    
    setTimeout(() => {
        errorDiv.remove();
    }, 5000);
}

// Actualiser les données toutes les 5 secondes (plus fréquent)
let refreshInterval = setInterval(() => {
    loadDashboardData();
}, 5000);

// Bouton de rafraîchissement manuel
function addRefreshButton() {
    const dashboardSection = document.querySelector('.dashboard-section');
    if (dashboardSection) {
        const refreshBtn = document.createElement('button');
        refreshBtn.textContent = '🔄 Actualiser';
        refreshBtn.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            background: var(--primary);
            color: white;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            font-weight: 600;
            box-shadow: var(--shadow-lg);
            z-index: 1000;
            transition: var(--transition);
        `;
        refreshBtn.onclick = () => {
            refreshBtn.style.transform = 'rotate(360deg)';
            loadDashboardData();
            setTimeout(() => {
                refreshBtn.style.transform = 'rotate(0deg)';
            }, 500);
        };
        refreshBtn.onmouseover = () => {
            refreshBtn.style.background = 'var(--primary-light)';
        };
        refreshBtn.onmouseout = () => {
            refreshBtn.style.background = 'var(--primary)';
        };
        document.body.appendChild(refreshBtn);
    }
}

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    console.log('Initialisation du dashboard...');
    
    // Attendre un peu pour s'assurer que Chart.js est chargé
    setTimeout(() => {
        loadDashboardData();
        addRefreshButton();
        
        // Afficher l'heure de dernière mise à jour
        updateLastRefreshTime();
        setInterval(updateLastRefreshTime, 1000);
    }, 100);
    
    // Vérifier que Chart.js est chargé
    if (typeof Chart === 'undefined') {
        console.error('Chart.js n\'est pas chargé !');
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = 'background: #fee2e2; color: #dc2626; padding: 1rem; margin: 1rem; border-radius: 8px; text-align: center;';
        errorDiv.textContent = 'Erreur: Chart.js n\'est pas chargé. Vérifiez votre connexion internet.';
        document.querySelector('.dashboard-section').insertBefore(errorDiv, document.querySelector('.stats-grid'));
    }
});

// Afficher l'heure de dernière mise à jour
function updateLastRefreshTime() {
    let timeElement = document.getElementById('last-refresh-time');
    if (!timeElement) {
        const dashboardSubtitle = document.querySelector('.dashboard-subtitle');
        if (dashboardSubtitle) {
            timeElement = document.createElement('div');
            timeElement.id = 'last-refresh-time';
            timeElement.style.cssText = `
                text-align: center;
                color: var(--text-secondary);
                font-size: 0.9rem;
                margin-top: 0.5rem;
            `;
            dashboardSubtitle.parentNode.insertBefore(timeElement, dashboardSubtitle.nextSibling);
        }
    }
    if (timeElement) {
        timeElement.textContent = `Dernière mise à jour : ${new Date().toLocaleTimeString('fr-FR')}`;
    }
}
