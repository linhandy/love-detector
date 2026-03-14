'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import MobileWrapper from '@/components/MobileWrapper'
import StatusBar from '@/components/StatusBar'
import TabBar from '@/components/TabBar'

interface Answer {
  questionId: number
  questionText: string
  category: string
  judgment: 'true' | 'lie'
  credibility: number
}

interface VerdictConfig {
  emoji: string
  label: string
  desc: string
  color: string
  bgColor: string
}

function getVerdict(score: number): VerdictConfig {
  if (score >= 85) return {
    emoji: '💚',
    label: '非常可信，放心了！',
    desc: 'TA 的回答非常坦诚，语言模式高度一致，没有明显的回避或矛盾。',
    color: 'text-green-700',
    bgColor: 'bg-green-50 border-green-200',
  }
  if (score >= 60) return {
    emoji: '💛',
    label: '基本可信，留个心眼',
    desc: 'TA 整体表现较为诚实，但有个别问题存在轻微回避迹象，建议进一步观察。',
    color: 'text-amber-700',
    bgColor: 'bg-amber-50 border-amber-200',
  }
  if (score >= 35) return {
    emoji: '🧡',
    label: '存在可疑行为，建议深入追问',
    desc: 'TA 的部分回答存在明显的情绪波动和语言矛盾，建议就具体问题深入沟通。',
    color: 'text-orange-700',
    bgColor: 'bg-orange-50 border-orange-200',
  }
  return {
    emoji: '❤️',
    label: '高度可疑！要好好谈谈了',
    desc: 'TA 的回答存在大量矛盾和回避，建议认真沟通，了解真实情况。',
    color: 'text-red-700',
    bgColor: 'bg-red-50 border-red-200',
  }
}

function getAIAdvice(score: number, answers: Answer[]): string {
  const lieCount = answers.filter(a => a.judgment === 'lie').length
  const total = answers.length
  const liePercent = total > 0 ? Math.round((lieCount / total) * 100) : 0

  if (score >= 85) {
    return `本次测谎共检测 ${total} 个问题，${lieCount > 0 ? `其中 ${lieCount} 题存在轻微可疑（占比 ${liePercent}%），` : ''}整体可信度高达 ${score}%。TA 的语言表达自然流畅，情绪稳定，建议继续保持良好的沟通方式。`
  }
  if (score >= 60) {
    return `本次测谎共检测 ${total} 个问题，${lieCount} 题（${liePercent}%）显示可疑信号。建议对可疑问题进行二次确认，选择轻松的氛围下再次沟通，避免产生对抗情绪。`
  }
  if (score >= 35) {
    return `本次测谎检测到 ${lieCount} 处（${liePercent}%）可疑行为，综合可信度为 ${score}%。TA 在部分敏感话题上存在回避行为，建议选择合适的时机进行坦诚对话，表达你的感受和顾虑。`
  }
  return `警告：本次检测发现高达 ${liePercent}% 的可疑回答，综合可信度仅 ${score}%。这表明 TA 可能在多个方面存在隐瞒。建议认真审视这段关系，寻求坦诚的面对面沟通，必要时可寻求专业情感咨询。`
}

