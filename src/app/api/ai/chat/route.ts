import { NextRequest } from 'next/server'
import { anthropic, MODEL } from '@/lib/ai/anthropic'
import { buildSystemPrompt } from '@/lib/ai/context'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return new Response('Unauthorized', { status: 401 })
    }

    const { messages, contextType, contextId } = await request.json()

    // Fetch context data if we have a specific entity
    let contextData = null
    if (contextId && contextType) {
      const tableMap: Record<string, string> = {
        contact: 'contacts',
        company: 'companies',
        deal: 'deals',
        project: 'projects',
      }
      const table = tableMap[contextType]
      if (table) {
        const { data } = await supabase.from(table).select('*').eq('id', contextId).single()
        contextData = data
      }
    }

    const systemPrompt = buildSystemPrompt(contextType || 'global', contextData)

    const stream = await anthropic.messages.stream({
      model: MODEL,
      max_tokens: 2048,
      system: systemPrompt,
      messages: messages.map((m: { role: string; content: string }) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    })

    const encoder = new TextEncoder()
    const readable = new ReadableStream({
      async start(controller) {
        for await (const event of stream) {
          if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
            controller.enqueue(encoder.encode(event.delta.text))
          }
        }
        controller.close()
      },
    })

    // Store conversation asynchronously
    supabase.from('ai_conversations').upsert({
      user_id: user.id,
      context_type: contextType || 'global',
      context_id: contextId || null,
      messages: [...messages, { role: 'assistant', content: 'streamed' }],
    }).then(() => {})

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
      },
    })
  } catch (error) {
    console.error('AI chat error:', error)
    return new Response('Internal Server Error', { status: 500 })
  }
}
