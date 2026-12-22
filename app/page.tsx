'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface ParsedSchedule {
  targets: Array<{
    id: string
    name: string
    category: string
    priority: string
    targetDate: string | null
    status: 'active' | 'completed'
  }>
  javaConcepts: string[]
  dsaTopics: string[]
  systemDesignTopics: string[]
  sparkTopics: string[]
  behavioralTopics: string[]
}

const SESSION_KEY = 'trackmeSession'

// Redirect to login if no session
if (typeof window !== 'undefined') {
  const session = localStorage.getItem(SESSION_KEY)
  if (!session) {
    window.location.href = '/login'
  }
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

interface InterviewTarget {
  id: string
  name: string
  category: string
  priority: 'high' | 'medium' | 'low'
  targetDate: string | null
  status: 'active' | 'completed'
  createdAt: string
}

interface TopQuestion {
  id: string
  question: string
  category: 'java' | 'dsa' | 'system-design' | 'spark' | 'behavioral'
  companies: string[]
  approach: string
}

interface DailyConcept {
  id: string
  question: string
  category: string
  approach: string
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

const PLAN_START = new Date(2026, 11, 20)

const DAILY_CONCEPTS: DailyConcept[] = [
  { id: 'dc-1', question: 'What is the difference between map and flatMap in Spark?', category: 'Spark', approach: 'map: 1-to-1 transformation; flatMap: 1-to-many, flattens the result. Use flatMap when each input can produce zero or multiple outputs (e.g., splitting a line into words).' },
  { id: 'dc-2', question: 'How does a HashMap handle collisions in Java 8+?', category: 'Java', approach: 'Buckets with linked lists; when a bucket exceeds 8 entries and the map size exceeds 64, the list is converted to a red-black tree for O(log n) lookups.' },
  { id: 'dc-3', question: 'What is a shuffle in Spark, and why is it expensive?', category: 'Spark', approach: 'Data redistribution across partitions. Costly because of disk I/O, network transfer, and serialization. Avoid with broadcast joins or reducing partitions.' },
  { id: 'dc-4', question: 'Explain the CAP theorem.', category: 'System Design', approach: 'During a network partition, you can only guarantee Consistency or Availability, not both. Most systems choose per operation.' },
  { id: 'dc-5', question: 'What is a sliding window vs tumbling window?', category: 'Spark', approach: 'Tumbling: fixed-size, non-overlapping. Sliding: fixed-size, overlapping by slide duration. Session: grouped by inactivity gap.' },
  { id: 'dc-6', question: 'How do you detect a cycle in a directed graph?', category: 'DSA', approach: 'DFS with three states: unvisited, visiting, visited. A back edge to a visiting node indicates a cycle. Or Kahn\'s algorithm: if processed count < total nodes, cycle exists.' },
  { id: 'dc-7', question: 'What is the difference between an interface and an abstract class?', category: 'Java', approach: 'Interface: contract only, multiple implementation. Abstract class: can have state, constructors, and shared behavior. A class implements many interfaces but extends one abstract class.' },
  { id: 'dc-8', question: 'How does consistent hashing work?', category: 'System Design', approach: 'Nodes and keys placed on a hash ring. Key goes to next node clockwise. Adding/removing a node only affects nearby keys. Virtual nodes improve distribution.' },
  { id: 'dc-9', question: 'What is backpressure in streaming?', category: 'Spark', approach: 'When consumers fall behind, the pipeline must slow producers or buffer. Structured Streaming uses rate limits and bounded queues to handle it.' },
  { id: 'dc-10', question: 'How do you structure a STAR behavioral answer?', category: 'Behavioral', approach: 'Situation (1 sentence), Task (1-2), Action (most detail, what YOU did), Result (quantified). Keep total under 2 minutes.' },
]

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
    title: 'Advanced System Design & Interviews',
    focus: 'Design a distributed key-value store, LLD elevator system and mock interview',
    tasks: [
      { id: 'w5-1', text: 'Read: Design a distributed key-value store (DynamoDB design)' },
      { id: 'w5-2', text: 'LLD: Design Elevator System with scheduling' },
      { id: 'w5-3', text: 'Mock interview: system design round' },
      { id: 'w5-4', text: 'Add 3 system design targets to tracker' },
      { id: 'w5-5', text: 'Review and reflect on week 4 progress' },
    ],
  },
  {
    week: 6,
    title: 'Spark Deep Dive & Performance Tuning',
    focus: 'Performance tuning, memory management, and Spark SQL optimization',
    tasks: [
      { id: 'w6-1', text: 'Cache and memory tuning for Spark workers and executors' },
      { id: 'w6-2', text: 'Spark SQL optimization: predicate pushdown and cost-based optimization' },
      { id: 'w6-3', text: 'Broadcast join and skew join strategies' },
      { id: 'w6-4', text: 'Tuning: partitions, shuffle files, and shuffle partitions' },
      { id: 'w6-5', text: 'Track 5 completed targets this week' },
    ],
  },
  {
    week: 7,
    title: 'Behavioral & Mock Interviews',
    focus: 'STAR methodology, mock interview practice, and feedback loops',
    tasks: [
      { id: 'w7-1', text: 'Practice 3 behavioral questions using STAR' },
      { id: 'w7-2', text: 'Mock interview: technical behavioral round' },
      { id: 'w7-3', text: 'Request feedback from peer or mentor' },
      { id: 'w7-4', text: 'Add 2 behavioral targets to tracker' },
      { id: 'w7-5', text: 'Refine STAR answers based on feedback' },
    ],
  },
  {
    week: 8,
    title: 'Final Review & Interview Prep',
    focus: 'Complete preparation review and final interview simulations',
    tasks: [
      { id: 'w8-1', text: 'Review all 8 weeks of targets and concepts' },
      { id: 'w8-2', text: 'Mock interview: full-day simulated interview' },
      { id: 'w8-3', text: 'Final system design practice problem' },
      { id: 'w8-4', text: 'Complete any remaining target entries' },
      { id: 'w8-5', text: 'Final reflection and next steps planning' },
    ],
  },
  {
    week: 9,
    title: 'Interview Phase (Weeks 9-10)',
    focus: 'Intensive interview preparation and mock interview rounds',
    tasks: [
      { id: 'w9-1', text: 'Mock interview: system design round 1' },
      { id: 'w9-2', text: 'Mock interview: coding round 1' },
      { id: 'w9-3', text: 'Mock interview: system design round 2' },
      { id: 'w9-4', text: 'Mock interview: coding round 2' },
      { id: 'w9-5', text: 'Track progress: completed interview rounds this week' },
    ],
  },
  {
    week: 10,
    title: 'Interview Phase (Weeks 9-10) Continued',
    focus: 'Final interview simulations and preparation consolidation',
    tasks: [
      { id: 'w10-1', text: 'Mock interview: coding round 3' },
      { id: 'w10-2', text: 'Mock interview: system design round 3' },
      { id: 'w10-3', text: 'Mock interview: behavioral round' },
      { id: 'w10-4', text: 'Track final progress and celebrate completion' },
      { id: 'w10-5', text: 'Post-interview reflection and next career steps' },
    ],
  },
]

