'use client'

import React, { useState, useEffect } from 'react'

export interface InterviewTarget {
  id: string
  name: string
  category: string
  priority: string
  status: 'active' | 'completed'
  targetDate: string | null
  createdAt: string
}

interface PlanTask {
  id: string
  text: string
}

interface WeekPlan {
  week: number
  title: string
  focus: string
  tasks: PlanTask[]
}

type Tab = 'today' | 'plan' | 'targets'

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

const PLAN_START = new Date(2026, 11, 20)

const WEEKLY_PLAN: WeekPlan[] = [
  {
    week: 1,
    title: 'Java Fundamentals & DSA Basics',
    focus: 'Collections, Streams, arrays, and JVM basics',
    tasks: [
      { id: 'w1-1', text: 'Java Collections deep dive (List, Set, Map interfaces + implementations)' },
      { id: 'w1-2', text: 'Java 8+ Streams: solve 3 practice problems' },
      { id: 'w1-3', text: 'Array problems: Two Sum, Reverse Linked List, Max Subarray' },
      { id: 'w1-4', text: 'JVM basics: GC types, memory areas (heap / non-heap)' },
      { id: 'w1-5', text: 'Set up your tracker: add 5 DSA targets' },
    ],
  },
  {
    week: 2,
    title: 'Medium DSA + HashMaps + Trees',
    focus: 'HashMaps, tree traversals, binary search, BFS/DFS grids',
    tasks: [
      { id: 'w2-1', text: 'HashMap problems: First Unique Character, Ransom Note, Contains Duplicate' },
      { id: 'w2-2', text: 'Tree traversals: inorder, preorder, postorder (recursive + iterative)' },
      { id: 'w2-3', text: 'BFS/DFS on grid problems' },
      { id: 'w2-4', text: 'Binary search: Find Peak Element, Search in Rotated Sorted Array' },
      { id: 'w2-5', text: 'Update tracker with this week progress' },
    ],
  },
  {
    week: 3,
    title: 'Graphs + DP Fundamentals',
    focus: 'Graph traversal, dynamic programming, sliding window, concurrency basics',
    tasks: [
      { id: 'w3-1', text: 'Graph problems: Number of Islands, Word Ladder, Shortest Path in Binary Matrix' },
      { id: 'w3-2', text: 'DP problems: Climbing Stairs, Fibonacci, House Robber' },
      { id: 'w3-3', text: 'Sliding window: Longest Substring Without Repeating Characters, Maximum Sliding Window' },
      { id: 'w3-4', text: 'Java CompletableFuture basics (concurrency)' },
      { id: 'w3-5', text: 'Track 3 completed targets this week' },
    ],
  },
  {
    week: 4,
    title: 'System Design Foundations',
    focus: 'Design Twitter simplified, Spark architecture, LLD parking lot and rate limiter',
    tasks: [
      { id: 'w4-1', text: 'Read: Design Twitter (simplified) - client, server, database' },
      { id: 'w4-2', text: 'Read: Spark architecture overview (DAG, executors, drivers)' },
      { id: 'w4-3', text: 'LLD: Design Parking Lot in Java' },
      { id: 'w4-4', text: 'LLD: Design Rate Limiter with token bucket algorithm' },
      { id: 'w4-5', text: 'Add 2 system design targets to tracker' },
    ],
  },
  {
    week: 5,
    title: 'Advanced System Design (Spark focus)',
    focus: 'Real-time pipelines, partitioning, windowing, Kafka patterns',
    tasks: [
      { id: 'w5-1', text: 'Design a real-time data pipeline: source to processing to sink' },
      { id: 'w5-2', text: 'Spark partitioning and parallelism concepts' },
      { id: 'w5-3', text: 'Windowing functions: tumbling, sliding, session windows' },
      { id: 'w5-4', text: 'Kafka integration patterns' },
      { id: 'w5-5', text: 'Add 1 Spark-specific design target' },
    ],
  },
  {
    week: 6,
    title: 'Behavioral + Resume Polish',
    focus: 'STAR stories, quantified resume bullets, 60-second intro',
    tasks: [
      { id: 'w6-1', text: 'Write 3 behavioral stories using STAR format' },
      { id: 'w6-2', text: 'Quantify 3 resume bullet points with metrics' },
      { id: 'w6-3', text: 'Practice introducing yourself in 60 seconds' },
      { id: 'w6-4', text: 'Mock a behavioral interview with a friend or record yourself' },
      { id: 'w6-5', text: 'Update resume with Spark-specific metrics' },
    ],
  },
  {
    week: 7,
    title: 'Mock Interviews (Full Practice)',
    focus: 'Two coding mocks, one system design mock, five STAR stories',
    tasks: [
      { id: 'w7-1', text: 'Mock coding round 1: medium DSA problem (45 mins)' },
      { id: 'w7-2', text: 'Mock coding round 2: hard DSA problem (45 mins)' },
      { id: 'w7-3', text: 'Mock system design: real-time processing system (60 mins)' },
      { id: 'w7-4', text: 'Prepare 5 STAR stories' },
      { id: 'w7-5', text: 'Track mock interview results in the tracker' },
    ],
  },
  {
    week: 8,
    title: 'Final Polish & Referrals',
    focus: 'Apply, resume review, write up learnings, light maintenance',
    tasks: [
      { id: 'w8-1', text: 'Apply to target companies via referral contacts' },
      { id: 'w8-2', text: 'Final resume review: remove fluff, add metrics' },
      { id: 'w8-3', text: 'Write a technical blog post or summary of learnings' },
      { id: 'w8-4', text: 'Light DSA maintenance: 3 easy problems' },
      { id: 'w8-5', text: 'Rest before your first interview' },
    ],
  },
]

