'use client'
export const dynamic = 'force-dynamic'

import { use } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Mail, Phone, Building2, Pencil, Trash2, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { useContact, useDeleteContact } from '@/hooks/use-contacts'
import { useSidebarStore } from '@/stores/sidebar-store'
import { formatDate } from '@/lib/utils'
import { ActivityFeed } from '@/components/crm/activity-feed'
import { toast } from 'sonner'
import Link from 'next/link'

export default function ContactDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { data: contact, isLoading } = useContact(id)
  const deleteContact = useDeleteContact()
  const { setAIPanelOpen, setAIContext } = useSidebarStore()

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this contact?')) return
    await deleteContact.mutateAsync(id)
    toast.success('Contact deleted')
    router.push('/contacts')
  }

  const handleAISummary = () => {
    setAIContext({ type: 'contact', id, data: contact as any })
    setAIPanelOpen(true)
  }

  if (isLoading) {
    return <div className="flex items-center justify-center py-12"><p className="text-muted-foreground">Loading...</p></div>
  }

  if (!contact) {
    return <div className="flex items-center justify-center py-12"><p className="text-muted-foreground">Contact not found</p></div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push('/contacts')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{contact.first_name} {contact.last_name}</h1>
          {contact.title && <p className="text-muted-foreground">{contact.title}</p>}
        </div>
        <Button variant="outline" size="sm" onClick={handleAISummary}>
          <Sparkles className="h-4 w-4 mr-2" />
          AI Summary
        </Button>
        <Button variant="outline" size="sm" onClick={handleDelete} className="text-destructive">
          <Trash2 className="h-4 w-4 mr-2" />
          Delete
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-1 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Contact Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {contact.email && (
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <a href={`mailto:${contact.email}`} className="hover:underline">{contact.email}</a>
                </div>
              )}
              {contact.phone && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{contact.phone}</span>
                </div>
              )}
              {contact.company && (
                <div className="flex items-center gap-2 text-sm">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <Link href={`/companies/${contact.company_id}`} className="hover:underline">
                    {contact.company.name}
                  </Link>
                </div>
              )}
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground mb-1">Tags</p>
                <div className="flex gap-1 flex-wrap">
                  {contact.tags?.length > 0 ? contact.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                  )) : <span className="text-xs text-muted-foreground">No tags</span>}
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Created</p>
                <p className="text-sm">{formatDate(contact.created_at)}</p>
              </div>
            </CardContent>
          </Card>

          {contact.notes && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">{contact.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <ActivityFeed contactId={id} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
