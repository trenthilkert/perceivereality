'use client'
export const dynamic = 'force-dynamic'

import { useState } from 'react'
import { Plus, DollarSign } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/shared/page-header'
import { EmptyState } from '@/components/shared/empty-state'
import { DealPipeline } from '@/components/crm/deal-pipeline'
import { DealForm } from '@/components/crm/deal-form'
import { useDeals } from '@/hooks/use-deals'

export default function DealsPage() {
  const { data: deals = [], isLoading } = useDeals()
  const [showForm, setShowForm] = useState(false)

  if (isLoading) {
    return <div className="space-y-6"><PageHeader title="Deals" /><p className="text-center text-muted-foreground py-12">Loading...</p></div>
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Deals" description="Manage your deal pipeline">
        <Button onClick={() => setShowForm(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Deal
        </Button>
      </PageHeader>

      {deals.length === 0 ? (
        <EmptyState icon={DollarSign} title="No deals yet" description="Create your first deal to start tracking your pipeline.">
          <Button onClick={() => setShowForm(true)}><Plus className="h-4 w-4 mr-2" />Add Deal</Button>
        </EmptyState>
      ) : (
        <DealPipeline deals={deals} />
      )}

      <DealForm open={showForm} onOpenChange={setShowForm} />
    </div>
  )
}
