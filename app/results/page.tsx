import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { ResultsClient } from '@/components/results/results-client'

export default async function ResultsPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>
}) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/')
  }

  const params = await searchParams
  const assessmentId = params.id
  
  if (!assessmentId) {
    redirect('/dashboard')
  }

  // Fetch assessment
  const { data: assessment, error: assessmentError } = await supabase
    .from('assessments')
    .select('*')
    .eq('id', assessmentId)
    .eq('user_id', user.id)
    .single()

  if (assessmentError || !assessment) {
    redirect('/dashboard')
  }

  return <ResultsClient assessment={assessment} />
}
