import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface Conversation {
  id: string;
  annonceId: string;
  annonceTitle: string;
  participantName: string;
  participantAvatar?: string;
  lastMessage: string;
  lastMessageDate: Date;
  unreadCount: number;
  isActive: boolean;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: Date;
  isRead: boolean;
  type: 'text' | 'image' | 'system';
}

@Injectable({
  providedIn: 'root'
})
export class MessageService {
  private readonly API_URL = environment.apiUrl;

  private conversations$ = new BehaviorSubject<Conversation[]>([]);
  private currentConversation$ = new BehaviorSubject<Conversation | null>(null);
  private messages$ = new BehaviorSubject<Message[]>([]);
  private unreadCount$ = new BehaviorSubject<number>(0);

  constructor(private http: HttpClient) {
    this.loadConversations();
  }

  /**
   * Récupérer toutes les conversations
   */
  getConversations(): Observable<Conversation[]> {
    return this.http.get<{ success: boolean; data: any[] }>(
      `${this.API_URL}/messages/conversations`
    ).pipe(
      map(response => {
        if (response.success && response.data) {
          const conversations = response.data.map(this.mapConversationFromApi);
          this.conversations$.next(conversations);
          this.updateUnreadCount(conversations);
          return conversations;
        }
        return [];
      }),
      catchError(() => of([]))
    );
  }

  /**
   * Récupérer les messages d'une conversation
   */
  getMessages(conversationId: string): Observable<Message[]> {
    return this.http.get<{ success: boolean; data: any[] }>(
      `${this.API_URL}/messages/conversations/${conversationId}/messages`
    ).pipe(
      map(response => {
        if (response.success && response.data) {
          return response.data.map(this.mapMessageFromApi);
        }
        return [];
      }),
      catchError(() => of([]))
    );
  }

  /**
   * Envoyer un message
   */
  sendMessage(conversationId: string, content: string, type: 'text' | 'image' = 'text'): Observable<Message> {
    return this.http.post<{ success: boolean; data: any }>(
      `${this.API_URL}/messages/conversations/${conversationId}/messages`,
      { content, type }
    ).pipe(
      map(response => {
        if (response.success && response.data) {
          const message = this.mapMessageFromApi(response.data);
          // Ajouter le message à la conversation actuelle
          const currentMessages = this.messages$.value;
          this.messages$.next([...currentMessages, message]);
          return message;
        }
        throw new Error('Erreur lors de l\'envoi du message');
      }),
      catchError(error => {
        console.error('Erreur lors de l\'envoi du message:', error);
        throw error;
      })
    );
  }

  /**
   * Créer une nouvelle conversation
   */
  createConversation(annonceId: string, initialMessage: string): Observable<Conversation> {
    return this.http.post<{ success: boolean; data: any }>(
      `${this.API_URL}/messages/conversations`,
      { annonceId, initialMessage }
    ).pipe(
      map(response => {
        if (response.success && response.data) {
          const conversation = this.mapConversationFromApi(response.data);
          // Ajouter à la liste des conversations
          const currentConversations = this.conversations$.value;
          this.conversations$.next([conversation, ...currentConversations]);
          return conversation;
        }
        throw new Error('Erreur lors de la création de la conversation');
      }),
      catchError(error => {
        console.error('Erreur lors de la création de la conversation:', error);
        throw error;
      })
    );
  }

  /**
   * Marquer les messages comme lus
   */
  markAsRead(conversationId: string): Observable<void> {
    return this.http.patch<{ success: boolean }>(
      `${this.API_URL}/messages/conversations/${conversationId}/read`,
      {}
    ).pipe(
      map(response => {
        if (response.success) {
          // Mettre à jour le compteur de messages non lus
          this.updateUnreadCount(this.conversations$.value);
        }
      }),
      catchError(error => {
        console.error('Erreur lors du marquage des messages:', error);
        throw error;
      })
    );
  }

  /**
   * Observer les conversations
   */
  getConversations$(): Observable<Conversation[]> {
    return this.conversations$.asObservable();
  }

  /**
   * Observer la conversation actuelle
   */
  getCurrentConversation$(): Observable<Conversation | null> {
    return this.currentConversation$.asObservable();
  }

  /**
   * Observer les messages
   */
  getMessages$(): Observable<Message[]> {
    return this.messages$.asObservable();
  }

