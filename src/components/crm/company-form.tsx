'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useCreateCompany } from '@/hooks/use-companies'
import { useCurrentUser } from '@/hooks/use-current-user'
import { toast } from 'sonner'

interface CompanyFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CompanyForm({ open, onOpenChange }: CompanyFormProps) {
  const createCompany = useCreateCompany()
  const { data: currentUser } = useCurrentUser()
  const [form, setForm] = useState({
    name: '', industry: '', size: '', website: '', description: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentUser) return
    try {
      await createCompany.mutateAsync({
        name: form.name,
        industry: form.industry || null,
        size: form.size || null,
        website: form.website || null,
        description: form.description || null,
        owner_id: currentUser.id,
      })
      toast.success('Company created')
      onOpenChange(false)
      setForm({ name: '', industry: '', size: '', website: '', description: '' })
    } catch {
      toast.error('Failed to create company')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>New Company</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2"><Label>Name *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div className="space-y-2"><Label>Industry</Label><Input value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} /></div>
          <div className="space-y-2"><Label>Size</Label><Input value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })} placeholder="e.g. 50-100 employees" /></div>
          <div className="space-y-2"><Label>Website</Label><Input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="https://" /></div>
          <div className="space-y-2"><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={createCompany.isPending}>{createCompany.isPending ? 'Creating...' : 'Create Company'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