export default function ResultPage() {
  const router = useRouter()
  const [answers, setAnswers] = useState<Answer[]>([])
  const [score, setScore] = useState(0)
  const [displayScore, setDisplayScore] = useState(0)
  const [copied, setCopied] = useState(false)
  const animationRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const raw = localStorage.getItem('ld_answers')
    if (!raw) {
      router.push('/setup')
      return
    }
    const data: Answer[] = JSON.parse(raw)
    setAnswers(data)

    // Calculate score
    const trueCount = data.filter(a => a.judgment === 'true').length
    const total = data.length
    const avgCredibility = total > 0
      ? data.reduce((sum, a) => sum + a.credibility, 0) / total
      : 50
    const baseScore = total > 0 ? Math.round((trueCount / total) * 60 + avgCredibility * 0.4) : 50
    const finalScore = Math.min(99, Math.max(10, baseScore))
    setScore(finalScore)

    // Animate score
    let current = 0
    const step = () => {
      current += Math.ceil((finalScore - current) / 8) || 1
      if (current >= finalScore) {
        setDisplayScore(finalScore)
        return
      }
      setDisplayScore(current)
      animationRef.current = setTimeout(step, 30)
    }
    animationRef.current = setTimeout(step, 400)

    return () => {
      if (animationRef.current) clearTimeout(animationRef.current)
    }
  }, [router])

  const verdict = getVerdict(score)
  const aiAdvice = getAIAdvice(score, answers)

  // SVG circle params
  const radius = 60
  const circumference = 2 * Math.PI * radius
  const strokeDash = circumference - (displayScore / 100) * circumference

  const scoreColor =
    score >= 85 ? '#059669'
    : score >= 60 ? '#F59E0B'
    : score >= 35 ? '#F97316'
    : '#EF4444'

  async function handleShare() {
    const text = `【恋爱测谎仪检测报告】\n综合可信度：${score}%\n${verdict.label}\n\n${aiAdvice}`
    if (navigator.share) {
      try {
        await navigator.share({ title: '恋爱测谎仪检测报告', text })
      } catch {
        // cancelled
      }
    } else {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  function handleSave() {
    const lieCount = answers.filter(a => a.judgment === 'lie').length
    const text = [
      '═══════════════════════',
      '     恋爱测谎仪检测报告',
      '═══════════════════════',
      `检测时间：${new Date().toLocaleString('zh-CN')}`,
      `综合可信度：${score}%`,
      `检测题目：${answers.length} 题`,
      `可疑回答：${lieCount} 题`,
      '',
      `结论：${verdict.emoji} ${verdict.label}`,
      '',
      'AI 分析建议：',
      aiAdvice,
      '',
      '逐题分析：',
      ...answers.map((a, i) =>
        `${i + 1}. ${a.questionText}\n   判断：${a.judgment === 'true' ? '✅ 真话' : '❌ 谎言'} | 可信度：${a.credibility}%`
      ),
      '',
      '本报告由恋爱测谎仪生成，仅供娱乐参考。',
    ].join('\n')

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `恋爱测谎仪报告-${Date.now()}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <MobileWrapper>
      <div className="flex flex-col min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-[#2D0A6E]">
          <StatusBar dark />
          <div className="flex items-center px-5 pb-4 gap-3">
            <Link href="/home" className="text-white/80 text-2xl leading-none">‹</Link>
            <h1 className="text-white font-bold text-lg flex-1 text-center">检测结果</h1>
            <button onClick={handleShare} className="text-white/80 text-sm">
              📤
            </button>
          </div>
        </div>

        <div className="flex-1 px-5 py-5 space-y-4 overflow-y-auto">
          {/* Score circle */}
          <div className="bg-white rounded-3xl p-6 flex flex-col items-center shadow-sm">
            <div className="relative w-[150px] h-[150px]">
              <svg width="150" height="150" className="-rotate-90">
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="none"
                  stroke="#F3F4F6"
                  strokeWidth="10"
                />
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="none"
                  stroke={scoreColor}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDash}
                  style={{ transition: 'stroke-dashoffset 0.1s ease-out' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold text-gray-900">{displayScore}<span className="text-xl">%</span></span>
                <span className="text-gray-500 text-xs mt-1">可信度</span>
              </div>
            </div>

            <div className={`mt-4 px-4 py-2.5 rounded-2xl border text-center ${verdict.bgColor}`}>
              <p className={`font-bold text-sm ${verdict.color}`}>
                {verdict.emoji} {verdict.label}
              </p>
            </div>
          </div>

          {/* Question analysis */}
          {answers.length > 0 && (
            <div className="bg-white rounded-2xl p-4 shadow-sm">
              <h3 className="text-gray-800 font-bold text-sm mb-3">逐题分析</h3>
              <div className="space-y-3">
                {answers.map((ans, i) => (
                  <div key={ans.questionId} className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-gray-700 text-xs leading-relaxed line-clamp-2">{ans.questionText}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          ans.judgment === 'true' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {ans.judgment === 'true' ? '✅ 真话' : '❌ 谎言'}
                        </span>
                        <span className="text-gray-400 text-[10px]">可信度 {ans.credibility}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AI advice */}
          <div className="rounded-2xl p-5 bg-[#1E1035]">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-lg">🤖</span>
              <h3 className="text-white font-bold text-sm">AI 建议</h3>
            </div>
            <p className="text-white/80 text-xs leading-relaxed">{aiAdvice}</p>
          </div>

          {/* Disclaimer */}
          <p className="text-gray-400 text-xs text-center leading-relaxed">
            ⚠️ 本结果仅供娱乐参考，不构成事实判断。重要问题请面对面真诚沟通。
          </p>
        </div>

        {/* Action buttons */}
        <div className="px-5 pb-2 bg-gray-50 space-y-3">
          <div className="grid grid-cols-3 gap-2">
            <Link href="/setup">
              <button className="w-full py-3 rounded-xl bg-purple-100 text-purple-700 font-semibold text-xs flex flex-col items-center gap-1">
                <span>🔄</span>
                <span>再来一次</span>
              </button>
            </Link>
            <button
              onClick={handleSave}
              className="w-full py-3 rounded-xl bg-blue-100 text-blue-700 font-semibold text-xs flex flex-col items-center gap-1"
            >
              <span>💾</span>
              <span>保存报告</span>
            </button>
            <button
              onClick={handleShare}
              className="w-full py-3 rounded-xl bg-pink-100 text-pink-700 font-semibold text-xs flex flex-col items-center gap-1"
            >
              <span>{copied ? '✅' : '📤'}</span>
              <span>{copied ? '已复制' : '分享结果'}</span>
            </button>
          </div>
        </div>

        <TabBar activeTab="history" />
      </div>
    </MobileWrapper>
  )
}
