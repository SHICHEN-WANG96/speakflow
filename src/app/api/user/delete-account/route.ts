import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'

export async function DELETE() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: '未登录' }, { status: 401 })
  }

  // 使用 service_role key 删除用户（需要 admin 权限）
  const supabaseAdmin = createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  // 先删除用户资料
  const { error: profileError } = await supabaseAdmin
    .from('user_profiles')
    .delete()
    .eq('id', user.id)

  if (profileError) {
    console.error('Delete profile error:', profileError)
  }

  // 删除 auth.users 中的用户
  const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(user.id)

  if (authError) {
    console.error('Delete user error:', authError)
    return NextResponse.json({ error: '删除失败' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
