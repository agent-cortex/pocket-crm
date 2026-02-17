import { useState } from 'react'
import { Lead, Activity, LeadStage, ActivityType, ActivityOutcome } from '../types'

interface LeadDetailProps {
  lead: Lead
  activities: Activity[]
  onUpdateLead: (id: string, updates: Partial<Lead>) => void
  onDeleteLead: (id: string) => void
  onCreateActivity: (activity: Omit<Activity, 'id' | 'createdAt'>) => void
  onDeleteActivity: (id: string) => void
  onClose: () => void
}

export default function LeadDetail({
  lead,
  activities,
  onUpdateLead,
  onDeleteLead,
  onCreateActivity,
  onDeleteActivity,
  onClose
}: LeadDetailProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [showActivityForm, setShowActivityForm] = useState(false)
  
  // Form states
  const [editForm, setEditForm] = useState(lead)
  const [activityForm, setActivityForm] = useState({
    date: new Date().toISOString().split('T')[0],
    type: 'Note' as ActivityType,
    outcome: 'Neutral' as ActivityOutcome,
    notes: '',
    nextStep: ''
  })

  const handleSave = () => {
    onUpdateLead(lead.id, editForm)
    setIsEditing(false)
  }

  const handleAddActivity = () => {
    onCreateActivity({
      leadId: lead.id,
      ...activityForm
    })
    setActivityForm({
      date: new Date().toISOString().split('T')[0],
      type: 'Note',
      outcome: 'Neutral',
      notes: '',
      nextStep: ''
    })
    setShowActivityForm(false)
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric' 
    })
  }

  const formatDateTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    })
  }

  return (
    <div className="bg-white rounded-lg shadow-lg">
      {/* Header */}
      <div className="p-4 sm:p-6 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-4">
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ←
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{lead.name}</h1>
            <p className="text-sm sm:text-base text-gray-600">{lead.company} · {lead.role}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {!isEditing ? (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm"
              >
                Edit
              </button>
              <button
                onClick={() => {
                  if (confirm(`Delete ${lead.name}?`)) {
                    onDeleteLead(lead.id)
                  }
                }}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
              >
                Delete
              </button>
            </>
          ) : (
            <>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setEditForm(lead)
                  setIsEditing(false)
                }}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 text-sm"
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 sm:p-6 space-y-6">
        {/* Lead Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              ) : (
                <div className="text-gray-900">{lead.name}</div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editForm.company}
                  onChange={(e) => setEditForm({ ...editForm, company: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              ) : (
                <div className="text-gray-900">{lead.company}</div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editForm.role}
                  onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              ) : (
                <div className="text-gray-900">{lead.role}</div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              {isEditing ? (
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              ) : (
                <a href={`mailto:${lead.email}`} className="text-indigo-600 hover:underline">
                  {lead.email}
                </a>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              {isEditing ? (
                <input
                  type="tel"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              ) : (
                <a href={`tel:${lead.phone}`} className="text-indigo-600 hover:underline">
                  {lead.phone}
                </a>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Stage</label>
              {isEditing ? (
                <select
                  value={editForm.stage}
                  onChange={(e) => setEditForm({ ...editForm, stage: e.target.value as LeadStage })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Qualified">Qualified</option>
                  <option value="Proposal">Proposal</option>
                  <option value="Won">Won</option>
                  <option value="Lost">Lost</option>
                </select>
              ) : (
                <span className={`inline-block px-3 py-1 text-sm font-medium rounded-full
                  ${lead.stage === 'New' ? 'bg-gray-100 text-gray-800' : ''}
                  ${lead.stage === 'Contacted' ? 'bg-blue-100 text-blue-800' : ''}
                  ${lead.stage === 'Qualified' ? 'bg-purple-100 text-purple-800' : ''}
                  ${lead.stage === 'Proposal' ? 'bg-yellow-100 text-yellow-800' : ''}
                  ${lead.stage === 'Won' ? 'bg-green-100 text-green-800' : ''}
                  ${lead.stage === 'Lost' ? 'bg-red-100 text-red-800' : ''}
                `}>
                  {lead.stage}
                </span>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Value</label>
              {isEditing ? (
                <input
                  type="number"
                  value={editForm.value}
                  onChange={(e) => setEditForm({ ...editForm, value: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              ) : (
                <div className="text-green-600 font-semibold text-lg">${lead.value.toLocaleString()}</div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Source</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editForm.source}
                  onChange={(e) => setEditForm({ ...editForm, source: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              ) : (
                <div className="text-gray-900">{lead.source}</div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tags</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editForm.tags.join(', ')}
                  onChange={(e) => setEditForm({ ...editForm, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) })}
                  placeholder="Comma separated"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              ) : (
                <div className="flex flex-wrap gap-2">
                  {lead.tags.map(tag => (
                    <span key={tag} className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-sm">
                      {tag}
                    </span>
                  ))}
                  {lead.tags.length === 0 && <span className="text-gray-400">-</span>}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Next Follow-up</label>
              {isEditing ? (
                <input
                  type="date"
                  value={editForm.nextFollowUp || ''}
                  onChange={(e) => setEditForm({ ...editForm, nextFollowUp: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              ) : (
                <div className={`${lead.nextFollowUp && new Date(lead.nextFollowUp) < new Date() ? 'text-red-600 font-medium' : 'text-gray-900'}`}>
                  {lead.nextFollowUp ? formatDate(lead.nextFollowUp) : '-'}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
          {isEditing ? (
            <textarea
              value={editForm.notes}
              onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          ) : (
            <div className="text-gray-900 whitespace-pre-wrap bg-gray-50 p-4 rounded-lg">
              {lead.notes || <span className="text-gray-400">No notes</span>}
            </div>
          )}
        </div>

        {/* Activity Log */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">📝 Activity Log ({activities.length})</h2>
            <button
              onClick={() => setShowActivityForm(!showActivityForm)}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm"
            >
              + Log Activity
            </button>
          </div>

          {/* Activity Form */}
          {showActivityForm && (
            <div className="bg-gray-50 p-4 rounded-lg mb-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={activityForm.date}
                    onChange={(e) => setActivityForm({ ...activityForm, date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <select
                    value={activityForm.type}
                    onChange={(e) => setActivityForm({ ...activityForm, type: e.target.value as ActivityType })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Email">Email</option>
                    <option value="Call">Call</option>
                    <option value="Meeting">Meeting</option>
                    <option value="Note">Note</option>
                    <option value="Task">Task</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Outcome</label>
                  <select
                    value={activityForm.outcome}
                    onChange={(e) => setActivityForm({ ...activityForm, outcome: e.target.value as ActivityOutcome })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Positive">Positive</option>
                    <option value="Neutral">Neutral</option>
                    <option value="Negative">Negative</option>
                    <option value="No Response">No Response</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  value={activityForm.notes}
                  onChange={(e) => setActivityForm({ ...activityForm, notes: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Next Step</label>
                <input
                  type="text"
                  value={activityForm.nextStep}
                  onChange={(e) => setActivityForm({ ...activityForm, nextStep: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleAddActivity}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
                >
                  Save Activity
                </button>
                <button
                  onClick={() => setShowActivityForm(false)}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Activity List */}
          <div className="space-y-3">
            {activities.map(activity => (
              <div key={activity.id} className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="flex-shrink-0 w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-sm">
                      {activity.type === 'Email' && '📧'}
                      {activity.type === 'Call' && '📞'}
                      {activity.type === 'Meeting' && '🤝'}
                      {activity.type === 'Note' && '📝'}
                      {activity.type === 'Task' && '✅'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-medium text-gray-900">{activity.type}</span>
                        <span className="text-sm text-gray-500">·</span>
                        <span className="text-sm text-gray-500">{formatDate(activity.date)}</span>
                        <span className={`px-2 py-0.5 text-xs rounded-full
                          ${activity.outcome === 'Positive' ? 'bg-green-100 text-green-800' : ''}
                          ${activity.outcome === 'Neutral' ? 'bg-gray-100 text-gray-800' : ''}
                          ${activity.outcome === 'Negative' ? 'bg-red-100 text-red-800' : ''}
                          ${activity.outcome === 'No Response' ? 'bg-yellow-100 text-yellow-800' : ''}
                        `}>
                          {activity.outcome}
                        </span>
                      </div>
                      {activity.notes && (
                        <p className="text-sm text-gray-600 mb-2">{activity.notes}</p>
                      )}
                      {activity.nextStep && (
                        <p className="text-sm text-indigo-600">→ Next: {activity.nextStep}</p>
                      )}
                      <p className="text-xs text-gray-400 mt-1">{formatDateTime(activity.createdAt)}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (confirm('Delete this activity?')) {
                        onDeleteActivity(activity.id)
                      }
                    }}
                    className="text-red-600 hover:text-red-900 text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {activities.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No activities logged yet. Log your first interaction!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
