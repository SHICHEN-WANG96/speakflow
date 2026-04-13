import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const nickname = searchParams.get('nickname')

  if (!nickname || nickname.trim().length < 2) {
    return NextResponse.json({ available: true })
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // 检查昵称是否已被使用（排除当前用户）
  const { data, error } = await supabase
    .from('user_profiles')
    .select('id, nickname')
    .ilike('nickname', nickname.trim())
    .limit(10)

  if (error) {
    return NextResponse.json({ error: '查询失败' }, { status: 500 })
  }

  // 过滤掉当前用户自己
  const filtered = data?.filter(p => p.id !== user?.id) || []

  return NextResponse.json({
    available: filtered.length === 0,
    message: filtered.length > 0 ? '该昵称已被使用' : null
  })
}
