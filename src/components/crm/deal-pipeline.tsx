'use client'

import { useState } from 'react'
import { DndContext, DragOverlay, closestCorners, type DragEndEvent, type DragStartEvent } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useDroppable } from '@dnd-kit/core'
import { DealCard } from './deal-card'
import { useUpdateDeal } from '@/hooks/use-deals'
import { formatCurrency } from '@/lib/utils'
import type { Deal, DealStage } from '@/types'

const STAGES: { id: DealStage; label: string }[] = [
  { id: 'lead', label: 'Lead' },
  { id: 'qualified', label: 'Qualified' },
  { id: 'proposal', label: 'Proposal' },
  { id: 'negotiation', label: 'Negotiation' },
  { id: 'closed_won', label: 'Closed Won' },
  { id: 'closed_lost', label: 'Closed Lost' },
]

function StageColumn({ stage, deals }: { stage: typeof STAGES[0]; deals: Deal[] }) {
  const { setNodeRef } = useDroppable({ id: stage.id })
  const totalValue = deals.reduce((sum, d) => sum + (d.value || 0), 0)

  return (
    <div ref={setNodeRef} className="flex-1 min-w-[220px]">
      <div className="mb-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">{stage.label}</h3>
          <span className="text-xs text-muted-foreground">{deals.length}</span>
        </div>
        {totalValue > 0 && (
          <p className="text-xs text-muted-foreground">{formatCurrency(totalValue)}</p>
        )}
      </div>
      <div className="space-y-2 min-h-[200px] rounded-lg bg-muted/30 p-2">
        <SortableContext items={deals.map((d) => d.id)} strategy={verticalListSortingStrategy}>
          {deals.map((deal) => (
            <DealCard key={deal.id} deal={deal} />
          ))}
        </SortableContext>
      </div>
    </div>
  )
}

export function DealPipeline({ deals }: { deals: Deal[] }) {
  const updateDeal = useUpdateDeal()
  const [activeDeal, setActiveDeal] = useState<Deal | null>(null)

  const handleDragStart = (event: DragStartEvent) => {
    const deal = deals.find((d) => d.id === event.active.id)
    if (deal) setActiveDeal(deal)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDeal(null)
    const { active, over } = event
    if (!over) return

    const dealId = active.id as string
    const overId = over.id as string

    // Check if dropped on a stage column
    const targetStage = STAGES.find((s) => s.id === overId)
    if (targetStage) {
      const deal = deals.find((d) => d.id === dealId)
      if (deal && deal.stage !== targetStage.id) {
        updateDeal.mutate({ id: dealId, stage: targetStage.id })
      }
      return
    }

    // Check if dropped on another deal
    const targetDeal = deals.find((d) => d.id === overId)
    if (targetDeal) {
      const sourceDeal = deals.find((d) => d.id === dealId)
      if (sourceDeal && sourceDeal.stage !== targetDeal.stage) {
        updateDeal.mutate({ id: dealId, stage: targetDeal.stage })
      }
    }
  }

  return (
    <DndContext collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {STAGES.map((stage) => (
          <StageColumn
            key={stage.id}
            stage={stage}
            deals={deals.filter((d) => d.stage === stage.id)}
          />
        ))}
      </div>
      <DragOverlay>
        {activeDeal ? <DealCard deal={activeDeal} /> : null}
      </DragOverlay>
    </DndContext>
  )
}
