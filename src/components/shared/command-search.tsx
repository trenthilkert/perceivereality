'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Command } from 'cmdk'
import { Search, Users, Building2, DollarSign, FolderKanban } from 'lucide-react'
import { useSearchStore } from '@/stores/search-store'
import { Dialog, DialogContent } from '@/components/ui/dialog'

interface SearchResult {
  entity_type: string
  entity_id: string
  content: string
  similarity: number
}

export function CommandSearch() {
  const router = useRouter()
  const { isOpen, setOpen, query, setQuery } = useSearchStore()
  const [results, setResults] = useState<SearchResult[]>([])
  const [isSearching, setIsSearching] = useState(false)

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen(!isOpen)
      }
    }
    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [isOpen, setOpen])

  useEffect(() => {
    if (!query || query.length < 2) {
      setResults([])
      return
    }

    const timer = setTimeout(async () => {
      setIsSearching(true)
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
        if (res.ok) {
          const data = await res.json()
          setResults(data.results || [])
        }
      } catch {
        console.error('Search failed')
      } finally {
        setIsSearching(false)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [query])

  const getIcon = (type: string) => {
    switch (type) {
      case 'contact': return Users
      case 'company': return Building2
      case 'deal': return DollarSign
      case 'project':
      case 'task': return FolderKanban
      default: return Search
    }
  }

  const getHref = (type: string, id: string) => {
    switch (type) {
      case 'contact': return `/contacts/${id}`
      case 'company': return `/companies/${id}`
      case 'deal': return `/deals/${id}`
      case 'project': return `/projects/${id}`
      default: return '#'
    }
  }

  const handleSelect = (type: string, id: string) => {
    setOpen(false)
    setQuery('')
    router.push(getHref(type, id))
  }

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogContent className="overflow-hidden p-0 shadow-lg max-w-lg">
        <Command className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group]]:px-2 [&_[cmdk-input-wrapper]_svg]:h-5 [&_[cmdk-input-wrapper]_svg]:w-5 [&_[cmdk-input]]:h-12 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:py-3">
          <div className="flex items-center border-b px-3">
            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
            <Command.Input
              placeholder="Search contacts, companies, deals..."
              value={query}
              onValueChange={setQuery}
              className="flex h-11 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
          <Command.List className="max-h-[300px] overflow-y-auto p-2">
            {isSearching && (
              <Command.Loading>
                <p className="py-6 text-center text-sm text-muted-foreground">Searching...</p>
              </Command.Loading>
            )}
            <Command.Empty className="py-6 text-center text-sm text-muted-foreground">
              No results found.
            </Command.Empty>
            {results.map((result) => {
              const Icon = getIcon(result.entity_type)
              return (
                <Command.Item
                  key={`${result.entity_type}-${result.entity_id}`}
                  onSelect={() => handleSelect(result.entity_type, result.entity_id)}
                  className="flex items-center gap-2 rounded-sm px-2 py-2 text-sm cursor-pointer hover:bg-accent"
                >
                  <Icon className="h-4 w-4 text-muted-foreground" />
                  <span className="flex-1 truncate">{result.content}</span>
                  <span className="text-xs text-muted-foreground capitalize">{result.entity_type}</span>
                </Command.Item>
              )
            })}
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  )
}
