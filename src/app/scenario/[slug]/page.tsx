'use client'

import { notFound, useParams } from 'next/navigation'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowLeft, Coffee, Briefcase, Plane, Users, Sparkles } from 'lucide-react'
import { Header } from '@/components/header'
import { CourseList } from '@/components/course-card'
import { getScenarioBySlug, getCoursesByScenario } from '@/data/courses'
import { createClient } from '@/lib/supabase/client'

const iconMap: Record<string, React.ReactNode> = {
  Coffee: <Coffee className="w-10 h-10" />,
  Briefcase: <Briefcase className="w-10 h-10" />,
  Plane: <Plane className="w-10 h-10" />,
  Users: <Users className="w-10 h-10" />,
}

interface UserProgress {
  lesson_id: string
  course_id: string
  score: number
  correct_count: number
  wrong_count: number
  exp_earned: number
}

export default function ScenarioPage() {
  const params = useParams()
  const slug = params.slug as string
  const [userProgress, setUserProgress] = useState<UserProgress[]>([])
  const supabase = createClient()

  const scenario = getScenarioBySlug(slug)
  if (!scenario) {
    notFound()
  }

  const courses = getCoursesByScenario(scenario.id)
  const icon = iconMap[scenario.icon] || <Sparkles className="w-10 h-10" />

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const res = await fetch('/api/progress')
        const data = await res.json()
        setUserProgress(data.progress || [])
      } catch (error) {
        console.error('Failed to fetch progress:', error)
      }
    }
    fetchProgress()
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* 返回按钮 */}
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-pink-500 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          返回场景选择
        </Link>

        {/* 场景信息 */}
        <div className="flex items-start gap-4 mb-8">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-lg"
            style={{ background: `linear-gradient(135deg, ${scenario.color} 0%, ${scenario.color}cc 100%)` }}
          >
            {icon}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{scenario.name}</h1>
            <p className="text-slate-600 mt-1">{scenario.description}</p>
          </div>
        </div>

        {/* 课程列表 */}
        <section>
          <h2 className="text-lg font-semibold text-slate-700 mb-4">
            {courses.length} 个课程
          </h2>
          <CourseList courses={courses} userProgress={userProgress} />
        </section>
      </main>
    </div>
  )
}
