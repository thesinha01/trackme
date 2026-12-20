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

type Tab = 'today' | 'plan' | 'targets' | 'questions'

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
  { id: 'concept', label: 'Answer today\'s concept question below (out loud, no notes)', detail: '~5 min' },
  { id: 'tracker', label: 'Update your tracker (add or complete a target)', detail: '~5 min' },
] as const

interface TopQuestion {
  id: string
  question: string
  category: 'java' | 'dsa' | 'system-design' | 'spark' | 'behavioral'
  companies: string[]
  approach: string
}

const QUESTION_CATEGORIES: Array<{ value: TopQuestion['category']; label: string }> = [
  { value: 'java', label: 'Java' },
  { value: 'dsa', label: 'DSA' },
  { value: 'system-design', label: 'System Design' },
  { value: 'spark', label: 'Spark' },
  { value: 'behavioral', label: 'Behavioral' },
]

const TOP_QUESTIONS: TopQuestion[] = [
  { id: 'q-01', question: 'How does HashMap work internally?', category: 'java', companies: ['Amazon', 'Google', 'Meta'], approach: 'Buckets, hash() and index calculation, collision handling, tree bins, and resizing. Mention load factor 0.75 and that Java 8+ converts long chains to red-black trees.' },
  { id: 'q-02', question: 'Comparable vs Comparator?', category: 'java', companies: ['Amazon', 'Microsoft'], approach: 'Comparable puts the ordering in the class via compareTo; Comparator is external via compare and lets you have multiple orderings without changing the class.' },
  { id: 'q-03', question: 'Why must equals() and hashCode() be overridden together?', category: 'java', companies: ['Google'], approach: 'Hash-based collections use hashCode to find the bucket and equals to find the key. Breaking the contract puts equal objects in different buckets, so lookups fail.' },
  { id: 'q-04', question: 'Why is String immutable?', category: 'java', companies: ['Amazon', 'Google', 'Meta'], approach: 'Safety in shared constants and HashMap keys, thread safety, and the string pool. Mention the cost: new objects on modification, so StringBuilder for heavy concatenation.' },
  { id: 'q-05', question: 'Checked vs unchecked exceptions?', category: 'java', companies: ['Microsoft', 'Amazon'], approach: 'Checked exceptions extend Exception and must be declared or caught; unchecked extend RuntimeException and are programming errors. Give a real example of each you have hit.' },
  { id: 'q-06', question: 'final vs finally vs finalize?', category: 'java', companies: ['Microsoft'], approach: 'final prevents reassignment (or prevents overriding/overloading as relevant), finally runs after try/catch even on return, and finalize is deprecated and not reliable for cleanup.' },
  { id: 'q-07', question: 'Stream vs a plain loop?', category: 'java', companies: ['Amazon'], approach: 'Streams express intent and compose well; loops are often clearer and faster for simple logic. Mention laziness, terminal operations, and that streams are not automatically parallel.' },
  { id: 'q-08', question: 'ConcurrentHashMap vs Hashtable?', category: 'java', companies: ['Amazon', 'Uber'], approach: 'ConcurrentHashMap uses lock stripping per bin in Java 8+, allowing concurrent reads and writes without blocking the whole map; Hashtable synchronizes the whole map. Prefer the former.' },
  { id: 'q-09', question: 'How does garbage collection work, and how do you find a memory leak?', category: 'java', companies: ['Amazon'], approach: 'Reachability from GC roots, a collector like G1 at a high level, then hunt leaks with heap dumps and object histograms: growing caches without eviction, static collections, unclosed resources.' },
  { id: 'q-10', question: 'Interface vs abstract class, and what are default methods?', category: 'java', companies: ['Uber'], approach: 'Interfaces for contracts and multiple implementation; abstract classes for shared state and behavior. Default methods let interfaces add behavior without breaking implementors.' },
  { id: 'q-11', question: 'ExecutorService and CompletableFuture basics for async work?', category: 'java', companies: ['Amazon'], approach: 'A thread pool with bounded tasks, futures for results, and CompletableFuture for composing async steps. Mention avoiding common pitfalls: unbounded pools, swallowing exceptions, and not shutting down.' },
  { id: 'q-12', question: 'ArrayList vs LinkedList — when do you use each?', category: 'java', companies: ['Google'], approach: 'ArrayList gives fast random access and good iteration; LinkedList only wins for frequent insertion/removal in the middle, and in practice ArrayList usually wins due to cache locality.' },
  { id: 'q-13', question: 'Two Sum — how do you go from brute force to the optimal solution?', category: 'dsa', companies: ['Amazon', 'Google', 'Meta'], approach: 'Brute force is O(n^2). A hash map of value to index gives O(n) time and O(n) space. Talk through the tradeoff and edge cases (duplicates, no solution).' },
  { id: 'q-14', question: 'Valid parentheses?', category: 'dsa', companies: ['Google', 'Meta'], approach: 'Push opening brackets, pop and match on closing, and fail on mismatch or a non-empty stack at the end. O(n) time, O(n) space.' },
  { id: 'q-15', question: 'Reverse a linked list (iterative and recursive)?', category: 'dsa', companies: ['Amazon', 'Microsoft'], approach: 'Track prev, current, and next, rewiring pointers one node at a time. Recursive version reverses the rest then fixes the links; discuss both space complexities.' },
  { id: 'q-16', question: 'Longest substring without repeating characters?', category: 'dsa', companies: ['Amazon', 'Google'], approach: 'Sliding window with a map of last index. Move the left edge past the duplicate and track the max window length. O(n).' },
  { id: 'q-17', question: 'Number of Islands — how do you traverse the grid?', category: 'dsa', companies: ['Amazon', 'Microsoft'], approach: 'DFS/BFS per unvisited land cell, marking visited in place or with a visited set, then count components. Mention recursion depth risk and BFS alternative.' },
  { id: 'q-18', question: 'Design an LRU cache.', category: 'dsa', companies: ['Amazon', 'Google', 'Meta'], approach: 'HashMap for O(1) lookup plus a doubly linked list for ordering, so get/put are O(1). Explain the eviction policy and mention how you would implement the list nodes.' },
  { id: 'q-19', question: 'Kth largest element — heap or quickselect?', category: 'dsa', companies: ['Google', 'Meta'], approach: 'A min-heap of size k is O(n log k) and simple; quickselect is average O(n) but worse in the worst case. Compare the two and when each fits.' },
  { id: 'q-20', question: 'Merge intervals — what is the ordering step?', category: 'dsa', companies: ['Google', 'Amazon'], approach: 'Sort by start, then walk through merging when the next start is within the current end. Mention output shape and edge cases like touching intervals.' },
  { id: 'q-21', question: 'Course Schedule — how do you detect a cycle?', category: 'dsa', companies: ['Amazon'], approach: 'Topological sort via DFS states (visiting/done) or Kahn\'s algorithm with indegrees. Explain why a cycle means the courses are impossible.' },
  { id: 'q-22', question: 'Binary search on a rotated array / find peak element?', category: 'dsa', companies: ['Google'], approach: 'Modify the midpoint comparison to decide which half is sorted, then search there. For peak, compare neighbors and move toward the larger side. O(log n).' },
  { id: 'q-23', question: 'Climbing stairs / House Robber — how do you set up the DP?', category: 'dsa', companies: ['Amazon', 'Microsoft'], approach: 'Define the state and recurrence, then choose bottom-up array or space-optimized variables. Walk through a small example by hand before coding.' },
  { id: 'q-24', question: 'Design a URL shortener.', category: 'system-design', companies: ['Amazon', 'Google', 'Meta'], approach: 'Requirements first (read/write ratio, length, expiry), key generation (base62 counter or hash), storage and indexing, then caching and redirects. Mention collision handling.' },
  { id: 'q-25', question: 'Design Twitter / a news feed — fan-out on write vs read?', category: 'system-design', companies: ['Amazon', 'Meta'], approach: 'Fan-out on write is fast reads but costly for celebrities; fan-out on read is cheap writes but slow reads. Discuss a hybrid and how you would cache feeds.' },
  { id: 'q-26', question: 'Design a rate limiter — token bucket vs sliding window?', category: 'system-design', companies: ['Amazon', 'Google'], approach: 'Token bucket allows bursts with a steady refill; sliding window logs requests or uses counters per window. Discuss where state lives (client, gateway, distributed counters).' },
  { id: 'q-27', question: 'Design a key-value store / consistent hashing?', category: 'system-design', companies: ['Google', 'Meta'], approach: 'Nodes, keys to nodes via consistent hashing, replication and quorum, and how rebalancing moves less data. Touch on partition and failure behavior.' },
  { id: 'q-28', question: 'Design a real-time data pipeline: source to processing to sink.', category: 'system-design', companies: ['Amazon', 'Uber'], approach: 'Break it into ingestion, processing, and storage; discuss ordering, buffering, backpressure, exactly-once vs at-least-once, and monitoring lag. Tie it to Spark where relevant.' },
  { id: 'q-29', question: 'What is CAP, and what do you actually choose in practice?', category: 'system-design', companies: ['Google', 'Amazon'], approach: 'During a partition you pick consistency or availability, not all three. In practice most systems tune consistency per operation and rely on replication plus quorums.' },
  { id: 'q-30', question: 'Throughput vs latency — how do you measure and improve each?', category: 'system-design', companies: ['Amazon', 'Microsoft'], approach: 'Throughput is work per second, latency is time per request; p99 matters more than average. Improve with batching, caching, better indexes, and reducing queueing.' },
  { id: 'q-31', question: 'Narrow vs wide transformations in Spark — what triggers a shuffle?', category: 'spark', companies: ['Amazon', 'Uber'], approach: 'Narrow transformations stay within a partition; wide ones (groupBy, join) require a shuffle. Explain why shuffles are expensive and how you reduce them.' },
  { id: 'q-32', question: 'Driver vs executor roles, and what are Spark stages?', category: 'spark', companies: ['Amazon'], approach: 'The driver coordinates the DAG and schedules tasks; executors run tasks and hold data. Stages break at shuffles, and task failures trigger retries.' },
  { id: 'q-33', question: 'How do partitioning and parallelism work, and what is data skew?', category: 'spark', companies: ['Amazon', 'Uber'], approach: 'Partitions map to parallel tasks; too few underutilizes the cluster, too many adds overhead. Skew is one hot key making one task slow; discuss salting or repartitioning.' },
  { id: 'q-34', question: 'When would you use Spark instead of MapReduce or plain pandas?', category: 'spark', companies: ['Amazon'], approach: 'Spark for distributed, in-memory iterative work on large data with a rich API; MapReduce is simpler but disk-heavy; pandas for single-machine data that fits in memory.' },
  { id: 'q-35', question: 'What do persist/caching and broadcast joins buy you?', category: 'spark', companies: ['Uber'], approach: 'Caching avoids recomputation across actions; a broadcast join ships a small table to every executor to avoid a large shuffle. Discuss when each is worth the memory cost.' },
  { id: 'q-36', question: 'Window functions in Spark SQL: tumbling, sliding, session windows?', category: 'spark', companies: ['Amazon'], approach: 'Tumbling windows are non-overlapping and fixed; sliding overlap; session windows group by inactivity. Show the grouping key and what the output rows look like.' },
  { id: 'q-37', question: 'Structured Streaming vs batch: what does exactly-once require?', category: 'spark', companies: ['Amazon', 'Uber'], approach: 'Streaming processes continuously with checkpoints and sinks that support idempotence or transactions. Exactly-once needs a consistent checkpoint plus a transactional or idempotent sink.' },
  { id: 'q-38', question: 'Tell me about yourself in 60-90 seconds.', category: 'behavioral', companies: ['Amazon', 'Google', 'Meta'], approach: 'Present, past, future: current role and scope, the two or three experiences most relevant to this role, then why this company/role. Practice aloud and time it.' },
  { id: 'q-39', question: 'Tell me about a disagreement with a teammate.', category: 'behavioral', companies: ['Amazon'], approach: 'STAR: the situation, your view, how you surfaced it, what you decided together, and the outcome. Pick a real example where you were not simply right.' },
  { id: 'q-40', question: 'Tell me about a time you missed a deadline or failed.', category: 'behavioral', companies: ['Amazon'], approach: 'Own it clearly, explain the cause without excuses, the corrective action, and what you changed afterward. Keep it short and specific.' },
  { id: 'q-41', question: 'Give an example of ownership in ambiguity.', category: 'behavioral', companies: ['Amazon'], approach: 'Show how you scoped an unclear problem, made a reasonable call, communicated it, and adapted. Tie the result to a measurable outcome if you have one.' },
  { id: 'q-42', question: 'Why do you want to work here / why are you leaving?', category: 'behavioral', companies: ['Google', 'Meta'], approach: 'Connect your work to their scale or product specifically, and keep the exit reason about growth rather than complaining about a past employer.' },
  { id: 'q-43', question: 'How do you structure a STAR answer so it lands in two minutes?', category: 'behavioral', companies: ['Amazon'], approach: 'One sentence for Situation, two for Task, then the actions you personally took, then the result with a number. Rehearse to cut context and keep the action largest.' },
  { id: 'q-44', question: 'What is backpressure in a streaming pipeline, and how do you handle it?', category: 'spark', companies: ['Amazon', 'Uber'], approach: 'When consumers fall behind, the pipeline must slow producers or buffer/queue rather than drop data. Discuss bounded queues, rate limiting, and monitoring lag and throughput.' },
]

