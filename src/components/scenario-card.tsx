'use client'

import Link from 'next/link'
import { Coffee, Briefcase, Plane, Users, Sparkles, ChevronRight, CheckCircle, Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { getScenarios, getCoursesByScenario } from '@/data/courses'

const iconMap: Record<string, React.ReactNode> = {
  Coffee: <Coffee className="w-7 h-7" />,
  Briefcase: <Briefcase className="w-7 h-7" />,
  Plane: <Plane className="w-7 h-7" />,
  Users: <Users className="w-7 h-7" />,
}

interface UserProgress {
  lesson_id: string
  course_id: string
  score: number
  correct_count: number
  wrong_count: number
  exp_earned: number
}

interface CourseProgress {
  courseId: string
  completedLessons: number
  totalLessons: number
  bestScore: number
  isCompleted: boolean
}

function calculateCourseProgress(courseId: string, totalLessons: number, progress: UserProgress[]): CourseProgress {
  const courseLessons = progress.filter(p => p.course_id === courseId)
  const completedLessons = courseLessons.length
  const bestScore = courseLessons.length > 0
    ? Math.max(...courseLessons.map(l => l.score || 0))
    : 0

  return {
    courseId,
    completedLessons,
    totalLessons,
    bestScore,
    isCompleted: completedLessons >= totalLessons && totalLessons > 0,
  }
}

export function ScenarioCard({
  scenario,
  progress,
}: {
  scenario: ReturnType<typeof getScenarios>[0]
  progress: UserProgress[]
}) {
  const courses = getCoursesByScenario(scenario.id)
  const totalLessons = courses.reduce((sum, c) => sum + c.lessonCount, 0)

  // 计算所有课程的总进度
  const coursesProgress = courses.map(c => calculateCourseProgress(c.id, c.lessonCount, progress))
  const totalCompleted = coursesProgress.reduce((sum, c) => sum + c.completedLessons, 0)
  const totalBestScore = coursesProgress.reduce((sum, c) => sum + c.bestScore, 0)

  const overallProgress = totalLessons > 0 ? Math.round((totalCompleted / totalLessons) * 100) : 0
  const hasAnyProgress = totalCompleted > 0

  const icon = iconMap[scenario.icon] || <Sparkles className="w-7 h-7" />

  return (
    <Link href={`/scenario/${scenario.slug}`} className="block">
      <div className="bg-white rounded-3xl border border-slate-100 p-5 group transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-pink-100/50">
        <div className="flex items-center gap-4">
          {/* 图标 */}
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-white flex-shrink-0 shadow-lg"
            style={{ background: `linear-gradient(135deg, ${scenario.color} 0%, ${scenario.color}cc 100%)` }}
          >
            {icon}
          </div>

          {/* 内容 */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-bold text-slate-800 group-hover:text-pink-500 transition-colors">
                {scenario.name}
              </h3>
              {scenario.isPremium && (
                <Badge className="bg-gradient-to-r from-amber-400 to-orange-400 text-white text-xs px-2 py-0.5 rounded-full">
                  VIP
                </Badge>
              )}
              {coursesProgress.every(c => c.isCompleted) && hasAnyProgress && (
                <Badge className="bg-gradient-to-r from-emerald-400 to-emerald-500 text-white text-xs px-2 py-0.5 rounded-full">
                  已完成
                </Badge>
              )}
            </div>
            <p className="text-sm text-slate-500 line-clamp-1">
              {scenario.description}
            </p>
          </div>

          {/* 箭头 */}
          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-pink-100 group-hover:translate-x-0.5 transition-all">
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-pink-500" />
          </div>
        </div>

        {/* 进度条 */}
        {hasAnyProgress && (
          <div className="mt-4 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-500 font-medium">
                {totalCompleted}/{totalLessons} 课时完成
              </span>
              <span className="text-pink-500 font-semibold">{overallProgress}%</span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-pink-400 to-rose-500 rounded-full transition-all duration-500"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
            {totalBestScore > 0 && (
              <div className="flex items-center gap-4 mt-2">
                <span className="text-xs text-emerald-500 font-medium flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" /> 最高 {totalBestScore} 分
                </span>
              </div>
            )}
          </div>
        )}

        {/* 底部统计 */}
        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-100">
          <span className="text-xs text-slate-400 font-medium">{courses.length} 课程</span>
          <span className="text-xs text-slate-300">·</span>
          <span className="text-xs text-slate-400 font-medium">{totalLessons} 课时</span>
          {hasAnyProgress && (
            <>
              <span className="text-xs text-slate-300">·</span>
              <span className="text-xs text-pink-500 font-medium flex items-center gap-1">
                <Clock className="w-3 h-3" /> 继续学习
              </span>
            </>
          )}
        </div>
      </div>
    </Link>
  )
}

export function ScenarioList({ userProgress }: { userProgress: UserProgress[] }) {
  const scenarios = getScenarios()

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {scenarios.map((scenario) => (
        <ScenarioCard key={scenario.id} scenario={scenario} progress={userProgress} />
      ))}
    </div>
  )
}
