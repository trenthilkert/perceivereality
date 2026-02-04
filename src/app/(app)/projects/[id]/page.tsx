'use client'
export const dynamic = 'force-dynamic'

import { use } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Trash2, Sparkles, LayoutGrid } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useProject, useUpdateProject } from '@/hooks/use-projects'
import { useTasks } from '@/hooks/use-tasks'
import { useSidebarStore } from '@/stores/sidebar-store'
import { formatDate } from '@/lib/utils'
import { toast } from 'sonner'
import Link from 'next/link'

const statusColors: Record<string, string> = {
  active: 'bg-green-100 text-green-800',
  completed: 'bg-blue-100 text-blue-800',
  on_hold: 'bg-amber-100 text-amber-800',
  archived: 'bg-gray-100 text-gray-800',
}

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { data: project, isLoading } = useProject(id)
  const { data: tasks = [] } = useTasks(id)
  const { setAIPanelOpen, setAIContext } = useSidebarStore()

  if (isLoading) return <div className="py-12 text-center text-muted-foreground">Loading...</div>
  if (!project) return <div className="py-12 text-center text-muted-foreground">Project not found</div>

  const tasksByStatus = {
    backlog: tasks.filter((t) => t.status === 'backlog').length,
    todo: tasks.filter((t) => t.status === 'todo').length,
    in_progress: tasks.filter((t) => t.status === 'in_progress').length,
    review: tasks.filter((t) => t.status === 'review').length,
    done: tasks.filter((t) => t.status === 'done').length,
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push('/projects')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{project.name}</h1>
          <Badge className={statusColors[project.status]}>{project.status.replace('_', ' ')}</Badge>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href={`/projects/${id}/board`}>
            <LayoutGrid className="h-4 w-4 mr-2" />Board
          </Link>
        </Button>
        <Button variant="outline" size="sm" onClick={() => { setAIContext({ type: 'project', id, data: { ...project, tasks } as any }); setAIPanelOpen(true) }}>
          <Sparkles className="h-4 w-4 mr-2" />AI Summary
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-5">
        {Object.entries(tasksByStatus).map(([status, count]) => (
          <Card key={status}>
            <CardContent className="pt-4">
              <p className="text-xs text-muted-foreground capitalize">{status.replace('_', ' ')}</p>
              <p className="text-2xl font-bold">{count}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {project.description && (
        <Card>
          <CardHeader><CardTitle className="text-sm">Description</CardTitle></CardHeader>
          <CardContent><p className="text-sm whitespace-pre-wrap">{project.description}</p></CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-sm">Info</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {project.company && <div><span className="text-muted-foreground">Company: </span><Link href={`/companies/${project.company_id}`} className="hover:underline">{project.company.name}</Link></div>}
          {project.deal && <div><span className="text-muted-foreground">Deal: </span><Link href={`/deals/${project.deal_id}`} className="hover:underline">{project.deal.title}</Link></div>}
          <div><span className="text-muted-foreground">Created: </span>{formatDate(project.created_at)}</div>
        </CardContent>
      </Card>
    </div>
  )
}
