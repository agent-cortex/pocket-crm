import { useState } from 'react'
import { Lead, LeadStage, FilterOptions } from '../types'
import LeadForm from './LeadForm'
import SearchFilter from './SearchFilter'

interface TableViewProps {
  leads: Lead[]
  onOpenLead: (leadId: string) => void
  onUpdateLead: (id: string, updates: Partial<Lead>) => void
  onDeleteLead: (id: string) => void
  onCreateLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) => void
  filters: FilterOptions
  onFilterChange: (filters: FilterOptions) => void
}

type SortField = 'name' | 'company' | 'stage' | 'value' | 'createdAt' | 'nextFollowUp'
type SortDirection = 'asc' | 'desc'

export default function TableView({ 
  leads, 
  onOpenLead, 
  onUpdateLead,
  onDeleteLead,
  onCreateLead,
  filters,
  onFilterChange
}: TableViewProps) {
  const [showNewLeadForm, setShowNewLeadForm] = useState(false)
  const [sortField, setSortField] = useState<SortField>('createdAt')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')
  const [editingStage, setEditingStage] = useState<string | null>(null)

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const sortedLeads = [...leads].sort((a, b) => {
    let aVal: any = a[sortField]
    let bVal: any = b[sortField]

    if (sortField === 'createdAt' || sortField === 'nextFollowUp') {
      aVal = aVal ? new Date(aVal).getTime() : 0
      bVal = bVal ? new Date(bVal).getTime() : 0
    }

    if (typeof aVal === 'string') {
      aVal = aVal.toLowerCase()
      bVal = bVal.toLowerCase()
    }

    if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1
    if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1
    return 0
  })

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <span className="text-gray-400">↕</span>
    return sortDirection === 'asc' ? <span>↑</span> : <span>↓</span>
  }

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  const handleStageChange = (leadId: string, newStage: LeadStage) => {
    onUpdateLead(leadId, { stage: newStage })
    setEditingStage(null)
  }

  return (
    <div className="space-y-4">
      {/* Search, Filters, and Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <SearchFilter filters={filters} onFilterChange={onFilterChange} leads={leads} />
        <button
          onClick={() => setShowNewLeadForm(true)}
          className="w-full sm:w-auto px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm whitespace-nowrap"
        >
          + New Lead
        </button>
      </div>

      {/* Table - Desktop */}
      <div className="hidden lg:block bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  onClick={() => handleSort('name')}
                  className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                >
                  <div className="flex items-center gap-2">
                    Name <SortIcon field="name" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('company')}
                  className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                >
                  <div className="flex items-center gap-2">
                    Company <SortIcon field="company" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('stage')}
                  className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                >
                  <div className="flex items-center gap-2">
                    Stage <SortIcon field="stage" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('value')}
                  className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                >
                  <div className="flex items-center gap-2">
                    Value <SortIcon field="value" />
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Contact
                </th>
                <th
                  onClick={() => handleSort('nextFollowUp')}
                  className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                >
                  <div className="flex items-center gap-2">
                    Follow-up <SortIcon field="nextFollowUp" />
                  </div>
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sortedLeads.map(lead => (
                <tr key={lead.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => onOpenLead(lead.id)}>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="font-medium text-gray-900">{lead.name}</div>
                    <div className="text-sm text-gray-500">{lead.role}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                    {lead.company}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                    {editingStage === lead.id ? (
                      <select
                        value={lead.stage}
                        onChange={(e) => handleStageChange(lead.id, e.target.value as LeadStage)}
                        onBlur={() => setEditingStage(null)}
                        autoFocus
                        className="text-sm border-gray-300 rounded px-2 py-1"
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Qualified">Qualified</option>
                        <option value="Proposal">Proposal</option>
                        <option value="Won">Won</option>
                        <option value="Lost">Lost</option>
                      </select>
                    ) : (
                      <span
                        onClick={() => setEditingStage(lead.id)}
                        className={`px-2 py-1 text-xs font-medium rounded-full cursor-pointer hover:opacity-80
                          ${lead.stage === 'New' ? 'bg-gray-100 text-gray-800' : ''}
                          ${lead.stage === 'Contacted' ? 'bg-blue-100 text-blue-800' : ''}
                          ${lead.stage === 'Qualified' ? 'bg-purple-100 text-purple-800' : ''}
                          ${lead.stage === 'Proposal' ? 'bg-yellow-100 text-yellow-800' : ''}
                          ${lead.stage === 'Won' ? 'bg-green-100 text-green-800' : ''}
                          ${lead.stage === 'Lost' ? 'bg-red-100 text-red-800' : ''}
                        `}
                      >
                        {lead.stage}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-green-600">
                    ${lead.value.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                    <div>{lead.email}</div>
                    <div>{lead.phone}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm">
                    {lead.nextFollowUp ? (
                      <span className={
                        new Date(lead.nextFollowUp) < new Date() 
                          ? 'text-red-600 font-medium' 
                          : 'text-gray-600'
                      }>
                        {formatDate(lead.nextFollowUp)}
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-right text-sm" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => {
                        if (confirm(`Delete ${lead.name}?`)) {
                          onDeleteLead(lead.id)
                        }
                      }}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {sortedLeads.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No leads found. {filters.search || filters.stage !== 'all' ? 'Try adjusting filters.' : 'Create your first lead!'}
          </div>
        )}
      </div>

      {/* Card View - Mobile */}
      <div className="lg:hidden space-y-4">
        {sortedLeads.map(lead => (
          <div
            key={lead.id}
            onClick={() => onOpenLead(lead.id)}
            className="bg-white rounded-lg shadow p-4 cursor-pointer hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="font-medium text-gray-900">{lead.name}</div>
                <div className="text-sm text-gray-600">{lead.company} · {lead.role}</div>
              </div>
              <span className={`px-2 py-1 text-xs font-medium rounded-full
                ${lead.stage === 'New' ? 'bg-gray-100 text-gray-800' : ''}
                ${lead.stage === 'Contacted' ? 'bg-blue-100 text-blue-800' : ''}
                ${lead.stage === 'Qualified' ? 'bg-purple-100 text-purple-800' : ''}
                ${lead.stage === 'Proposal' ? 'bg-yellow-100 text-yellow-800' : ''}
                ${lead.stage === 'Won' ? 'bg-green-100 text-green-800' : ''}
                ${lead.stage === 'Lost' ? 'bg-red-100 text-red-800' : ''}
              `}>
                {lead.stage}
              </span>
            </div>
            <div className="text-sm text-gray-600 space-y-1">
              <div>📧 {lead.email}</div>
              <div>📞 {lead.phone}</div>
              {lead.nextFollowUp && (
                <div className={new Date(lead.nextFollowUp) < new Date() ? 'text-red-600' : ''}>
                  📅 Follow-up: {formatDate(lead.nextFollowUp)}
                </div>
              )}
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-sm font-medium text-green-600">${lead.value.toLocaleString()}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  if (confirm(`Delete ${lead.name}?`)) {
                    onDeleteLead(lead.id)
                  }
                }}
                className="text-sm text-red-600 hover:text-red-900"
              >
                Delete
              </button>
            </div>
          </div>
        ))}

        {sortedLeads.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No leads found. {filters.search || filters.stage !== 'all' ? 'Try adjusting filters.' : 'Create your first lead!'}
          </div>
        )}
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
