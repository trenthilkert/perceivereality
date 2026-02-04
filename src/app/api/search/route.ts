import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateEmbedding } from '@/lib/ai/embeddings'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const q = request.nextUrl.searchParams.get('q')
    if (!q) {
      return NextResponse.json({ results: [] })
    }

    // Try semantic search first if embeddings exist
    try {
      const queryEmbedding = await generateEmbedding(q)
      const { data: semanticResults } = await supabase.rpc('match_embeddings', {
        query_embedding: queryEmbedding,
        match_threshold: 0.5,
        match_count: 20,
      })

      if (semanticResults && semanticResults.length > 0) {
        return NextResponse.json({ results: semanticResults })
      }
    } catch {
      // Semantic search not available, fall back to text search
    }

    // Fallback: simple text search across tables
    const results: { entity_type: string; entity_id: string; content: string; similarity: number }[] = []
    const searchTerm = `%${q}%`

    const { data: contacts } = await supabase
      .from('contacts')
      .select('id, first_name, last_name, email, title')
      .or(`first_name.ilike.${searchTerm},last_name.ilike.${searchTerm},email.ilike.${searchTerm}`)
      .limit(5)

    contacts?.forEach((c) => {
      results.push({
        entity_type: 'contact',
        entity_id: c.id,
        content: `${c.first_name} ${c.last_name}${c.title ? ` - ${c.title}` : ''}${c.email ? ` (${c.email})` : ''}`,
        similarity: 0.8,
      })
    })

    const { data: companies } = await supabase
      .from('companies')
      .select('id, name, industry')
      .or(`name.ilike.${searchTerm},industry.ilike.${searchTerm}`)
      .limit(5)

    companies?.forEach((c) => {
      results.push({
        entity_type: 'company',
        entity_id: c.id,
        content: `${c.name}${c.industry ? ` (${c.industry})` : ''}`,
        similarity: 0.8,
      })
    })

    const { data: deals } = await supabase
      .from('deals')
      .select('id, title, stage')
      .ilike('title', searchTerm)
      .limit(5)

    deals?.forEach((d) => {
      results.push({
        entity_type: 'deal',
        entity_id: d.id,
        content: `${d.title} (${d.stage})`,
        similarity: 0.8,
      })
    })

    const { data: projects } = await supabase
      .from('projects')
      .select('id, name, status')
      .ilike('name', searchTerm)
      .limit(5)

    projects?.forEach((p) => {
      results.push({
        entity_type: 'project',
        entity_id: p.id,
        content: `${p.name} (${p.status})`,
        similarity: 0.8,
      })
    })

    return NextResponse.json({ results })
  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json({ error: 'Search failed' }, { status: 500 })
  }
}
