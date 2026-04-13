'use client'

import Link from 'next/link'
import { Zap, Heart } from 'lucide-react'
import { useLearningStore } from '@/stores/learning-store'
import { UserMenu } from '@/components/auth/user-menu'

export function Header() {
  const totalExp = useLearningStore((s) => s.totalExp)
  const lives = useLearningStore((s) => s.lives)
  const maxLives = useLearningStore((s) => s.maxLives)

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-lg bg-white/80 border-b border-pink-100">
      <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-400 via-rose-500 to-purple-600 flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-sm">SF</span>
          </div>
          <span className="font-bold text-lg bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
            SpeakFlow
          </span>
        </Link>

        <div className="flex items-center gap-4">
          {/* 生命值 */}
          <div className="flex items-center gap-1.5 bg-rose-50 px-3 py-1.5 rounded-full">
            <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
            <span className="text-sm font-semibold text-rose-600">
              {lives}/{maxLives}
            </span>
          </div>

          {/* 经验值 */}
          <div className="flex items-center gap-1.5 bg-gradient-to-r from-amber-50 to-orange-50 px-3 py-1.5 rounded-full border border-amber-200">
            <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span className="text-sm font-bold bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent">
              {totalExp}
            </span>
          </div>

          {/* 用户菜单 */}
          <UserMenu />
        </div>
      </div>
    </header>
  )
}
