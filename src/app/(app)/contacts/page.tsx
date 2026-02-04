'use client'
export const dynamic = 'force-dynamic'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/shared/page-header'
import { DataTable } from '@/components/shared/data-table'
import { EmptyState } from '@/components/shared/empty-state'
import { Badge } from '@/components/ui/badge'
import { ContactForm } from '@/components/crm/contact-form'
import { useContacts } from '@/hooks/use-contacts'
import type { Contact } from '@/types'

export default function ContactsPage() {
  const router = useRouter()
  const { data: contacts = [], isLoading } = useContacts()
  const [showForm, setShowForm] = useState(false)

  const columns = [
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      render: (contact: Contact) => (
        <div>
          <p className="font-medium">{contact.first_name} {contact.last_name}</p>
          {contact.email && <p className="text-xs text-muted-foreground">{contact.email}</p>}
        </div>
      ),
    },
    {
      key: 'title',
      label: 'Title',
      render: (contact: Contact) => (
        <span className="text-muted-foreground">{contact.title || '-'}</span>
      ),
    },
    {
      key: 'company',
      label: 'Company',
      render: (contact: Contact) => contact.company?.name || '-',
    },
    {
      key: 'tags',
      label: 'Tags',
      render: (contact: Contact) => (
        <div className="flex gap-1 flex-wrap">
          {contact.tags?.map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
          ))}
        </div>
      ),
    },
  ]

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Contacts" description="Manage your contacts" />
        <div className="flex items-center justify-center py-12">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Contacts" description="Manage your contacts">
        <Button onClick={() => setShowForm(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Contact
        </Button>
      </PageHeader>

      {contacts.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No contacts yet"
          description="Get started by adding your first contact."
        >
          <Button onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Contact
          </Button>
        </EmptyState>
      ) : (
        <DataTable
          data={contacts as unknown as Record<string, unknown>[]}
          columns={columns as any}
          searchKey="first_name"
          searchPlaceholder="Search contacts..."
          onRowClick={(item: any) => router.push(`/contacts/${item.id}`)}
        />
      )}

      <ContactForm open={showForm} onOpenChange={setShowForm} />
    </div>
  )
}
