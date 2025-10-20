import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { Observable, forkJoin } from 'rxjs';
import { AnnonceService } from '../../../../core/services/annonce.service';
import { CameraService } from '../../../../core/services/camera.service';

@Component({
  selector: 'app-create-annonce',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="h-screen bg-gray-50 flex flex-col overflow-hidden">
      <!-- Header -->
      <div class="bg-white border-b border-gray-200 flex-shrink-0">
        <div class="max-w-2xl mx-auto px-4 py-4">
          <div class="flex items-center justify-between">
            <button
              (click)="goBack()"
              class="flex items-center text-gray-600 hover:text-gray-900 transition-colors">
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
              </svg>
              Retour
            </button>
            <h1 class="text-lg font-semibold text-gray-900">Nouvelle annonce</h1>
            <div class="w-16"></div>
          </div>
        </div>
      </div>

      <!-- Form - Scrollable -->
      <div class="flex-1 overflow-y-auto">
        <div class="max-w-2xl mx-auto px-4 py-6">
          <form [formGroup]="annonceForm" (ngSubmit)="onSubmit()" class="space-y-6">

          <!-- Photos Section -->
          <div class="bg-white rounded-lg border border-gray-200 p-6">
            <div class="flex items-center mb-4">
              <div class="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                <svg class="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                </svg>
              </div>
              <div>
                <h3 class="font-medium text-gray-900">Photos</h3>
                <p class="text-sm text-gray-500">Ajoutez jusqu'à 5 photos</p>
              </div>
            </div>

            <!-- Photo Upload Area -->
            <div *ngIf="selectedFiles.length === 0" class="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <svg class="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
              </svg>
              <p class="text-gray-600 mb-4">Prenez des photos claires de votre article</p>
              <button
                type="button"
                (click)="showCameraPreview()"
                class="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path>
                </svg>
                Prendre une photo
              </button>
            </div>

            <!-- Photo Preview -->
            <div *ngIf="selectedFiles.length > 0" class="space-y-4">
              <div class="grid grid-cols-3 gap-3">
                <div *ngFor="let file of selectedFiles; let i = index" class="relative">
                  <div class="aspect-square rounded-lg overflow-hidden border border-gray-200">
                    <img [src]="file.preview" [alt]="'Photo ' + (i + 1)" class="w-full h-full object-cover">
                  </div>
                  <button
                    type="button"
                    (click)="removeImage(i)"
                    class="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 transition-colors">
                    ×
                  </button>
                  <div *ngIf="i === 0" class="absolute bottom-2 left-2 bg-blue-600 text-white text-xs px-2 py-1 rounded">
                    Principale
                  </div>
                </div>
              </div>
              <button
                *ngIf="selectedFiles.length < 5"
                type="button"
                (click)="showCameraPreview()"
                class="w-full py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                + Ajouter une photo
              </button>
            </div>

            <div *ngIf="annonceForm.get('images')?.invalid && annonceForm.get('images')?.touched" class="mt-2 text-red-600 text-sm">
              Au moins une photo est requise
            </div>
          </div>

          <!-- Basic Info Section -->
          <div class="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
            <div class="flex items-center mb-4">
              <div class="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                <svg class="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <h3 class="font-medium text-gray-900">Informations</h3>
            </div>

            <!-- Title -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Titre <span class="text-red-500">*</span>
              </label>
              <input
                type="text"
                formControlName="title"
                placeholder="Ex: iPhone 12 Pro 256GB"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
              <div *ngIf="annonceForm.get('title')?.invalid && annonceForm.get('title')?.touched" class="mt-1 text-red-600 text-sm">
                <div *ngIf="annonceForm.get('title')?.errors?.['required']">Titre requis</div>
                <div *ngIf="annonceForm.get('title')?.errors?.['minlength']">Au moins 5 caractères</div>
              </div>
            </div>

            <!-- Price & Category -->
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Prix (FCFA) <span class="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  formControlName="price"
                  placeholder="150000"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                <div *ngIf="annonceForm.get('price')?.invalid && annonceForm.get('price')?.touched" class="mt-1 text-red-600 text-sm">
                  <div *ngIf="annonceForm.get('price')?.errors?.['required']">Prix requis</div>
                  <div *ngIf="annonceForm.get('price')?.errors?.['min']">Minimum 100 FCFA</div>
                </div>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Catégorie <span class="text-red-500">*</span>
                </label>
                <select
                  formControlName="categoryId"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                  <option value="">Choisir</option>
                  <option *ngFor="let category of categories$ | async" [value]="category.id">
                    {{ category.name }}
                  </option>
                </select>
                <div *ngIf="annonceForm.get('categoryId')?.invalid && annonceForm.get('categoryId')?.touched" class="mt-1 text-red-600 text-sm">
                  Catégorie requise
                </div>
              </div>
            </div>

            <!-- Location & Condition -->
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Localisation <span class="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  formControlName="location"
                  placeholder="Dakar, Sénégal"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                <div *ngIf="annonceForm.get('location')?.invalid && annonceForm.get('location')?.touched" class="mt-1 text-red-600 text-sm">
                  <div *ngIf="annonceForm.get('location')?.errors?.['required']">Localisation requise</div>
                  <div *ngIf="annonceForm.get('location')?.errors?.['minlength']">Au moins 2 caractères</div>
                </div>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  État
                </label>
                <select
                  formControlName="condition"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                  <option value="USED">Occasion</option>
                  <option value="NEW">Neuf</option>
                  <option value="REFURBISHED">Reconditionné</option>
                </select>
              </div>
            </div>

            <!-- Options -->
            <div class="space-y-3">
              <div class="flex items-center">
                <input
                  type="checkbox"
                  id="negotiable"
                  formControlName="isNegotiable"
                  class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded">
                <label for="negotiable" class="ml-2 text-sm text-gray-700">
                  Prix négociable
                </label>
              </div>

              <div class="flex items-center">
                <input
                  type="checkbox"
                  id="delivery"
                  formControlName="isDelivery"
                  class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded">
                <label for="delivery" class="ml-2 text-sm text-gray-700">
                  Livraison disponible
                </label>
              </div>

              <div *ngIf="annonceForm.get('isDelivery')?.value" class="ml-6">
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Prix de livraison (FCFA)
                </label>
                <input
                  type="number"
                  formControlName="deliveryPrice"
                  placeholder="5000"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                <div *ngIf="annonceForm.get('deliveryPrice')?.invalid && annonceForm.get('deliveryPrice')?.touched" class="mt-1 text-red-600 text-sm">
                  Prix positif requis
                </div>
              </div>
            </div>
          </div>

          <!-- Description Section -->
          <div class="bg-white rounded-lg border border-gray-200 p-6">
            <div class="flex items-center mb-4">
              <div class="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mr-3">
                <svg class="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                </svg>
              </div>
              <h3 class="font-medium text-gray-900">Description</h3>
            </div>

            <textarea
              formControlName="description"
              rows="6"
              placeholder="Décrivez votre article en détail..."
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none">
            </textarea>
            <div class="flex justify-between items-center mt-2">
              <div *ngIf="annonceForm.get('description')?.invalid && annonceForm.get('description')?.touched" class="text-red-600 text-sm">
                <div *ngIf="annonceForm.get('description')?.errors?.['required']">Description requise</div>
                <div *ngIf="annonceForm.get('description')?.errors?.['minlength']">Au moins 20 caractères</div>
              </div>
              <div class="text-sm text-gray-500">
                {{ annonceForm.get('description')?.value?.length || 0 }}/5000
              </div>
             <button
               type="submit"
               [disabled]="annonceForm.invalid || isSubmitting"
               class="w-full py-4 px-6 bg-[#3B9797] text-white rounded-lg hover:bg-[#2a6b6b] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
               <span *ngIf="!isSubmitting" class="flex items-center justify-center">
                 <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path>
                 </svg>
                 Publier l'annonce
               </span>
               <span *ngIf="isSubmitting" class="flex items-center justify-center">
                 <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                   <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                   <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                 </svg>
                 Publication en cours...
               </span>
             </button>
            </div>
          </div>

          <!-- Submit Button -->
          <div class="bg-white rounded-lg border border-gray-200 p-6">
            <div class="space-y-4">
              <!-- Info publication --
              <!-- Bouton de soumission -->
             

              <!-- Conditions d'utilisation -->
              <div class="text-center">
                <p class="text-xs text-gray-500">
                  En publiant, vous acceptez nos
                  <a href="#" class="text-blue-600 hover:text-blue-700 underline">conditions d'utilisation</a>
                  et notre
                  <a href="#" class="text-blue-600 hover:text-blue-700 underline">politique de confidentialité</a>
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      height: 100vh;
      overflow: hidden;
    }

    .h-screen {
      height: 100vh !important;
    }

    .flex-1 {
      flex: 1 1 0%;
    }

    .overflow-y-auto {
      overflow-y: auto;
    }

    .flex-shrink-0 {
      flex-shrink: 0;
    }
  `]
})
export class CreateAnnonceComponent implements OnInit {
  annonceForm!: FormGroup;
  categories$!: Observable<any[]>;
  selectedFiles: Array<{file: File, preview: string}> = [];
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private annonceService: AnnonceService,
    private cameraService: CameraService,
    private router: Router
  ) {
    this.initializeForm();
  }

  ngOnInit(): void {
    this.loadCategories();
  }

  private initializeForm(): void {
    this.annonceForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(100)]],
      description: ['', [Validators.required, Validators.minLength(20), Validators.maxLength(5000)]],
      price: ['', [Validators.required, Validators.min(100), Validators.max(100000000)]],
      categoryId: ['', Validators.required],
      location: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      condition: ['USED'],
      isNegotiable: [true],
      isDelivery: [false],
      deliveryPrice: [''],
      images: [[], [Validators.required, this.atLeastOneImageValidator]]
    });

    // Validation conditionnelle pour le prix de livraison
    this.annonceForm.get('isDelivery')?.valueChanges.subscribe(isDelivery => {
      const deliveryPriceControl = this.annonceForm.get('deliveryPrice');
      if (isDelivery) {
        deliveryPriceControl?.setValidators([Validators.required, Validators.min(1)]);
      } else {
        deliveryPriceControl?.clearValidators();
      }
      deliveryPriceControl?.updateValueAndValidity();
    });
  }

  private atLeastOneImageValidator(control: AbstractControl): ValidationErrors | null {
    const images = control.value;
    if (!Array.isArray(images) || images.length === 0) {
      return { required: true };
    }
    return null;
  }

  private loadCategories(): void {
    this.categories$ = this.annonceService.getCategories();
  }

  onFileSelected(event: any): void {
    // Cette méthode n'est plus utilisée car nous n'avons que la caméra
    // Gardée pour compatibilité future si nécessaire
  }

  removeImage(index: number): void {
    this.selectedFiles.splice(index, 1);
    this.annonceForm.patchValue({ images: this.selectedFiles });
  }

  saveDraft(): void {
    if (this.annonceForm.valid) {
      // Sauvegarder comme brouillon
      console.log('Sauvegarde brouillon:', this.annonceForm.value);
      this.showSuccessMessage('Brouillon sauvegardé avec succès');
    } else {
      this.showErrorMessage('Veuillez corriger les erreurs du formulaire avant de sauvegarder');
    }
  }

  onSubmit(): void {
    if (this.annonceForm.valid && this.selectedFiles.length > 0) {
      this.isSubmitting = true;

      const formData = new FormData();
      // Ajouter les fichiers d'images
      this.selectedFiles.forEach((fileItem, index) => {
        formData.append('images', fileItem.file);
      });

      // Ajouter les autres données du formulaire
      Object.entries(this.annonceForm.value).forEach(([key, value]) => {
        if (key !== 'images' && value !== null && value !== undefined && value !== '') {
          formData.append(key, value.toString());
        }
      });

      this.annonceService.createAnnonceWithFiles(formData).subscribe({
        next: (response) => {
          console.log('Annonce créée avec succès:', response);
          this.isSubmitting = false;
          this.showSuccessMessage('Annonce créée avec succès !');
          // Redirection vers les annonces du vendeur
          this.router.navigate(['/seller/dashboard'], { fragment: 'annonces' });
        },
        error: (error) => {
          console.error('Erreur création annonce:', error);
          this.isSubmitting = false;
          this.showErrorMessage(error.error?.error?.message || error.message || 'Erreur lors de la création de l\'annonce');
        }
      });
    } else {
      this.markFormGroupTouched();
      if (this.selectedFiles.length === 0) {
        this.showErrorMessage('Veuillez prendre au moins une photo de votre article.');
      }
    }
  }

  private showSuccessMessage(message: string): void {
    // Créer une notification temporaire
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 transform translate-x-full transition-transform duration-300';
    notification.textContent = message;

    document.body.appendChild(notification);

    // Animation d'entrée
    setTimeout(() => {
      notification.classList.remove('translate-x-full');
    }, 100);

    // Animation de sortie et suppression
    setTimeout(() => {
      notification.classList.add('translate-x-full');
      setTimeout(() => {
        document.body.removeChild(notification);
      }, 300);
    }, 3000);
  }

  private showErrorMessage(message: string): void {
    // Créer une notification temporaire
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 transform translate-x-full transition-transform duration-300';
    notification.textContent = message;

    document.body.appendChild(notification);

    // Animation d'entrée
    setTimeout(() => {
      notification.classList.remove('translate-x-full');
    }, 100);

    // Animation de sortie et suppression
    setTimeout(() => {
      notification.classList.add('translate-x-full');
      setTimeout(() => {
        document.body.removeChild(notification);
      }, 300);
    }, 5000);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.annonceForm.controls).forEach(key => {
      const control = this.annonceForm.get(key);
      control?.markAsTouched();
    });
  }

  async takePhoto(): Promise<void> {
    try {
      if (!this.cameraService.isCameraAvailable()) {
        alert('L\'appareil photo n\'est pas disponible sur cet appareil.');
        return;
      }

      const result = await this.cameraService.takePicture({
        quality: 0.8,
        resultType: 'base64'
      });

      if (result.dataUrl) {
        // Créer un objet File à partir du dataUrl
        const response = await fetch(result.dataUrl);
        const blob = await response.blob();
        const file = new File([blob], `photo-${Date.now()}.jpg`, { type: 'image/jpeg' });

        // Ajouter la photo prise à la liste des fichiers sélectionnés
        this.onFileSelected({ target: { files: [file] } });
      }
    } catch (error: any) {
      console.error('Erreur lors de la prise de photo:', error);
      alert(`Erreur lors de la prise de photo: ${error.message}`);
    }
  }

  async showCameraPreview(): Promise<void> {
    try {
      // Vérifier la disponibilité de la caméra
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert('L\'appareil photo n\'est pas disponible sur cet appareil.');
        return;
      }

      // Créer un élément vidéo pour afficher le flux caméra
      const video = document.createElement('video');
      video.style.width = '100%';
      video.style.maxWidth = '400px';
      video.style.borderRadius = '8px';
      video.style.border = '2px solid #e5e7eb';
      video.autoplay = true;
      video.playsInline = true;
      video.muted = true; // Nécessaire pour autoplay sur certains navigateurs

      // Créer un canvas pour capturer l'image
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');

      // Créer un modal pour afficher la caméra
      const modal = document.createElement('div');
      modal.style.position = 'fixed';
      modal.style.top = '0';
      modal.style.left = '0';
      modal.style.width = '100%';
      modal.style.height = '100%';
      modal.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
      modal.style.display = 'flex';
      modal.style.alignItems = 'center';
      modal.style.justifyContent = 'center';
      modal.style.zIndex = '9999';

      const modalContent = document.createElement('div');
      modalContent.style.backgroundColor = 'white';
      modalContent.style.padding = '20px';
      modalContent.style.borderRadius = '8px';
      modalContent.style.maxWidth = '500px';
      modalContent.style.width = '90%';
      modalContent.style.textAlign = 'center';

      const title = document.createElement('h3');
      title.textContent = 'Prendre une photo';
      title.style.marginBottom = '20px';
      title.style.color = '#374151';
      title.style.fontSize = '18px';
      title.style.fontWeight = '600';

      const videoContainer = document.createElement('div');
      videoContainer.style.marginBottom = '20px';
      videoContainer.style.position = 'relative';
      videoContainer.appendChild(video);

      const buttonContainer = document.createElement('div');
      buttonContainer.style.display = 'flex';
      buttonContainer.style.gap = '10px';
      buttonContainer.style.justifyContent = 'center';

      const captureButton = document.createElement('button');
      captureButton.textContent = '📸 Prendre la photo';
      captureButton.style.padding = '12px 24px';
      captureButton.style.backgroundColor = '#10b981';
      captureButton.style.color = 'white';
      captureButton.style.border = 'none';
      captureButton.style.borderRadius = '6px';
      captureButton.style.cursor = 'pointer';
      captureButton.style.fontSize = '14px';
      captureButton.style.fontWeight = '500';
      captureButton.style.transition = 'background-color 0.2s';

      const cancelButton = document.createElement('button');
      cancelButton.textContent = '❌ Annuler';
      cancelButton.style.padding = '12px 24px';
      cancelButton.style.backgroundColor = '#ef4444';
      cancelButton.style.color = 'white';
      cancelButton.style.border = 'none';
      cancelButton.style.borderRadius = '6px';
      cancelButton.style.cursor = 'pointer';
      cancelButton.style.fontSize = '14px';
      cancelButton.style.fontWeight = '500';
      cancelButton.style.transition = 'background-color 0.2s';

      buttonContainer.appendChild(captureButton);
      buttonContainer.appendChild(cancelButton);

      modalContent.appendChild(title);
      modalContent.appendChild(videoContainer);
      modalContent.appendChild(buttonContainer);
      modal.appendChild(modalContent);

      document.body.appendChild(modal);

      // Démarrer le flux caméra
      const constraints = {
        video: {
          facingMode: 'environment', // Caméra arrière si disponible
          width: { ideal: 1280, max: 1920 },
          height: { ideal: 720, max: 1080 }
        },
        audio: false
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      video.srcObject = stream;

      // Attendre que la vidéo soit prête
      await new Promise((resolve) => {
        video.onloadedmetadata = () => {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          resolve(void 0);
        };
      });

      // Gestionnaire pour prendre la photo
      captureButton.onclick = async () => {
        try {
          // Capturer l'image depuis la vidéo
          context?.drawImage(video, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.8);

          // Vérifier la limite d'images avant de continuer
          if (this.selectedFiles.length >= 5) {
            alert('Maximum 5 images autorisées');
            stream.getTracks().forEach(track => track.stop());
            document.body.removeChild(modal);
            return;
          }

          // Convertir en File de manière synchrone
          const response = await fetch(dataUrl);
          const blob = await response.blob();
          const file = new File([blob], `photo-${Date.now()}.jpg`, { type: 'image/jpeg' });

          // Ajouter la photo immédiatement au tableau
          this.selectedFiles = [
            ...this.selectedFiles,
            {
              file,
              preview: dataUrl
            }
          ];

          // Mettre à jour le formulaire
          this.annonceForm.patchValue({ images: this.selectedFiles });
          this.annonceForm.get('images')?.markAsTouched();

          console.log('Photo ajoutée, total images:', this.selectedFiles.length);

          // Fermer le modal après un court délai pour permettre la mise à jour de l'UI
          setTimeout(() => {
            stream.getTracks().forEach(track => track.stop());
            document.body.removeChild(modal);
          }, 200);

        } catch (error: any) {
          console.error('Erreur capture:', error);
          alert(`Erreur lors de la capture: ${error.message}`);
          stream.getTracks().forEach(track => track.stop());
          document.body.removeChild(modal);
        }
      };

      // Gestionnaire pour annuler
      cancelButton.onclick = () => {
        stream.getTracks().forEach(track => track.stop());
        document.body.removeChild(modal);
      };

      // Fermer en cliquant sur le fond
      modal.onclick = (e) => {
        if (e.target === modal) {
          stream.getTracks().forEach(track => track.stop());
          document.body.removeChild(modal);
        }
      };

      // Effets hover sur les boutons
      captureButton.onmouseover = () => captureButton.style.backgroundColor = '#059669';
      captureButton.onmouseout = () => captureButton.style.backgroundColor = '#10b981';
      cancelButton.onmouseover = () => cancelButton.style.backgroundColor = '#dc2626';
      cancelButton.onmouseout = () => cancelButton.style.backgroundColor = '#ef4444';

    } catch (error: any) {
      console.error('Erreur caméra:', error);
      let errorMessage = 'Erreur d\'accès à la caméra';
      if (error.name === 'NotAllowedError') {
        errorMessage = 'Accès à la caméra refusé. Veuillez autoriser l\'accès à la caméra.';
      } else if (error.name === 'NotFoundError') {
        errorMessage = 'Aucune caméra trouvée sur cet appareil.';
      } else if (error.name === 'NotReadableError') {
        errorMessage = 'La caméra est déjà utilisée par une autre application.';
      }
      alert(errorMessage);
    }
  }

  goBack(): void {
    this.router.navigate(['/seller/dashboard']);
  }
}
