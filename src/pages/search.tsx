import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import { getRecords } from '@/lib/records'
import { GlassCard } from '@/components/ui/glass-card'
import { GlassInput } from '@/components/ui/glass-input'
import { GlassSelect } from '@/components/ui/glass-select'
import { GlassButton } from '@/components/ui/glass-button'
import type { WorkerRecord } from '@/types'
import { Search as SearchIcon, SlidersHorizontal, X, Eye, Database, Shirt, User, Cpu } from 'lucide-react'

const DEMO_MODE = !supabase?.auth

const MACHINE_OPTIONS = [
  { value: '', label: 'All Machines' },
  { value: 'lockstitch', label: 'Lockstitch' },
  { value: 'overlock', label: 'Overlock' },
  { value: 'flatlock', label: 'Flatlock' },
  { value: 'buttonhole', label: 'Buttonhole' },
  { value: 'embroidery', label: 'Embroidery' },
]

export function SearchPage() {
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [records, setRecords] = useState<WorkerRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [machineFilter, setMachineFilter] = useState('')

  const loadRecords = useCallback(async () => {
    setLoading(true)
    try {
      const searchQuery = searchParams.get('q') || undefined
      const data = await getRecords(searchQuery, 100)
      setRecords(data)
    } catch (err) {
      console.error('Failed to load records:', err)
    } finally {
      setLoading(false)
    }
  }, [searchParams])

  useEffect(() => {
    if (!authLoading && !user && !DEMO_MODE) navigate('/login')
  }, [user, authLoading])

  useEffect(() => {
    if (user) loadRecords()
  }, [user, loadRecords])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    setSearchParams(params)
  }

  const clearFilters = () => {
    setQuery('')
    setMachineFilter('')
    setSearchParams(new URLSearchParams())
  }

  const filteredRecords = records.filter((r) => {
    if (machineFilter && r.machine !== machineFilter) return false
    return true
  })

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-100 to-blue-100 pb-20">
      <div className="pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="mb-6 animate-fade-in">
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-800 font-heading">Search Records</h1>
          <p className="text-gray-500 mt-1">Find worker records by name, ID, or style number.</p>
        </div>

        <GlassCard className="p-4 lg:p-6 mb-6 animate-slide-up">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by worker name, ID, or style number..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-white/20 border border-white/30 backdrop-blur-sm text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400/40 focus:border-purple-400/60 transition-all"
              />
            </div>
            <div className="flex gap-2">
              <GlassButton type="submit">
                <SearchIcon className="w-4 h-4" />
                Search
              </GlassButton>
              <GlassButton
                type="button"
                variant={showFilters ? 'primary' : 'secondary'}
                onClick={() => setShowFilters(!showFilters)}
              >
                <SlidersHorizontal className="w-4 h-4" />
              </GlassButton>
              {(query || machineFilter) && (
                <GlassButton type="button" variant="ghost" onClick={clearFilters}>
                  <X className="w-4 h-4" />
                </GlassButton>
              )}
            </div>
          </form>

          {showFilters && (
            <div className="mt-4 pt-4 border-t border-white/20 animate-slide-up-sm">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <GlassSelect
                  label="Machine Type"
                  options={MACHINE_OPTIONS}
                  value={machineFilter}
                  onChange={(e) => setMachineFilter(e.target.value)}
                />
              </div>
            </div>
          )}
        </GlassCard>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="text-center py-20 animate-fade-in">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Database className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-600">No records found</h3>
            <p className="text-gray-400 mt-1">Try adjusting your search or filters.</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-400 mb-4 animate-fade-in">
              Showing {filteredRecords.length} result{filteredRecords.length !== 1 ? 's' : ''}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
              {filteredRecords.map((record, i) => (
                <GlassCard
                  key={record.id}
                  className="p-5"
                  style={{ animationDelay: `${i * 0.05}s` }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-sm font-bold font-heading">
                        {record.worker_name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-800">{record.worker_name}</p>
                        <p className="text-xs text-gray-400">ID: {record.worker_id}</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                      {record.point} pts
                    </span>
                  </div>

                  <div className="space-y-1.5 text-sm">
                    <div className="flex items-center gap-2 text-gray-500">
                      <Shirt className="w-3.5 h-3.5" />
                      <span>{record.style_number}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-500">
                      <Cpu className="w-3.5 h-3.5" />
                      <span className="capitalize">{record.machine}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-500">
                      <User className="w-3.5 h-3.5" />
                      <span>Line {record.line_number}</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                    <span className="text-xs text-gray-400">
                      {new Date(record.created_at).toLocaleDateString()}
                    </span>
                    <button className="text-gray-400 hover:text-purple-500 transition-colors" title="View details">
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </GlassCard>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