interface DailyConcept {
  id: string
  question: string
  category: string
  why: string
}

const DAILY_CONCEPTS: DailyConcept[] = [
  { id: 'c-01', question: 'What actually happens when you put a key into a HashMap?', category: 'Java', why: 'Hashing to a bucket, collisions, and resizing come up constantly; be ready to draw it.' },
  { id: 'c-02', question: 'When would you choose a Stream over a plain loop?', category: 'Java', why: 'Shows you understand intent, laziness, and performance tradeoffs instead of just syntax.' },
  { id: 'c-03', question: 'Why is String immutable, and what does that cost?', category: 'Java', why: 'Connects to string pools, HashMap keys, and when to reach for StringBuilder.' },
  { id: 'c-04', question: 'What is a checked exception, and when does the compiler force you to handle it?', category: 'Java', why: 'A classic quick question that separates people who memorized from people who know the design reason.' },
  { id: 'c-05', question: 'How does garbage collection decide what is garbage?', category: 'Java', why: 'Reachability from roots is the core idea; mention a real collector like G1 at a high level.' },
  { id: 'c-06', question: 'How does a sliding window solve the longest-substring problem?', category: 'DSA', why: 'Window reasoning carries over to many interview problems; be ready to code it from scratch.' },
  { id: 'c-07', question: 'Why would a heap help you find the kth largest element?', category: 'DSA', why: 'Explains the O(n log k) choice and when quickselect would be better.' },
  { id: 'c-08', question: 'How do you detect a cycle in a directed graph?', category: 'DSA', why: 'Topological sort and DFS states both come up in scheduling and dependency problems.' },
  { id: 'c-09', question: 'What is the difference between a shallow and a deep copy?', category: 'Java', why: 'A common follow-up when you discuss objects, collections, and mutable state.' },
  { id: 'c-10', question: 'What is backpressure in a streaming pipeline?', category: 'Spark / System Design', why: 'Ties together why a slow sink matters and what you do when consumers lag.' },
  { id: 'c-11', question: 'Why does a shuffle make a Spark job slow?', category: 'Spark', why: 'Disk/network cost and partition balance; the foundation for most Spark performance questions.' },
  { id: 'c-12', question: 'What is the difference between a narrow and a wide transformation?', category: 'Spark', why: 'Determines where stages break and when a shuffle happens — expect this early.' },
  { id: 'c-13', question: 'How does partitioning affect parallelism in Spark?', category: 'Spark', why: 'More partitions is not always better; too many small tasks add overhead.' },
  { id: 'c-14', question: 'What problem does consistent hashing solve?', category: 'System Design', why: 'Shows you understand rebalancing when nodes join or leave, not just hashing.' },
  { id: 'c-15', question: 'Throughput vs latency: which do you optimize first, and why?', category: 'System Design', why: 'Interviewers want a reasoned answer about the user experience and the workload.' },
  { id: 'c-16', question: 'Why is fan-out on write used for a news feed, and when is it a bad idea?', category: 'System Design', why: 'A signature system-design tradeoff; be ready to describe a hybrid.' },
  { id: 'c-17', question: 'How does a token bucket rate limiter work?', category: 'System Design', why: 'Simple algorithm, but follow-ups cover distributed counters and burst behavior.' },
  { id: 'c-18', question: 'Why must equals and hashCode stay consistent?', category: 'Java', why: 'Directly tests whether you understand collections, not just the method signatures.' },
  { id: 'c-19', question: 'What is the difference between a process and a thread?', category: 'Java', why: 'Foundational for concurrency; follow-ups touch shared memory and locks.' },
  { id: 'c-20', question: 'How do you make an event-driven pipeline step idempotent?', category: 'Spark / System Design', why: 'Retries and at-least-once delivery are common; idempotency keys or upserts are the usual answer.' },
  { id: 'c-21', question: 'How do you structure a STAR answer so it lands in two minutes?', category: 'Behavioral', why: 'Practice the shape now so it is automatic when you are under pressure in an interview.' },
]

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

