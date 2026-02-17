import { Lead, Activity, AppSettings } from './types'

const DB_NAME = 'PocketCRM'
const DB_VERSION = 1

class Database {
  private db: IDBDatabase | null = null

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        this.db = request.result
        resolve()
      }

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result

        // Create leads store
        if (!db.objectStoreNames.contains('leads')) {
          const leadStore = db.createObjectStore('leads', { keyPath: 'id' })
          leadStore.createIndex('stage', 'stage', { unique: false })
          leadStore.createIndex('nextFollowUp', 'nextFollowUp', { unique: false })
        }

        // Create activities store
        if (!db.objectStoreNames.contains('activities')) {
          const activityStore = db.createObjectStore('activities', { keyPath: 'id' })
          activityStore.createIndex('leadId', 'leadId', { unique: false })
          activityStore.createIndex('date', 'date', { unique: false })
        }

        // Create settings store
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'id' })
        }
      }
    })
  }

  // Generic CRUD operations
  private async performTransaction<T>(
    storeName: string,
    mode: IDBTransactionMode,
    operation: (store: IDBObjectStore) => IDBRequest
  ): Promise<T> {
    if (!this.db) throw new Error('Database not initialized')

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(storeName, mode)
      const store = transaction.objectStore(storeName)
      const request = operation(store)

      request.onsuccess = () => resolve(request.result as T)
      request.onerror = () => reject(request.error)
    })
  }

  // Leads
  async getAllLeads(): Promise<Lead[]> {
    return this.performTransaction<Lead[]>('leads', 'readonly', (store) => 
      store.getAll()
    )
  }

  async getLead(id: string): Promise<Lead | undefined> {
    return this.performTransaction<Lead | undefined>('leads', 'readonly', (store) => 
      store.get(id)
    )
  }

  async saveLead(lead: Lead): Promise<void> {
    return this.performTransaction<void>('leads', 'readwrite', (store) => 
      store.put(lead)
    )
  }

  async deleteLead(id: string): Promise<void> {
    return this.performTransaction<void>('leads', 'readwrite', (store) => 
      store.delete(id)
    )
  }

  // Activities
  async getAllActivities(): Promise<Activity[]> {
    return this.performTransaction<Activity[]>('activities', 'readonly', (store) => 
      store.getAll()
    )
  }

  async getActivitiesForLead(leadId: string): Promise<Activity[]> {
    if (!this.db) throw new Error('Database not initialized')

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction('activities', 'readonly')
      const store = transaction.objectStore('activities')
      const index = store.index('leadId')
      const request = index.getAll(leadId)

      request.onsuccess = () => {
        const activities = request.result as Activity[]
        // Sort by date descending
        activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        resolve(activities)
      }
      request.onerror = () => reject(request.error)
    })
  }

  async saveActivity(activity: Activity): Promise<void> {
    return this.performTransaction<void>('activities', 'readwrite', (store) => 
      store.put(activity)
    )
  }

  async deleteActivity(id: string): Promise<void> {
    return this.performTransaction<void>('activities', 'readwrite', (store) => 
      store.delete(id)
    )
  }

  // Settings
  async getSettings(): Promise<AppSettings | undefined> {
    return this.performTransaction<AppSettings | undefined>('settings', 'readonly', (store) => 
      store.get('app')
    )
  }

  async saveSettings(settings: AppSettings): Promise<void> {
    return this.performTransaction<void>('settings', 'readwrite', (store) => 
      store.put({ id: 'app', ...settings })
    )
  }

  // Bulk operations for export/import
  async exportData(): Promise<{ leads: Lead[], activities: Activity[], settings: AppSettings | undefined }> {
    const [leads, activities, settings] = await Promise.all([
      this.getAllLeads(),
      this.getAllActivities(),
      this.getSettings()
    ])
    return { leads, activities, settings }
  }

  async importData(data: { leads: Lead[], activities: Activity[], settings?: AppSettings }): Promise<void> {
    if (!this.db) throw new Error('Database not initialized')

    const transaction = this.db.transaction(['leads', 'activities', 'settings'], 'readwrite')
    
    // Clear existing data
    transaction.objectStore('leads').clear()
    transaction.objectStore('activities').clear()
    
    // Import leads
    const leadStore = transaction.objectStore('leads')
    data.leads.forEach(lead => leadStore.put(lead))
    
    // Import activities
    const activityStore = transaction.objectStore('activities')
    data.activities.forEach(activity => activityStore.put(activity))
    
    // Import settings
    if (data.settings) {
      transaction.objectStore('settings').put({ id: 'app', ...data.settings })
    }

    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transaction.error)
    })
  }
}

export const db = new Database()
