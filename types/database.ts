export interface Profile {
  id: string
  username: string | null
  full_name: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface Question {
  id: string
  category: 'achievements' | 'technical_skills' | 'soft_skills' | 'knowledge' | 'thinking'
  question_text: string
  order_index: number
  created_at: string
}

export interface UserResponse {
  id: string
  user_id: string
  assessment_id: string
  question_id: string
  response_text: string
  created_at: string
}

export interface Assessment {
  id: string
  user_id: string
  overall_level: number
  technical_skills: {
    name: string
    level: number
    description: string
  }[]
  soft_skills: {
    name: string
    level: number
    description: string
  }[]
  knowledge_areas: {
    name: string
    level: number
    description: string
  }[]
  achievements: {
    title: string
    impact: string
    level: number
  }[]
  growth_potential_1m: number
  growth_potential_1y: number
  recommendations: string[]
  market_position: string
  strengths: string[]
  weaknesses: string[]
  created_at: string
  updated_at: string
}

export interface AssessmentResult {
  overall_level: number
  technical_skills: Assessment['technical_skills']
  soft_skills: Assessment['soft_skills']
  knowledge_areas: Assessment['knowledge_areas']
  achievements: Assessment['achievements']
  growth_potential_1m: number
  growth_potential_1y: number
  recommendations: string[]
  market_position: string
  strengths: string[]
  weaknesses: string[]
  analysis_summary: string
}