function pickDailyConcept(weekTitle: string, day: number): DailyConcept {
  const title = weekTitle.toLowerCase()
  let category: string | null = null
  if (title.includes('spark')) category = 'Spark'
  else if (title.includes('system design')) category = 'System Design'
  else if (title.includes('behavioral')) category = 'Behavioral'
  else if (title.includes('java')) category = 'Java'
  else if (title.includes('dsa')) category = 'DSA'

  const pool = category ? DAILY_CONCEPTS.filter((c) => c.category === category) : DAILY_CONCEPTS
  if (pool.length === 0) return DAILY_CONCEPTS[day % DAILY_CONCEPTS.length]
  return pool[day % pool.length]
}

export default function TrackMe() {
  const [tab, setTab] = useState<Tab>('today')
  const [targets, setTargets] = useState<InterviewTarget[]>([])
  const [planDone, setPlanDone] = useState<Record<string, boolean>>({})
  const [dailyDone, setDailyDone] = useState<Record<string, string[]>>({})
  const [reminderOn, setReminderOn] = useState(false)
  const [reminderTime, setReminderTime] = useState('18:00')
  const [reminderError, setReminderError] = useState('')
  const [questionsFilter, setQuestionsFilter] = useState('all')
  const [knownQuestions, setKnownQuestions] = useState<Record<string, boolean>>({})
  const filteredQuestions = questionsFilter === 'all'
    ? TOP_QUESTIONS
    : TOP_QUESTIONS.filter((q) => q.category === questionsFilter)
  const knownCount = Object.values(knownQuestions).filter(Boolean).length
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
    const savedKnown = localStorage.getItem('trackmeKnown')
    if (savedKnown) {
      try {
        setKnownQuestions(JSON.parse(savedKnown))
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
    localStorage.setItem('trackmeKnown', JSON.stringify(knownQuestions))
  }, [knownQuestions, hydrated])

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
  const dailyPct = Math.round((todayDoneCount / DAILY_ITEMS.length) * 100)
  const week = weekNumberToday()
  const weekPlan = WEEKLY_PLAN.find((w) => w.week === week) || WEEKLY_PLAN[0]
  const weekTasksDone = weekPlan.tasks.filter((t) => planDone[t.id]).length
  const overallTasksDone = WEEKLY_PLAN.reduce((acc, w) => acc + w.tasks.filter((t) => planDone[t.id]).length, 0)
  const overallTotal = WEEKLY_PLAN.reduce((acc, w) => acc + w.tasks.length, 0)

  const dayIndex = Math.max(0, Math.floor((Date.now() - new Date(PLAN_START).getTime()) / 86400000))

  const dailyConcept = pickDailyConcept(weekPlan.title, dayIndex)
  const conceptPracticed = todayDone.includes('concept')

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
              {(['today', 'plan', 'targets', 'questions'] as Tab[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    tab === t ? 'bg-card text-foreground shadow-sm' : 'text-muted hover:text-foreground'
                  }`}
                >
                  {t === 'today' ? 'Today' : t === 'plan' ? '8-Week Plan' : t === 'targets' ? 'Targets' : 'Questions'}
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
              <div className="mt-4 h-2 bg-secondary rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${dailyPct === 100 ? 'bg-green-500' : 'bg-red-500'}`}
                  style={{ width: `${dailyPct}%` }}
                />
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
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h2 className="text-sm font-medium text-muted uppercase tracking-wider">Today's concept question</h2>
                <span className="text-xs font-medium px-2 py-1 rounded-full bg-secondary text-foreground">
                  {conceptPracticed ? 'practiced' : 'answer it out loud'}
                </span>
              </div>
              <p className="text-lg font-semibold text-foreground mb-1">{dailyConcept.question}</p>
              <p className="text-xs text-muted mb-1">
                Topic: {dailyConcept.category} · {weekPlan.title}
              </p>
              <p className="text-sm text-muted mb-3">{dailyConcept.why}</p>
              <button
                onClick={() => toggleDaily('concept')}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all active:scale-95 ${
                  conceptPracticed
                    ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                    : 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-200/40'
                }`}
              >
                {conceptPracticed ? '✓ Practiced today' : 'I answered this'}
              </button>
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
              onClick={() => setTab('questions')}
              className="w-full py-3 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-secondary transition-colors"
            >
              Most-asked questions →
            </button>

            <button
              onClick={() => setTab('plan')}
              className="w-full py-3 rounded-lg border border-border text-sm font-medium text-muted hover:bg-secondary transition-colors"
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

        {tab === 'questions' && (
          <div className="space-y-6">
            <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
              <h2 className="text-lg font-bold text-foreground mb-1">Most-asked questions from top companies</h2>
              <p className="text-sm text-muted">
                {knownCount} of {TOP_QUESTIONS.length} marked as known. Filter by topic, then open a question to see the
                answer outline. Mark one done once you can explain it out loud without notes.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={() => setQuestionsFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    questionsFilter === 'all'
                      ? 'bg-red-600 text-white'
                      : 'bg-secondary text-foreground hover:bg-secondary/70'
                  }`}
                >
                  All ({TOP_QUESTIONS.length})
                </button>
                {QUESTION_CATEGORIES.map((c) => {
                  const count = TOP_QUESTIONS.filter((q) => q.category === c.value).length
                  return (
                    <button
                      key={c.value}
                      onClick={() => setQuestionsFilter(c.value)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        questionsFilter === c.value
                          ? 'bg-red-600 text-white'
                          : 'bg-secondary text-foreground hover:bg-secondary/70'
                      }`}
                    >
                      {c.label} ({count})
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="space-y-3">
              {filteredQuestions.map((q) => {
                const isKnown = Boolean(knownQuestions[q.id])
                return (
                  <div key={q.id} className="bg-card rounded-xl border border-border shadow-sm p-4 md:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <h3 className={`font-semibold text-foreground ${isKnown ? 'line-through text-muted' : ''}`}>
                          {q.question}
                        </h3>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                          <span className="px-2 py-1 rounded-full bg-secondary text-foreground capitalize">{q.category}</span>
                          <span className="text-muted">{q.companies.join(' · ')}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => setKnownQuestions((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                        className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all active:scale-95 ${
                          isKnown
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                            : 'border border-border text-foreground hover:bg-secondary'
                        }`}
                      >
                        {isKnown ? '✓ Known' : 'Mark known'}
                      </button>
                    </div>
                    {isKnown && (
                      <p className="mt-3 text-sm text-muted border-t border-border pt-3">{q.approach}</p>
                    )}
                  </div>
                )
              })}
            </div>

            <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
              <h2 className="text-sm font-medium text-muted uppercase tracking-wider mb-2">How to use this</h2>
              <ol className="list-decimal list-inside space-y-1 text-sm text-foreground">
                <li>Open a question and try answering it out loud first, then read the outline.</li>
                <li>Mark it known only when you can do that without looking.</li>
                <li>The Today tab shows one concept question a day, matched to your current week's topic.</li>
              </ol>
            </div>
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