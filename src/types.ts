export type LeadStage = 'New' | 'Contacted' | 'Qualified' | 'Proposal' | 'Won' | 'Lost'

export type ActivityType = 'Email' | 'Call' | 'Meeting' | 'Note' | 'Task'

export type ActivityOutcome = 'Positive' | 'Neutral' | 'Negative' | 'No Response'

export interface Lead {
  id: string
  name: string
  company: string
  role: string
  email: string
  phone: string
  source: string
  tags: string[]
  stage: LeadStage
  value: number
  notes: string
  nextFollowUp: string | null // ISO date string
  createdAt: string
  updatedAt: string
}

export interface Activity {
  id: string
  leadId: string
  date: string // ISO date string
  type: ActivityType
  outcome: ActivityOutcome
  notes: string
  nextStep: string
  createdAt: string
}

export interface AppSettings {
  stages: LeadStage[]
}

export type ViewMode = 'dashboard' | 'kanban' | 'table' | 'detail'

export interface FilterOptions {
  search: string
  stage: LeadStage | 'all'
  tags: string[]
  source: string
}
