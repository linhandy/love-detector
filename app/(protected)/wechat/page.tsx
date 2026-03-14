'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import MobileWrapper from '@/components/MobileWrapper'
import StatusBar from '@/components/StatusBar'
import TabBar from '@/components/TabBar'

export default function WechatPage() {
  const router = useRouter()
  const [inputMode, setInputMode] = useState<'text' | 'voice'>('text')
  const [text, setText] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadingProgress, setLoadingProgress] = useState(0)

  function handleAnalyze() {
    if (inputMode === 'text' && !text.trim()) return
    if (inputMode === 'voice' && !file) return

    setLoading(true)
    setLoadingProgress(0)

    const interval = setInterval(() => {
      setLoadingProgress(prev => {
        if (prev >= 95) {
          clearInterval(interval)
          return 95
        }
        return prev + Math.floor(Math.random() * 8) + 3
      })
    }, 150)

    setTimeout(() => {
      clearInterval(interval)
      setLoadingProgress(100)
      // Store wechat context
      const wechatData = {
        mode: 'wechat',
        content: inputMode === 'text' ? text : file?.name || '',
        timestamp: Date.now(),
      }
      // Create fake answers for wechat mode
      const fakeAnswers = [
        { questionId: 0, questionText: '微信记录综合分析', category: '综合', judgment: 'true', credibility: Math.floor(Math.random() * 46) + 40 },
      ]
      localStorage.setItem('ld_answers', JSON.stringify(fakeAnswers))
      localStorage.setItem('ld_wechat', JSON.stringify(wechatData))
      router.push('/result')
    }, 3200)
  }

  return (
    <MobileWrapper>
      <div className="flex flex-col min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-[#2D0A6E]">
          <StatusBar dark />
          <div className="flex items-center px-5 pb-4 gap-3">
            <Link href="/home" className="text-white/80 text-2xl leading-none">‹</Link>
            <h1 className="text-white font-bold text-lg flex-1 text-center pr-7">微信记录测谎</h1>
          </div>
        </div>

        <div className="flex-1 px-5 py-5 space-y-4 overflow-y-auto">
          {/* How to use */}
          <div className="bg-[#F5F3FF] rounded-2xl p-4 border border-purple-100">
            <h3 className="text-purple-800 font-bold text-sm mb-3">💡 如何使用</h3>
            <div className="space-y-2">
              {[
                '打开微信，找到与 TA 的聊天记录',
                '长按消息选择"复制"，将对话内容粘贴到下方',
                '点击分析，AI 将识别可疑回避和矛盾表述',
              ].map((step, i) => (
                <div key={i} className="flex gap-3 items-start">
                  <span className="w-5 h-5 rounded-full bg-purple-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <p className="text-purple-700 text-xs leading-relaxed">{step}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Input mode toggle */}
          <div className="bg-white rounded-2xl p-1 flex shadow-sm">
            <button
              onClick={() => setInputMode('text')}
              className={`flex-1 py-3 rounded-xl text-sm font-semibold transition-all ${
                inputMode === 'text' ? 'gradient-primary text-white shadow' : 'text-gray-400'
              }`}
            >
              💬 粘贴文字
            </button>
            <button
              onClick={() => setInputMode('voice')}
              className={`flex-1 py-3 rounded-xl text-sm font-semibold transition-all ${
                inputMode === 'voice' ? 'gradient-primary text-white shadow' : 'text-gray-400'
              }`}
            >
              🔊 上传语音
            </button>
          </div>

          {/* Text input */}
          {inputMode === 'text' ? (
            <div className="bg-white rounded-2xl p-4 shadow-sm">
              <label className="block text-gray-700 font-semibold text-sm mb-2">粘贴微信聊天记录</label>
              <textarea
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder={`在这里粘贴 TA 的消息内容...\n\n示例：\n"我今晚要加班"\n"没有删过聊天记录"\n"只是普通朋友"`}
                className="w-full min-h-[160px] text-sm text-gray-800 placeholder-gray-400 outline-none resize-none border-2 border-purple-200 rounded-xl p-3 focus:border-purple-500 bg-purple-50/20"
              />
              <div className="mt-2 flex justify-between items-center">
                <span className="text-gray-400 text-xs">{text.length} 字</span>
                {text.length > 0 && (
                  <button onClick={() => setText('')} className="text-gray-400 text-xs">清空</button>
                )}
              </div>
            </div>
          ) : (
            /* Voice upload */
            <div className="bg-white rounded-2xl p-4 shadow-sm">
              <label className="block text-gray-700 font-semibold text-sm mb-3">上传语音文件</label>
              <div
                className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center gap-3 cursor-pointer transition-colors ${
                  file ? 'border-purple-400 bg-purple-50' : 'border-gray-200 bg-gray-50'
                }`}
                onClick={() => document.getElementById('voice-upload')?.click()}
              >
                {file ? (
                  <>
                    <span className="text-3xl">🎵</span>
                    <p className="text-purple-700 font-semibold text-sm">{file.name}</p>
                    <p className="text-gray-400 text-xs">{(file.size / 1024).toFixed(1)} KB</p>
                    <button
                      onClick={e => { e.stopPropagation(); setFile(null) }}
                      className="text-red-400 text-xs"
                    >
                      删除
                    </button>
                  </>
                ) : (
                  <>
                    <span className="text-4xl">🔊</span>
                    <p className="text-gray-600 font-semibold text-sm">点击上传语音文件</p>
                    <p className="text-gray-400 text-xs">支持 MP3、M4A、WAV 格式</p>
                  </>
                )}
              </div>
              <input
                id="voice-upload"
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={e => setFile(e.target.files?.[0] ?? null)}
              />
            </div>
          )}

          {/* Loading state */}
          {loading && (
            <div className="bg-white rounded-2xl p-5 shadow-sm flex flex-col items-center gap-3">
              <div className="flex items-center justify-center gap-1 h-10">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="wave-bar" style={{ height: '8px' }} />
                ))}
              </div>
              <p className="text-purple-700 font-semibold text-sm">AI 正在深度分析中...</p>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full gradient-primary rounded-full transition-all duration-300"
                  style={{ width: `${loadingProgress}%` }}
                />
              </div>
              <p className="text-gray-400 text-xs">已完成 {loadingProgress}%</p>
            </div>
          )}

          {/* Tips */}
          {!loading && (
            <div className="bg-amber-50 rounded-2xl p-4 border border-amber-100">
              <p className="text-amber-700 text-xs leading-relaxed">
                ⚠️ 本工具仅供娱乐参考，分析结果基于语言模式，不构成事实判断。请理性对待结果，重要问题建议直接沟通。
              </p>
            </div>
          )}
        </div>

        {/* CTA */}
        {!loading && (
          <div className="px-5 pb-2 bg-gray-50">
            <button
              onClick={handleAnalyze}
              disabled={inputMode === 'text' ? !text.trim() : !file}
              className="w-full py-4 rounded-2xl text-white font-bold text-base gradient-primary shadow-lg shadow-purple-500/30 disabled:opacity-40 active:opacity-90 transition-opacity"
            >
              🔬 开始分析
            </button>
          </div>
        )}

        <TabBar activeTab="test" />
      </div>
    </MobileWrapper>
  )
}
