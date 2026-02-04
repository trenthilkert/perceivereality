'use client'
export const dynamic = 'force-dynamic'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Building2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/shared/page-header'
import { DataTable } from '@/components/shared/data-table'
import { EmptyState } from '@/components/shared/empty-state'
import { CompanyForm } from '@/components/crm/company-form'
import { useCompanies } from '@/hooks/use-companies'
import type { Company } from '@/types'

export default function CompaniesPage() {
  const router = useRouter()
  const { data: companies = [], isLoading } = useCompanies()
  const [showForm, setShowForm] = useState(false)

  const columns = [
    {
      key: 'name',
      label: 'Company',
      sortable: true,
      render: (c: Company) => <span className="font-medium">{c.name}</span>,
    },
    { key: 'industry', label: 'Industry', render: (c: Company) => c.industry || '-' },
    { key: 'size', label: 'Size', render: (c: Company) => c.size || '-' },
    {
      key: 'website',
      label: 'Website',
      render: (c: Company) => c.website ? (
        <a href={c.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline text-sm">{c.website}</a>
      ) : '-',
    },
  ]

  if (isLoading) {
    return <div className="space-y-6"><PageHeader title="Companies" /><p className="text-center text-muted-foreground py-12">Loading...</p></div>
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Companies" description="Manage your companies">
        <Button onClick={() => setShowForm(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Company
        </Button>
      </PageHeader>

      {companies.length === 0 ? (
        <EmptyState icon={Building2} title="No companies yet" description="Add your first company to get started.">
          <Button onClick={() => setShowForm(true)}><Plus className="h-4 w-4 mr-2" />Add Company</Button>
        </EmptyState>
      ) : (
        <DataTable
          data={companies as unknown as Record<string, unknown>[]}
          columns={columns as any}
          searchKey="name"
          searchPlaceholder="Search companies..."
          onRowClick={(item: any) => router.push(`/companies/${item.id}`)}
        />
      )}

      <CompanyForm open={showForm} onOpenChange={setShowForm} />
    </div>
  )
}
