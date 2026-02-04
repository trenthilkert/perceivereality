'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useCreateProject } from '@/hooks/use-projects'
import { useCompanies } from '@/hooks/use-companies'
import { useDeals } from '@/hooks/use-deals'
import { useCurrentUser } from '@/hooks/use-current-user'
import { toast } from 'sonner'
import type { ProjectStatus } from '@/types'

interface ProjectFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ProjectForm({ open, onOpenChange }: ProjectFormProps) {
  const createProject = useCreateProject()
  const { data: companies = [] } = useCompanies()
  const { data: deals = [] } = useDeals()
  const { data: currentUser } = useCurrentUser()
  const [form, setForm] = useState({ name: '', description: '', status: 'active' as ProjectStatus, company_id: '', deal_id: '' })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentUser) return
    try {
      await createProject.mutateAsync({
        name: form.name,
        description: form.description || null,
        status: form.status,
        company_id: form.company_id || null,
        deal_id: form.deal_id || null,
        owner_id: currentUser.id,
      })
      toast.success('Project created')
      onOpenChange(false)
      setForm({ name: '', description: '', status: 'active', company_id: '', deal_id: '' })
    } catch {
      toast.error('Failed to create project')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>New Project</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2"><Label>Name *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div className="space-y-2"><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as ProjectStatus })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="on_hold">On Hold</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Company</Label>
            <Select value={form.company_id} onValueChange={(v) => setForm({ ...form, company_id: v })}>
              <SelectTrigger><SelectValue placeholder="Select company" /></SelectTrigger>
              <SelectContent>{companies.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Linked Deal</Label>
            <Select value={form.deal_id} onValueChange={(v) => setForm({ ...form, deal_id: v })}>
              <SelectTrigger><SelectValue placeholder="Select deal" /></SelectTrigger>
              <SelectContent>{deals.map((d) => <SelectItem key={d.id} value={d.id}>{d.title}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={createProject.isPending}>{createProject.isPending ? 'Creating...' : 'Create Project'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
