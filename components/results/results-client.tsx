'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Sparkles, ArrowLeft, TrendingUp, Calendar, Target, Lightbulb, CheckCircle2, AlertCircle, Share2 } from 'lucide-react'
import { Assessment } from '@/types/database'
import { format } from 'date-fns'
import { ja } from 'date-fns/locale'
import { SkillRadarChart } from '@/components/charts/skill-radar-chart'
import { AnimatedScore } from '@/components/charts/animated-score'
import { toast } from '@/components/ui/toast'

interface ResultsClientProps {
  assessment: Assessment
}

export function ResultsClient({ assessment }: ResultsClientProps) {
  const router = useRouter()

  const technicalSkills = Array.isArray(assessment.technical_skills) ? assessment.technical_skills : []
  const softSkills = Array.isArray(assessment.soft_skills) ? assessment.soft_skills : []
  const knowledgeAreas = Array.isArray(assessment.knowledge_areas) ? assessment.knowledge_areas : []
  const achievements = Array.isArray(assessment.achievements) ? assessment.achievements : []
  const recommendations = Array.isArray(assessment.recommendations) ? assessment.recommendations : []
  const strengths = Array.isArray(assessment.strengths) ? assessment.strengths : []
  const weaknesses = Array.isArray(assessment.weaknesses) ? assessment.weaknesses : []

  const handleShare = async () => {
    const text = `Levellyで自己レベルを測定しました！\n総合レベル: Lv.${assessment.overall_level}/100\nポジション: ${assessment.market_position}\n#Levelly #自己成長`
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Levelly - レベル評価結果', text })
        toast({ title: '共有しました', variant: 'success' })
      } catch {
        // User cancelled
      }
    } else {
      await navigator.clipboard.writeText(text)
      toast({ title: 'クリップボードにコピーしました', variant: 'success' })
    }
  }

  const getLevelLabel = (level: number) => {
    if (level >= 90) return { label: 'Master', color: 'from-yellow-400 to-amber-500' }
    if (level >= 75) return { label: 'Expert', color: 'from-green-400 to-emerald-500' }
    if (level >= 60) return { label: 'Advanced', color: 'from-blue-400 to-indigo-500' }
    if (level >= 40) return { label: 'Intermediate', color: 'from-purple-400 to-violet-500' }
    if (level >= 20) return { label: 'Beginner', color: 'from-orange-400 to-red-500' }
    return { label: 'Novice', color: 'from-slate-400 to-slate-500' }
  }

  const levelInfo = getLevelLabel(assessment.overall_level)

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
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={handleShare}>
              <Share2 className="w-4 h-4 mr-2" />
              共有
            </Button>
            <Button variant="ghost" size="sm" onClick={() => router.push('/dashboard')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              ダッシュボード
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Hero Score Section */}
        <div className="text-center mb-10">
          <p className="text-slate-500 mb-3 text-sm">
            {format(new Date(assessment.created_at), 'yyyy年M月d日 HH:mm', { locale: ja })}
          </p>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-8">
            あなたのレベル評価結果
          </h1>

          <div className="flex flex-col items-center gap-4">
            <AnimatedScore
              value={assessment.overall_level}
              label={levelInfo.label}
              size="lg"
            />
            <div className={`inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r ${levelInfo.color} text-white font-semibold text-sm shadow-lg`}>
              {assessment.market_position}
            </div>
          </div>
        </div>

        {/* Growth Potential Cards */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <Card className="overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-green-400 to-emerald-500" />
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />
                </div>
                <span className="text-sm font-medium text-slate-600 dark:text-slate-400">1ヶ月後</span>
              </div>
              <AnimatedScore value={assessment.growth_potential_1m} size="sm" />
              <p className={`text-center text-xs font-medium mt-2 ${assessment.growth_potential_1m >= assessment.overall_level ? 'text-green-600 dark:text-green-400' : 'text-slate-500'}`}>
                {assessment.growth_potential_1m >= assessment.overall_level ? '+' : ''}{assessment.growth_potential_1m - assessment.overall_level} UP
              </p>
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-blue-400 to-indigo-500" />
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </div>
                <span className="text-sm font-medium text-slate-600 dark:text-slate-400">1年後</span>
              </div>
              <AnimatedScore value={assessment.growth_potential_1y} size="sm" />
              <p className={`text-center text-xs font-medium mt-2 ${assessment.growth_potential_1y >= assessment.overall_level ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500'}`}>
                {assessment.growth_potential_1y >= assessment.overall_level ? '+' : ''}{assessment.growth_potential_1y - assessment.overall_level} UP
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Radar Chart */}
        {(technicalSkills.length > 0 || softSkills.length > 0 || knowledgeAreas.length > 0) && (
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-indigo-500" />
                <CardTitle>スキルマップ</CardTitle>
              </div>
              <CardDescription>あなたのスキルバランスを可視化</CardDescription>
            </CardHeader>
            <CardContent>
              <SkillRadarChart
                technicalSkills={technicalSkills}
                softSkills={softSkills}
                knowledgeAreas={knowledgeAreas}
              />
            </CardContent>
          </Card>
        )}

        {/* Skills Breakdown */}
        {technicalSkills.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-indigo-500" />
                <CardTitle>技術スキル</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-5">
                {technicalSkills.map((skill: { name: string; level: number; description: string }, index: number) => (
                  <div key={index} className="group">
                    <div className="flex justify-between mb-1.5">
                      <span className="font-medium text-slate-700 dark:text-slate-300">{skill.name}</span>
                      <span className="text-sm font-semibold tabular-nums text-indigo-600 dark:text-indigo-400">{skill.level}/100</span>
                    </div>
                    <div className="relative">
                      <Progress value={skill.level} className="h-2.5" />
                    </div>
                    <p className="text-sm text-slate-500 mt-1.5">{skill.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Knowledge Areas */}
        {knowledgeAreas.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-purple-500" />
                <CardTitle>知識領域</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-5">
                {knowledgeAreas.map((area: { name: string; level: number; description: string }, index: number) => (
                  <div key={index}>
                    <div className="flex justify-between mb-1.5">
                      <span className="font-medium text-slate-700 dark:text-slate-300">{area.name}</span>
                      <span className="text-sm font-semibold tabular-nums text-purple-600 dark:text-purple-400">{area.level}/100</span>
                    </div>
                    <Progress value={area.level} className="h-2.5" />
                    {area.description && (
                      <p className="text-sm text-slate-500 mt-1.5">{area.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Achievements */}
        {achievements.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-green-500" />
                <CardTitle>実績</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {achievements.map((a: { title: string; impact: string; level: number }, index: number) => (
                  <div key={index} className="p-4 bg-gradient-to-r from-slate-50 to-white dark:from-slate-800 dark:to-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">{a.title}</p>
                        {a.impact && <p className="text-sm text-slate-500 mt-1">{a.impact}</p>}
                      </div>
                      <Badge variant="outline" className="tabular-nums shrink-0">{a.level}/100</Badge>
                    </div>
                    <Progress value={a.level} className="h-2 mt-3" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Soft Skills */}
        {softSkills.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-yellow-500" />
                <CardTitle>ソフトスキル</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 gap-4">
                {softSkills.map((skill: { name: string; level: number; description: string }, index: number) => (
                  <div key={index} className="p-4 bg-gradient-to-r from-slate-50 to-white dark:from-slate-800 dark:to-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-slate-700 dark:text-slate-300">{skill.name}</span>
                      <Badge variant="outline" className="tabular-nums">{skill.level}/100</Badge>
                    </div>
                    <Progress value={skill.level} className="h-2.5" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Strengths & Weaknesses */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card className="overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-green-400 to-emerald-500" />
            <CardHeader>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                <CardTitle>強み</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {strengths.map((strength: string, index: number) => (
                  <li key={index} className="flex items-start gap-3 p-2.5 rounded-lg bg-green-50/50 dark:bg-green-900/10">
                    <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    <span className="text-sm text-slate-700 dark:text-slate-300">{strength}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-orange-400 to-red-500" />
            <CardHeader>
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-orange-500" />
                <CardTitle>改善ポイント</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {weaknesses.map((weakness: string, index: number) => (
                  <li key={index} className="flex items-start gap-3 p-2.5 rounded-lg bg-orange-50/50 dark:bg-orange-900/10">
                    <AlertCircle className="w-4 h-4 text-orange-500 mt-0.5 shrink-0" />
                    <span className="text-sm text-slate-700 dark:text-slate-300">{weakness}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <Card className="mb-8 overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-indigo-500 to-purple-600" />
            <CardHeader>
              <div className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-purple-500" />
                <CardTitle>成長のためのアクション</CardTitle>
              </div>
              <CardDescription>
                AIが分析した結果、以下のアクションを推奨します
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ol className="space-y-3">
                {recommendations.map((rec: string, index: number) => (
                  <li key={index} className="flex items-start gap-3 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-xl border border-indigo-100/50 dark:border-indigo-800/30">
                    <span className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center text-sm font-bold shrink-0 shadow-sm">
                      {index + 1}
                    </span>
                    <span className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed pt-0.5">{rec}</span>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center pb-8">
          <Button size="lg" onClick={() => router.push('/assessment')} className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-lg">
            <Sparkles className="w-5 h-5 mr-2" />
            新しいアセスメントを始める
          </Button>
          <Button variant="outline" size="lg" onClick={() => router.push('/dashboard')}>
            <ArrowLeft className="w-5 h-5 mr-2" />
            ダッシュボードへ戻る
          </Button>
        </div>
      </main>
    </div>
  )
}
