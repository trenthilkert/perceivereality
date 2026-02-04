import { NextRequest, NextResponse } from 'next/server'
import { anthropic, MODEL } from '@/lib/ai/anthropic'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Gather pipeline data
    const { data: deals } = await supabase.from('deals').select('*')
    const { data: projects } = await supabase.from('projects').select('*')
    const { data: tasks } = await supabase.from('tasks').select('*')
    const { data: activities } = await supabase.from('activities').select('*').order('occurred_at', { ascending: false }).limit(50)

    const pipelineData = {
      deals: deals || [],
      projects: projects || [],
      tasks: tasks || [],
      recentActivities: activities || [],
    }

    const prompt = `Analyze this business data and provide actionable insights.

Pipeline deals: ${JSON.stringify(pipelineData.deals)}
Projects: ${JSON.stringify(pipelineData.projects)}
Tasks: ${JSON.stringify(pipelineData.tasks)}
Recent activities: ${JSON.stringify(pipelineData.recentActivities)}

Provide:
1. Pipeline health assessment (deals at risk, stalled deals)
2. Project status overview
3. Activity trends
4. Top 3 recommended actions

Be concise and specific. Format as structured JSON with keys: pipelineHealth, projectStatus, activityTrends, recommendations (array of strings).`

    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    })

    const content = response.content[0].type === 'text' ? response.content[0].text : '{}'

    let insights
    try {
      insights = JSON.parse(content)
    } catch {
      insights = { raw: content }
    }

    return NextResponse.json({ insights })
  } catch (error) {
    console.error('Insights error:', error)
    return NextResponse.json({ error: 'Failed to generate insights' }, { status: 500 })
  }
}
