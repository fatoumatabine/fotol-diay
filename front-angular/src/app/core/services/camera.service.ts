import { Injectable } from '@angular/core';
import { Observable, Subject, from } from 'rxjs';

export interface CameraOptions {
  quality?: number;
  allowEdit?: boolean;
  resultType?: 'base64' | 'uri';
  saveToGallery?: boolean;
  correctOrientation?: boolean;
}

export interface CameraResult {
  dataUrl?: string;
  base64?: string;
  blob?: Blob;
  format?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CameraService {
  private isAvailable = false;

  constructor() {
    this.checkCameraAvailability();
  }

  private checkCameraAvailability(): void {
    // Vérifier si l'appareil photo est disponible
    this.isAvailable = !!(
      navigator &&
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === 'function'
    );

    console.log('Camera availability check:', {
      hasNavigator: !!navigator,
      hasMediaDevices: !!navigator.mediaDevices,
      getUserMediaIsFunction: typeof navigator.mediaDevices?.getUserMedia === 'function',
      isAvailable: this.isAvailable,
      userAgent: navigator.userAgent,
      protocol: window.location.protocol,
      hostname: window.location.hostname
    });
  }

  async takePicture(options: CameraOptions = {}): Promise<CameraResult> {
    console.log('Attempting to take picture...', {
      isAvailable: this.isAvailable,
      options,
      protocol: window.location.protocol,
      hostname: window.location.hostname
    });

    if (!this.isAvailable) {
      const errorMsg = 'Appareil photo non disponible. Assurez-vous que : \n' +
        '• Vous utilisez HTTPS (requis pour l\'accès caméra)\n' +
        '• Votre navigateur supporte l\'accès caméra\n' +
        '• Vous avez autorisé l\'accès à la caméra';
      throw new Error(errorMsg);
    }

    try {
      // Vérifier les permissions d'abord
      if (navigator.permissions) {
        try {
          const permission = await navigator.permissions.query({ name: 'camera' as PermissionName });
          console.log('Camera permission status:', permission.state);
          if (permission.state === 'denied') {
            throw new Error('Permission caméra refusée. Veuillez autoriser l\'accès à la caméra dans les paramètres de votre navigateur.');
          }
        } catch (permError) {
          console.log('Permission check not available:', permError);
        }
      }

      // Demander l'accès à la caméra avec des contraintes plus simples
      const constraints = {
        video: {
          facingMode: 'environment', // Utiliser la caméra arrière par défaut
          width: { ideal: 1280, max: 1920 },
          height: { ideal: 720, max: 1080 }
        }
      };

      console.log('Requesting camera access with constraints:', constraints);
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      console.log('Camera access granted, stream tracks:', stream.getTracks().length);

      // Créer un élément vidéo temporaire pour capturer l'image
      return new Promise((resolve, reject) => {
        const video = document.createElement('video');
        video.srcObject = stream;
        video.autoplay = true;
        video.playsInline = true;

        const timeout = setTimeout(() => {
          stream.getTracks().forEach(track => track.stop());
          reject(new Error('Timeout: La caméra met trop de temps à démarrer'));
        }, 10000); // 10 secondes timeout

        video.onloadedmetadata = () => {
          clearTimeout(timeout);
          console.log('Video metadata loaded:', {
            videoWidth: video.videoWidth,
            videoHeight: video.videoHeight,
            readyState: video.readyState
          });

          try {
            // Créer un canvas pour capturer l'image
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');

            if (!context) {
              reject(new Error('Impossible de créer le contexte de dessin'));
              return;
            }

            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;

            // Dessiner l'image de la vidéo sur le canvas
            context.drawImage(video, 0, 0);

            // Arrêter le stream vidéo
            stream.getTracks().forEach(track => {
              console.log('Stopping track:', track.label, track.kind);
              track.stop();
            });

            // Convertir en différents formats
            const dataUrl = canvas.toDataURL('image/jpeg', options.quality || 0.8);
            console.log('Image captured successfully, size:', dataUrl.length);

            canvas.toBlob((blob) => {
              if (blob) {
                console.log('Blob created successfully:', blob.size, 'bytes');
                resolve({
                  dataUrl,
                  blob,
                  format: 'jpeg'
                });
              } else {
                reject(new Error('Échec de la conversion de l\'image'));
              }
            }, 'image/jpeg', options.quality || 0.8);
          } catch (canvasError) {
            console.error('Canvas error:', canvasError);
            reject(new Error(`Erreur lors de la capture: ${canvasError}`));
          }
        };

        video.onerror = (error) => {
          clearTimeout(timeout);
          stream.getTracks().forEach(track => track.stop());
          console.error('Video error:', error);
          reject(new Error('Erreur de chargement de la vidéo'));
        };

        // Gestion des événements de stream
        stream.getTracks().forEach(track => {
          track.onended = () => {
            console.log('Track ended:', track.label);
          };
        });
      });
    } catch (error: any) {
      console.error('Camera access error:', error);

      let errorMessage = 'Erreur lors de l\'accès à la caméra';

      if (error.name === 'NotAllowedError') {
        errorMessage = 'Accès à la caméra refusé. Veuillez autoriser l\'accès à la caméra.';
      } else if (error.name === 'NotFoundError') {
        errorMessage = 'Aucune caméra trouvée sur cet appareil.';
      } else if (error.name === 'NotReadableError') {
        errorMessage = 'La caméra est déjà utilisée par une autre application.';
      } else if (error.name === 'OverconstrainedError') {
        errorMessage = 'Les contraintes de la caméra ne peuvent pas être satisfaites.';
      } else if (error.name === 'SecurityError') {
        errorMessage = 'Accès caméra bloqué pour des raisons de sécurité. Utilisez HTTPS.';
      } else if (error.name === 'AbortError') {
        errorMessage = 'L\'opération a été interrompue.';
      }

      throw new Error(`${errorMessage}\nDétail: ${error.message || error}`);
    }
  }

  async selectFromGallery(): Promise<CameraResult> {
    console.log('Opening file picker for image selection...');

    return new Promise((resolve, reject) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*,image/jpeg,image/jpg,image/png,image/gif,image/webp';
      input.multiple = false;

      // Ne pas utiliser input.capture car cela peut causer des problèmes
      // sur certains appareils et navigateurs

      input.onchange = (event: any) => {
        const file = event.target.files[0];
        if (file) {
          console.log('File selected:', {
            name: file.name,
            size: file.size,
            type: file.type,
            lastModified: new Date(file.lastModified)
          });

          // Vérifier que c'est bien une image
          if (!file.type.startsWith('image/')) {
            reject(new Error('Le fichier sélectionné n\'est pas une image valide'));
            return;
          }

          // Vérifier la taille du fichier (max 10MB)
          const maxSize = 10 * 1024 * 1024; // 10MB
          if (file.size > maxSize) {
            reject(new Error('L\'image est trop volumineuse. Taille maximale: 10MB'));
            return;
          }

          const reader = new FileReader();

          reader.onload = (e) => {
            const result = e.target?.result as string;
            if (result) {
              console.log('File read successfully, data URL length:', result.length);
              resolve({
                dataUrl: result,
                blob: file,
                format: file.type.split('/')[1] || 'jpeg'
              });
            } else {
              reject(new Error('Erreur lors de la lecture du fichier'));
            }
          };

          reader.onerror = () => {
            console.error('FileReader error');
            reject(new Error('Erreur lors de la lecture du fichier'));
          };

          reader.onabort = () => {
            console.error('FileReader aborted');
            reject(new Error('Lecture du fichier annulée'));
          };

          reader.readAsDataURL(file);
        } else {
          reject(new Error('Aucun fichier sélectionné'));
        }
      };

      input.onerror = () => {
        console.error('Input element error');
        reject(new Error('Erreur lors de la sélection du fichier'));
      };

      // Ouvrir le sélecteur de fichiers
      input.click();
    });
  }

  isCameraAvailable(): boolean {
    return this.isAvailable;
  }

  // Méthode pour redimensionner les images
  resizeImage(dataUrl: string, maxWidth: number, maxHeight: number): Promise<string> {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          resolve(dataUrl);
          return;
        }

        // Calculer les nouvelles dimensions
        let { width, height } = img;

        if (width > height) {
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = (width * maxHeight) / height;
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        // Dessiner l'image redimensionnée
        ctx.drawImage(img, 0, 0, width, height);

        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };

      img.src = dataUrl;
    });
  }
}