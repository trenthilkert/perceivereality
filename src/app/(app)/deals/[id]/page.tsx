'use client'
export const dynamic = 'force-dynamic'

import { use } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Trash2, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { useDeal, useDeleteDeal } from '@/hooks/use-deals'
import { useSidebarStore } from '@/stores/sidebar-store'
import { formatCurrency, formatDate } from '@/lib/utils'
import { ActivityFeed } from '@/components/crm/activity-feed'
import { toast } from 'sonner'
import Link from 'next/link'

const stageColors: Record<string, string> = {
  lead: 'bg-gray-100 text-gray-800',
  qualified: 'bg-blue-100 text-blue-800',
  proposal: 'bg-purple-100 text-purple-800',
  negotiation: 'bg-amber-100 text-amber-800',
  closed_won: 'bg-green-100 text-green-800',
  closed_lost: 'bg-red-100 text-red-800',
}

export default function DealDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { data: deal, isLoading } = useDeal(id)
  const deleteDeal = useDeleteDeal()
  const { setAIPanelOpen, setAIContext } = useSidebarStore()

  const handleDelete = async () => {
    if (!confirm('Delete this deal?')) return
    await deleteDeal.mutateAsync(id)
    toast.success('Deal deleted')
    router.push('/deals')
  }

  if (isLoading) return <div className="py-12 text-center text-muted-foreground">Loading...</div>
  if (!deal) return <div className="py-12 text-center text-muted-foreground">Deal not found</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push('/deals')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{deal.title}</h1>
          <div className="flex items-center gap-2 mt-1">
            <Badge className={stageColors[deal.stage]}>{deal.stage.replace('_', ' ')}</Badge>
            {deal.value && <span className="text-lg font-semibold">{formatCurrency(deal.value)}</span>}
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={() => { setAIContext({ type: 'deal', id, data: deal as any }); setAIPanelOpen(true) }}>
          <Sparkles className="h-4 w-4 mr-2" />AI Summary
        </Button>
        <Button variant="outline" size="sm" onClick={handleDelete} className="text-destructive">
          <Trash2 className="h-4 w-4 mr-2" />Delete
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-1 space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-sm">Deal Info</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {deal.contact && (
                <div><p className="text-xs text-muted-foreground">Contact</p>
                  <Link href={`/contacts/${deal.contact_id}`} className="text-sm hover:underline">{deal.contact.first_name} {deal.contact.last_name}</Link>
                </div>
              )}
              {deal.company && (
                <div><p className="text-xs text-muted-foreground">Company</p>
                  <Link href={`/companies/${deal.company_id}`} className="text-sm hover:underline">{deal.company.name}</Link>
                </div>
              )}
              {deal.expected_close && (
                <div><p className="text-xs text-muted-foreground">Expected Close</p><p className="text-sm">{formatDate(deal.expected_close)}</p></div>
              )}
              {deal.description && (
                <><Separator /><div><p className="text-xs text-muted-foreground">Description</p><p className="text-sm whitespace-pre-wrap">{deal.description}</p></div></>
              )}
              <Separator />
              <div><p className="text-xs text-muted-foreground">Created</p><p className="text-sm">{formatDate(deal.created_at)}</p></div>
            </CardContent>
          </Card>
        </div>
        <div className="md:col-span-2">
          <Card>
            <CardHeader><CardTitle className="text-sm">Activity</CardTitle></CardHeader>
            <CardContent><ActivityFeed dealId={id} /></CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
