'use client'
export const dynamic = 'force-dynamic'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { PageHeader } from '@/components/shared/page-header'
import { Users, Building2, DollarSign, FolderKanban, TrendingUp, Activity } from 'lucide-react'
import { useContacts } from '@/hooks/use-contacts'
import { useCompanies } from '@/hooks/use-companies'
import { useDeals } from '@/hooks/use-deals'
import { useProjects } from '@/hooks/use-projects'
import { formatCurrency } from '@/lib/utils'

export default function DashboardPage() {
  const { data: contacts = [] } = useContacts()
  const { data: companies = [] } = useCompanies()
  const { data: deals = [] } = useDeals()
  const { data: projects = [] } = useProjects()

  const totalDealValue = deals.reduce((sum, d) => sum + (d.value || 0), 0)
  const activeProjects = projects.filter((p) => p.status === 'active').length
  const wonDeals = deals.filter((d) => d.stage === 'closed_won')
  const wonValue = wonDeals.reduce((sum, d) => sum + (d.value || 0), 0)

  const metrics = [
    { label: 'Total Contacts', value: contacts.length, icon: Users, color: 'text-blue-500' },
    { label: 'Companies', value: companies.length, icon: Building2, color: 'text-emerald-500' },
    { label: 'Pipeline Value', value: formatCurrency(totalDealValue), icon: DollarSign, color: 'text-amber-500' },
    { label: 'Active Projects', value: activeProjects, icon: FolderKanban, color: 'text-purple-500' },
    { label: 'Won Deals', value: wonDeals.length, icon: TrendingUp, color: 'text-green-500' },
    { label: 'Won Value', value: formatCurrency(wonValue), icon: Activity, color: 'text-pink-500' },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" description="Overview of your business operations" />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {metrics.map((m) => (
          <Card key={m.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{m.label}</CardTitle>
              <m.icon className={`h-4 w-4 ${m.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{m.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Deals</CardTitle>
            <CardDescription>Latest deals in your pipeline</CardDescription>
          </CardHeader>
          <CardContent>
            {deals.length === 0 ? (
              <p className="text-sm text-muted-foreground">No deals yet. Create your first deal.</p>
            ) : (
              <div className="space-y-3">
                {deals.slice(0, 5).map((deal) => (
                  <div key={deal.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{deal.title}</p>
                      <p className="text-xs text-muted-foreground capitalize">{deal.stage.replace('_', ' ')}</p>
                    </div>
                    {deal.value && (
                      <span className="text-sm font-semibold">{formatCurrency(deal.value)}</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Active Projects</CardTitle>
            <CardDescription>Projects currently in progress</CardDescription>
          </CardHeader>
          <CardContent>
            {projects.filter((p) => p.status === 'active').length === 0 ? (
              <p className="text-sm text-muted-foreground">No active projects.</p>
            ) : (
              <div className="space-y-3">
                {projects.filter((p) => p.status === 'active').slice(0, 5).map((project) => (
                  <div key={project.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{project.name}</p>
                      <p className="text-xs text-muted-foreground">{project.description?.slice(0, 60) || 'No description'}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
