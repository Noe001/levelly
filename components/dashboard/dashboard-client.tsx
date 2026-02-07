'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Sparkles, Plus, History, LogOut, TrendingUp, Calendar, ChevronRight, BarChart3, Zap } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { Assessment } from '@/types/database'
import { format } from 'date-fns'
import { ja } from 'date-fns/locale'
import { LevelTrendChart } from '@/components/charts/level-trend-chart'
import { AnimatedScore } from '@/components/charts/animated-score'

interface DashboardClientProps {
  user: {
    id: string
    email?: string
  }
  assessments: Assessment[]
}

export function DashboardClient({ user, assessments }: DashboardClientProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  const startNewAssessment = () => {
    setLoading(true)
    router.push('/assessment')
  }

  const viewResults = (assessmentId: string) => {
    router.push(`/results?id=${assessmentId}`)
  }

  const latestAssessment = assessments[0]
  const previousAssessment = assessments[1]
  const overallLevel = typeof latestAssessment?.overall_level === 'number' ? latestAssessment.overall_level : 0
  const growth1m = typeof latestAssessment?.growth_potential_1m === 'number' ? latestAssessment.growth_potential_1m : 0
  const growth1y = typeof latestAssessment?.growth_potential_1y === 'number' ? latestAssessment.growth_potential_1y : 0
  const previousLevel = typeof previousAssessment?.overall_level === 'number' ? previousAssessment.overall_level : null
  const levelDiff = previousLevel !== null ? overallLevel - previousLevel : null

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
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-600 dark:text-slate-400 hidden sm:inline">
              {user.email}
            </span>
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="w-4 h-4 mr-2" />
              ログアウト
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
            こんにちは、{user.email?.split('@')[0]}さん
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            {assessments.length > 0
              ? `${assessments.length}回のアセスメントを完了しています`
              : '自己レベルを測定して、成長の旅を始めましょう'}
          </p>
        </div>

        {/* Stats Overview */}
        {latestAssessment && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card className="overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-indigo-500 to-purple-600" />
              <CardContent className="p-4">
                <p className="text-xs font-medium text-slate-500 mb-1">現在のレベル</p>
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
                    {overallLevel}
                  </span>
                  {levelDiff !== null && (
                    <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full mb-1 ${
                      levelDiff > 0
                        ? 'text-green-700 bg-green-100 dark:text-green-400 dark:bg-green-900/30'
                        : levelDiff < 0
                        ? 'text-red-700 bg-red-100 dark:text-red-400 dark:bg-red-900/30'
                        : 'text-slate-600 bg-slate-100 dark:text-slate-400 dark:bg-slate-700'
                    }`}>
                      {levelDiff > 0 ? '+' : ''}{levelDiff}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-green-400 to-emerald-500" />
              <CardContent className="p-4">
                <p className="text-xs font-medium text-slate-500 mb-1">1ヶ月予測</p>
                <span className="text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {growth1m}
                </span>
                <p className={`text-xs font-medium ${growth1m >= overallLevel ? 'text-green-600 dark:text-green-400' : 'text-slate-500'}`}>
                  {growth1m >= overallLevel ? '+' : ''}{growth1m - overallLevel} UP
                </p>
              </CardContent>
            </Card>

            <Card className="overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-blue-400 to-indigo-500" />
              <CardContent className="p-4">
                <p className="text-xs font-medium text-slate-500 mb-1">1年予測</p>
                <span className="text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {growth1y}
                </span>
                <p className={`text-xs font-medium ${growth1y >= overallLevel ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500'}`}>
                  {growth1y >= overallLevel ? '+' : ''}{growth1y - overallLevel} UP
                </p>
              </CardContent>
            </Card>

            <Card className="overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-amber-400 to-orange-500" />
              <CardContent className="p-4">
                <p className="text-xs font-medium text-slate-500 mb-1">アセスメント回数</p>
                <span className="text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {assessments.length}
                </span>
                <p className="text-xs text-amber-600 dark:text-amber-400 font-medium">回</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Quick Action CTA */}
        <Card className="mb-8 bg-gradient-to-r from-indigo-500 to-purple-600 border-0 text-white overflow-hidden relative">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iYSIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVHJhbnNmb3JtPSJyb3RhdGUoNDUpIj48cGF0aCBkPSJNLTEwIDMwaDYwdi0yMEgtMTB6IiBmaWxsPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDMpIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2EpIi8+PC9zdmc+')] opacity-50" />
          <CardContent className="p-8 relative">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="text-center md:text-left">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-5 h-5 text-yellow-300" />
                  <h2 className="text-2xl font-bold">新しいアセスメントを始める</h2>
                </div>
                <p className="text-indigo-100">
                  10個の質問に答えるだけで、AIがあなたのレベルを分析します
                </p>
              </div>
              <Button
                size="lg"
                className="bg-white text-indigo-600 hover:bg-indigo-50 shadow-lg"
                onClick={startNewAssessment}
                disabled={loading}
              >
                <Plus className="w-5 h-5 mr-2" />
                {loading ? '読み込み中...' : 'アセスメント開始'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Level Trend Chart */}
        {assessments.length >= 2 && (
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-indigo-500" />
                <CardTitle>レベル推移</CardTitle>
              </div>
              <CardDescription>アセスメントごとの成長を可視化</CardDescription>
            </CardHeader>
            <CardContent>
              <LevelTrendChart assessments={assessments} />
            </CardContent>
          </Card>
        )}

        {/* Latest Result with Animated Score */}
        {latestAssessment && (
          <Card className="mb-8 overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-indigo-500 to-purple-600" />
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>最新のレベル評価</CardTitle>
                  <CardDescription>
                    {format(new Date(latestAssessment.created_at), 'yyyy年M月d日 HH:mm', { locale: ja })}
                  </CardDescription>
                </div>
                <Badge variant="secondary" className="text-sm px-3 py-1.5">
                  {latestAssessment.market_position}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row items-center gap-8">
                <AnimatedScore value={overallLevel} label="総合" size="md" />
                <div className="flex-1 space-y-4 w-full">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm text-slate-600 dark:text-slate-400">総合レベル</span>
                      <span className="text-sm font-semibold tabular-nums">{overallLevel}/100</span>
                    </div>
                    <Progress value={overallLevel} className="h-3" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-100 dark:border-green-800/30">
                      <div className="flex items-center gap-2 mb-1">
                        <TrendingUp className="w-3.5 h-3.5 text-green-500" />
                        <span className="text-xs text-slate-600 dark:text-slate-400">1ヶ月後</span>
                      </div>
                      <span className="text-xl font-bold tabular-nums">Lv.{growth1m}</span>
                    </div>
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800/30">
                      <div className="flex items-center gap-2 mb-1">
                        <Calendar className="w-3.5 h-3.5 text-blue-500" />
                        <span className="text-xs text-slate-600 dark:text-slate-400">1年後</span>
                      </div>
                      <span className="text-xl font-bold tabular-nums">Lv.{growth1y}</span>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    className="w-full group"
                    onClick={() => viewResults(latestAssessment.id)}
                  >
                    詳細を見る
                    <ChevronRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Assessment History */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-slate-500" />
              <CardTitle>アセスメント履歴</CardTitle>
            </div>
            <CardDescription>
              過去の自己レベル評価を確認できます
            </CardDescription>
          </CardHeader>
          <CardContent>
            {assessments.length === 0 ? (
              <div className="text-center py-12 text-slate-500">
                <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="w-8 h-8 text-slate-400" />
                </div>
                <p className="font-medium">まだアセスメント履歴がありません</p>
                <p className="text-sm mt-1 text-slate-400">新しいアセスメントを始めてみましょう</p>
              </div>
            ) : (
              <div className="space-y-2">
                {assessments.map((assessment, index) => {
                  const prevAssessment = assessments[index + 1]
                  const diff = prevAssessment
                    ? assessment.overall_level - prevAssessment.overall_level
                    : null

                  return (
                    <div
                      key={assessment.id}
                      className="flex items-center justify-between p-4 rounded-xl cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all group border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
                      onClick={() => viewResults(assessment.id)}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 flex items-center justify-center">
                          <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                            {assessment.overall_level}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-slate-900 dark:text-white text-sm">
                            {format(new Date(assessment.created_at), 'yyyy年M月d日 HH:mm', { locale: ja })}
                          </p>
                          <p className="text-xs text-slate-500">{assessment.market_position}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {diff !== null && (
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                            diff > 0
                              ? 'text-green-700 bg-green-100 dark:text-green-400 dark:bg-green-900/30'
                              : diff < 0
                              ? 'text-red-700 bg-red-100 dark:text-red-400 dark:bg-red-900/30'
                              : 'text-slate-600 bg-slate-100 dark:text-slate-400 dark:bg-slate-700'
                          }`}>
                            {diff > 0 ? '+' : ''}{diff}
                          </span>
                        )}
                        <Badge variant={assessment.overall_level >= 70 ? 'default' : assessment.overall_level >= 40 ? 'secondary' : 'outline'}>
                          Lv.{assessment.overall_level}
                        </Badge>
                        <ChevronRight className="w-4 h-4 text-slate-400 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
