'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import MobileWrapper from '@/components/MobileWrapper'
import StatusBar from '@/components/StatusBar'
import TabBar from '@/components/TabBar'
import { QUESTIONS, type Question, type Category, type Difficulty } from '@/lib/questions'

interface SetupConfig {
  mode: 'ta' | 'self'
  nickname: string
  count: number
  categories: Category[]
  difficulty: Difficulty | 'all'
}

interface Answer {
  questionId: number
  questionText: string
  category: string
  judgment: 'true' | 'lie'
  credibility: number
}

function WaveAnimation() {
  return (
    <div className="flex items-center justify-center gap-1 h-10">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="wave-bar" style={{ height: '8px' }} />
      ))}
    </div>
  )
}

export default function TestPage() {
  const router = useRouter()
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [inputMode, setInputMode] = useState<'voice' | 'text'>('voice')
  const [textInput, setTextInput] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [credibility, setCredibility] = useState<number | null>(null)
  const [judgment, setJudgment] = useState<'true' | 'lie' | null>(null)
  const [nickname, setNickname] = useState('')

  useEffect(() => {
    const raw = localStorage.getItem('ld_setup')
    const config: SetupConfig = raw
      ? JSON.parse(raw)
      : { mode: 'ta', nickname: '', count: 5, categories: ['忠诚度', '感情深度'], difficulty: '温和' }

    setNickname(config.nickname || 'TA')

    let pool = QUESTIONS.filter(q => config.categories.includes(q.category))
    if (config.difficulty !== 'all') {
      pool = pool.filter(q => q.difficulty === config.difficulty)
    }
    if (pool.length === 0) pool = QUESTIONS

    // Shuffle and take count
    const shuffled = [...pool].sort(() => Math.random() - 0.5)
    setQuestions(shuffled.slice(0, Math.min(config.count, shuffled.length)))
  }, [])

  const startAnalysis = useCallback(() => {
    setAnalyzing(true)
    setCredibility(null)
    const target = Math.floor(Math.random() * 46) + 40 // 40-85

    let current = 0
    const interval = setInterval(() => {
      current += Math.floor(Math.random() * 8) + 3
      if (current >= target) {
        current = target
        clearInterval(interval)
        setAnalyzing(false)
      }
      setCredibility(current)
    }, 120)
  }, [])

  function handleStartRecording() {
    setIsRecording(true)
    setCredibility(null)
    setTimeout(() => {
      setIsRecording(false)
      startAnalysis()
    }, 1500)
  }

  function handleJudgment(j: 'true' | 'lie') {
    setJudgment(j)
  }

  function handleNext() {
    if (!judgment) return
    const q = questions[currentIndex]
    const newAnswer: Answer = {
      questionId: q.id,
      questionText: q.text,
      category: q.category,
      judgment,
      credibility: credibility ?? 50,
    }
    const newAnswers = [...answers, newAnswer]
    setAnswers(newAnswers)

    if (currentIndex + 1 >= questions.length) {
      localStorage.setItem('ld_answers', JSON.stringify(newAnswers))
      router.push('/result')
    } else {
      setCurrentIndex(prev => prev + 1)
      setJudgment(null)
      setCredibility(null)
      setTextInput('')
      setAnalyzing(false)
      setIsRecording(false)
    }
  }

  if (questions.length === 0) {
    return (
      <MobileWrapper>
        <div className="flex items-center justify-center min-h-screen">
          <div className="w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </MobileWrapper>
    )
  }

  const q = questions[currentIndex]
  const progress = ((currentIndex) / questions.length) * 100
  const progressPercent = Math.round(progress)

  const difficultyColors: Record<string, string> = {
    '温和': 'bg-green-100 text-green-700',
    '犀利': 'bg-amber-100 text-amber-700',
    '灵魂拷问': 'bg-red-100 text-red-700',
  }

  const categoryColors: Record<string, string> = {
    '忠诚度': 'bg-purple-100 text-purple-700',
    '手机隐私': 'bg-blue-100 text-blue-700',
    '感情深度': 'bg-pink-100 text-pink-700',
    '小谎言': 'bg-amber-100 text-amber-700',
    '财务诚实': 'bg-green-100 text-green-700',
  }

  const credibilityColor =
    credibility === null ? 'text-gray-400'
    : credibility >= 70 ? 'text-green-600'
    : credibility >= 50 ? 'text-amber-600'
    : 'text-red-600'

  return (
    <MobileWrapper>
      <div className="flex flex-col min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-[#2D0A6E]">
          <StatusBar dark />
          <div className="flex items-center px-5 pb-4 gap-3">
            <Link href="/setup" className="text-white/80 text-2xl leading-none">‹</Link>
            <h1 className="text-white font-bold text-base flex-1 text-center">测谎进行中</h1>
            <div className="flex items-center gap-1 bg-red-500/20 px-2 py-1 rounded-full">
              <span className="w-1.5 h-1.5 bg-red-400 rounded-full animate-pulse" />
              <span className="text-red-300 text-[10px] font-semibold">录制中</span>
            </div>
          </div>
        </div>

        <div className="flex-1 px-5 py-4 space-y-4 overflow-y-auto">
          {/* Progress */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-500 text-xs">第 {currentIndex + 1} 题 / 共 {questions.length} 题</span>
              <span className="text-purple-600 text-xs font-bold">{progressPercent}%</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full gradient-primary rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Question card */}
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <div className="flex gap-2 mb-3 flex-wrap">
              <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${categoryColors[q.category] || 'bg-gray-100 text-gray-600'}`}>
                {q.category}
              </span>
              <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${difficultyColors[q.difficulty] || 'bg-gray-100 text-gray-600'}`}>
                {q.difficulty}
              </span>
            </div>
            <p className="text-gray-900 text-lg font-bold leading-snug mb-3">{q.text}</p>
            <div className="bg-amber-50 rounded-xl px-3 py-2.5 border border-amber-100">
              <p className="text-amber-700 text-xs leading-relaxed">
                💡 {q.instruction}
              </p>
            </div>
          </div>

          {/* Input mode toggle */}
          <div className="bg-white rounded-2xl p-1 flex shadow-sm">
            {([['voice', '🎙 录音', 'voice'], ['text', '⌨ 文字', 'text']] as const).map(([val, label]) => (
              <button
                key={val}
                onClick={() => setInputMode(val)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  inputMode === val ? 'gradient-primary text-white shadow' : 'text-gray-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Input area */}
          {inputMode === 'voice' ? (
            <div className="bg-white rounded-2xl p-5 flex flex-col items-center gap-4 shadow-sm">
              {isRecording ? (
                <>
                  <WaveAnimation />
                  <p className="text-purple-600 text-sm font-medium">正在录音分析...</p>
                </>
              ) : (
                <button
                  onClick={handleStartRecording}
                  className="w-20 h-20 rounded-full gradient-primary flex items-center justify-center text-3xl shadow-lg shadow-purple-500/30 active:scale-95 transition-transform"
                >
                  🎙
                </button>
              )}
              {!isRecording && !analyzing && (
                <p className="text-gray-400 text-xs text-center">点击麦克风开始录音，录完后自动分析</p>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-4 shadow-sm">
              <textarea
                value={textInput}
                onChange={e => setTextInput(e.target.value)}
                placeholder={`输入${nickname}的回答内容...`}
                className="w-full h-24 text-sm text-gray-800 placeholder-gray-400 outline-none resize-none"
              />
              <button
                onClick={() => {
                  if (textInput.trim()) startAnalysis()
                }}
                disabled={!textInput.trim() || analyzing}
                className="w-full py-2.5 rounded-xl text-sm font-semibold text-white gradient-primary disabled:opacity-50 mt-2"
              >
                {analyzing ? '分析中...' : '🔬 分析文字'}
              </button>
            </div>
          )}

          {/* Analysis panel */}
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-gray-800 font-bold text-sm">实时可信度分析</h3>
              {credibility !== null && (
                <span className={`text-lg font-bold ${credibilityColor}`}>
                  {credibility}%
                </span>
              )}
            </div>

            {(analyzing || credibility !== null) ? (
              <>
                {/* Credibility bar */}
                <div className="h-3 bg-gray-100 rounded-full overflow-hidden mb-4">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      credibility === null ? 'w-0'
                      : credibility >= 70 ? 'bg-green-500'
                      : credibility >= 50 ? 'bg-amber-500'
                      : 'bg-red-500'
                    }`}
                    style={{ width: credibility !== null ? `${credibility}%` : '0%' }}
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: '声纹', value: analyzing ? '...' : `${Math.floor(Math.random() * 30) + 60}%` },
                    { label: '情绪', value: analyzing ? '...' : `${Math.floor(Math.random() * 30) + 55}%` },
                    { label: '语速', value: analyzing ? '...' : `${Math.floor(Math.random() * 20) + 65}%` },
                  ].map(metric => (
                    <div key={metric.label} className="bg-purple-50 rounded-xl p-2 text-center">
                      <p className="text-purple-600 font-bold text-sm">{metric.value}</p>
                      <p className="text-purple-400 text-[10px]">{metric.label}</p>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-gray-400 text-xs text-center py-2">录音后自动开始分析...</p>
            )}
          </div>

          {/* True/False buttons */}
          <div className="flex gap-3">
            <button
              onClick={() => handleJudgment('true')}
              className={`flex-1 py-3.5 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 border-2 ${
                judgment === 'true'
                  ? 'bg-green-600 text-white border-green-600 shadow-lg shadow-green-500/30'
                  : 'bg-green-50 text-green-700 border-green-200'
              }`}
            >
              <span>✅</span>
              <span>说的是真话</span>
            </button>
            <button
              onClick={() => handleJudgment('lie')}
              className={`flex-1 py-3.5 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 border-2 ${
                judgment === 'lie'
                  ? 'bg-red-600 text-white border-red-600 shadow-lg shadow-red-500/30'
                  : 'bg-red-50 text-red-700 border-red-200'
              }`}
            >
              <span>❌</span>
              <span>说的是谎言</span>
            </button>
          </div>
        </div>

        {/* Next button */}
        <div className="px-5 pb-2 bg-gray-50">
          <button
            onClick={handleNext}
            disabled={!judgment}
            className="w-full py-4 rounded-2xl text-white font-bold text-base gradient-primary shadow-lg shadow-purple-500/30 disabled:opacity-40 active:opacity-90 transition-opacity"
          >
            {currentIndex + 1 >= questions.length ? '查看结果 ›' : '下一个问题 ›'}
          </button>
        </div>

        <TabBar activeTab="test" />
      </div>
    </MobileWrapper>
  )
}
