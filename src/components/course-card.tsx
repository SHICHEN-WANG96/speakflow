'use client'

import Link from 'next/link'
import { Clock, BookOpen, ChevronRight, CheckCircle, Trophy } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Course } from '@/types'

const levelColors = {
  beginner: 'bg-emerald-50 text-emerald-600',
  intermediate: 'bg-blue-50 text-blue-600',
  advanced: 'bg-purple-50 text-purple-600',
}

const levelNames = {
  beginner: '初级',
  intermediate: '中级',
  advanced: '高级',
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
  completedLessons: number
  totalLessons: number
  bestScore: number
  isCompleted: boolean
  lessonsCompleted: string[]
}

function calculateProgress(courseId: string, totalLessons: number, progress: UserProgress[]): CourseProgress {
  const courseProgress = progress.filter(p => p.course_id === courseId)
  const lessonsCompleted = courseProgress.map(p => p.lesson_id)
  const completedLessons = lessonsCompleted.length
  const bestScore = courseProgress.length > 0
    ? Math.max(...courseProgress.map(l => l.score || 0))
    : 0

  return {
    completedLessons,
    totalLessons,
    bestScore,
    isCompleted: completedLessons >= totalLessons && totalLessons > 0,
    lessonsCompleted,
  }
}

export function CourseCard({
  course,
  progress,
}: {
  course: Course
  progress: UserProgress[]
}) {
  const courseProgress = calculateProgress(course.id, course.lessonCount, progress)
  const progressPercent = courseProgress.totalLessons > 0
    ? Math.round((courseProgress.completedLessons / courseProgress.totalLessons) * 100)
    : 0

  return (
    <Link href={`/learn/${course.slug}`} className="block">
      <div className="bg-white rounded-2xl border border-slate-100 p-4 group transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-pink-100/50">
        <div className="flex items-center gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1.5">
              <h3 className="font-semibold text-slate-800 group-hover:text-pink-500 transition-colors">
                {course.name}
              </h3>
              {course.isPremium && (
                <Badge className="bg-gradient-to-r from-amber-400 to-orange-400 text-white text-xs px-2 py-0.5 rounded-full">
                  VIP
                </Badge>
              )}
              {courseProgress.isCompleted && (
                <Badge className="bg-gradient-to-r from-emerald-400 to-emerald-500 text-white text-xs px-2 py-0.5 rounded-full">
                  已完成
                </Badge>
              )}
            </div>
            <p className="text-sm text-slate-500 mb-3 line-clamp-1">
              {course.description}
            </p>

            {/* 进度条 */}
            {courseProgress.completedLessons > 0 && (
              <div className="mb-3">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-500">
                    {courseProgress.completedLessons}/{courseProgress.totalLessons} 课时完成
                  </span>
                  <span className="text-pink-500 font-semibold">{progressPercent}%</span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-pink-400 to-rose-500 rounded-full transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-xs text-slate-400">
                <BookOpen className="w-3.5 h-3.5" />
                {course.lessonCount} 课时
              </span>
              <span className="flex items-center gap-1 text-xs text-slate-400">
                <Clock className="w-3.5 h-3.5" />
                {course.estimatedMinutes} 分钟
              </span>
              <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${levelColors[course.level]}`}>
                {levelNames[course.level]}
              </span>
            </div>

            {/* 最高分 */}
            {courseProgress.bestScore > 0 && (
              <div className="flex items-center gap-1 mt-2 text-xs text-amber-500">
                <Trophy className="w-3 h-3" />
                最高 {courseProgress.bestScore} 分
              </div>
            )}
          </div>

          {/* 完成状态指示 */}
          <div className="flex-shrink-0">
            {courseProgress.isCompleted ? (
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-500 flex items-center justify-center shadow-md">
                <CheckCircle className="w-5 h-5 text-white" />
              </div>
            ) : courseProgress.completedLessons > 0 ? (
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center shadow-md">
                <span className="text-white font-bold text-sm">{progressPercent}%</span>
              </div>
            ) : (
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-pink-100 transition-colors">
                <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-pink-500" />
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}

export function CourseList({
  courses,
  userProgress = [],
}: {
  courses: Course[]
  userProgress?: UserProgress[]
}) {
  return (
    <div className="space-y-3">
      {courses.map((course) => (
        <CourseCard key={course.id} course={course} progress={userProgress} />
      ))}
    </div>
  )
}
