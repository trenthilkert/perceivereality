'use client'
export const dynamic = 'force-dynamic'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, FolderKanban } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/components/shared/page-header'
import { DataTable } from '@/components/shared/data-table'
import { EmptyState } from '@/components/shared/empty-state'
import { ProjectForm } from '@/components/projects/project-form'
import { useProjects } from '@/hooks/use-projects'
import { formatDate } from '@/lib/utils'
import type { Project } from '@/types'

const statusColors: Record<string, string> = {
  active: 'bg-green-100 text-green-800',
  completed: 'bg-blue-100 text-blue-800',
  on_hold: 'bg-amber-100 text-amber-800',
  archived: 'bg-gray-100 text-gray-800',
}

export default function ProjectsPage() {
  const router = useRouter()
  const { data: projects = [], isLoading } = useProjects()
  const [showForm, setShowForm] = useState(false)

  const columns = [
    { key: 'name', label: 'Project', sortable: true, render: (p: Project) => <span className="font-medium">{p.name}</span> },
    { key: 'status', label: 'Status', render: (p: Project) => <Badge className={statusColors[p.status]}>{p.status.replace('_', ' ')}</Badge> },
    { key: 'description', label: 'Description', render: (p: Project) => <span className="text-muted-foreground truncate max-w-xs block">{p.description || '-'}</span> },
    { key: 'created_at', label: 'Created', sortable: true, render: (p: Project) => formatDate(p.created_at) },
  ]

  if (isLoading) return <div className="space-y-6"><PageHeader title="Projects" /><p className="text-center text-muted-foreground py-12">Loading...</p></div>

  return (
    <div className="space-y-6">
      <PageHeader title="Projects" description="Manage your projects">
        <Button onClick={() => setShowForm(true)}><Plus className="h-4 w-4 mr-2" />New Project</Button>
      </PageHeader>

      {projects.length === 0 ? (
        <EmptyState icon={FolderKanban} title="No projects yet" description="Create your first project.">
          <Button onClick={() => setShowForm(true)}><Plus className="h-4 w-4 mr-2" />New Project</Button>
        </EmptyState>
      ) : (
        <DataTable
          data={projects as unknown as Record<string, unknown>[]}
          columns={columns as any}
          searchKey="name"
          searchPlaceholder="Search projects..."
          onRowClick={(item: any) => router.push(`/projects/${item.id}`)}
        />
      )}

      <ProjectForm open={showForm} onOpenChange={setShowForm} />
    </div>
  )
}
