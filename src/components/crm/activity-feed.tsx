'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Phone, Mail, Calendar, FileText, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import { formatDate } from '@/lib/utils'
import { ActivityForm } from './activity-form'
import type { Activity } from '@/types'

const iconMap = {
  call: Phone,
  email: Mail,
  meeting: Calendar,
  note: FileText,
}

interface ActivityFeedProps {
  contactId?: string
  dealId?: string
  companyId?: string
}

export function ActivityFeed({ contactId, dealId, companyId }: ActivityFeedProps) {
  const [showForm, setShowForm] = useState(false)
  const supabase = createClient()

  const { data: activities = [] } = useQuery({
    queryKey: ['activities', { contactId, dealId, companyId }],
    queryFn: async (): Promise<Activity[]> => {
      let query = supabase.from('activities').select('*, user:profiles(*)').order('occurred_at', { ascending: false })
      if (contactId) query = query.eq('contact_id', contactId)
      if (dealId) query = query.eq('deal_id', dealId)
      if (companyId) query = query.eq('company_id', companyId)
      const { data, error } = await query
      if (error) throw error
      return data || []
    },
  })

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" variant="outline" onClick={() => setShowForm(true)}>
          <Plus className="h-3 w-3 mr-1" />Log Activity
        </Button>
      </div>

      {activities.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-8">No activities logged yet.</p>
      ) : (
        <div className="space-y-4">
          {activities.map((activity) => {
            const Icon = iconMap[activity.type] || FileText
            return (
              <div key={activity.id} className="flex gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">{activity.title}</p>
                    <span className="text-xs text-muted-foreground">{formatDate(activity.occurred_at)}</span>
                  </div>
                  {activity.description && (
                    <p className="text-sm text-muted-foreground">{activity.description}</p>
                  )}
                  <p className="text-xs text-muted-foreground">by {activity.user?.full_name || 'Unknown'}</p>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <ActivityForm
        open={showForm}
        onOpenChange={setShowForm}
        contactId={contactId}
        dealId={dealId}
        companyId={companyId}
      />
    </div>
  )
}
