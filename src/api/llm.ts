export interface LLMMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export async function streamLLM(
  prompt: string,
  onChunk: (text: string) => void,
  systemPrompt?: string
): Promise<string> {
  const apiKey = localStorage.getItem('ps_openai_key')
  if (!apiKey) throw new Error('OpenAI API key not set. Go to Settings.')

  const messages: LLMMessage[] = []
  if (systemPrompt) messages.push({ role: 'system', content: systemPrompt })
  messages.push({ role: 'user', content: prompt })

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + apiKey
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      max_tokens: 1000,
      stream: true,
      messages
    })
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error('LLM API error: ' + err)
  }

  const reader = response.body!.getReader()
  const decoder = new TextDecoder()
  let fullText = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    const chunk = decoder.decode(value, { stream: true })
    const lines = chunk.split('\n').filter((line) => line.startsWith('data: '))

    for (const line of lines) {
      const data = line.replace('data: ', '').trim()
      if (data === '[DONE]') continue
      try {
        const parsed = JSON.parse(data)
        const text = parsed.choices?.[0]?.delta?.content ?? ''
        if (text) {
          fullText += text
          onChunk(text)
        }
      } catch {
        // skip malformed SSE lines
      }
    }
  }

  return fullText
}

export async function callLLM(prompt: string): Promise<string> {
  const apiKey = localStorage.getItem('ps_openai_key')
  if (!apiKey) throw new Error('OpenAI API key not set. Go to Settings.')

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + apiKey
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      max_tokens: 1000,
      stream: false,
      messages: [{ role: 'user', content: prompt }]
    })
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error('LLM API error: ' + err)
  }

  const data = await response.json()
  return data.choices?.[0]?.message?.content ?? ''
}
