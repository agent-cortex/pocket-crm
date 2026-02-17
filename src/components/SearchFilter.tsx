import { Lead, FilterOptions, LeadStage } from '../types'

interface SearchFilterProps {
  filters: FilterOptions
  onFilterChange: (filters: FilterOptions) => void
  leads: Lead[]
}

export default function SearchFilter({ filters, onFilterChange, leads }: SearchFilterProps) {
  // Get unique sources and tags from all leads
  const allSources = Array.from(new Set(leads.map(l => l.source).filter(Boolean)))
  const allTags = Array.from(new Set(leads.flatMap(l => l.tags)))

  return (
    <div className="bg-white p-4 rounded-lg shadow space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Search */}
        <input
          type="text"
          placeholder="Search leads..."
          value={filters.search}
          onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
        />

        {/* Stage filter */}
        <select
          value={filters.stage}
          onChange={(e) => onFilterChange({ ...filters, stage: e.target.value as LeadStage | 'all' })}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
        >
          <option value="all">All Stages</option>
          <option value="New">New</option>
          <option value="Contacted">Contacted</option>
          <option value="Qualified">Qualified</option>
          <option value="Proposal">Proposal</option>
          <option value="Won">Won</option>
          <option value="Lost">Lost</option>
        </select>

        {/* Source filter */}
        <select
          value={filters.source}
          onChange={(e) => onFilterChange({ ...filters, source: e.target.value })}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
        >
          <option value="">All Sources</option>
          {allSources.map(source => (
            <option key={source} value={source}>{source}</option>
          ))}
        </select>

        {/* Reset filters */}
        <button
          onClick={() => onFilterChange({ search: '', stage: 'all', tags: [], source: '' })}
          className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm"
        >
          Reset Filters
        </button>
      </div>

      {/* Tag filter */}
      {allTags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <span className="text-sm text-gray-600">Tags:</span>
          {allTags.map(tag => (
            <button
              key={tag}
              onClick={() => {
                const newTags = filters.tags.includes(tag)
                  ? filters.tags.filter(t => t !== tag)
                  : [...filters.tags, tag]
                onFilterChange({ ...filters, tags: newTags })
              }}
              className={`px-2 py-1 rounded text-xs transition-colors ${
                filters.tags.includes(tag)
                  ? 'bg-indigo-600 text-white'
                  : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
