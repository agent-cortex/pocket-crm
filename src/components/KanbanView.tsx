import { useState } from 'react'
import { Lead, LeadStage, FilterOptions } from '../types'
import LeadForm from './LeadForm'
import SearchFilter from './SearchFilter'

interface KanbanViewProps {
  leads: Lead[]
  onOpenLead: (leadId: string) => void
  onUpdateLead: (id: string, updates: Partial<Lead>) => void
  onCreateLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) => void
  filters: FilterOptions
  onFilterChange: (filters: FilterOptions) => void
}

const stages: LeadStage[] = ['New', 'Contacted', 'Qualified', 'Proposal', 'Won', 'Lost']

const stageColors = {
  New: 'bg-gray-100 border-gray-300',
  Contacted: 'bg-blue-100 border-blue-300',
  Qualified: 'bg-purple-100 border-purple-300',
  Proposal: 'bg-yellow-100 border-yellow-300',
  Won: 'bg-green-100 border-green-300',
  Lost: 'bg-red-100 border-red-300',
}

export default function KanbanView({ 
  leads, 
  onOpenLead, 
  onUpdateLead, 
  onCreateLead,
  filters,
  onFilterChange
}: KanbanViewProps) {
  const [showNewLeadForm, setShowNewLeadForm] = useState(false)
  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null)

  const handleDragStart = (leadId: string) => {
    setDraggedLeadId(leadId)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (stage: LeadStage) => {
    if (draggedLeadId) {
      onUpdateLead(draggedLeadId, { stage })
      setDraggedLeadId(null)
    }
  }

  const getLeadsByStage = (stage: LeadStage) => {
    return leads.filter(lead => lead.stage === stage)
  }

  return (
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="flex items-center justify-between gap-4">
        <SearchFilter filters={filters} onFilterChange={onFilterChange} leads={leads} />
        <button
          onClick={() => setShowNewLeadForm(true)}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm whitespace-nowrap"
        >
          + New Lead
        </button>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {stages.map(stage => {
          const stageLeads = getLeadsByStage(stage)
          const stageValue = stageLeads.reduce((sum, lead) => sum + lead.value, 0)

          return (
            <div
              key={stage}
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(stage)}
              className="bg-gray-50 rounded-lg border-2 border-dashed border-gray-200 min-h-[400px]"
            >
              {/* Column Header */}
              <div className={`p-3 rounded-t-lg border-b-2 ${stageColors[stage]}`}>
                <h3 className="font-semibold text-gray-900 text-sm">{stage}</h3>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs text-gray-600">{stageLeads.length} leads</span>
                  <span className="text-xs font-medium text-gray-700">${stageValue.toLocaleString()}</span>
                </div>
              </div>

              {/* Leads */}
              <div className="p-2 space-y-2 max-h-[600px] overflow-y-auto">
                {stageLeads.map(lead => (
                  <div
                    key={lead.id}
                    draggable
                    onDragStart={() => handleDragStart(lead.id)}
                    onClick={() => onOpenLead(lead.id)}
                    className="bg-white p-3 rounded-lg shadow-sm border border-gray-200 cursor-move hover:shadow-md transition-shadow"
                  >
                    <div className="font-medium text-gray-900 text-sm truncate">{lead.name}</div>
                    <div className="text-xs text-gray-600 truncate">{lead.company}</div>
                    {lead.value > 0 && (
                      <div className="text-sm font-semibold text-green-600 mt-2">
                        ${lead.value.toLocaleString()}
                      </div>
                    )}
                    {lead.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {lead.tags.slice(0, 2).map(tag => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded text-xs"
                          >
                            {tag}
                          </span>
                        ))}
                        {lead.tags.length > 2 && (
                          <span className="text-xs text-gray-500">+{lead.tags.length - 2}</span>
                        )}
                      </div>
                    )}
                    {lead.nextFollowUp && (
                      <div className="text-xs text-orange-600 mt-2">
                        📅 {new Date(lead.nextFollowUp).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )
        })}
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
