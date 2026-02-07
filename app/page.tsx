import { AuthForm } from '@/components/auth/auth-form'
import { Sparkles, TrendingUp, Target, Brain } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <header className="container mx-auto px-4 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Levelly
          </span>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
          <div className="space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-slate-900 dark:text-white">
                あなたの
                <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  真の価値
                </span>
                を
                <br />
                数値化
              </h1>
              <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
                AIがあなたの実績、スキル、知識、価値観を分析し、
                <br />
                客観的なレベル評価と成長ロードマップを提供します。
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FeatureCard
                icon={<TrendingUp className="w-5 h-5" />}
                title="レベル測定"
                description="1-100のスコアで可視化"
              />
              <FeatureCard
                icon={<Target className="w-5 h-5" />}
                title="成長予測"
                description="1ヶ月・1年後の展望"
              />
              <FeatureCard
                icon={<Brain className="w-5 h-5" />}
                title="AI分析"
                description="客観的な評価とアドバイス"
              />
            </div>
          </div>

          <div className="flex justify-center">
            <AuthForm />
          </div>
        </div>

        <div className="mt-24 grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <StepCard
            number={1}
            title="質問に回答"
            description="10個の質問に正直に答えて、あなたの実績やスキルを教えてください。"
          />
          <StepCard
            number={2}
            title="AIが分析"
            description="Cerebras AIが回答を解析し、マルチ次元でレベルを評価します。"
          />
          <StepCard
            number={3}
            title="結果を受け取る"
            description="詳細なレポートと、成長のための具体的なアクションを得られます。"
          />
        </div>
      </main>

      <footer className="container mx-auto px-4 py-8 text-center text-slate-500 text-sm">
        © 2026 Levelly. All rights reserved.
      </footer>
    </div>
  )
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="flex items-start gap-3 p-4 rounded-lg bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm">
      <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
        {icon}
      </div>
      <div>
        <h3 className="font-semibold text-slate-900 dark:text-white">{title}</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">{description}</p>
      </div>
    </div>
  )
}

function StepCard({
  number,
  title,
  description,
}: {
  number: number
  title: string
  description: string
}) {
  return (
    <div className="relative p-6 rounded-2xl bg-white dark:bg-slate-800 shadow-lg border border-slate-200 dark:border-slate-700">
      <div className="absolute -top-4 left-6 w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
        {number}
      </div>
      <h3 className="mt-2 text-xl font-semibold text-slate-900 dark:text-white">{title}</h3>
      <p className="mt-2 text-slate-600 dark:text-slate-300 leading-relaxed">{description}</p>
    </div>
  )
}
