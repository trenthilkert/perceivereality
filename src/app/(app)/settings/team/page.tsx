'use client'
export const dynamic = 'force-dynamic'

import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '@/components/shared/page-header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { createClient } from '@/lib/supabase/client'
import { useCurrentUser } from '@/hooks/use-current-user'
import { getInitials } from '@/lib/utils'
import type { Profile } from '@/types'

export default function TeamPage() {
  const { data: currentUser } = useCurrentUser()
  const supabase = createClient()

  const { data: members = [] } = useQuery({
    queryKey: ['team-members'],
    queryFn: async (): Promise<Profile[]> => {
      const { data } = await supabase.from('profiles').select('*').order('created_at')
      return data || []
    },
  })

  const isAdmin = currentUser?.role === 'admin'

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader title="Team" description="Manage team members and roles" />
      {!isAdmin && (
        <div className="rounded-md bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">
          Only admins can manage team settings.
        </div>
      )}
      <Card>
        <CardHeader><CardTitle>Team Members</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {members.map((m) => (
              <div key={m.id} className="flex items-center gap-3 py-2">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-xs">{getInitials(m.full_name || m.email)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-sm font-medium">{m.full_name || 'Unnamed'}</p>
                  <p className="text-xs text-muted-foreground">{m.email}</p>
                </div>
                <Badge variant="secondary">{m.role}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
