'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useTaskComments, useCreateTaskComment } from '@/hooks/use-tasks'
import { useCurrentUser } from '@/hooks/use-current-user'
import { getInitials, formatDate } from '@/lib/utils'
import { Send } from 'lucide-react'

export function TaskComments({ taskId }: { taskId: string }) {
  const { data: comments = [] } = useTaskComments(taskId)
  const createComment = useCreateTaskComment()
  const { data: currentUser } = useCurrentUser()
  const [content, setContent] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim() || !currentUser) return
    await createComment.mutateAsync({ task_id: taskId, user_id: currentUser.id, content: content.trim() })
    setContent('')
  }

  return (
    <div className="space-y-4">
      <h4 className="text-sm font-semibold">Comments</h4>
      {comments.length === 0 ? (
        <p className="text-sm text-muted-foreground">No comments yet.</p>
      ) : (
        <div className="space-y-3">
          {comments.map((comment) => (
            <div key={comment.id} className="flex gap-3">
              <Avatar className="h-7 w-7">
                <AvatarFallback className="text-[10px]">{getInitials(comment.user?.full_name || 'U')}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{comment.user?.full_name || 'Unknown'}</span>
                  <span className="text-xs text-muted-foreground">{formatDate(comment.created_at)}</span>
                </div>
                <p className="text-sm mt-0.5">{comment.content}</p>
              </div>
            </div>
          ))}
        </div>
      )}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <Textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Add a comment..." className="min-h-[60px]" />
        <Button type="submit" size="icon" disabled={!content.trim() || createComment.isPending}>
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  )
}