  /**
   * Observer le nombre de messages non lus
   */
  getUnreadCount$(): Observable<number> {
    return this.unreadCount$.asObservable();
  }

  /**
   * Sélectionner une conversation
   */
  selectConversation(conversation: Conversation): void {
    this.currentConversation$.next(conversation);
    this.loadMessages(conversation.id);
  }

  /**
   * Charger les conversations (privé)
   */
  private loadConversations(): void {
    this.getConversations().subscribe();
  }

  /**
   * Charger les messages d'une conversation
   */
  private loadMessages(conversationId: string): void {
    this.getMessages(conversationId).subscribe(messages => {
      this.messages$.next(messages);
    });
  }

  /**
   * Mettre à jour le compteur de messages non lus
   */
  private updateUnreadCount(conversations: Conversation[]): void {
    const totalUnread = conversations.reduce((total, conv) => total + conv.unreadCount, 0);
    this.unreadCount$.next(totalUnread);
  }

  /**
   * Mapper une conversation depuis l'API
   */
  private mapConversationFromApi(apiConversation: any): Conversation {
    return {
      id: apiConversation.id,
      annonceId: apiConversation.annonceId,
      annonceTitle: apiConversation.annonceTitle,
      participantName: apiConversation.participantName,
      participantAvatar: apiConversation.participantAvatar,
      lastMessage: apiConversation.lastMessage,
      lastMessageDate: new Date(apiConversation.lastMessageDate),
      unreadCount: apiConversation.unreadCount || 0,
      isActive: apiConversation.isActive || false
    };
  }

  /**
   * Mapper un message depuis l'API
   */
  private mapMessageFromApi(apiMessage: any): Message {
    return {
      id: apiMessage.id,
      conversationId: apiMessage.conversationId,
      senderId: apiMessage.senderId,
      senderName: apiMessage.senderName,
      content: apiMessage.content,
      timestamp: new Date(apiMessage.timestamp),
      isRead: apiMessage.isRead || false,
      type: apiMessage.type || 'text'
    };
  }

  /**
   * Données mockées pour le développement
   */
  private getMockConversations(): Conversation[] {
    return [
      {
        id: '1',
        annonceId: '1',
        annonceTitle: 'iPhone 12 Pro 256GB',
        participantName: 'Jean Dupont',
        lastMessage: 'Bonjour, est-ce que l\'iPhone est toujours disponible ?',
        lastMessageDate: new Date(Date.now() - 1000 * 60 * 30),
        unreadCount: 2,
        isActive: true
      },
      {
        id: '2',
        annonceId: '2',
        annonceTitle: 'MacBook Pro M1',
        participantName: 'Marie Smith',
        lastMessage: 'Parfait ! Je viens le chercher demain.',
        lastMessageDate: new Date(Date.now() - 1000 * 60 * 60 * 2),
        unreadCount: 0,
        isActive: false
      },
      {
        id: '3',
        annonceId: '3',
        annonceTitle: 'Samsung Galaxy Watch',
        participantName: 'Pierre Martin',
        lastMessage: 'Pouvez-vous faire une réduction ?',
        lastMessageDate: new Date(Date.now() - 1000 * 60 * 60 * 4),
        unreadCount: 1,
        isActive: true
      }
    ];
  }

  private getMockMessages(): Message[] {
    return [
      {
        id: '1',
        conversationId: '1',
        senderId: 'user2',
        senderName: 'Jean Dupont',
        content: 'Bonjour, est-ce que l\'iPhone est toujours disponible ?',
        timestamp: new Date(Date.now() - 1000 * 60 * 30),
        isRead: false,
        type: 'text'
      },
      {
        id: '2',
        conversationId: '1',
        senderId: 'currentUser',
        senderName: 'Moi',
        content: 'Bonjour Jean ! Oui, l\'iPhone est toujours disponible. Il est en excellent état.',
        timestamp: new Date(Date.now() - 1000 * 60 * 25),
        isRead: true,
        type: 'text'
      },
      {
        id: '3',
        conversationId: '1',
        senderId: 'user2',
        senderName: 'Jean Dupont',
        content: 'Parfait ! À quel prix pouvez-vous descendre ?',
        timestamp: new Date(Date.now() - 1000 * 60 * 20),
        isRead: false,
        type: 'text'
      }
    ];
  }
}