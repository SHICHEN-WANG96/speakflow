import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// 获取排行榜
export async function GET() {
  const supabase = await createClient()

  const { data: profiles, error } = await supabase
    .from('user_profiles')
    .select('id, nickname, total_exp, avatar_url')
    .order('total_exp', { ascending: false })
    .limit(100)

  if (error) {
    console.error('Leaderboard fetch error:', error)
    return NextResponse.json({ leaderboard: [] })
  }

  // 获取每个用户完成的课时数
  const { data: progressData } = await supabase
    .from('user_progress')
    .select('user_id, completed_at')

  const completedLessonsCount: Record<string, number> = {}
  progressData?.forEach(p => {
    completedLessonsCount[p.user_id] = (completedLessonsCount[p.user_id] || 0) + 1
  })

  const leaderboard = profiles?.map((profile, index) => ({
    rank: index + 1,
    id: profile.id,
    nickname: profile.nickname || `用户${profile.id.slice(0, 6)}`,
    totalExp: profile.total_exp || 0,
    avatarUrl: profile.avatar_url,
    completedLessons: completedLessonsCount[profile.id] || 0,
  })) || []

  return NextResponse.json({ leaderboard })
}

// 更新用户经验值
export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: '未登录' }, { status: 401 })
  }

  const { totalExp } = await request.json()

  const { error } = await supabase
    .from('user_profiles')
    .upsert({
      id: user.id,
      total_exp: totalExp,
      updated_at: new Date().toISOString(),
    }, {
      onConflict: 'id'
    })

  if (error) {
    console.error('Update exp error:', error)
    return NextResponse.json({ error: '更新失败' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
