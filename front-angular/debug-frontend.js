// Script de débogage pour vérifier les données du frontend
// Ouvrir la console du navigateur (F12) et exécuter ce script

// Vérifier si les données sont récupérées correctement
fetch('http://localhost:3001/api/annonces?page=1&limit=12')
  .then(response => response.json())
  .then(data => {
    console.log('📊 Données reçues de l\'API:', data);

    if (data.success && data.data) {
      console.log('✅ Nombre d\'annonces:', data.data.annonces.length);
      console.log('📄 Pagination:', data.data.pagination);

      // Vérifier la structure d'une annonce
      if (data.data.annonces.length > 0) {
        console.log('🔍 Structure de la première annonce:', data.data.annonces[0]);
      }
    } else {
      console.error('❌ Erreur dans la réponse:', data);
    }
  })
  .catch(error => {
    console.error('❌ Erreur de requête:', error);
  });

// Vérifier les erreurs CORS
console.log('🌐 Vérification CORS...');
fetch('http://localhost:3001/api/annonces?page=1&limit=12', {
  method: 'OPTIONS'
})
  .then(response => {
    console.log('✅ CORS OK - Status:', response.status);
    console.log('📋 Headers CORS:', {
      'Access-Control-Allow-Origin': response.headers.get('Access-Control-Allow-Origin'),
      'Access-Control-Allow-Methods': response.headers.get('Access-Control-Allow-Methods'),
      'Access-Control-Allow-Headers': response.headers.get('Access-Control-Allow-Headers')
    });
  })
  .catch(error => {
    console.error('❌ Erreur CORS:', error);
  });