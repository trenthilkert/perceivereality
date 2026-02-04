export function buildSystemPrompt(contextType: string, contextData: Record<string, unknown> | null): string {
  const basePrompt = `You are an AI assistant for Perceive Reality, an internal operating system for business management. You help with CRM, project management, and business insights. Be concise and actionable.`

  if (!contextData) return basePrompt

  switch (contextType) {
    case 'contact':
      return `${basePrompt}\n\nYou are currently viewing a contact record:\n${JSON.stringify(contextData, null, 2)}\n\nHelp the user understand this contact, draft communications, or suggest next steps.`
    case 'deal':
      return `${basePrompt}\n\nYou are currently viewing a deal:\n${JSON.stringify(contextData, null, 2)}\n\nHelp the user analyze this deal, suggest strategies, or draft proposals.`
    case 'project':
      return `${basePrompt}\n\nYou are currently viewing a project:\n${JSON.stringify(contextData, null, 2)}\n\nHelp the user manage this project, prioritize tasks, or generate status reports.`
    case 'company':
      return `${basePrompt}\n\nYou are currently viewing a company:\n${JSON.stringify(contextData, null, 2)}\n\nHelp the user understand this company, analyze relationships, or plan engagement.`
    default:
      return `${basePrompt}\n\nProvide general business management assistance.`
  }
}
