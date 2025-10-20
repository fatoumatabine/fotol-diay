import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <footer class="bg-gradient-to-b from-[#1F6E8C] to-[#0E2954] text-white relative overflow-hidden">
      <!-- Motif de fond -->
      <div class="absolute inset-0 opacity-5">
        <div class="absolute inset-0" style="background-image: url('data:image/svg+xml,%3Csvg width=\'20\' height=\'20\' viewBox=\'0 0 40 40\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'1\' fill-rule=\'evenodd\'%3E%3Ccircle cx=\'20\' cy=\'20\' r=\'2\'/%3E%3C/g%3E%3C/svg%3E');"></div>
      </div>

      <div class="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 relative">
        <!-- Logo et Description -->
        <div class="flex flex-col items-center mb-8 space-y-4">
          <div class="relative group">
            <div class="absolute -inset-1 bg-gradient-to-r from-[#2E8A99] to-[#0E2954] rounded-full blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
            <div class="relative bg-white p-1 rounded-full ring-1 ring-[#2E8A99] transform group-hover:scale-105 transition duration-300">
              <img src="assets/logo.png" alt="Fotol Diayye Logo" class="h-16 w-16 rounded-full object-cover">
            </div>
          </div>
          <p class="text-base text-gray-300 max-w-xl text-center font-light leading-relaxed">
            La première plateforme de petites annonces au Sénégal, connectant acheteurs et vendeurs dans un environnement sûr et convivial.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12 relative">
          <!-- Effet de fond pour le menu -->
          <div class="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-10 rounded-xl"></div>
          <!-- À propos -->
          <div class="relative bg-white/5 p-4 rounded-xl backdrop-blur-sm hover:bg-white/10 transition-all duration-300">
            <h3 class="text-base font-bold mb-3 pb-1 relative">
              À propos
              <div class="absolute bottom-0 left-0 w-8 h-0.5 bg-gradient-to-r from-[#2E8A99] to-transparent"></div>
            </h3>
            <ul class="space-y-2">
              <li>
                <a routerLink="/about" class="text-gray-300 hover:text-white transition-all duration-300 flex items-center group">
                  <span class="transform group-hover:translate-x-2 transition-transform duration-300 flex items-center">
                    <svg class="w-4 h-4 mr-2 opacity-50 group-hover:opacity-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    Qui sommes-nous
                  </span>
                </a>
              </li>
              <li>
                <a routerLink="/contact" class="text-gray-300 hover:text-white transition-all duration-300 flex items-center group">
                  <span class="transform group-hover:translate-x-2 transition-transform duration-300 flex items-center">
                    <svg class="w-4 h-4 mr-2 opacity-50 group-hover:opacity-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                    </svg>
                    Nous contacter
                  </span>
                </a>
              </li>
              <li>
                <a routerLink="/blog" class="text-gray-300 hover:text-white transition-all duration-300 flex items-center group">
                  <span class="transform group-hover:translate-x-2 transition-transform duration-300 flex items-center">
                    <svg class="w-4 h-4 mr-2 opacity-50 group-hover:opacity-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9.5a2.5 2.5 0 00-2.5-2.5H15"></path>
                    </svg>
                    Blog
                  </span>
                </a>
              </li>
            </ul>
          </div>

          <!-- Support -->
          <div class="relative bg-white/5 p-4 rounded-xl backdrop-blur-sm hover:bg-white/10 transition-all duration-300">
            <h3 class="text-base font-bold mb-3 pb-1 relative">
              Support
              <div class="absolute bottom-0 left-0 w-8 h-0.5 bg-gradient-to-r from-[#2E8A99] to-transparent"></div>
            </h3>
            <ul class="space-y-2">
              <li>
                <a routerLink="/help" class="text-gray-300 hover:text-white transition-all duration-300 flex items-center group">
                  <span class="transform group-hover:translate-x-2 transition-transform duration-300 flex items-center">
                    <svg class="w-4 h-4 mr-2 opacity-50 group-hover:opacity-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    Centre d'aide
                  </span>
                </a>
              </li>
              <li>
                <a routerLink="/faq" class="text-gray-300 hover:text-white transition-all duration-300 flex items-center group">
                  <span class="transform group-hover:translate-x-2 transition-transform duration-300 flex items-center">
                    <svg class="w-4 h-4 mr-2 opacity-50 group-hover:opacity-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    FAQ
                  </span>
                </a>
              </li>
              <li>
                <a routerLink="/security" class="text-gray-300 hover:text-white transition-all duration-300 flex items-center group">
                  <span class="transform group-hover:translate-x-2 transition-transform duration-300 flex items-center">
                    <svg class="w-4 h-4 mr-2 opacity-50 group-hover:opacity-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                    </svg>
                    Sécurité
                  </span>
                </a>
              </li>
            </ul>
          </div>

          <!-- Légal -->
          <div class="relative bg-white/5 p-4 rounded-xl backdrop-blur-sm hover:bg-white/10 transition-all duration-300">
            <h3 class="text-base font-bold mb-3 pb-1 relative">
              Légal
              <div class="absolute bottom-0 left-0 w-8 h-0.5 bg-gradient-to-r from-[#2E8A99] to-transparent"></div>
            </h3>
            <ul class="space-y-2">
              <li>
                <a routerLink="/terms" class="text-gray-300 hover:text-white transition-all duration-300 flex items-center group">
                  <span class="transform group-hover:translate-x-2 transition-transform duration-300 flex items-center">
                    <svg class="w-4 h-4 mr-2 opacity-50 group-hover:opacity-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                    </svg>
                    Conditions d'utilisation
                  </span>
                </a>
              </li>
              <li>
                <a routerLink="/privacy" class="text-gray-300 hover:text-white transition-all duration-300 flex items-center group">
                  <span class="transform group-hover:translate-x-2 transition-transform duration-300 flex items-center">
                    <svg class="w-4 h-4 mr-2 opacity-50 group-hover:opacity-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
                    </svg>
                    Politique de confidentialité
                  </span>
                </a>
              </li>
              <li>
                <a routerLink="/cookies" class="text-gray-300 hover:text-white transition-all duration-300 flex items-center group">
                  <span class="transform group-hover:translate-x-2 transition-transform duration-300 flex items-center">
                    <svg class="w-4 h-4 mr-2 opacity-50 group-hover:opacity-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    Cookies
                  </span>
                </a>
              </li>
            </ul>
          </div>

          <!-- Suivez-nous -->
          <div class="relative">
            <h3 class="text-xl font-bold mb-6 pb-2 border-b-2 border-[#2E8A99] inline-block">Suivez-nous</h3>
            <div class="flex space-x-6">
              <a href="#" class="group">
                <span class="sr-only">Facebook</span>
                <div class="bg-white/10 p-3 rounded-full transform hover:scale-110 transition-all duration-300 hover:bg-white/20">
                  <svg class="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path fill-rule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clip-rule="evenodd" />
                  </svg>
                </div>
              </a>
              <a href="#" class="group">
                <span class="sr-only">Instagram</span>
                <div class="bg-white/10 p-3 rounded-full transform hover:scale-110 transition-all duration-300 hover:bg-white/20">
                  <svg class="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path fill-rule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clip-rule="evenodd" />
                  </svg>
                </div>
              </a>
              <a href="#" class="group">
                <span class="sr-only">Twitter</span>
                <div class="bg-white/10 p-3 rounded-full transform hover:scale-110 transition-all duration-300 hover:bg-white/20">
                  <svg class="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                  </svg>
                </div>
              </a>
            </div>
          </div>
        </div>

        <!-- Copyright -->
        <div class="mt-8 pt-4 border-t border-white/10">
          <div class="text-center">
            <div class="flex items-center justify-center space-x-2 mb-2">
              <img src="assets/logo.png" alt="Fotol Diayye Logo" class="h-6 w-auto">
              <span class="text-lg font-semibold text-white">Fotol Diayye</span>
            </div>
            <p class="text-sm text-gray-400">
              &copy; 2025 Fotol Diayye. Tous droits réservés.
            </p>
          </div>
        </div>
      </div>
    </footer>
  `
})
export class FooterComponent {}