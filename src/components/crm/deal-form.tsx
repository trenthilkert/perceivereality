'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useCreateDeal } from '@/hooks/use-deals'
import { useContacts } from '@/hooks/use-contacts'
import { useCompanies } from '@/hooks/use-companies'
import { useCurrentUser } from '@/hooks/use-current-user'
import { toast } from 'sonner'
import type { DealStage } from '@/types'

interface DealFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const stages: { value: DealStage; label: string }[] = [
  { value: 'lead', label: 'Lead' },
  { value: 'qualified', label: 'Qualified' },
  { value: 'proposal', label: 'Proposal' },
  { value: 'negotiation', label: 'Negotiation' },
  { value: 'closed_won', label: 'Closed Won' },
  { value: 'closed_lost', label: 'Closed Lost' },
]

export function DealForm({ open, onOpenChange }: DealFormProps) {
  const createDeal = useCreateDeal()
  const { data: contacts = [] } = useContacts()
  const { data: companies = [] } = useCompanies()
  const { data: currentUser } = useCurrentUser()
  const [form, setForm] = useState({
    title: '', value: '', stage: 'lead' as DealStage, contact_id: '', company_id: '', expected_close: '', description: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentUser) return
    try {
      await createDeal.mutateAsync({
        title: form.title,
        value: form.value ? parseFloat(form.value) : null,
        stage: form.stage,
        contact_id: form.contact_id || null,
        company_id: form.company_id || null,
        expected_close: form.expected_close || null,
        description: form.description || null,
        owner_id: currentUser.id,
        position: 0,
      })
      toast.success('Deal created')
      onOpenChange(false)
      setForm({ title: '', value: '', stage: 'lead', contact_id: '', company_id: '', expected_close: '', description: '' })
    } catch {
      toast.error('Failed to create deal')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>New Deal</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2"><Label>Title *</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Value ($)</Label><Input type="number" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} /></div>
            <div className="space-y-2">
              <Label>Stage</Label>
              <Select value={form.stage} onValueChange={(v) => setForm({ ...form, stage: v as DealStage })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{stages.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Contact</Label>
            <Select value={form.contact_id} onValueChange={(v) => setForm({ ...form, contact_id: v })}>
              <SelectTrigger><SelectValue placeholder="Select contact" /></SelectTrigger>
              <SelectContent>{contacts.map((c) => <SelectItem key={c.id} value={c.id}>{c.first_name} {c.last_name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Company</Label>
            <Select value={form.company_id} onValueChange={(v) => setForm({ ...form, company_id: v })}>
              <SelectTrigger><SelectValue placeholder="Select company" /></SelectTrigger>
              <SelectContent>{companies.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-2"><Label>Expected Close</Label><Input type="date" value={form.expected_close} onChange={(e) => setForm({ ...form, expected_close: e.target.value })} /></div>
          <div className="space-y-2"><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={createDeal.isPending}>{createDeal.isPending ? 'Creating...' : 'Create Deal'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
