import { NextRequest, NextResponse } from 'next/server'
import { anthropic, MODEL } from '@/lib/ai/anthropic'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { entityType, entityId, summaryType } = await request.json()

    // Fetch the entity and related data
    let entityData: Record<string, unknown> = {}
    let relatedData: unknown[] = []

    switch (entityType) {
      case 'contact': {
        const { data: contact } = await supabase.from('contacts').select('*, company:companies(*)').eq('id', entityId).single()
        const { data: activities } = await supabase.from('activities').select('*').eq('contact_id', entityId).order('occurred_at', { ascending: false }).limit(20)
        const { data: deals } = await supabase.from('deals').select('*').eq('contact_id', entityId)
        entityData = contact || {}
        relatedData = [{ activities }, { deals }]
        break
      }
      case 'deal': {
        const { data: deal } = await supabase.from('deals').select('*, contact:contacts(*), company:companies(*)').eq('id', entityId).single()
        const { data: activities } = await supabase.from('activities').select('*').eq('deal_id', entityId).order('occurred_at', { ascending: false }).limit(20)
        entityData = deal || {}
        relatedData = [{ activities }]
        break
      }
      case 'project': {
        const { data: project } = await supabase.from('projects').select('*, company:companies(*), deal:deals(*)').eq('id', entityId).single()
        const { data: tasks } = await supabase.from('tasks').select('*, assignee:profiles(full_name)').eq('project_id', entityId)
        entityData = project || {}
        relatedData = [{ tasks }]
        break
      }
      case 'company': {
        const { data: company } = await supabase.from('companies').select('*').eq('id', entityId).single()
        const { data: contacts } = await supabase.from('contacts').select('*').eq('company_id', entityId)
        const { data: deals } = await supabase.from('deals').select('*').eq('company_id', entityId)
        const { data: activities } = await supabase.from('activities').select('*').eq('company_id', entityId).order('occurred_at', { ascending: false }).limit(20)
        entityData = company || {}
        relatedData = [{ contacts }, { deals }, { activities }]
        break
      }
    }

    const prompt = `Generate a concise ${summaryType || 'general'} summary for this ${entityType}.

Entity data:
${JSON.stringify(entityData, null, 2)}

Related data:
${JSON.stringify(relatedData, null, 2)}

Provide a structured summary with key insights and recommended next steps. Be concise and actionable.`

    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    })

    const summary = response.content[0].type === 'text' ? response.content[0].text : ''

    return NextResponse.json({ summary })
  } catch (error) {
    console.error('Summarize error:', error)
    return NextResponse.json({ error: 'Failed to generate summary' }, { status: 500 })
  }
}
