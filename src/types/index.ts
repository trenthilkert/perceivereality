export * from './database'

export interface SearchResult {
  entity_type: string
  entity_id: string
  content: string
  similarity: number
}

export interface DashboardMetrics {
  totalContacts: number
  totalDeals: number
  totalDealValue: number
  activeProjects: number
  tasksInProgress: number
  activitiesThisWeek: number
  dealsByStage: Record<string, { count: number; value: number }>
}

export interface PageHeaderProps {
  title: string
  description?: string
  children?: React.ReactNode
}