const DAILY_ITEMS = [
  { id: 'leetcode', label: '1 LeetCode problem (medium, Java)', detail: '~45 min' },
  { id: 'java', label: '1 Java concept review (Collections, Streams, or concurrency)', detail: '~20 min' },
  { id: 'tracker', label: 'Update your tracker (add or complete a target)', detail: '~5 min' },
] as const

const dateKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

function weekNumberToday() {
  const startUtc = Date.UTC(PLAN_START.getFullYear(), PLAN_START.getMonth(), PLAN_START.getDate())
  const now = new Date()
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  const days = Math.round((todayUtc - startUtc) / 86400000)
  if (days < 0) return 1
  return Math.min(8, Math.floor(days / 7) + 1)
}

function priorityRank(priority: string) {
  if (priority === 'high') return 0
  if (priority === 'medium') return 1
  if (priority === 'low') return 2
  return 3
}

export default function TrackMe() {
  const [tab, setTab] = useState<Tab>('today')
  const [targets, setTargets] = useState<InterviewTarget[]>([])
  const [planDone, setPlanDone] = useState<Record<string, boolean>>({})
  const [dailyDone, setDailyDone] = useState<Record<string, string[]>>({})
  const [reminderOn, setReminderOn] = useState(false)
  const [reminderTime, setReminderTime] = useState('18:00')
  const [reminderError, setReminderError] = useState('')
  const [hydrated, setHydrated] = useState(false)

  const [newTargetName, setNewTargetName] = useState('')
  const [newCategory, setNewCategory] = useState('spark')
  const [newPriority, setNewPriority] = useState('medium')
  const [newDate, setNewDate] = useState('')

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editData, setEditData] = useState({
    name: '',
    category: 'spark',
    priority: 'medium',
    targetDate: '',
  })
  const [isModalOpen, setIsModalOpen] = useState(false)

  const [theme, setTheme] = useState<'light' | 'dark'>('light')

  useEffect(() => {
    const savedTargets = localStorage.getItem('leggetTargets')
    if (savedTargets) {
      try {
        setTargets(JSON.parse(savedTargets))
      } catch {}
    }
    const savedPlan = localStorage.getItem('trackmePlanDone')
    if (savedPlan) {
      try {
        setPlanDone(JSON.parse(savedPlan))
      } catch {}
    }
    const savedDaily = localStorage.getItem('trackmeDaily')
    if (savedDaily) {
      try {
        setDailyDone(JSON.parse(savedDaily))
      } catch {}
    }
    const savedReminder = localStorage.getItem('trackmeReminder')
    if (savedReminder) {
      try {
        const parsed = JSON.parse(savedReminder)
        setReminderOn(Boolean(parsed.on))
        if (parsed.time) setReminderTime(parsed.time)
      } catch {}
    }
    const savedTheme = localStorage.getItem('leggetTheme') as 'light' | 'dark' | null
    const resolvedTheme = savedTheme ?? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    setTheme(resolvedTheme)
    document.documentElement.classList.toggle('dark', resolvedTheme === 'dark')
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    localStorage.setItem('leggetTargets', JSON.stringify(targets))
  }, [targets, hydrated])

  useEffect(() => {
    if (!hydrated) return
    localStorage.setItem('trackmePlanDone', JSON.stringify(planDone))
  }, [planDone, hydrated])

  useEffect(() => {
    if (!hydrated) return
    localStorage.setItem('trackmeDaily', JSON.stringify(dailyDone))
  }, [dailyDone, hydrated])

  useEffect(() => {
    if (!hydrated) return
    localStorage.setItem('trackmeReminder', JSON.stringify({ on: reminderOn, time: reminderTime }))
  }, [reminderOn, reminderTime, hydrated])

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
    addTarget(newTargetName.trim(), newCategory, newPriority, newDate || null)
    setNewTargetName('')
    setNewDate('')
  }

  const togglePlanTask = (id: string) => {
    setPlanDone((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const toggleDaily = (id: string) => {
    const key = dateKey(new Date())
    setDailyDone((prev) => {
      const current = prev[key] || []
      return {
        ...prev,
        [key]: current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
      }
    })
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

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingId(null)
    setEditData({ name: '', category: 'spark', priority: 'medium', targetDate: '' })
  }

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editData.name.trim()) return
    if (editingId) {
      setTargets((prev) =>
        prev.map((t) =>
          t.id === editingId
            ? {
                ...t,
                name: editData.name,
                category: editData.category,
                priority: editData.priority,
                targetDate: editData.targetDate || null,
              }
            : t
        )
      )
    }
    closeModal()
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

  const todayKey = dateKey(new Date())
  const todayDone = dailyDone[todayKey] || []
  const todayDoneCount = DAILY_ITEMS.filter((item) => todayDone.includes(item.id)).length
  const week = weekNumberToday()
  const weekPlan = WEEKLY_PLAN.find((w) => w.week === week) || WEEKLY_PLAN[0]
  const weekTasksDone = weekPlan.tasks.filter((t) => planDone[t.id]).length
  const overallTasksDone = WEEKLY_PLAN.reduce((acc, w) => acc + w.tasks.filter((t) => planDone[t.id]).length, 0)
  const overallTotal = WEEKLY_PLAN.reduce((acc, w) => acc + w.tasks.length, 0)

  const sortedTargets = [...targets].sort((a, b) => {
    if (a.status !== b.status) return a.status === 'active' ? -1 : 1
    const diff = priorityRank(a.priority) - priorityRank(b.priority)
    if (diff !== 0) return diff
    return (a.targetDate || '9999-12-31').localeCompare(b.targetDate || '9999-12-31')
  })

  useEffect(() => {
    if (!reminderOn) return
    if (!('Notification' in window)) return
    if (Notification.permission !== 'granted') return

    const check = () => {
      const now = new Date()
      const parts = reminderTime.split(':').map((v) => parseInt(v, 10))
      const hour = parts[0]
      const minute = parts[1]
      if (now.getHours() !== hour || now.getMinutes() < minute) return
      const firedKey = `trackmeReminderFired:${dateKey(now)}`
      if (localStorage.getItem(firedKey)) return
      localStorage.setItem(firedKey, '1')
      const body = `Week ${week} - ${weekPlan.title}. Daily goals: ${todayDoneCount}/${DAILY_ITEMS.length} done.`
      try {
        new Notification('TrackMe daily push', { body, tag: 'trackme-daily' })
      } catch {}
    }

    check()
    const id = setInterval(check, 30000)
    return () => clearInterval(id)
  }, [reminderOn, reminderTime, week, todayDoneCount])

  const toggleReminders = async () => {
    setReminderError('')
    if (reminderOn) {
      setReminderOn(false)
      return
    }
    if (typeof window === 'undefined' || typeof Notification === 'undefined') {
      setReminderError('This browser does not support notifications.')
      return
    }
    if (Notification.permission === 'default') {
      const result = await Notification.requestPermission()
      if (result !== 'granted') {
        setReminderError('Notifications were blocked. Allow notifications for this site in your browser settings, then turn reminders on again.')
        return
      }
    }
    if (Notification.permission !== 'granted') {
      setReminderError('Notifications are not allowed for this site. Enable them in your browser settings and try again.')
      return
    }
    setReminderOn(true)
  }

  const renderCheckbox = (id: string, done: boolean, onToggle: () => void, label: string, detail?: string) => (
    <button
      key={id}
      onClick={onToggle}
      className={`w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-colors ${
        done ? 'border-green-300 bg-green-50 dark:bg-green-900/20' : 'border-border hover:bg-secondary'
      }`}
    >
      <span
        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-xs text-white shrink-0 ${
          done ? 'bg-green-600 border-green-600' : 'border-muted'
        }`}
      >
        {done ? '✓' : ''}
      </span>
      <span className={`flex-1 text-sm ${done ? 'line-through text-muted' : 'text-foreground'}`}>{label}</span>
      {detail && <span className="text-xs text-muted shrink-0">{detail}</span>}
    </button>
  )

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300 flex flex-col">
      <header className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border py-4 px-4 md:px-8 shadow-sm">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500 to-pink-500 flex items-center justify-center shadow-lg shadow-red-200/50">
                <span className="text-white font-bold text-xs">T</span>
              </div>
              <h1 className="text-xl font-bold text-foreground tracking-tight">TrackMe</h1>
            </div>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-secondary text-muted transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
          </div>
          <nav className="mt-4">
            <div className="flex gap-1 bg-secondary p-1 rounded-xl">
              {(['today', 'plan', 'targets'] as Tab[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    tab === t ? 'bg-card text-foreground shadow-sm' : 'text-muted hover:text-foreground'
                  }`}
                >
                  {t === 'today' ? 'Today' : t === 'plan' ? '8-Week Plan' : 'Targets'}
                </button>
              ))}
            </div>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 md:px-8 py-8 flex-grow">
        {tab === 'today' && (
          <div className="space-y-6">
            <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <p className="text-xs font-medium text-muted uppercase tracking-wider">Week {week} of 8</p>
                <span className="text-xs font-medium px-2 py-1 rounded-full bg-secondary text-foreground">
                  {weekTasksDone}/{weekPlan.tasks.length} week tasks
                </span>
              </div>
              <h2 className="text-xl font-bold text-foreground mb-1">{weekPlan.title}</h2>
              <p className="text-sm text-muted">{weekPlan.focus}</p>
              <div className="mt-4 h-2 bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full bg-red-600 rounded-full transition-all duration-500"
                  style={{ width: `${weekPlan.tasks.length ? (weekTasksDone / weekPlan.tasks.length) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-sm font-medium text-muted uppercase tracking-wider">Today's non-negotiables</h2>
                <span className="text-sm font-semibold text-foreground">
                  {todayDoneCount}/{DAILY_ITEMS.length}
                </span>
              </div>
              <div className="space-y-3">
                {DAILY_ITEMS.map((item) =>
                  renderCheckbox(
                    item.id,
                    todayDone.includes(item.id),
                    () => toggleDaily(item.id),
                    item.label,
                    item.detail
                  )
                )}
              </div>
              {todayDoneCount === DAILY_ITEMS.length && (
                <p className="mt-4 text-sm text-green-700 dark:text-green-400 font-medium">
                  🎉 Daily goals complete. Nice work.
                </p>
              )}
            </div>

            <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
              <h2 className="text-sm font-medium text-muted uppercase tracking-wider mb-4">This week's plan</h2>
              <div className="space-y-3">
                {weekPlan.tasks.map((task) =>
                  renderCheckbox(
                    task.id,
                    Boolean(planDone[task.id]),
                    () => togglePlanTask(task.id),
                    task.text
                  )
                )}
              </div>
            </div>

            <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
              <h2 className="text-sm font-medium text-muted uppercase tracking-wider mb-2">Daily reminder</h2>
              <p className="text-xs text-muted mb-4">
                Gets a browser notification at your chosen time while this page is open or in a background tab. It does
                not fire if the browser is fully closed - true background push needs a small server, see the note at the
                bottom.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-border bg-white/50 text-foreground outline-none focus:border-red-500 focus:ring-2 focus:ring-red-200 transition-all"
                  aria-label="Reminder time"
                />
                <button
                  onClick={toggleReminders}
                  className={`px-4 py-2 rounded-lg font-medium transition-all active:scale-95 ${
                    reminderOn
                      ? 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-200/40'
                      : 'border border-border text-foreground hover:bg-secondary'
                  }`}
                >
                  {reminderOn ? 'Reminders on' : 'Turn on reminders'}
                </button>
              </div>
              {reminderOn && (
                <p className="mt-3 text-xs text-green-700 dark:text-green-400">
                  Reminder set for {reminderTime}. Keep this tab open (even in the background) for the notification to fire.
                </p>
              )}
              {reminderError && <p className="mt-3 text-xs text-red-600">{reminderError}</p>}
            </div>

            <button
              onClick={() => setTab('plan')}
              className="w-full py-3 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-secondary transition-colors"
            >
              View the full 8-week plan →
            </button>
          </div>
        )}

        {tab === 'plan' && (
          <div className="space-y-4">
            <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
              <h2 className="text-lg font-bold text-foreground mb-1">8-week prep plan</h2>
              <p className="text-sm text-muted">
                {overallTasksDone} of {overallTotal} plan tasks done. Current focus: Week {week}.
              </p>
              <div className="mt-4 h-2.5 bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full bg-red-600 rounded-full transition-all duration-500"
                  style={{ width: `${overallTotal ? (overallTasksDone / overallTotal) * 100 : 0}%` }}
                />
              </div>
            </div>

            {WEEKLY_PLAN.map((w) => {
              const done = w.tasks.filter((t) => planDone[t.id]).length
              const isCurrent = w.week === week
              return (
                <div
                  key={w.week}
                  className={`bg-card p-6 rounded-xl border shadow-sm ${
                    isCurrent ? 'border-red-400 dark:border-red-700' : 'border-border'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <h3 className="font-bold text-foreground">
                      Week {w.week} — {w.title}
                      {isCurrent && (
                        <span className="ml-2 align-middle text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-red-600 text-white">
                          current
                        </span>
                      )}
                    </h3>
                    <span className="text-xs font-medium px-2 py-1 rounded-full bg-secondary text-foreground">
                      {done}/{w.tasks.length}
                    </span>
                  </div>
                  <p className="text-sm text-muted mb-4">{w.focus}</p>
                  <div className="space-y-2">
                    {w.tasks.map((task) =>
                      renderCheckbox(task.id, Boolean(planDone[task.id]), () => togglePlanTask(task.id), task.text)
                    )}
                  </div>
                </div>
              )
            })}

            <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
              <h3 className="font-bold text-foreground mb-2">Interview phase (weeks 9-10)</h3>
              <p className="text-sm text-muted">
                Schedule interviews progressively instead of stacking them. Between interviews, do light review rather than
                cramming. After each interview, write a short debrief: what went well, what to improve, and update the
                tracker. Keep daily LeetCode and Java reviews going through the interview phase.
              </p>
            </div>
          </div>
        )}

        {tab === 'targets' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
                ['Total Targets', targets.length, '#e73a50'],
                ['Completed', completedCount, '#34a853'],
                ['Active', activeCount, '#e73a50'],
                ['Completion', `${completionPct}%`, '#1a73e8'],
              ].map(([label, value, color]) => (
                <div key={label as string} className="bg-card p-5 rounded-xl border border-border shadow-sm">
                  <p className="text-xs font-medium text-muted uppercase tracking-wider mb-2">{label as string}</p>
                  <div className="flex items-end gap-1">
                    <span
                      className={`text-3xl font-bold ${
                        color === '#e73a50'
                          ? 'text-red-600'
                          : color === '#34a853'
                          ? 'text-green-600'
                          : 'text-blue-600'
                      }`}
                    >
                      {value as string | number}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <div className="flex justify-between text-sm font-medium mb-2 text-muted">
                <span>Progress</span>
                <span>{completionPct}%</span>
              </div>
              <div className="h-2.5 bg-secondary rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    completionPct === 100 ? 'bg-green-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${completionPct}%` }}
                />
              </div>
              {completionPct === 100 && targets.length > 0 && (
                <p className="mt-2 text-sm text-green-600">🎉 All targets completed!</p>
              )}
            </div>

            <section className="bg-card p-6 rounded-xl border border-border shadow-sm">
              <h2 className="text-sm font-medium text-muted uppercase tracking-wider mb-4">Add Target</h2>
              <form onSubmit={handleAddSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  className="sm:col-span-2 px-4 py-3 rounded-lg border border-border bg-white/50 focus:border-red-500 focus:ring-2 focus:ring-red-200 outline-none text-foreground transition-all"
                  placeholder="e.g., Spark Streaming, Two Sum Java, System Design HLD"
                  value={newTargetName}
                  onChange={(e) => setNewTargetName(e.target.value)}
                />
                <select
                  className="px-4 py-3 rounded-lg border border-border bg-white/50 focus:border-red-500 focus:ring-2 focus:ring-red-200 outline-none text-foreground transition-all"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  aria-label="Category"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <select
                  className="px-4 py-3 rounded-lg border border-border bg-white/50 focus:border-red-500 focus:ring-2 focus:ring-red-200 outline-none text-foreground transition-all"
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value)}
                  aria-label="Priority"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  className="px-4 py-3 rounded-lg border border-border bg-white/50 focus:border-red-500 focus:ring-2 focus:ring-red-200 outline-none text-foreground transition-all"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  aria-label="Target date"
                />
                <button
                  type="submit"
                  className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium shadow-lg shadow-red-200/40 transition-all active:scale-95"
                >
                  Add Target
                </button>
              </form>
            </section>

            <section className="bg-card p-6 rounded-xl border border-border shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-sm font-medium text-muted uppercase tracking-wider">
                  My Targets ({targets.length})
                </h2>
              </div>

              {targets.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mx-auto mb-4">📋</div>
                  <p className="text-lg font-medium text-foreground mb-2">No targets yet</p>
                  <p className="text-muted text-sm">Add your first interview preparation target above!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {sortedTargets.map((target) => (
                    <div
                      key={target.id}
                      className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-secondary transition-colors group animate-fade-in"
                    >
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <button
                          onClick={() => toggleStatus(target.id)}
                          className="w-5 h-5 rounded-full border-2 transition-colors focus:outline-none shrink-0"
                          style={{
                            borderColor: target.status === 'completed' ? '#34a853' : '#ea4335',
                            backgroundColor: target.status === 'completed' ? '#34a853' : 'transparent',
                          }}
                          aria-label={target.status === 'completed' ? 'Mark as active' : 'Mark as completed'}
                        />
                        <div className="min-w-0">
                          <h3
                            className={`font-medium text-foreground break-words ${
                              target.status === 'completed' ? 'line-through text-muted' : ''
                            }`}
                          >
                            {target.name}
                          </h3>
                          <p className="text-xs text-muted truncate">
                            {target.category.replace('-', ' ')} • {target.priority}
                            {target.targetDate ? ` • Due ${new Date(target.targetDate).toLocaleDateString()}` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-3">
                        <span
                          className="px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider"
                          style={{
                            color: priorityColor(target.priority),
                            backgroundColor: `${priorityColor(target.priority)}15`,
                          }}
                        >
                          {target.priority}
                        </span>
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${statusPillStyles(target.status)}`}>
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
            </section>

            {targets.length > 0 && targets.every((t) => t.status === 'completed') && (
              <div className="p-8 bg-green-50 border border-green-100 rounded-xl text-center">
                <h3 className="text-green-700 font-bold mb-2">All Targets Completed! 🎉</h3>
                <p className="text-green-600 text-sm">
                  Great job. Add new targets for your next interview round, or move on to the interview phase of the plan.
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div
            className="bg-card rounded-xl border border-border shadow-xl p-6 max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-bold text-foreground mb-4">Edit Target</h2>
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
                  onClick={closeModal}
                  className="px-4 py-2 rounded-lg border border-border text-muted hover:bg-secondary transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium shadow-lg shadow-red-200/40 transition-all active:scale-95"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}