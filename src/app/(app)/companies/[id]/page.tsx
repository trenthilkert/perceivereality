'use client'
export const dynamic = 'force-dynamic'

import { use } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Globe, Trash2, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useCompany, useDeleteCompany } from '@/hooks/use-companies'
import { useSidebarStore } from '@/stores/sidebar-store'
import { formatDate } from '@/lib/utils'
import { ActivityFeed } from '@/components/crm/activity-feed'
import { toast } from 'sonner'
import Link from 'next/link'

export default function CompanyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { data: company, isLoading } = useCompany(id)
  const deleteCompany = useDeleteCompany()
  const { setAIPanelOpen, setAIContext } = useSidebarStore()

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this company?')) return
    await deleteCompany.mutateAsync(id)
    toast.success('Company deleted')
    router.push('/companies')
  }

  if (isLoading) return <div className="py-12 text-center text-muted-foreground">Loading...</div>
  if (!company) return <div className="py-12 text-center text-muted-foreground">Company not found</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push('/companies')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{company.name}</h1>
          {company.industry && <p className="text-muted-foreground">{company.industry}</p>}
        </div>
        <Button variant="outline" size="sm" onClick={() => { setAIContext({ type: 'company', id, data: company as any }); setAIPanelOpen(true) }}>
          <Sparkles className="h-4 w-4 mr-2" />AI Summary
        </Button>
        <Button variant="outline" size="sm" onClick={handleDelete} className="text-destructive">
          <Trash2 className="h-4 w-4 mr-2" />Delete
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-1 space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-sm">Company Info</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {company.website && (
                <div className="flex items-center gap-2 text-sm">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <a href={company.website} target="_blank" rel="noopener noreferrer" className="hover:underline">{company.website}</a>
                </div>
              )}
              {company.size && <div><p className="text-xs text-muted-foreground">Size</p><p className="text-sm">{company.size}</p></div>}
              {company.description && <div><p className="text-xs text-muted-foreground">Description</p><p className="text-sm">{company.description}</p></div>}
              <Separator />
              <div><p className="text-xs text-muted-foreground">Created</p><p className="text-sm">{formatDate(company.created_at)}</p></div>
            </CardContent>
          </Card>

          {company.contacts && company.contacts.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-sm">Contacts ({company.contacts.length})</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {company.contacts.map((c) => (
                    <Link key={c.id} href={`/contacts/${c.id}`} className="block text-sm hover:underline">
                      {c.first_name} {c.last_name}
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="md:col-span-2">
          <Card>
            <CardHeader><CardTitle className="text-sm">Activity</CardTitle></CardHeader>
            <CardContent>
              <ActivityFeed companyId={id} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
