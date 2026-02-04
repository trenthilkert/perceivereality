'use client'
export const dynamic = 'force-dynamic'

import { useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import { Search, Users, Building2, DollarSign, FolderKanban } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { Card, CardContent } from '@/components/ui/card'
import Link from 'next/link'

interface SearchResult {
  entity_type: string
  entity_id: string
  content: string
  similarity: number
}

function SearchContent() {
  const searchParams = useSearchParams()
  const q = searchParams.get('q') || ''
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!q) return
    setLoading(true)
    fetch(`/api/search?q=${encodeURIComponent(q)}`)
      .then((r) => r.json())
      .then((d) => setResults(d.results || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [q])

  const getIcon = (type: string) => {
    switch (type) { case 'contact': return Users; case 'company': return Building2; case 'deal': return DollarSign; default: return FolderKanban }
  }

  const getHref = (type: string, id: string) => {
    switch (type) { case 'contact': return `/contacts/${id}`; case 'company': return `/companies/${id}`; case 'deal': return `/deals/${id}`; case 'project': return `/projects/${id}`; default: return '#' }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Search Results" description={q ? `Results for "${q}"` : 'Enter a search query'} />
      {loading ? (
        <p className="text-center text-muted-foreground py-12">Searching...</p>
      ) : results.length === 0 ? (
        <p className="text-center text-muted-foreground py-12">No results found.</p>
      ) : (
        <div className="space-y-2">
          {results.map((r) => {
            const Icon = getIcon(r.entity_type)
            return (
              <Link key={`${r.entity_type}-${r.entity_id}`} href={getHref(r.entity_type, r.entity_id)}>
                <Card className="hover:bg-muted/50 transition-colors">
                  <CardContent className="flex items-center gap-3 py-3">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    <span className="flex-1 text-sm">{r.content}</span>
                    <span className="text-xs text-muted-foreground capitalize">{r.entity_type}</span>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={<p className="text-center text-muted-foreground py-12">Loading...</p>}>
      <SearchContent />
    </Suspense>
  )
}
