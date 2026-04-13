'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Zap, Heart, Trophy, Medal, Crown, Users, TrendingUp, ChevronRight, Sparkles } from 'lucide-react'
import { Header } from '@/components/header'
import { ScenarioList } from '@/components/scenario-card'
import { useLearningStore } from '@/stores/learning-store'
import { createClient } from '@/lib/supabase/client'

interface LeaderboardEntry {
  rank: number
  id: string
  nickname: string
  totalExp: number
  avatarUrl?: string
  completedLessons: number
}

interface UserProgress {
  lesson_id: string
  course_id: string
  score: number
  correct_count: number
  wrong_count: number
  exp_earned: number
}

export default function Home() {
  const totalExp = useLearningStore((s) => s.totalExp)
  const lives = useLearningStore((s) => s.lives)
  const maxLives = useLearningStore((s) => s.maxLives)
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [userRank, setUserRank] = useState<number | null>(null)
  const [userProgress, setUserProgress] = useState<UserProgress[]>([])
  const supabase = createClient()

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 获取排行榜
        const leaderboardRes = await fetch('/api/leaderboard')
        const leaderboardData = await leaderboardRes.json()
        setLeaderboard(leaderboardData.leaderboard || [])

        // 获取用户排名
        const { data: { user } } = await supabase.auth.getUser()
        if (user && leaderboardData.leaderboard) {
          const rank = leaderboardData.leaderboard.findIndex((entry: LeaderboardEntry) => entry.id === user.id)
          if (rank >= 0) {
            setUserRank(rank + 1)
          }
        }

        // 获取用户进度
        const progressRes = await fetch('/api/progress')
        const progressData = await progressRes.json()
        setUserProgress(progressData.progress || [])
      } catch (error) {
        console.error('Failed to fetch data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg">
          <Crown className="w-6 h-6 text-white" />
        </div>
      )
    }
    if (rank === 2) {
      return (
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-slate-300 to-slate-500 flex items-center justify-center shadow-lg">
          <Medal className="w-6 h-6 text-white" />
        </div>
      )
    }
    if (rank === 3) {
      return (
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center shadow-lg">
          <Medal className="w-6 h-6 text-white" />
        </div>
      )
    }
    return (
      <div className="w-12 h-12 rounded-full bg-white border-2 border-slate-200 flex items-center justify-center shadow-sm">
        <span className="text-lg font-bold text-slate-500">{rank}</span>
      </div>
    )
  }

  const getAvatarGradient = (rank: number) => {
    const gradients = [
      'from-pink-400 to-rose-500',
      'from-purple-400 to-indigo-500',
      'from-blue-400 to-cyan-500',
      'from-green-400 to-emerald-500',
      'from-yellow-400 to-orange-500',
    ]
    return gradients[(rank - 1) % gradients.length]
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
      <Header />
      <main className="max-w-3xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 bg-clip-text text-transparent mb-3">
            SpeakFlow
          </h1>
          <p className="text-slate-500 max-w-md mx-auto text-lg">
            和全国英语学习者一起竞技，看看你的排名！
          </p>
        </div>

        {/* 我的排名卡片 */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-pink-500 via-rose-500 to-purple-600 p-[2px] mb-10">
          <div className="bg-white rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center shadow-lg">
                  <Zap className="w-8 h-8 text-white fill-white" />
                </div>
                <div>
                  <p className="text-rose-200 text-sm">我的经验值</p>
                  <p className="text-4xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
                    {totalExp}
                  </p>
                </div>
              </div>
              {userRank && (
                <div className="text-right">
                  <p className="text-rose-200 text-sm">当前排名</p>
                  <p className="text-3xl font-bold text-white">第 {userRank} 名</p>
                </div>
              )}
            </div>

            <div className="flex items-center gap-6 mt-5 pt-5 border-t border-rose-100">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
                <span className="text-slate-600 font-medium">{lives}/{maxLives} 生命值</span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-500" />
                <span className="text-slate-600 font-medium">已完成 {userProgress.length} 课时</span>
              </div>
            </div>
          </div>
        </div>

        {/* 排行榜 */}
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden mb-10">
          <div className="px-6 py-5 bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <Trophy className="w-5 h-5 text-white" />
              </div>
              <h2 className="font-bold text-white text-lg">学习排行榜</h2>
            </div>
            <span className="text-white/80 text-sm font-medium">{leaderboard.length} 位学习者</span>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <div className="w-10 h-10 border-3 border-pink-300 border-t-pink-500 rounded-full animate-spin mx-auto" />
              <p className="text-slate-400 mt-3">加载中...</p>
            </div>
          ) : leaderboard.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-slate-500 text-lg">还没有学习者上榜</p>
              <p className="text-sm text-slate-400 mt-1">成为第一个上榜的用户吧！</p>
              <Link
                href="/scenario/daily-life"
                className="inline-block mt-6 px-6 py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5"
              >
                开始学习
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {leaderboard.slice(0, 10).map((entry) => (
                <div
                  key={entry.id}
                  className="px-6 py-4 flex items-center gap-4 hover:bg-pink-50/50 transition-colors"
                >
                  <div className="flex-shrink-0">
                    {getRankBadge(entry.rank)}
                  </div>
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getAvatarGradient(entry.rank)} flex items-center justify-center shadow-md`}>
                    <span className="text-white font-bold text-lg">
                      {entry.nickname.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-800 truncate">{entry.nickname}</p>
                    <p className="text-sm text-slate-400">
                      已完成 {entry.completedLessons} 课时
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
                      {entry.totalExp}
                    </p>
                    <p className="text-xs text-slate-400">经验值</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {leaderboard.length > 10 && (
            <div className="px-6 py-4 bg-slate-50 text-center">
              <button className="text-pink-500 font-semibold hover:text-pink-600 transition-colors flex items-center gap-1 mx-auto">
                查看更多 <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* 场景列表 */}
        <section>
          <div className="flex items-center gap-2 mb-6">
            <Sparkles className="w-5 h-5 text-pink-500" />
            <h2 className="text-lg font-bold text-slate-800">选择学习场景</h2>
          </div>
          <ScenarioList userProgress={userProgress} />
        </section>
      </main>
    </div>
  )
}
