export type Role = 'admin' | 'consultant' | 'viewer'
export type DealStage = 'lead' | 'qualified' | 'proposal' | 'negotiation' | 'closed_won' | 'closed_lost'
export type ActivityType = 'call' | 'email' | 'meeting' | 'note'
export type ProjectStatus = 'active' | 'completed' | 'on_hold' | 'archived'
export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'review' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'

export interface Profile {
  id: string
  email: string
  full_name: string
  avatar_url: string | null
  role: Role
  created_at: string
  updated_at: string
}

export interface Contact {
  id: string
  company_id: string | null
  first_name: string
  last_name: string
  email: string | null
  phone: string | null
  title: string | null
  tags: string[]
  notes: string | null
  owner_id: string
  created_at: string
  updated_at: string
  company?: Company
  owner?: Profile
}

export interface Company {
  id: string
  name: string
  industry: string | null
  size: string | null
  website: string | null
  description: string | null
  owner_id: string
  created_at: string
  updated_at: string
  owner?: Profile
  contacts?: Contact[]
}

export interface Deal {
  id: string
  title: string
  value: number | null
  stage: DealStage
  contact_id: string | null
  company_id: string | null
  owner_id: string
  expected_close: string | null
  description: string | null
  position: number
  created_at: string
  updated_at: string
  contact?: Contact
  company?: Company
  owner?: Profile
}

export interface Activity {
  id: string
  type: ActivityType
  title: string
  description: string | null
  contact_id: string | null
  deal_id: string | null
  company_id: string | null
  user_id: string
  occurred_at: string
  created_at: string
  user?: Profile
  contact?: Contact
  deal?: Deal
  company?: Company
}

export interface Project {
  id: string
  name: string
  description: string | null
  status: ProjectStatus
  deal_id: string | null
  company_id: string | null
  owner_id: string
  created_at: string
  updated_at: string
  owner?: Profile
  deal?: Deal
  company?: Company
}

export interface Task {
  id: string
  project_id: string
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  assignee_id: string | null
  due_date: string | null
  labels: string[]
  position: number
  created_at: string
  updated_at: string
  assignee?: Profile
  project?: Project
}

export interface TaskComment {
  id: string
  task_id: string
  user_id: string
  content: string
  created_at: string
  user?: Profile
}

export interface AIConversation {
  id: string
  user_id: string
  context_type: string
  context_id: string | null
  messages: { role: 'user' | 'assistant'; content: string }[]
  created_at: string
  updated_at: string
}

export interface Embedding {
  id: string
  entity_type: string
  entity_id: string
  content: string
  embedding: number[]
  created_at: string
}
