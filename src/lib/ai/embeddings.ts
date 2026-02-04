import { anthropic } from './anthropic'

export async function generateEmbedding(text: string): Promise<number[]> {
  // Use a simple hash-based approach for now
  // In production, use OpenAI embeddings or Supabase's built-in embedding function
  const response = await fetch('https://api.openai.com/v1/embeddings', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      input: text,
      model: 'text-embedding-3-small',
    }),
  })

  if (!response.ok) {
    throw new Error('Failed to generate embedding')
  }

  const data = await response.json()
  return data.data[0].embedding
}

export function entityToText(entityType: string, entity: Record<string, unknown>): string {
  switch (entityType) {
    case 'contact':
      return `Contact: ${entity.first_name} ${entity.last_name}. Email: ${entity.email || 'N/A'}. Title: ${entity.title || 'N/A'}. Notes: ${entity.notes || 'N/A'}.`
    case 'company':
      return `Company: ${entity.name}. Industry: ${entity.industry || 'N/A'}. Description: ${entity.description || 'N/A'}.`
    case 'deal':
      return `Deal: ${entity.title}. Value: ${entity.value || 'N/A'}. Stage: ${entity.stage}. Description: ${entity.description || 'N/A'}.`
    case 'task':
      return `Task: ${entity.title}. Status: ${entity.status}. Priority: ${entity.priority}. Description: ${entity.description || 'N/A'}.`
    case 'activity':
      return `Activity (${entity.type}): ${entity.title}. ${entity.description || ''}`
    default:
      return JSON.stringify(entity)
  }
}
