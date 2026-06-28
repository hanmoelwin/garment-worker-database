import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GlassCard } from '@/components/ui/glass-card'
import { GlassButton } from '@/components/ui/glass-button'
import { useAuth } from '@/hooks/useAuth'
import { getRecords, getStats } from '@/lib/records'
import type { WorkerRecord } from '@/types'
import { supabase } from '@/lib/supabase'
import { Users, Shirt, Database, Plus, ArrowUp, ArrowDown, Clock, Search, Eye } from 'lucide-react'

const DEMO_MODE = !supabase?.auth

const statIcons: Record<string, React.ReactNode> = {
  'Total Workers': <Users className="w-6 h-6" />,
  'Total Styles': <Shirt className="w-6 h-6" />,
  'Total Records': <Database className="w-6 h-6" />,
}

export function DashboardPage() {
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()
  const [records, setRecords] = useState<WorkerRecord[]>([])
  const [stats, setStats] = useState({ totalWorkers: 0, totalStyles: 0, totalRecords: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!authLoading && !user && !DEMO_MODE) {
      navigate('/login')
      return
    }
    if (user || DEMO_MODE) {
      loadData()
    }
  }, [user, authLoading])

  const loadData = async () => {
    try {
      const [recordsData, statsData] = await Promise.all([
        getRecords('', 10),
        getStats(),
      ])
      setRecords(recordsData)
      setStats(statsData)
    } catch (err) {
      console.error('Failed to load data:', err)
    } finally {
      setLoading(false)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-100 to-blue-100 pb-20">
      <div className="pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="mb-8 animate-fade-in">
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-800 font-heading">Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome back! Here's your factory overview.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6 mb-8">
          {[
            { title: 'Total Workers', value: stats.totalWorkers, change: '+12%', changeType: 'positive' as const },
            { title: 'Total Styles', value: stats.totalStyles, change: '+8%', changeType: 'positive' as const },
            { title: 'Total Records', value: stats.totalRecords, change: '+23%', changeType: 'positive' as const },
          ].map((stat, i) => (
            <GlassCard key={stat.title} className="p-6" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-800 mt-1 font-heading">{stat.value}</p>
                  <div className="flex items-center gap-1 mt-2">
                    {stat.changeType === 'positive' ? (
                      <ArrowUp className="w-3.5 h-3.5 text-green-500" />
                    ) : (
                      <ArrowDown className="w-3.5 h-3.5 text-red-500" />
                    )}
                    <span className={`text-xs font-medium ${stat.changeType === 'positive' ? 'text-green-500' : 'text-red-500'}`}>
                      {stat.change}
                    </span>
                    <span className="text-xs text-gray-400">vs last month</span>
                  </div>
                </div>
                <div className="w-12 h-12 rounded-xl bg-white/30 backdrop-blur-sm flex items-center justify-center text-purple-500">
                  {statIcons[stat.title]}
                </div>
              </div>
            </GlassCard>
          ))}
        </div>

        <GlassCard className="overflow-hidden">
          <div className="p-6 border-b border-white/20 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-purple-500" />
              <h2 className="text-lg font-semibold text-gray-800">Recent Records</h2>
            </div>
            <GlassButton variant="ghost" size="sm" onClick={() => navigate('/search')}>
              <Search className="w-4 h-4" />
              View All
            </GlassButton>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  {['Worker', 'Style #', 'SO #', 'Line', 'Point', 'Machine', 'Date'].map((header) => (
                    <th key={header} className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {header}
                    </th>
                  ))}
                  <th className="px-6 py-3" />
                </tr>
              </thead>
              <tbody>
                {records.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                      <Database className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p>No records found. Add your first record!</p>
                    </td>
                  </tr>
                ) : (
                  records.map((record, i) => (
                    <tr key={record.id} className="border-b border-white/10 hover:bg-white/10 transition-colors animate-fade-in" style={{ animationDelay: `${i * 0.03}s` }}>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm font-medium text-gray-800">{record.worker_name}</p>
                          <p className="text-xs text-gray-400">ID: {record.worker_id}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{record.style_number}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{record.so_number}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{record.line_number}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                          {record.point}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{record.machine}</td>
                      <td className="px-6 py-4 text-sm text-gray-400">
                        {new Date(record.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <button className="text-gray-400 hover:text-purple-500 transition-colors" title="View details">
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>

      <button
        onClick={() => navigate('/add-record')}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-xl shadow-purple-500/30 flex items-center justify-center hover:from-purple-600 hover:to-pink-600 hover:scale-110 transition-all duration-300 z-40"
      >
        <Plus className="w-7 h-7" />
      </button>
    </div>
  )
}
