import { AssessmentResult } from '@/types/database'

const CEREBRAS_API_URL = 'https://api.cerebras.ai/v1'

interface CerebrasResponse {
  choices: {
    message: {
      content: string
    }
  }[]
}

function asNumber(value: unknown, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) ? n : fallback
}

function clamp01to100(value: unknown, fallback: number): number {
  const n = asNumber(value, fallback)
  return Math.max(1, Math.min(100, n))
}

function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((v): v is string => typeof v === 'string')
  if (typeof value === 'string') return [value]
  return []
}

function asObjectArray<T extends Record<string, unknown>>(value: unknown): T[] {
  if (!Array.isArray(value)) return []
  return value.filter((v): v is T => typeof v === 'object' && v !== null) as T[]
}

function normalizeAssessmentResult(raw: AssessmentResult): AssessmentResult {
  const technical_skills = asObjectArray<{ name?: unknown; level?: unknown; description?: unknown }>(
    raw.technical_skills
  ).map((s) => ({
    name: typeof s.name === 'string' ? s.name : 'スキル',
    level: clamp01to100(s.level, 50),
    description: typeof s.description === 'string' ? s.description : '',
  }))

  const soft_skills = asObjectArray<{ name?: unknown; level?: unknown; description?: unknown }>(
    raw.soft_skills
  ).map((s) => ({
    name: typeof s.name === 'string' ? s.name : 'スキル',
    level: clamp01to100(s.level, 50),
    description: typeof s.description === 'string' ? s.description : '',
  }))

  const knowledge_areas = asObjectArray<{ name?: unknown; level?: unknown; description?: unknown }>(
    raw.knowledge_areas
  ).map((s) => ({
    name: typeof s.name === 'string' ? s.name : '知識',
    level: clamp01to100(s.level, 50),
    description: typeof s.description === 'string' ? s.description : '',
  }))

  const achievements = asObjectArray<{ title?: unknown; impact?: unknown; level?: unknown }>(
    raw.achievements
  ).map((a) => ({
    title: typeof a.title === 'string' ? a.title : '成果',
    impact: typeof a.impact === 'string' ? a.impact : '',
    level: clamp01to100(a.level, 50),
  }))

  return {
    ...raw,
    overall_level: clamp01to100(raw.overall_level, 50),
    technical_skills,
    soft_skills,
    knowledge_areas,
    achievements,
    growth_potential_1m: clamp01to100(raw.growth_potential_1m, 50),
    growth_potential_1y: clamp01to100(raw.growth_potential_1y, 60),
    recommendations: asStringArray(raw.recommendations),
    market_position: typeof raw.market_position === 'string' ? raw.market_position : 'Mid-level',
    strengths: asStringArray(raw.strengths),
    weaknesses: asStringArray(raw.weaknesses),
    analysis_summary: typeof raw.analysis_summary === 'string' ? raw.analysis_summary : '',
  }
}

export async function analyzeUserResponses(
  responses: { question: string; answer: string; category: string }[]
): Promise<AssessmentResult> {
  const apiKey = process.env.CEREBRAS_API_KEY
  
  if (!apiKey) {
    throw new Error('CEREBRAS_API_KEY is not set')
  }

  const prompt = buildAnalysisPrompt(responses)

  try {
    const response = await fetch(`${CEREBRAS_API_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b',
        messages: [
          {
            role: 'system',
            content: `You are an expert career analyst and professional assessor. Your task is to analyze a person's self-assessment responses and provide a detailed, objective evaluation of their professional level and potential.

Analyze the responses carefully and provide a structured JSON response with the following fields:
- overall_level: A number from 1-100 representing overall professional level
- technical_skills: Array of {name, level (1-100), description}
- soft_skills: Array of {name, level (1-100), description}
- knowledge_areas: Array of {name, level (1-100), description}
- achievements: Array of {title, impact, level (1-100)}
- growth_potential_1m: Number 1-100 for 1-month growth potential
- growth_potential_1y: Number 1-100 for 1-year growth potential
- recommendations: Array of actionable improvement suggestions
- market_position: String describing current market standing (e.g., "Junior", "Mid-level", "Senior", "Expert")
- strengths: Array of key strengths
- weaknesses: Array of areas for improvement
- analysis_summary: Detailed written analysis

Be objective, constructive, and provide specific, actionable feedback.`,
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 4000,
      }),
    })

    if (!response.ok) {
      throw new Error(`Cerebras API error: ${response.status} ${response.statusText}`)
    }

    const data: CerebrasResponse = await response.json()
    const content = data.choices[0]?.message?.content
    
    console.log('Raw Cerebras response content:', content);
    
    if (!content) {
      throw new Error('Empty response from Cerebras API')
    }

    // Extract JSON from the response
    // First, try to find JSON block between triple backticks
    let jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    
    if (!jsonMatch) {
      // Try to find JSON between curly braces (handle nested objects)
      // Match from first { to last }
      const startIdx = content.indexOf('{');
      const endIdx = content.lastIndexOf('}');
      if (startIdx !== -1 && endIdx !== -1 && startIdx < endIdx) {
        jsonMatch = [content.substring(startIdx, endIdx + 1)];
      }
    }
    
    if (!jsonMatch) {
      console.error('No JSON pattern found in content:', content.substring(0, 200));
      throw new Error('No JSON found in response')
    }

    const jsonString = jsonMatch[1] || jsonMatch[0];
    
    try {
      const parsed: AssessmentResult = JSON.parse(jsonString)
      const result = normalizeAssessmentResult(parsed)
      console.log('Successfully parsed result, overall_level:', result.overall_level)
      return result
    } catch (parseError) {
      console.error('JSON parse error. String attempted:', jsonString.substring(0, 200));
      throw parseError;
    }
  } catch (error) {
    console.error('Error analyzing with Cerebras:', error)
    throw error
  }
}

function buildAnalysisPrompt(responses: { question: string; answer: string; category: string }[]): string {
  const categorizedResponses = responses.reduce((acc, r) => {
    if (!acc[r.category]) acc[r.category] = []
    acc[r.category].push({ question: r.question, answer: r.answer })
    return acc
  }, {} as Record<string, { question: string; answer: string }[]>)

  let prompt = `以下は自己アセスメントの回答です。これらを分析して、客観的なレベル評価と成長アドバイスを提供してください。\n\n`

  Object.entries(categorizedResponses).forEach(([category, items]) => {
    const categoryNames: Record<string, string> = {
      achievements: '【実績】',
      technical_skills: '【技術スキル】',
      soft_skills: '【ソフトスキル】',
      knowledge: '【知識】',
      thinking: '【考え方・価値観】',
    }
    
    prompt += `${categoryNames[category] || category}\n`
    items.forEach((item, index) => {
      prompt += `Q${index + 1}: ${item.question}\nA: ${item.answer}\n\n`
    })
  })

  prompt += `\n上記の回答を基に、日本語で詳細な分析と評価をJSON形式で提供してください。`

  return prompt
}
