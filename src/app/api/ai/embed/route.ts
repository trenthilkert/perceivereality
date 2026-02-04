import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { generateEmbedding, entityToText } from '@/lib/ai/embeddings'

export async function POST(request: NextRequest) {
  try {
    const { entityType, entityId, entity } = await request.json()

    const content = entityToText(entityType, entity)
    const embedding = await generateEmbedding(content)

    const supabase = createAdminClient()

    // Upsert embedding - delete existing first
    await supabase.from('embeddings').delete().match({ entity_type: entityType, entity_id: entityId })

    const { error } = await supabase.from('embeddings').insert({
      entity_type: entityType,
      entity_id: entityId,
      content,
      embedding,
    })

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Embed error:', error)
    return NextResponse.json({ error: 'Failed to generate embedding' }, { status: 500 })
  }
}
