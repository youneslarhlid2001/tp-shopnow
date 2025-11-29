// Page de contact - Gestion du formulaire

const contactForm = document.getElementById('contact-form');

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            subject: document.getElementById('subject').value,
            message: document.getElementById('message').value
        };

        // Simulation d'envoi (en production, on enverrait au backend)
        showNotification('Message envoyé avec succès !', 'success');
        
        // Réinitialiser le formulaire
        contactForm.reset();
    });
}