const DAILY_ITEMS = [
  { id: 'leetcode', label: '1 LeetCode problem (medium, Java)', detail: '~45 min' },
  { id: 'java', label: '1 Java concept review (Collections, Streams, or concurrency)', detail: '~20 min' },
  { id: 'concept', label: 'Answer today\'s concept question below (out loud, no notes)', detail: '~5 min' },
  { id: 'tracker', label: 'Update your tracker (add or complete a target)', detail: '~5 min' },
] as const

const DAILY_CONCEPTS_EXTENDED: DailyConcept[] = [
  { id: 'c-01', question: 'What actually happens when you put a key into a HashMap?', category: 'Java', approach: 'Hashing to a bucket, collisions, and resizing come up constantly; be ready to draw it.' },
  { id: 'c-02', question: 'When would you choose a Stream over a plain loop?', category: 'Java', approach: 'Shows you understand intent, laziness, and performance tradeoffs instead of just syntax.' },
  { id: 'c-03', question: 'Why is String immutable, and what does that cost?', category: 'Java', approach: 'Connects to string pools, HashMap keys, and when to reach for StringBuilder.' },
  { id: 'c-04', question: 'What is a checked exception, and when does the compiler force you to handle it?', category: 'Java', approach: 'A classic quick question that separates people who memorized from people who know the design reason.' },
  { id: 'c-05', question: 'How does garbage collection decide what is garbage?', category: 'Java', approach: 'Reachability from roots is the core idea; mention a real collector like G1 at a high level.' },
  { id: 'c-06', question: 'How does a sliding window solve the longest-substring problem?', category: 'DSA', approach: 'Window reasoning carries over to many interview problems; be ready to code it from scratch.' },
  { id: 'c-07', question: 'Why would a heap help you find the kth largest element?', category: 'DSA', approach: 'Explains the O(n log k) choice and when quickselect would be better.' },
  { id: 'c-08', question: 'How do you detect a cycle in a directed graph?', category: 'DSA', approach: 'Topological sort and DFS states both come up in scheduling and dependency problems.' },
  { id: 'c-09', question: 'What is the difference between a shallow and a deep copy?', category: 'Java', approach: 'A common follow-up when you discuss objects, collections, and mutable state.' },
  { id: 'c-10', question: 'What is backpressure in a streaming pipeline?', category: 'Spark / System Design', approach: 'Ties together why a slow sink matters and what you do when consumers lag.' },
  { id: 'c-11', question: 'Why does a shuffle make a Spark job slow?', category: 'Spark', approach: 'Disk/network cost and partition balance; the foundation for most Spark performance questions.' },
  { id: 'c-12', question: 'What is the difference between a narrow and a wide transformation?', category: 'Spark', approach: 'Determines where stages break and when a shuffle happens — expect this early.' },
  { id: 'c-13', question: 'How does partitioning affect parallelism in Spark?', category: 'Spark', approach: 'More partitions is not always better; too many small tasks add overhead.' },
  { id: 'c-14', question: 'What problem does consistent hashing solve?', category: 'System Design', approach: 'Shows you understand rebalancing when nodes join or leave, not just hashing.' },
  { id: 'c-15', question: 'Throughput vs latency: which do you optimize first, and why?', category: 'System Design', approach: 'Interviewers want a reasoned answer about the user experience and the workload.' },
  { id: 'c-16', question: 'Why is fan-out on write used for a news feed, and when is it a bad idea?', category: 'System Design', approach: 'A signature system-design tradeoff; be ready to describe a hybrid.' },
  { id: 'c-17', question: 'How does a token bucket rate limiter work?', category: 'System Design', approach: 'Simple algorithm, but follow-ups cover distributed counters and burst behavior.' },
  { id: 'c-18', question: 'Why must equals and hashCode stay consistent?', category: 'Java', approach: 'Directly tests whether you understand collections, not just the method signatures.' },
  { id: 'c-19', question: 'What is the difference between a process and a thread?', category: 'Java', approach: 'Foundational for concurrency; follow-ups touch shared memory and locks.' },
  { id: 'c-20', question: 'How do you make an event-driven pipeline step idempotent?', category: 'Spark / System Design', approach: 'Retries and at-least-once delivery are common; idempotency keys or upserts are the usual answer.' },
  { id: 'c-21', question: 'How do you structure a STAR answer so it lands in two minutes?', category: 'Behavioral', approach: 'Practice the shape now so it is automatic when you are under pressure in an interview.' },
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

const dateKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

function weekNumberToday() {
  const startUtc = Date.UTC(PLAN_START.getFullYear(), PLAN_START.getMonth(), PLAN_START.getDate())
  const now = new Date()
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  const days = Math.round((todayUtc - startUtc) / 86400000)
  if (days < 0) return 1
  return Math.min(10, Math.floor(days / 7) + 1)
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

// Main TrackMe component
export default function TrackMe() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [hydrated, setHydrated] = useState(false)
  const [tab, setTab] = useState<Tab>('today')
  const [targets, setTargets] = useState<InterviewTarget[]>([])
  const [planDone, setPlanDone] = useState<Record<string, boolean>>({})
  const [dailyDone, setDailyDone] = useState<Record<string, string[]>>({})
  const [knownQuestions, setKnownQuestions] = useState<Record<string, boolean>>({})
  const [questionsFilter, setQuestionsFilter] = useState<'all' | 'java' | 'dsa' | 'system-design' | 'spark' | 'behavioral'>('all')
  const [reminderOn, setReminderOn] = useState(false)
  const [reminderTime, setReminderTime] = useState('18:00')
  const [reminderError, setReminderError] = useState('')
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [parsedSchedule, setParsedSchedule] = useState<ParsedSchedule | null>(null)
  const [isParsing, setIsParsing] = useState(false)
  const [parseError, setParseError] = useState('')
  const [newTargetName, setNewTargetName] = useState('')
  const [showMenu, setShowMenu] = useState(false)
  const [newCategory, setNewCategory] = useState('spark')
  const [newPriority, setNewPriority] = useState<'high' | 'medium' | 'low'>('medium')
  const [newDate, setNewDate] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editData, setEditData] = useState<{ name: string; category: string; priority: 'high' | 'medium' | 'low'; targetDate: string } | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const filteredQuestions = TOP_QUESTIONS.filter((q) =>
    questionsFilter === 'all' || q.category === questionsFilter
  )

  const knownCount = Object.values(knownQuestions).filter(Boolean).length

  useEffect(() => {
    const userKey = (key: string) => `user:${username}:${key}`
    const savedTargets = localStorage.getItem(userKey('leggetTargets'))
    if (savedTargets) {
      try {
        setTargets(JSON.parse(savedTargets))
      } catch {}
    }
    const savedPlan = localStorage.getItem(userKey('trackmePlanDone'))
    if (savedPlan) {
      try {
        setPlanDone(JSON.parse(savedPlan))
      } catch {}
    }
    const savedDaily = localStorage.getItem(userKey('trackmeDaily'))
    if (savedDaily) {
      try {
        setDailyDone(JSON.parse(savedDaily))
      } catch {}
    }
    const savedKnown = localStorage.getItem(userKey('trackmeKnown'))
    if (savedKnown) {
      try {
        setKnownQuestions(JSON.parse(savedKnown))
      } catch {}
    }
    const savedReminder = localStorage.getItem(userKey('trackmeReminder'))
    if (savedReminder) {
      try {
        const parsed = JSON.parse(savedReminder)
        setReminderOn(Boolean(parsed.on))
        if (parsed.time) setReminderTime(parsed.time)
      } catch {}
    }
    const savedTheme = localStorage.getItem(userKey('leggetTheme')) as 'light' | 'dark' | null
    if (savedTheme) setTheme(savedTheme)
    setHydrated(true)
  }, [username])

  // Apply theme to document
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.remove('light', 'dark')
      document.documentElement.classList.add(theme)
    }
  }, [theme])

  // Helper to open browser notifications
  const askNotificationPermission = async () => {
    if (typeof Notification === 'undefined') return
    if (Notification.permission === 'default') {
      const permission = await Notification.requestPermission()
      if (permission !== 'granted') {
        setReminderError('Notification permission denied')
      }
    }
  }

  // Toggle daily reminders
  const toggleReminders = async () => {
    await askNotificationPermission()
    setReminderOn(!reminderOn)
    if (!reminderOn) {
      setReminderTime('18:00')
    }
  }

  useEffect(() => {
    if (typeof Notification === 'undefined') return
    const userKey = (key: string) => `user:${username}:${key}`
    const onKey = userKey('trackmeReminderFired')
    const firedStr = localStorage.getItem(onKey)
    const dateKeyStr = dateKey(new Date())
    if (reminderOn && !firedStr) {
      // Check if it's the right time (18:00 local)
      const now = new Date()
      const hour = now.getHours()
      const minute = now.getMinutes()
      if (hour === 18 && minute === 0) {
        new Notification('Time to review your daily targets!', {
          body: 'Don\'t forget your leetcode, java, concept, and tracker items for today.',
        })
        localStorage.setItem(onKey, dateKeyStr)
      }
    }
  }, [reminderOn, username])

  // Render shared checkbox button
  const renderCheckbox = (
    id: string,
    done: boolean,
    onToggle: (done: boolean) => void,
    label: string,
    detail?: string,
  ) => {
    return (
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={done}
          onChange={() => onToggle(!done)}
          className="w-4 h-4 border border-border rounded bg-background cursor-pointer"
        />
        <span className="text-foreground/70 text-sm">{label}</span>
        {detail && (
          <span className="text-xs text-muted-foreground">{detail}</span>
        )}
      </div>
    )
  }

  // Render navigation (shared across all tabs)
  // Mobile: hamburger menu that expands to show tabs
  // Desktop: always visible tab buttons
  const renderNav = () => {
    const isMobile = typeof window === 'undefined' ? false : window.innerWidth < 640
    return (
      <nav className="border-b border-border bg-card/50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-lg font-semibold">TrackMe</span>
              <span className="text-sm text-muted-foreground">Week {weekNumberToday()}</span>
            </div>
            {isMobile ? (
              <div>
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="flex items-center gap-2 px-3 py-1 rounded-lg border border-border hover:bg-secondary transition-colors"
                  aria-label="Open menu"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  </svg>
                  <span className="hidden sm:inline">Close menu</span>
                  <span className="inline sm:hidden">Menu</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setTab('plan')}
                  className={`
                    px-3 py-1 rounded-lg border border-border ${tab === 'plan' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-secondary transition-colors'}
                  `}
                  aria-label="View plan"
                >
                  Plan
                </button>
                <button
                  onClick={() => setTab('targets')}
                  className={`
                    px-3 py-1 rounded-lg border border-border ${tab === 'targets' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-secondary transition-colors'}
                  `}
                  aria-label="View targets"
                >
                  Targets
                </button>
                <button
                  onClick={() => setTab('questions')}
                  className={`
                    px-3 py-1 rounded-lg border border-border ${tab === 'questions' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-secondary transition-colors'}
                  `}
                  aria-label="View questions"
                >
                  Questions
                </button>
              </div>
            )}
          </div>
          {isMobile && showMenu && (
            <div className="mt-4 flex flex-col gap-2">
              <button
                onClick={() => setTab('plan')}
                className={`
                  w-full px-4 py-2 rounded-lg border border-border ${tab === 'plan' ? 'bg-primary/10 text-primary' : 'text-primary hover:bg-secondary transition-colors'}
                `}
                aria-label="View plan"
              >
                Plan
              </button>
              <button
                onClick={() => setTab('targets')}
                className={`
                  w-full px-4 py-2 rounded-lg border border-border ${tab === 'targets' ? 'bg-primary/10 text-primary' : 'text-primary hover:bg-secondary transition-colors'}
                `}
                aria-label="View targets"
              >
                Targets
              </button>
              <button
                onClick={() => setTab('questions')}
                className={`
                  w-full px-4 py-2 rounded-lg border border-border ${tab === 'questions' ? 'bg-primary/10 text-primary' : 'text-primary hover:bg-secondary transition-colors'}
                `}
                aria-label="View questions"
              >
                Questions
              </button>
            </div>
          )}
        </div>
      </nav>
    )
  }

  // === TODAY TAB ===
  if (tab === 'today') {
    const today = new Date()
    const dayOfWeek = today.toLocaleString('en-US', { weekday: 'long' })
    const weekTitle = WEEKLY_PLAN[weekNumberToday() - 1]?.title || 'Current week'
    const dailyConcept = pickDailyConcept(weekTitle, today.getDay())

    return (
      <div className="min-h-screen bg-background text-foreground">
        {renderNav()}

        <main className="max-w-7xl mx-auto p-4">
          {/* Header with user info and schedule upload */}
          <header className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xl font-semibold">Hello, {username}</span>
                <span className="text-sm text-muted-foreground">Your 2-month interview prep tracker</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    localStorage.removeItem(SESSION_KEY)
                    localStorage.removeItem('leggetCurrentUser')
                    window.location.href = '/login'
                  }}
                  className="px-3 py-1 rounded-lg border border-border text-sm text-red-600 hover:bg-red-50 transition-colors"
                  aria-label="Sign out"
                >
                  Sign out
                </button>
                <button
                  onClick={() => setTab('targets')}
                  className="px-3 py-1 rounded-lg border border-border text-sm hover:bg-secondary transition-colors"
                  aria-label="Add new target"
                >
                  + Add Target
                </button>
              </div>
            </div>
          </header>

          {/* Today's non-negotiables card */}
          <div className="bg-card rounded-lg p-4 mb-6 shadow-sm">
            <h3 className="font-semibold mb-3">Today's non-negotiables</h3>
            <div className="grid grid-cols-4 gap-3">
              {DAILY_ITEMS.map((item) => {
                const isConcept = item.id === 'concept'
                return (
                  <div
                    key={item.id}
                    className="border rounded-lg p-3 flex flex-col h-24 justify-between"
                  >
                    <span className="font-medium">{item.label}</span>
                    <span className="text-xs text-muted-foreground">{item.detail}</span>
                    {isConcept && (
                      <div className="mt-2">
                        <p className="text-muted-foreground mb-1">
                          {dailyConcept.question}
                        </p>
                        <button
                          onClick={() => setDailyDone((d) => ({
                            ...d,
                            [item.id]: [...(d[item.id] || []), dailyConcept.id],
                          }))}
                          className="px-2 py-1 text-xs text-primary hover:underline"
                        >
                          I answered this
                        </button>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Today's concept question card */}
          <div className="bg-card rounded-lg p-4 mb-6 shadow-sm">
            <h3 className="font-semibold mb-3">Today's concept question</h3>
            <p className="text-muted-foreground mb-3">
              {dailyConcept.question}
            </p>
            <p className="text-sm text-muted-foreground mb-3">
              Category: {dailyConcept.category}. {dailyConcept.approach}
            </p>
            <button
              onClick={() => setTab('questions')}
              className="px-3 py-1 rounded-lg border border-border text-xs text-primary hover:underline"
            >
              View full questions →
            </button>
          </div>

          {/* This week's plan card */}
          <div className="bg-card rounded-lg p-4 mb-6 shadow-sm">
            <h3 className="font-semibold mb-3">This week's plan</h3>
            <p className="text-muted-foreground text-sm mb-3">
              {weekTitle}
            </p>
            <ul className="text-sm text-muted-foreground space-y-1">
              {WEEKLY_PLAN[weekNumberToday() - 1]?.tasks.map((task) => (
                <li key={task.id}>
                  <input
                    type="checkbox"
                    checked={planDone[task.id]}
                    onChange={(e) => setPlanDone((d) => ({ ...d, [task.id]: e.target.checked }))}
                    className="w-4 h-4 border border-rounded bg-background cursor-pointer mr-1"
                  />
                  {task.text}
                </li>
              ))}
            </ul>
          </div>

          {/* Reminder section */}
          <div className="bg-card rounded-lg p-4 mb-6 shadow-sm">
            <h3 className="font-semibold mb-3">Daily reminders</h3>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={reminderOn}
                  onChange={() => toggleReminders()}
                  className="w-4 h-4 border border-rounded bg-background cursor-pointer"
                />
                <span className="text-foreground">Reminders</span>
              </label>
              <span className="text-sm text-muted-foreground">
                {reminderTime}
              </span>
            </div>
            {reminderError && (
              <p className="text-red-500 text-xs mt-1">{reminderError}</p>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Notifications fire while page is open/background. Not when browser fully closed.
            </p>
          </div>

          {/* Most-asked questions → button */}
          <div className="mt-6">
            <button
              onClick={() => setTab('questions')}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
            >
              Most-asked questions →
            </button>
          </div>

          {/* View the full 8-week plan → button */}
          <div className="mt-4">
            <button
              onClick={() => setTab('plan')}
              className="px-4 py-2 text-sm hover:bg-secondary transition-colors"
            >
              View the full 8-week plan →
            </button>
          </div>
        </main>
      </div>
    )
  }

  // === PLAN TAB ===
  if (tab === 'plan') {
    return (
      <div className="min-h-screen bg-background text-foreground">
        {renderNav()}

        <main className="max-w-7xl mx-auto p-4">
          <header className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-semibold">My 8-Week Plan</h1>
                <p className="text-muted-foreground text-sm">
                  Track your progress through each week of preparation
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    setIsParsing(true)
                    setParseError('')
                    try {
                      const formData = new FormData()
                      formData.append('image', file)
                      const res = await fetch('/api/parse-schedule', {
                        method: 'POST',
                        body: formData,
                      })
                      const data = await res.json()
                      if (!res.ok) throw new Error(data.error || 'Failed to parse schedule')
                      setParsedSchedule(data.parsed)
                    } catch (err) {
                      setParseError(err instanceof Error ? err.message : 'Failed to parse schedule')
                    } finally {
                      setIsParsing(false)
                    }
                  }}
                  className="px-3 py-1 rounded-lg border border-border text-sm hover:bg-secondary transition-colors"
                  aria-label="Upload schedule image"
                  disabled={isParsing}
                />
                {isParsing && <span className="text-sm text-muted-foreground">Parsing...</span>}
              </div>
            </div>
          </header>

          {parseError && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-500 p-3 rounded-lg mb-4 text-sm">
              {parseError}
            </div>
          )}

          {parsedSchedule && (
            <div className="bg-green-500/10 border border-green-500/30 text-green-500 p-3 rounded-lg mb-4 text-sm">
              Parsed: {parsedSchedule.targets.length} targets, {parsedSchedule.javaConcepts.length} Java concepts, {parsedSchedule.dsaTopics.length} DSA topics, {parsedSchedule.systemDesignTopics.length} System Design, {parsedSchedule.sparkTopics.length} Spark, {parsedSchedule.behavioralTopics.length} Behavioral
              <button
                onClick={() => setParsedSchedule(null)}
                className="ml-2 text-xs underline hover:text-green-400"
              >
                Clear
              </button>
              <button
                onClick={() => {
                  // Add parsed targets to user's target list
                  const userKey = (key: string) => `user:${username}:${key}`
                  const mapPriority = (p: string): 'high' | 'medium' | 'low' => {
                    const lower = p.toLowerCase()
                    if (lower.includes('high')) return 'high'
                    if (lower.includes('low')) return 'low'
                    return 'medium'
                  }
                  const newTargets = parsedSchedule.targets.map((t) => ({
                    ...t,
                    id: `t-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                    priority: mapPriority(t.priority),
                    createdAt: new Date().toISOString(),
                  }))
                  const updated = [...targets, ...newTargets]
                  setTargets(updated)
                  localStorage.setItem(userKey('leggetTargets'), JSON.stringify(updated))
                  setParsedSchedule(null)
                }}
                className="ml-2 text-xs underline hover:text-green-400"
              >
                Add Targets
              </button>
            </div>
          )}

          {/* Progress bar */}
          <div className="bg-card rounded-lg p-4 mb-6 shadow-sm">
            <h3 className="font-semibold mb-2">Progress</h3>
            <div className="bg-secondary/20 rounded-lg h-2.5 mb-3 overflow-hidden">
              <div
                className={`bg-primary h-2.5 w-${ Math.min(100, (weekNumberToday() / 10) * 10) }%`}
                style={{ transition: 'width 0.3s ease' }}
              ></div>
            </div>
            <p className="text-xs text-muted-foreground">
              Week {weekNumberToday()} of 10
            </p>
          </div>

          {/* Weekly plan cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {WEEKLY_PLAN.map((week) => (
              <div
                key={week.week}
                className="bg-card rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow"
              >
                <h3 className="font-semibold mb-2">Week {week.week}: {week.title}</h3>
                <p className="text-muted-foreground text-sm mb-3">{week.focus}</p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  {week.tasks.map((task) => (
                    <li key={task.id} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={planDone[task.id]}
                        onChange={(e) => setPlanDone((d) => ({ ...d, [task.id]: e.target.checked }))}
                        className="w-4 h-4 border border-rounded bg-background cursor-pointer"
                      />
                      {task.text}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Interview phase card */}
          <div className="bg-card rounded-lg p-4 mt-6 shadow-sm">
            <h3 className="font-semibold mb-2">Interview phase (weeks 9-10)</h3>
            <p className="text-muted-foreground text-sm">
              Intensive interview preparation with mock interview rounds. Focus on system design and coding interviews.
            </p>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>
                Mock interviews: 5 rounds (system design + coding)
              </li>
              <li>
                Complete any remaining target entries from weeks 1-8
              </li>
              <li>
                Post-interview reflection and career planning
              </li>
            </ul>
          </div>
        </main>
      </div>
    )
  }

  // === TARGETS TAB ===
  if (tab === 'targets') {
    const sortedTargets = [...targets].sort((a, b) => priorityRank(a.priority) - priorityRank(b.priority))

    return (
      <div className="min-h-screen bg-background text-foreground">
        {renderNav()}

        <main className="max-w-7xl mx-auto p-4">
          <header className="mb-6">
            <h1 className="text-2xl font-semibold">My Targets</h1>
            <p className="text-muted-foreground text-sm">
              Goals you're working toward for your interview prep
            </p>
          </header>

          {/* Stat cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            <div className="bg-card rounded-lg p-3">
              <p className="text-2xl font-bold">{targets.length}</p>
              <p className="text-xs text-muted-foreground">Total targets</p>
            </div>
            <div className="bg-card rounded-lg p-3">
              <p className="text-2xl font-bold">
                {sortedTargets.filter((t) => t.priority === 'high').length}
              </p>
              <p className="text-xs text-muted-foreground">High priority</p>
            </div>
            <div className="bg-card rounded-lg p-3">
              <p className="text-2xl font-bold">
                {sortedTargets.filter((t) => t.status === 'completed').length}
              </p>
              <p className="text-xs text-muted-foreground">Completed</p>
            </div>
            <div className="bg-card rounded-lg p-3">
              <p className="text-2xl font-bold">
                {sortedTargets.length > 0 ? Math.round((sortedTargets.filter((t) => t.status === 'completed').length / sortedTargets.length) * 100) : 0}
              </p>
              <p className="text-xs text-muted-foreground">Progress</p>
            </div>
          </div>

          {/* Progress bar */}
          <div className="bg-card rounded-lg p-4 mb-6 shadow-sm">
            <h3 className="font-semibold mb-2">Progress</h3>
            <div className="bg-secondary/20 rounded-lg h-2.5 mb-3 overflow-hidden">
              <div
                className={`bg-primary h-2.5 w-${ targets.length > 0 ? Math.min(100, Math.round((sortedTargets.filter((t) => t.status === 'completed').length / sortedTargets.length) * 100)) : 0 }%`}
                style={{ transition: 'width 0.3s ease' }}
              ></div>
            </div>
            <p className="text-xs text-muted-foreground">
              {targets.length > 0 ? Math.round((sortedTargets.filter((t) => t.status === 'completed').length / sortedTargets.length) * 100) : 0}% complete
            </p>
          </div>

          {/* Add Target form */}
          <div className="bg-card rounded-lg p-4 mb-6 shadow-sm">
            <h3 className="font-semibold mb-3">Add New Target</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!newTargetName.trim()) return
                const newTarget: InterviewTarget = {
                  id: `t-${ Date.now() }`,
                  name: newTargetName,
                  category: newCategory,
                  priority: newPriority,
                  targetDate: newDate || null,
                  status: 'active',
                  createdAt: new Date().toISOString(),
                }
                setTargets((prev) => [...prev, newTarget])
                // Save to localStorage
                const userKey = (key: string) => `user:${username}:${key}`
                localStorage.setItem(userKey('leggetTargets'), JSON.stringify([...targets, newTarget]))
                setNewTargetName('')
                setNewCategory('spark')
                setNewPriority('medium')
                setNewDate('')
              }}
            >
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <label className="text-sm text-muted-foreground mb-1">Target name</label>
                  <input
                    type="text"
                    value={newTargetName}
                    onChange={(e) => setNewTargetName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-white/50 focus:border-red-500 focus:ring-2 focus:ring-red-200 outline-none text-foreground transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-white/50 focus:border-red-500 focus:ring-2 focus:ring-red-200 outline-none text-foreground transition-all"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <label className="text-sm text-muted-foreground mb-1">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as 'high' | 'medium' | 'low')}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-white/50 focus:border-red-500 focus:ring-2 focus:ring-red-200 outline-none text-foreground transition-all"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p.value} value={p.value} style={{ color: p.color }}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1">Target date</label>
                  <input
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-white/50 focus:border-red-500 focus:ring-2 focus:ring-red-200 outline-none text-foreground transition-all"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(true)}
                  className="px-3 py-1 rounded-lg border border-border text-sm hover:bg-secondary transition-colors"
                >
                  Edit existing
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors font-medium"
                >
                  Add Target
                </button>
              </div>
            </form>
          </div>

          {/* Sorted target list */}
          <div className="bg-card rounded-lg p-4 shadow-sm">
            <h3 className="font-semibold mb-3">Targets</h3>
            <p className="text-sm text-muted-foreground mb-3">
              Sorted by priority (High → Medium → Low)
            </p>
            {sortedTargets.length === 0 ? (
              <p className="text-muted-foreground">No targets yet. Add your first target above.</p>
            ) : (
              <ul className="space-y-2">
                {sortedTargets.map((target) => (
                  <li key={target.id} className="flex items-center justify-between p-3 rounded-lg border border-border/50">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={target.status === 'completed'}
                        onChange={() => {
                          const updated = targets.map((t) =>
                            t.id === target.id
                              ? { ...t, status: (t.status === 'active' ? 'completed' : 'active') as 'active' | 'completed' }
                              : t
                          )
                          setTargets(updated)
                          const userKey = (key: string) => `user:${username}:${key}`
                          localStorage.setItem(userKey('leggetTargets'), JSON.stringify(updated))
                        }}
                        className="w-4 h-4 border border-rounded bg-background cursor-pointer"
                      />
                      <span className="text-foreground/80 flex-1">
                        {target.name}
                        {target.targetDate && (
                          <span className="text-xs ml-2 text-muted-foreground">
                            • {target.targetDate}
                          </span>
                        )}
                      </span>
                      <button
                        onClick={() => {
                          setEditingId(target.id)
                          setEditData({
                            name: target.name,
                            category: target.category,
                            priority: target.priority,
                            targetDate: target.targetDate || '',
                          })
                          setIsModalOpen(true)
                        }}
                        className="text-primary hover:underline text-sm underline-offset-2"
                      >
                        Edit
                      </button>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {target.status === 'active' ? 'Active' : 'Completed'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </main>
      </div>
    )
  }

  // === QUESTIONS TAB ===
  if (tab === 'questions') {
    return (
      <div className="min-h-screen bg-background text-foreground">
        {renderNav()}

        <main className="max-w-7xl mx-auto p-4">
          <header className="mb-6">
            <h1 className="text-2xl font-semibold">Most-Asked Questions</h1>
            <p className="text-muted-foreground text-sm">
              {knownCount} of {TOP_QUESTIONS.length} marked as known
            </p>
          </header>

          {/* Filter buttons */}
          <div className="bg-card rounded-lg p-3 mb-4 shadow-sm">
            <div className="flex gap-1">
              <button
                onClick={() => setQuestionsFilter('all')}
                className={`
                  px-4 py-1 rounded-lg border border-border ${questionsFilter === 'all' ? 'bg-primary/10 text-primary' : 'text-muted hover:bg-secondary transition-colors'}
                `}
                aria-label="Show all questions"
              >
                All ({TOP_QUESTIONS.length})
              </button>
              {(['java', 'dsa', 'system-design', 'spark', 'behavioral'] as const).map((cat) => {
                const catQuestions = TOP_QUESTIONS.filter((q) => q.category === cat)
                const catKnown = Object.keys(knownQuestions).filter((k) => knownQuestions[k] && TOP_QUESTIONS.find((q) => q.id === k)?.category === cat)
                return (
                  <button
                    key={cat}
                    onClick={() => setQuestionsFilter(cat)}
                    className={`
                      px-4 py-1 rounded-lg border border-border ${questionsFilter === cat ? 'bg-primary/10 text-primary' : 'text-muted hover:bg-secondary transition-colors'}
                    `}
                    aria-label={`Show ${cat} questions`}
                  >
                    {cat} ({catQuestions.length} {catQuestions.length === 1 ? 'question' : 'questions'}) {knownCount > 0 ? `(${catKnown.length} known)` : ''}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Questions list */}
          <div className="space-y-3">
            {filteredQuestions.map((q) => {
              const isKnown = knownQuestions[q.id]
              return (
                <div
                  key={q.id}
                  className="bg-card rounded-lg p-3 shadow-sm"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium">{q.question}</h3>
                    {isKnown ? (
                      <span className="text-primary text-sm">✓ Known</span>
                    ) : (
                      <button
                        onClick={() => setKnownQuestions((d) => ({ ...d, [q.id]: true }))}
                        className="text-primary text-sm hover:underline underline-offset-2"
                        aria-label="Mark as known"
                      >
                        Mark known
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mb-1">
                    Category: {q.category}
                  </p>
                  <p className="text-xs text-muted-foreground mb-1">
                    Companies: {q.companies.join(', ')}
                  </p>
                  {isKnown && (
                    <p className="text-xs text-primary mt-1">
                      Approach: {q.approach}
                    </p>
                  )}
                </div>
              )
            })}
          </div>

          {/* How to use this section */}
          <div className="bg-card rounded-lg p-4 mt-6 shadow-sm">
            <h3 className="font-semibold mb-3">How to use this</h3>
            <ol className="text-sm text-muted-foreground space-y-2">
              <li>
                Browse questions by category using the filter buttons above
              </li>
              <li>
                Click "Mark known" on questions you can confidently answer
              </li>
              <li>
                Use the "Approach" hints to guide your study when stuck
              </li>
              <li>
                Track progress with the known counter at the top
              </li>
            </ol>
          </div>
        </main>
      </div>
    )
  }

  // === TODAY TAB (default) ===
  return (
    <div className="min-h-screen bg-background text-foreground">
      <nav className="border-b border-border bg-card/50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between">
          <span className="text-lg font-semibold">TrackMe</span>
          <span className="text-sm text-muted-foreground">Week {weekNumberToday()}</span>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-4">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold">Today</h1>
          <p className="text-muted-foreground text-sm">
            Week {weekNumberToday()} · {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </p>
        </header>

        <p className="text-center text-muted-foreground py-8">
          Select a tab above to get started.
        </p>
      </main>
    </div>
  )
}