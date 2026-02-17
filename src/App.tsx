import { useState, useEffect } from 'react'
import { Lead, Activity, ViewMode, LeadStage, ActivityType, ActivityOutcome, FilterOptions } from './types'
import { db } from './db'
import Dashboard from './components/Dashboard'
import KanbanView from './components/KanbanView'
import TableView from './components/TableView'
import LeadDetail from './components/LeadDetail'

function App() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [activities, setActivities] = useState<Activity[]>([])
  const [viewMode, setViewMode] = useState<ViewMode>('dashboard')
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [filters, setFilters] = useState<FilterOptions>({
    search: '',
    stage: 'all',
    tags: [],
    source: ''
  })

  // Initialize database
  useEffect(() => {
    const initDB = async () => {
      try {
        await db.init()
        await loadData()
      } catch (error) {
        console.error('Failed to initialize database:', error)
      } finally {
        setIsLoading(false)
      }
    }
    initDB()
  }, [])

  const loadData = async () => {
    const [leadsData, activitiesData] = await Promise.all([
      db.getAllLeads(),
      db.getAllActivities()
    ])
    setLeads(leadsData)
    setActivities(activitiesData)
  }

  // Lead CRUD
  const createLead = async (leadData: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newLead: Lead = {
      ...leadData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    await db.saveLead(newLead)
    setLeads([...leads, newLead])
  }

  const updateLead = async (id: string, updates: Partial<Lead>) => {
    const lead = leads.find(l => l.id === id)
    if (!lead) return

    const updatedLead = {
      ...lead,
      ...updates,
      updatedAt: new Date().toISOString()
    }
    await db.saveLead(updatedLead)
    setLeads(leads.map(l => l.id === id ? updatedLead : l))
  }

  const deleteLead = async (id: string) => {
    await db.deleteLead(id)
    setLeads(leads.filter(l => l.id !== id))
    
    // Delete associated activities
    const leadActivities = activities.filter(a => a.leadId === id)
    await Promise.all(leadActivities.map(a => db.deleteActivity(a.id)))
    setActivities(activities.filter(a => a.leadId !== id))
    
    if (selectedLeadId === id) {
      setSelectedLeadId(null)
      setViewMode('dashboard')
    }
  }

  // Activity CRUD
  const createActivity = async (activityData: Omit<Activity, 'id' | 'createdAt'>) => {
    const newActivity: Activity = {
      ...activityData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString()
    }
    await db.saveActivity(newActivity)
    setActivities([...activities, newActivity])
  }

  const deleteActivity = async (id: string) => {
    await db.deleteActivity(id)
    setActivities(activities.filter(a => a.id !== id))
  }

  // Export functions
  const exportToJSON = async () => {
    const data = await db.exportData()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pocket-crm-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportToCSV = () => {
    const headers = ['Name', 'Company', 'Role', 'Email', 'Phone', 'Source', 'Stage', 'Value', 'Tags', 'Next Follow-Up', 'Notes']
    const rows = leads.map(lead => [
      lead.name,
      lead.company,
      lead.role,
      lead.email,
      lead.phone,
      lead.source,
      lead.stage,
      lead.value.toString(),
      lead.tags.join('; '),
      lead.nextFollowUp || '',
      lead.notes.replace(/\n/g, ' ')
    ])

    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pocket-crm-leads-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const importFromJSON = async (file: File) => {
    const text = await file.text()
    const data = JSON.parse(text)
    await db.importData(data)
    await loadData()
  }

  // Filter leads
  const filteredLeads = leads.filter(lead => {
    if (filters.search) {
      const search = filters.search.toLowerCase()
      const matchesSearch = 
        lead.name.toLowerCase().includes(search) ||
        lead.company.toLowerCase().includes(search) ||
        lead.email.toLowerCase().includes(search) ||
        lead.phone.includes(search)
      if (!matchesSearch) return false
    }

    if (filters.stage !== 'all' && lead.stage !== filters.stage) {
      return false
    }

    if (filters.source && lead.source !== filters.source) {
      return false
    }

    if (filters.tags.length > 0) {
      const hasTag = filters.tags.some(tag => lead.tags.includes(tag))
      if (!hasTag) return false
    }

    return true
  })

  // Navigate to lead detail
  const openLeadDetail = (leadId: string) => {
    setSelectedLeadId(leadId)
    setViewMode('detail')
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">💼 Pocket CRM</h1>
              <span className="text-sm text-gray-500">{leads.length} leads</span>
            </div>
            
            {/* Navigation */}
            <nav className="flex gap-2 overflow-x-auto">
              <button
                onClick={() => setViewMode('dashboard')}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${
                  viewMode === 'dashboard' 
                    ? 'bg-indigo-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                📊 Dashboard
              </button>
              <button
                onClick={() => setViewMode('kanban')}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${
                  viewMode === 'kanban' 
                    ? 'bg-indigo-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                📋 Kanban
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${
                  viewMode === 'table' 
                    ? 'bg-indigo-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                📑 Table
              </button>
            </nav>

            {/* Export buttons */}
            <div className="flex gap-2">
              <button
                onClick={exportToJSON}
                className="px-3 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 whitespace-nowrap"
              >
                📥 JSON
              </button>
              <button
                onClick={exportToCSV}
                className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 whitespace-nowrap"
              >
                📊 CSV
              </button>
              <label className="px-3 py-2 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 cursor-pointer whitespace-nowrap">
                📤 Import
                <input
                  type="file"
                  accept=".json"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) importFromJSON(file)
                  }}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {viewMode === 'dashboard' && (
          <Dashboard
            leads={filteredLeads}
            activities={activities}
            onOpenLead={openLeadDetail}
            onCreateLead={createLead}
            filters={filters}
            onFilterChange={setFilters}
          />
        )}

        {viewMode === 'kanban' && (
          <KanbanView
            leads={filteredLeads}
            onOpenLead={openLeadDetail}
            onUpdateLead={updateLead}
            onCreateLead={createLead}
            filters={filters}
            onFilterChange={setFilters}
          />
        )}

        {viewMode === 'table' && (
          <TableView
            leads={filteredLeads}
            onOpenLead={openLeadDetail}
            onUpdateLead={updateLead}
            onDeleteLead={deleteLead}
            onCreateLead={createLead}
            filters={filters}
            onFilterChange={setFilters}
          />
        )}

        {viewMode === 'detail' && selectedLeadId && (
          <LeadDetail
            lead={leads.find(l => l.id === selectedLeadId)!}
            activities={activities.filter(a => a.leadId === selectedLeadId)}
            onUpdateLead={updateLead}
            onDeleteLead={deleteLead}
            onCreateActivity={createActivity}
            onDeleteActivity={deleteActivity}
            onClose={() => {
              setSelectedLeadId(null)
              setViewMode('dashboard')
            }}
          />
        )}
      </main>
    </div>
  )
}

export default App
