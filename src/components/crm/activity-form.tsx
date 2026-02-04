'use client'

import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useCurrentUser } from '@/hooks/use-current-user'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import type { ActivityType } from '@/types'

interface ActivityFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  contactId?: string
  dealId?: string
  companyId?: string
}

export function ActivityForm({ open, onOpenChange, contactId, dealId, companyId }: ActivityFormProps) {
  const { data: currentUser } = useCurrentUser()
  const queryClient = useQueryClient()
  const [form, setForm] = useState({ type: 'note' as ActivityType, title: '', description: '' })

  const createActivity = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const supabase = createClient()
      const { error } = await supabase.from('activities').insert(data)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] })
      toast.success('Activity logged')
      onOpenChange(false)
      setForm({ type: 'note', title: '', description: '' })
    },
    onError: () => toast.error('Failed to log activity'),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentUser) return
    createActivity.mutate({
      type: form.type,
      title: form.title,
      description: form.description || null,
      contact_id: contactId || null,
      deal_id: dealId || null,
      company_id: companyId || null,
      user_id: currentUser.id,
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>Log Activity</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Type</Label>
            <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v as ActivityType })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="call">Call</SelectItem>
                <SelectItem value="email">Email</SelectItem>
                <SelectItem value="meeting">Meeting</SelectItem>
                <SelectItem value="note">Note</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2"><Label>Title *</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
          <div className="space-y-2"><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={createActivity.isPending}>{createActivity.isPending ? 'Saving...' : 'Log Activity'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
