/**
 * Script de test des performances du dashboard vendeur
 * Utilisation: node test-dashboard-performance.js
 */

const puppeteer = require('puppeteer');
const fs = require('fs');

async function testDashboardPerformance() {
  console.log('🚀 Test des performances du dashboard vendeur...');

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  // Activer les métriques de performance
  await page.setViewport({ width: 1200, height: 800 });

  const testResults = {
    timestamp: new Date().toISOString(),
    metrics: {},
    errors: []
  };

  try {
    console.log('📡 Navigation vers le dashboard...');
    await page.goto('http://localhost:4200/seller/dashboard', {
      waitUntil: 'networkidle0',
      timeout: 30000
    });

    // Attendre que le contenu soit chargé
    await page.waitForSelector('.min-h-screen', { timeout: 10000 });

    console.log('⏱️ Mesure des métriques de performance...');

    // Mesurer le temps de chargement
    const navigationTiming = await page.evaluate(() => {
      const timing = performance.getEntriesByType('navigation')[0];
      return {
        domContentLoaded: timing.domContentLoadedEventEnd - timing.domContentLoadedEventStart,
        loadComplete: timing.loadEventEnd - timing.loadEventStart,
        totalLoadTime: timing.loadEventEnd - timing.navigationStart
      };
    });

    testResults.metrics = {
      ...navigationTiming,
      memoryUsage: await page.evaluate(() => performance.memory ? {
        used: Math.round(performance.memory.usedJSHeapSize / 1024 / 1024),
        total: Math.round(performance.memory.totalJSHeapSize / 1024 / 1024),
        limit: Math.round(performance.memory.jsHeapSizeLimit / 1024 / 1024)
      } : null)
    };

    console.log('📊 Métriques collectées:', testResults.metrics);

    // Tester les interactions
    console.log('🖱️ Test des interactions utilisateur...');

    // Test du bouton de rafraîchissement
    const refreshButton = await page.$('button:has-text("Rafraîchir")');
    if (refreshButton) {
      const startTime = Date.now();
      await refreshButton.click();

      // Attendre que le spinner apparaisse et disparaisse
      await page.waitForFunction(
        () => !document.querySelector('button svg.animate-spin'),
        { timeout: 10000 }
      );

      const refreshTime = Date.now() - startTime;
      testResults.metrics.refreshTime = refreshTime;
      console.log(`✅ Rafraîchissement effectué en ${refreshTime}ms`);
    }

    // Test de la navigation dans le sidebar
    const sidebarLinks = await page.$$('.sidebar-nav a');
    if (sidebarLinks.length > 0) {
      const navigationStart = Date.now();
      await sidebarLinks[0].click();

      // Attendre le changement de contenu
      await page.waitForFunction(
        () => {
          const activeElement = document.querySelector('.active');
          return activeElement && activeElement.textContent.trim();
        },
        { timeout: 5000 }
      );

      const navigationTime = Date.now() - navigationStart;
      testResults.metrics.navigationTime = navigationTime;
      console.log(`✅ Navigation effectuée en ${navigationTime}ms`);
    }

    // Capturer une capture d'écran
    await page.screenshot({
      path: 'dashboard-performance-test.png',
      fullPage: true
    });

    console.log('📸 Capture d\'écran sauvegardée');

  } catch (error) {
    console.error('❌ Erreur lors du test:', error);
    testResults.errors.push(error.message);
  }

  await browser.close();

  // Sauvegarder les résultats
  const resultsPath = 'dashboard-performance-results.json';
  fs.writeFileSync(resultsPath, JSON.stringify(testResults, null, 2));
  console.log(`📋 Résultats sauvegardés dans ${resultsPath}`);

  // Afficher le résumé
  console.log('\n📊 RÉSUMÉ DES PERFORMANCES');
  console.log('=' .repeat(50));
  console.log(`⏱️ Temps de chargement total: ${testResults.metrics.totalLoadTime}ms`);
  console.log(`⚡ DOM Content Loaded: ${testResults.metrics.domContentLoaded}ms`);
  console.log(`🔄 Temps de rafraîchissement: ${testResults.metrics.refreshTime || 'N/A'}ms`);
  console.log(`🧭 Temps de navigation: ${testResults.metrics.navigationTime || 'N/A'}ms`);

  if (testResults.metrics.memoryUsage) {
    console.log(`💾 Mémoire utilisée: ${testResults.metrics.memoryUsage.used}MB / ${testResults.metrics.memoryUsage.total}MB`);
  }

  if (testResults.errors.length > 0) {
    console.log(`❌ Erreurs: ${testResults.errors.length}`);
    testResults.errors.forEach(error => console.log(`   - ${error}`));
  } else {
    console.log('✅ Aucun erreur détectée');
  }

  console.log('🎯 Test terminé avec succès!');
}

// Exécuter le test
testDashboardPerformance().catch(console.error);