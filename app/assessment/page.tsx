'use client'

import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'
import { Sparkles, ChevronRight, ChevronLeft, Loader2, Save, Brain } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { Question } from '@/types/database'
import { toast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'

const STORAGE_KEY = 'levelly-draft-answers'

export default function AssessmentPage() {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [direction, setDirection] = useState<'next' | 'prev'>('next')
  const [animating, setAnimating] = useState(false)

  const checkAuth = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/')
      return
    }
    setCheckingAuth(false)
  }, [router, supabase])

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  const fetchQuestions = useCallback(async () => {
    const { data, error } = await supabase
      .from('questions')
      .select('*')
      .order('order_index', { ascending: true })

    if (error) {
      console.error('Error fetching questions:', error)
      toast({ title: '質問の読み込みに失敗しました', variant: 'destructive' })
      return
    }

    setQuestions(data || [])
    setLoading(false)

    // Restore draft answers from localStorage
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        setAnswers(parsed)
        toast({ title: '下書きを復元しました', description: '前回の回答が復元されました' })
      }
    } catch {
      // ignore
    }
  }, [supabase])

  useEffect(() => {
    if (!checkingAuth) {
      fetchQuestions()
    }
  }, [checkingAuth, fetchQuestions])

  // Auto-save to localStorage
  useEffect(() => {
    if (Object.keys(answers).length > 0) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(answers))
      } catch {
        // ignore
      }
    }
  }, [answers])

  // Focus textarea when question changes
  useEffect(() => {
    if (!animating) {
      setTimeout(() => textareaRef.current?.focus(), 100)
    }
  }, [currentIndex, animating])

  const handleAnswerChange = useCallback((value: string) => {
    const currentQuestion = questions[currentIndex]
    if (currentQuestion) {
      setAnswers((prev) => ({
        ...prev,
        [currentQuestion.id]: value,
      }))
    }
  }, [questions, currentIndex])

  const submitAssessment = useCallback(async () => {
    setSubmitting(true)
    
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('User not authenticated')

      const formattedAnswers = questions.map((q) => ({
        question: q.question_text,
        answer: answers[q.id] || '',
        category: q.category,
      }))

      const response = await fetch('/api/assessment/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          responses: formattedAnswers,
          answers,
          questions,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to submit assessment')
      }

      const result = await response.json()

      // Clear draft on successful submit
      localStorage.removeItem(STORAGE_KEY)

      router.push(`/results?id=${result.assessmentId}`)
    } catch (error) {
      console.error('Error submitting assessment:', error)
      const message = error instanceof Error ? error.message : '不明なエラー'
      toast({
        title: 'エラーが発生しました',
        description: message,
        variant: 'destructive',
      })
      setSubmitting(false)
    }
  }, [answers, questions, router, supabase])

  const animateTransition = useCallback((dir: 'next' | 'prev', callback: () => void) => {
    setDirection(dir)
    setAnimating(true)
    setTimeout(() => {
      callback()
      setAnimating(false)
    }, 200)
  }, [])

  const handleNext = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      animateTransition('next', () => setCurrentIndex((prev) => prev + 1))
    } else {
      submitAssessment()
    }
  }, [currentIndex, questions.length, submitAssessment, animateTransition])

  const handlePrevious = useCallback(() => {
    if (currentIndex > 0) {
      animateTransition('prev', () => setCurrentIndex((prev) => prev - 1))
    }
  }, [currentIndex, animateTransition])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault()
        const currentQuestion = questions[currentIndex]
        if (currentQuestion && answers[currentQuestion.id]?.trim() && !submitting) {
          handleNext()
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [currentIndex, questions, answers, submitting, handleNext])

  if (checkingAuth || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-indigo-600" />
          <p className="text-slate-600">{checkingAuth ? '認証確認中...' : '質問を読み込み中...'}</p>
        </div>
      </div>
    )
  }

  const currentQuestion = questions[currentIndex]
  const progress = ((currentIndex + 1) / questions.length) * 100
  const answeredCount = questions.filter((q) => answers[q.id]?.trim()).length

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Levelly
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Save className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">自動保存</span>
            </div>
            <div className="text-sm font-medium text-slate-600 dark:text-slate-400">
              {currentIndex + 1} / {questions.length}
            </div>
          </div>
        </div>
        <Progress value={progress} className="h-1 rounded-none" />
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Question dots indicator */}
        <div className="flex justify-center gap-1.5 mb-6">
          {questions.map((q, i) => (
            <button
              key={q.id}
              onClick={() => {
                if (!submitting) {
                  animateTransition(i > currentIndex ? 'next' : 'prev', () => setCurrentIndex(i))
                }
              }}
              className={cn(
                'w-2.5 h-2.5 rounded-full transition-all duration-300',
                i === currentIndex
                  ? 'w-8 bg-indigo-500'
                  : answers[q.id]?.trim()
                  ? 'bg-indigo-300 dark:bg-indigo-600'
                  : 'bg-slate-200 dark:bg-slate-700'
              )}
              title={`質問 ${i + 1}`}
            />
          ))}
        </div>

        <div className={cn(
          'transition-all duration-200',
          animating
            ? direction === 'next'
              ? 'opacity-0 translate-x-8'
              : 'opacity-0 -translate-x-8'
            : 'opacity-100 translate-x-0'
        )}>
          <Card className="mb-6 overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-indigo-500 to-purple-600" />
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CategoryBadge category={currentQuestion?.category} />
                <span className="text-xs text-slate-400">
                  {answeredCount}/{questions.length} 回答済み
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4 leading-relaxed">
                  {currentQuestion?.question_text}
                </h2>
                <Textarea
                  ref={textareaRef}
                  value={answers[currentQuestion?.id] || ''}
                  onChange={(e) => handleAnswerChange(e.target.value)}
                  placeholder="ここに回答を入力してください..."
                  className="min-h-[200px] resize-none text-base leading-relaxed"
                />
                <div className="flex justify-between mt-2">
                  <p className="text-xs text-slate-400">
                    {(answers[currentQuestion?.id] || '').length} 文字
                  </p>
                  <p className="text-xs text-slate-400 hidden sm:block">
                    Ctrl+Enter で次へ
                  </p>
                </div>
              </div>

              <div className="flex justify-between pt-2">
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={currentIndex === 0 || submitting}
                  className="group"
                >
                  <ChevronLeft className="w-4 h-4 mr-2 transition-transform group-hover:-translate-x-0.5" />
                  前へ
                </Button>
                <Button
                  onClick={handleNext}
                  disabled={!answers[currentQuestion?.id]?.trim() || submitting}
                  className={cn(
                    'group',
                    currentIndex === questions.length - 1
                      ? 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-lg'
                      : ''
                  )}
                >
                  {submitting ? (
                    <>
                      <Brain className="w-4 h-4 mr-2 animate-pulse" />
                      AI分析中...
                    </>
                  ) : currentIndex === questions.length - 1 ? (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      分析を開始
                    </>
                  ) : (
                    <>
                      次へ
                      <ChevronRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-0.5" />
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Submitting overlay */}
        {submitting && (
          <div className="fixed inset-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center">
            <div className="text-center space-y-4">
              <div className="relative w-20 h-20 mx-auto">
                <div className="absolute inset-0 rounded-full border-4 border-indigo-100 dark:border-indigo-900" />
                <div className="absolute inset-0 rounded-full border-4 border-t-indigo-500 animate-spin" />
                <Brain className="absolute inset-0 m-auto w-8 h-8 text-indigo-500 animate-pulse" />
              </div>
              <div>
                <p className="text-lg font-semibold text-slate-900 dark:text-white">AIが分析中...</p>
                <p className="text-sm text-slate-500 mt-1">回答を解析して、レベルを評価しています</p>
              </div>
            </div>
          </div>
        )}

        <p className="text-center text-sm text-slate-400 mt-2">
          質問にできるだけ詳しく回答すると、より正確な分析結果が得られます
        </p>
      </main>
    </div>
  )
}

function CategoryBadge({ category }: { category: string }) {
  const config: Record<string, { color: string; label: string }> = {
    achievements: { color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400', label: '実績' },
    technical_skills: { color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400', label: '技術スキル' },
    soft_skills: { color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400', label: 'ソフトスキル' },
    knowledge: { color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400', label: '知識' },
    thinking: { color: 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-400', label: '考え方' },
  }

  const c = config[category] || { color: 'bg-slate-100 text-slate-800', label: category }

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium ${c.color}`}>
      {c.label}
    </span>
  )
}
