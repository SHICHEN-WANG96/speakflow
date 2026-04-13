import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// 获取当前用户的学习进度
export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: '未登录' }, { status: 401 })
  }

  const { data: progress, error } = await supabase
    .from('user_progress')
    .select('*')
    .eq('user_id', user.id)

  if (error) {
    console.error('Get progress error:', error)
    return NextResponse.json({ progress: [] })
  }

  return NextResponse.json({ progress: progress || [] })
}

// 保存学习进度（完成课时时调用）
export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: '未登录' }, { status: 401 })
  }

  const { lesson_id, course_id, score, correct_count, wrong_count, exp_earned } = await request.json()

  if (!lesson_id || !course_id) {
    return NextResponse.json({ error: '缺少必要参数' }, { status: 400 })
  }

  // 检查是否已有记录，如果有则比较分数取更高的
  const { data: existing } = await supabase
    .from('user_progress')
    .select('*')
    .eq('user_id', user.id)
    .eq('lesson_id', lesson_id)
    .single()

  if (existing) {
    // 如果新分数更高，则更新
    if (score > (existing.score || 0)) {
      const { error } = await supabase
        .from('user_progress')
        .update({
          score,
          correct_count,
          wrong_count,
          exp_earned,
          completed_at: new Date().toISOString(),
        })
        .eq('user_id', user.id)
        .eq('lesson_id', lesson_id)

      if (error) {
        return NextResponse.json({ error: '更新失败' }, { status: 500 })
      }
    }
  } else {
    // 新增记录
    const { error } = await supabase
      .from('user_progress')
      .insert({
        user_id: user.id,
        lesson_id,
        course_id,
        score,
        correct_count,
        wrong_count,
        exp_earned,
      })

    if (error) {
      console.error('Save progress error:', error)
      return NextResponse.json({ error: '保存失败' }, { status: 500 })
    }
  }

  return NextResponse.json({ success: true })
}
