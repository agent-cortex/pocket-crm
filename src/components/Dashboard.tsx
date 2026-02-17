import { useState } from 'react'
import { Lead, Activity, FilterOptions } from '../types'
import LeadForm from './LeadForm'
import SearchFilter from './SearchFilter'

interface DashboardProps {
  leads: Lead[]
  activities: Activity[]
  onOpenLead: (leadId: string) => void
  onCreateLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) => void
  filters: FilterOptions
  onFilterChange: (filters: FilterOptions) => void
}

export default function Dashboard({ 
  leads, 
  activities, 
  onOpenLead, 
  onCreateLead,
  filters,
  onFilterChange
}: DashboardProps) {
  const [showNewLeadForm, setShowNewLeadForm] = useState(false)

  // Calculate follow-up buckets
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  const overdue = leads.filter(lead => {
    if (!lead.nextFollowUp) return false
    const followUpDate = new Date(lead.nextFollowUp)
    followUpDate.setHours(0, 0, 0, 0)
    return followUpDate < today
  })

  const dueToday = leads.filter(lead => {
    if (!lead.nextFollowUp) return false
    const followUpDate = new Date(lead.nextFollowUp)
    followUpDate.setHours(0, 0, 0, 0)
    return followUpDate.getTime() === today.getTime()
  })

  const upcoming = leads.filter(lead => {
    if (!lead.nextFollowUp) return false
    const followUpDate = new Date(lead.nextFollowUp)
    followUpDate.setHours(0, 0, 0, 0)
    return followUpDate > today
  }).slice(0, 10)

  // Stats by stage
  const statsByStage = {
    New: leads.filter(l => l.stage === 'New').length,
    Contacted: leads.filter(l => l.stage === 'Contacted').length,
    Qualified: leads.filter(l => l.stage === 'Qualified').length,
    Proposal: leads.filter(l => l.stage === 'Proposal').length,
    Won: leads.filter(l => l.stage === 'Won').length,
    Lost: leads.filter(l => l.stage === 'Lost').length,
  }

  const totalValue = leads.reduce((sum, lead) => sum + lead.value, 0)
  const wonValue = leads.filter(l => l.stage === 'Won').reduce((sum, lead) => sum + lead.value, 0)

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <SearchFilter filters={filters} onFilterChange={onFilterChange} leads={leads} />

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-sm text-gray-600">Total Leads</div>
          <div className="text-2xl font-bold text-gray-900">{leads.length}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-sm text-gray-600">Pipeline Value</div>
          <div className="text-2xl font-bold text-green-600">${totalValue.toLocaleString()}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-sm text-gray-600">Won</div>
          <div className="text-2xl font-bold text-blue-600">{statsByStage.Won}</div>
          <div className="text-xs text-gray-500">${wonValue.toLocaleString()}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-sm text-gray-600">Active</div>
          <div className="text-2xl font-bold text-indigo-600">
            {statsByStage.New + statsByStage.Contacted + statsByStage.Qualified + statsByStage.Proposal}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-sm text-gray-600">Overdue</div>
          <div className="text-2xl font-bold text-red-600">{overdue.length}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-sm text-gray-600">Today</div>
          <div className="text-2xl font-bold text-orange-600">{dueToday.length}</div>
        </div>
      </div>

      {/* Follow-up Reminders */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">⏰ Follow-ups</h2>
          <button
            onClick={() => setShowNewLeadForm(true)}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm"
          >
            + New Lead
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-200">
          {/* Overdue */}
          <div className="p-4">
            <h3 className="text-sm font-semibold text-red-600 mb-3">Overdue ({overdue.length})</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {overdue.map(lead => (
                <div
                  key={lead.id}
                  onClick={() => onOpenLead(lead.id)}
                  className="p-3 bg-red-50 rounded-lg cursor-pointer hover:bg-red-100 transition-colors"
                >
                  <div className="font-medium text-gray-900 text-sm">{lead.name}</div>
                  <div className="text-xs text-gray-600">{lead.company}</div>
                  <div className="text-xs text-red-600 mt-1">
                    Due: {formatDate(lead.nextFollowUp!)}
                  </div>
                </div>
              ))}
              {overdue.length === 0 && (
                <div className="text-sm text-gray-500 text-center py-4">No overdue follow-ups</div>
              )}
            </div>
          </div>

          {/* Today */}
          <div className="p-4">
            <h3 className="text-sm font-semibold text-orange-600 mb-3">Today ({dueToday.length})</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {dueToday.map(lead => (
                <div
                  key={lead.id}
                  onClick={() => onOpenLead(lead.id)}
                  className="p-3 bg-orange-50 rounded-lg cursor-pointer hover:bg-orange-100 transition-colors"
                >
                  <div className="font-medium text-gray-900 text-sm">{lead.name}</div>
                  <div className="text-xs text-gray-600">{lead.company}</div>
                  <div className="text-xs text-orange-600 mt-1">
                    Stage: {lead.stage}
                  </div>
                </div>
              ))}
              {dueToday.length === 0 && (
                <div className="text-sm text-gray-500 text-center py-4">No follow-ups today</div>
              )}
            </div>
          </div>

          {/* Upcoming */}
          <div className="p-4">
            <h3 className="text-sm font-semibold text-blue-600 mb-3">Upcoming ({upcoming.length})</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {upcoming.map(lead => (
                <div
                  key={lead.id}
                  onClick={() => onOpenLead(lead.id)}
                  className="p-3 bg-blue-50 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors"
                >
                  <div className="font-medium text-gray-900 text-sm">{lead.name}</div>
                  <div className="text-xs text-gray-600">{lead.company}</div>
                  <div className="text-xs text-blue-600 mt-1">
                    Due: {formatDate(lead.nextFollowUp!)}
                  </div>
                </div>
              ))}
              {upcoming.length === 0 && (
                <div className="text-sm text-gray-500 text-center py-4">No upcoming follow-ups</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">📝 Recent Activity</h2>
        </div>
        <div className="p-4">
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {activities
              .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
              .slice(0, 20)
              .map(activity => {
                const lead = leads.find(l => l.id === activity.leadId)
                if (!lead) return null

                return (
                  <div
                    key={activity.id}
                    onClick={() => onOpenLead(activity.leadId)}
                    className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <div className="flex-shrink-0 w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-sm">
                      {activity.type === 'Email' && '📧'}
                      {activity.type === 'Call' && '📞'}
                      {activity.type === 'Meeting' && '🤝'}
                      {activity.type === 'Note' && '📝'}
                      {activity.type === 'Task' && '✅'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-gray-900">{lead.name}</span>
                        <span className="text-sm text-gray-500">·</span>
                        <span className="text-sm text-gray-600">{activity.type}</span>
                        <span className="text-sm text-gray-500">·</span>
                        <span className="text-sm text-gray-500">{formatDate(activity.date)}</span>
                      </div>
                      {activity.notes && (
                        <p className="text-sm text-gray-600 mt-1 truncate">{activity.notes}</p>
                      )}
                      {activity.nextStep && (
                        <p className="text-sm text-indigo-600 mt-1">Next: {activity.nextStep}</p>
                      )}
                    </div>
                  </div>
                )
              })}
            {activities.length === 0 && (
              <div className="text-sm text-gray-500 text-center py-8">
                No activities yet. Start by creating a lead!
              </div>
            )}
          </div>
        </div>
      </div>

      {/* New Lead Form Modal */}
      {showNewLeadForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
              <h2 className="text-lg font-semibold text-gray-900">New Lead</h2>
              <button
                onClick={() => setShowNewLeadForm(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <LeadForm
              onSubmit={(data) => {
                onCreateLead(data)
                setShowNewLeadForm(false)
              }}
              onCancel={() => setShowNewLeadForm(false)}
            />
          </div>
        </div>
      )}
    </div>
  )
}
