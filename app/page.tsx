'use client'

import React, { useState, useEffect, useCallback } from 'react'

export interface InterviewTarget {
  id: string
  name: string
  category: string
  priority: string
  status: 'active' | 'completed'
  targetDate: string | null
  createdAt: string
}

const CATEGORIES = [
  { value: 'spark', label: 'Spark / Big Data' },
  { value: 'dsa', label: 'DSA / Java Collections' },
  { value: 'system-design', label: 'System Design (HLD/LLD)' },
  { value: 'behavioral', label: 'Behavioral' },
  { value: 'technical', label: 'Technical Topic' },
  { value: 'other', label: 'Other' },
] as const

const PRIORITIES = [
  { value: 'high', label: 'High', color: '#ea4335' },
  { value: 'medium', label: 'Medium', color: '#fbbc05' },
  { value: 'low', label: 'Low', color: '#34a853' },
] as const

const STATUS_LABELS: Record<string, string> = {
  active: 'Active',
  completed: 'Completed',
}

export default function InterviewTracker() {
  const [targets, setTargets] = useState<InterviewTarget[]>([])
  const [newTargetName, setNewTargetName] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editData, setEditData] = useState<{
    name: string
    category: string
    priority: string
    targetDate: string
  }>({ name: '', category: 'spark', priority: 'medium', targetDate: '' })
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>('light')

  useEffect(() => {
    const saved = localStorage.getItem('leggetTargets')
    if (saved) {
      try {
        setTargets(JSON.parse(saved))
      } catch {}
    }
    const savedTheme = localStorage.getItem('leggetTheme') as 'light' | 'dark' | null
    if (savedTheme) {
      setTheme(savedTheme)
      document.documentElement.classList.toggle('dark', savedTheme === 'dark')
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark')
      document.documentElement.classList.add('dark')
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('leggetTargets', JSON.stringify(targets))
  }, [targets])

  const addTarget = (name: string, category: string, priority: string, targetDate: string | null) => {
    const newTarget: InterviewTarget = {
      id: Date.now().toString(),
      name,
      category,
      priority,
      status: 'active',
      targetDate,
      createdAt: new Date().toISOString(),
    }
    setTargets((prev) => [...prev, newTarget])
    setNewTargetName('')
  }

  const toggleStatus = (id: string) => {
    setTargets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: t.status === 'active' ? 'completed' : 'active' } : t))
    )
  }

  const deleteTarget = (id: string) => {
    if (window.confirm('Delete this target?')) {
      setTargets((prev) => prev.filter((t) => t.id !== id))
    }
  }

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTargetName.trim()) return
    addTarget(newTargetName, 'spark', 'medium', null)
    setIsModalOpen(false)
  }

  const openEditModal = (id: string) => {
    const target = targets.find((t) => t.id === id)
    if (!target) return
    setEditingId(id)
    setEditData({
      name: target.name,
      category: target.category,
      priority: target.priority,
      targetDate: target.targetDate || '',
    })
    setIsModalOpen(true)
  }

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editData.name.trim()) return
    if (editingId) {
      setTargets((prev) =>
        prev.map((t) =>
          t.id === editingId
            ? { ...t, name: editData.name, category: editData.category, priority: editData.priority, targetDate: editData.targetDate || null }
            : t
        )
      )
    }
    setEditingId(null)
    setEditData({ name: '', category: 'spark', priority: 'medium', targetDate: '' })
    setIsModalOpen(false)
  }

  const activeCount = targets.filter((t) => t.status === 'active').length
  const completedCount = targets.filter((t) => t.status === 'completed').length
  const completionPct = targets.length > 0 ? Math.round((completedCount / targets.length) * 100) : 0

  const priorityColor = (priority: string) => {
    const p = PRIORITIES.find((x) => x.value === priority)
    return p?.color || '#5f6368'
  }

  const statusPillStyles = (status: string) =>
    status === 'active'
      ? 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400'
      : 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400'

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light'
    setTheme(nextTheme)
    localStorage.setItem('leggetTheme', nextTheme)
    document.documentElement.classList.toggle('dark', nextTheme === 'dark')
  }

  const stats: Array<[string, number | string, string]> = [
    ['Total Targets', targets.length, '#e73a50'],
    ['Completed', completedCount, '#34a853'],
    ['Active', activeCount, '#e73a50'],
    ['Completion', `${completionPct}%`, '#1a73e8'],
  ]

  const sortedTargets = [...targets].sort((a, b) => {
    if (a.status !== b.status) return a.status === 'active' ? -1 : 1
    return a.priority.localeCompare(b.priority)
  })

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border py-4 px-4 md:px-8 shadow-sm">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500 to-pink-500 flex items-center justify-center shadow-lg shadow-red-200/50">
              <span className="text-white font-bold text-xs tracking-wider">L</span>
            </div>
            <h1 className="text-xl font-bold text-foreground tracking-tight">TrackMe</h1>
          </div>
          <div className="flex items-center gap-3 ml-auto">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-secondary text-muted transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 md:px-8 py-8 flex-grow">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {stats.map(([label, value, color]) => (
            <div key={label} className="bg-card p-5 rounded-xl border border-border shadow-sm">
              <p className="text-xs font-medium text-muted uppercase tracking-wider mb-2">{label}</p>
              <div className="flex items-end gap-1">
                <span className={`text-3xl font-bold ${color === '#e73a50' ? 'text-red-600' : color === '#34a853' ? 'text-green-600' : 'text-blue-600'}`}>{value}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm font-medium mb-2 text-muted">
            <span>Progress</span>
            <span>{completionPct}%</span>
          </div>
          <div className="h-2.5 bg-secondary rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all duration-500 ${completionPct === 100 ? 'bg-green-500' : 'bg-red-500'}`} style={{ width: `${completionPct}%` }} />
          </div>
          {completionPct === 100 && (
            <p className="mt-2 text-sm text-green-600">🎉 All targets completed!</p>
          )}
        </div>

        {/* Add Target Section */}
        <section className="mb-8">
          <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
            <h2 className="text-sm font-medium text-muted uppercase tracking-wider mb-4">Add Target</h2>
            <form onSubmit={handleAddSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md">
              <input
                type="text"
                className="flex-1 px-4 py-3 rounded-lg border border-border bg-white/50 focus:border-red-500 focus:ring-2 focus:ring-red-200 outline-none text-foreground transition-all"
                placeholder="e.g., Spark Streaming, Two Sum Java, System Design HLD"
                value={newTargetName}
                onChange={(e) => setNewTargetName(e.target.value)}
              />
              <button type="submit" className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium shadow-lg shadow-red-200/40 transition-all active:scale-95">
                Add Target
              </button>
            </form>
          </div>
        </section>

        {/* Targets List */}
        <section>
          <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-sm font-medium text-muted uppercase tracking-wider">My Targets ({targets.length})</h2>
            </div>

            {targets.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mx-auto mb-4">
                  📋
                </div>
                <p className="text-lg font-medium text-foreground mb-2">No targets yet</p>
                <p className="text-muted text-sm">Add your first interview preparation target above!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {sortedTargets.map((target) => (
                  <div key={target.id} className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-secondary transition-colors group animate-fade-in">
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <button
                        onClick={() => toggleStatus(target.id)}
                        className="w-5 h-5 rounded-full border-2 transition-colors focus:outline-none"
                        style={{
                          borderColor: target.status === 'completed' ? '#34a853' : '#ea4335',
                          backgroundColor: target.status === 'completed' ? '#34a853' : 'transparent',
                        }}
                        aria-label={target.status === 'completed' ? 'Mark as active' : 'Mark as completed'}
                      />
                      <div>
                        <h3 className={`font-medium text-foreground ${target.status === 'completed' ? 'line-through text-muted' : ''}`}>{target.name}</h3>
                        <p className="text-xs text-muted truncate">
                          {target.category.replace('-', ' ')} • {target.priority}
                          {target.targetDate ? ` • Due ${new Date(target.targetDate).toLocaleDateString()}` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-3">
                      <span
                        className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider`}
                        style={{ color: priorityColor(target.priority), backgroundColor: `${priorityColor(target.priority)}15` }}
                      >
                        {target.priority}
                      </span>
                      <span className={`text-xs font-medium ${statusPillStyles(target.status)} px-2 py-1 rounded-full`}>
                        {STATUS_LABELS[target.status]}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 ml-3">
                      <button
                        onClick={() => openEditModal(target.id)}
                        className="p-2 text-muted hover:text-red-600 transition-colors"
                        title="Edit"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => deleteTarget(target.id)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Empty State for completed all */}
        {targets.length > 0 && targets.every((t) => t.status === 'completed') && (
          <div className="mt-8 p-8 bg-green-50 border border-green-100 rounded-xl text-center">
            <h3 className="text-green-700 font-bold mb-2">All Targets Completed! 🎉</h3>
            <p className="text-green-600 text-sm">Great job. Time to add new targets for your next interview round.</p>
          </div>
        )}
      </main>

      {/* Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setIsModalOpen(false)}>
          <div className="bg-card rounded-xl border border-border shadow-xl p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-foreground mb-4">{editingId ? 'Edit Target' : 'Add Target Details'}</h2>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-muted mb-1">Target Name</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-white/50 focus:border-red-500 focus:ring-2 focus:ring-red-200 outline-none text-foreground transition-all"
                  value={editData.name}
                  onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted mb-1">Category</label>
                <select
                  className="w-full px-3 py-2 rounded-lg border border-border bg-white/50 focus:border-red-500 focus:ring-2 focus:ring-red-200 outline-none text-foreground transition-all"
                  value={editData.category}
                  onChange={(e) => setEditData({ ...editData, category: e.target.value })}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted mb-1">Priority</label>
                <select
                  className="w-full px-3 py-2 rounded-lg border border-border bg-white/50 focus:border-red-500 focus:ring-2 focus:ring-red-200 outline-none text-foreground transition-all"
                  value={editData.priority}
                  onChange={(e) => setEditData({ ...editData, priority: e.target.value })}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p.value} value={p.value} style={{ color: p.color }}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted mb-1">Target Date</label>
                <input
                  type="date"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-white/50 focus:border-red-500 focus:ring-2 focus:ring-red-200 outline-none text-foreground transition-all"
                  value={editData.targetDate}
                  onChange={(e) => setEditData({ ...editData, targetDate: e.target.value })}
                />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false)
                    setEditingId(null)
                    setEditData({ name: '', category: 'spark', priority: 'medium', targetDate: '' })
                  }}
                  className="px-4 py-2 rounded-lg border border-border text-muted hover:bg-secondary transition-colors"
                >
                  Cancel
                </button>
                <button type="submit" className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium shadow-lg shadow-red-200/40 transition-all active:scale-95">
                  {editingId ? 'Save Changes' : 'Save Target'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}