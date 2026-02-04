'use client'
export const dynamic = 'force-dynamic'

import { use, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useProject } from '@/hooks/use-projects'
import { useTasks } from '@/hooks/use-tasks'
import { TaskBoard } from '@/components/projects/task-board'
import { TaskForm } from '@/components/projects/task-form'

export default function ProjectBoardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { data: project } = useProject(id)
  const { data: tasks = [] } = useTasks(id)
  const [showTaskForm, setShowTaskForm] = useState(false)

  return (
    <div className="space-y-4 h-full">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push(`/projects/${id}`)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-xl font-bold">{project?.name || 'Project'} Board</h1>
        </div>
        <Button size="sm" onClick={() => setShowTaskForm(true)}>
          <Plus className="h-4 w-4 mr-2" />Add Task
        </Button>
      </div>

      <TaskBoard tasks={tasks} projectId={id} />
      <TaskForm open={showTaskForm} onOpenChange={setShowTaskForm} projectId={id} />
    </div>
  )
}
