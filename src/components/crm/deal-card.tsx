'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatCurrency } from '@/lib/utils'
import type { Deal } from '@/types'
import Link from 'next/link'

interface DealCardProps {
  deal: Deal
}

export function DealCard({ deal }: DealCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: deal.id,
    data: { type: 'deal', deal },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <Link href={`/deals/${deal.id}`}>
        <Card className="cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow">
          <CardContent className="p-3 space-y-2">
            <p className="text-sm font-medium leading-tight">{deal.title}</p>
            {deal.value && (
              <p className="text-sm font-semibold text-primary">{formatCurrency(deal.value)}</p>
            )}
            <div className="flex items-center gap-2 flex-wrap">
              {deal.company && (
                <Badge variant="outline" className="text-xs">{deal.company.name}</Badge>
              )}
              {deal.expected_close && (
                <span className="text-xs text-muted-foreground">{deal.expected_close}</span>
              )}
            </div>
          </CardContent>
        </Card>
      </Link>
    </div>
  )
}
