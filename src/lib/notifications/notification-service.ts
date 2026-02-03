import { MockNotification } from "@/lib/mock-data"

export interface NotificationChannel {
  email?: boolean
  sms?: boolean
  push?: boolean
}

export interface NotificationPreferences {
  userId: string
  channels: NotificationChannel
  enabledTypes: string[]
}

/**
 * Service de notifications centralisé
 */
class NotificationService {
  /**
   * Crée une notification
   */
  async createNotification(notification: Omit<MockNotification, 'id' | 'createdAt' | 'read'>): Promise<MockNotification> {
    const newNotification: MockNotification = {
      ...notification,
      id: `notif-${Date.now()}`,
      createdAt: new Date().toISOString(),
      read: false,
    }

    // Sauvegarder dans localStorage
    const stored = localStorage.getItem('mockNotifications')
    const notifications = stored ? JSON.parse(stored) : []
    notifications.push(newNotification)
    localStorage.setItem('mockNotifications', JSON.stringify(notifications))

    // Envoyer selon les canaux configurés
    await this.sendNotification(newNotification)

    return newNotification
  }

  /**
   * Envoie une notification selon les canaux configurés
   */
  private async sendNotification(notification: MockNotification): Promise<void> {
    // Simulation: dans un vrai système, on enverrait via les services appropriés
    
    // Email (simulation)
    if (this.shouldSendEmail(notification.type)) {
      console.log(`[EMAIL] ${notification.title}: ${notification.message}`)
      // TODO: Intégrer service email réel
    }

    // SMS (simulation)
    if (this.shouldSendSMS(notification.type)) {
      console.log(`[SMS] ${notification.title}: ${notification.message}`)
      // TODO: Intégrer service SMS réel
    }

    // Push notification (Web Notifications API)
    if (this.shouldSendPush(notification.type)) {
      await this.sendPushNotification(notification)
    }
  }

  /**
   * Envoie une notification push via Web Notifications API
   */
  private async sendPushNotification(notification: MockNotification): Promise<void> {
    if (!('Notification' in window)) {
      console.warn('Les notifications push ne sont pas supportées')
      return
    }

    if (Notification.permission === 'granted') {
      new Notification(notification.title, {
        body: notification.message,
        icon: '/logo.svg',
        tag: notification.id,
      })
    } else if (Notification.permission !== 'denied') {
      // Demander la permission
      const permission = await Notification.requestPermission()
      if (permission === 'granted') {
        new Notification(notification.title, {
          body: notification.message,
          icon: '/logo.svg',
          tag: notification.id,
        })
      }
    }
  }

  /**
   * Détermine si on doit envoyer un email pour ce type de notification
   */
  private shouldSendEmail(type: string): boolean {
    // Types critiques toujours par email
    const criticalTypes = ['out_of_stock', 'expired', 'invoice_due']
    return criticalTypes.includes(type)
  }

  /**
   * Détermine si on doit envoyer un SMS pour ce type de notification
   */
  private shouldSendSMS(type: string): boolean {
    // Types critiques par SMS
    const criticalTypes = ['out_of_stock', 'expired']
    return criticalTypes.includes(type)
  }

  /**
   * Détermine si on doit envoyer une push notification
   */
  private shouldSendPush(type: string): boolean {
    // Toutes les notifications peuvent être push
    return true
  }

  /**
   * Marque une notification comme lue
   */
  async markAsRead(notificationId: string): Promise<void> {
    const stored = localStorage.getItem('mockNotifications')
    if (!stored) return

    const notifications: MockNotification[] = JSON.parse(stored)
    const index = notifications.findIndex(n => n.id === notificationId)
    if (index !== -1) {
      notifications[index].read = true
      localStorage.setItem('mockNotifications', JSON.stringify(notifications))
    }
  }

  /**
   * Marque toutes les notifications comme lues
   */
  async markAllAsRead(organizationId: string): Promise<void> {
    const stored = localStorage.getItem('mockNotifications')
    if (!stored) return

    const notifications: MockNotification[] = JSON.parse(stored)
    notifications.forEach(n => {
      if (n.organizationId === organizationId) {
        n.read = true
      }
    })
    localStorage.setItem('mockNotifications', JSON.stringify(notifications))
  }
}

export const notificationService = new NotificationService()

