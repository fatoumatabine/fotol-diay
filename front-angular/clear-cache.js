// Script pour vider le cache et forcer le rechargement
// Ouvrir la console du navigateur (F12) et exécuter ce script

// Vider le cache du navigateur
if ('caches' in window) {
  caches.keys().then(names => {
    names.forEach(name => {
      caches.delete(name);
    });
  });
}

// Recharger la page en ignorant le cache
window.location.reload(true);

// Ouverture alternative dans un nouvel onglet
// window.open('http://localhost:4200/home', '_blank');