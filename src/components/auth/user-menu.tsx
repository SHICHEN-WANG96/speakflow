'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { User, LogOut, Settings, ChevronDown, Trash2, AlertTriangle, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export function UserMenu() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [open, setOpen] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
    }
    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const handleDeleteAccount = async () => {
    setDeleting(true)
    try {
      const res = await fetch('/api/user/delete-account', { method: 'DELETE' })
      if (res.ok) {
        await supabase.auth.signOut()
        router.push('/register')
        router.refresh()
      } else {
        alert('删除失败，请重试')
        setDeleting(false)
        setShowDeleteConfirm(false)
      }
    } catch (error) {
      alert('删除失败，请重试')
      setDeleting(false)
      setShowDeleteConfirm(false)
    }
  }

  if (!user) {
    return (
      <button
        onClick={() => router.push('/login')}
        className="px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-full font-semibold text-sm shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5"
      >
        登录
      </button>
    )
  }

  const email = user.email || ''
  const initial = email.charAt(0).toUpperCase()

  return (
    <>
      <div className="relative" ref={menuRef}>
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-2 hover:scale-105 transition-transform"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center shadow-lg">
            <span className="text-sm font-bold text-white">{initial}</span>
          </div>
          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>

        {open && (
          <div className="absolute right-0 mt-3 w-56 bg-white rounded-2xl border border-slate-100 shadow-xl py-2 z-50 overflow-hidden">
            <div className="px-4 py-3 bg-gradient-to-r from-pink-50 to-purple-50 border-b border-slate-100">
              <p className="text-sm font-semibold text-slate-800 truncate">{email}</p>
            </div>
            <button
              onClick={() => {
                setOpen(false)
                router.push('/settings')
              }}
              className="w-full px-4 py-3 text-left text-sm text-slate-600 hover:bg-pink-50 flex items-center gap-3 transition-colors"
            >
              <Settings className="w-4 h-4" />
              设置
            </button>
            <button
              onClick={() => {
                setOpen(false)
                setShowDeleteConfirm(true)
              }}
              className="w-full px-4 py-3 text-left text-sm text-red-500 hover:bg-red-50 flex items-center gap-3 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              注销账号
            </button>
            <button
              onClick={handleLogout}
              className="w-full px-4 py-3 text-left text-sm text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-colors border-t border-slate-100"
            >
              <LogOut className="w-4 h-4" />
              退出登录
            </button>
          </div>
        )}
      </div>

      {/* 删除确认弹窗 */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[100] backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 w-80 max-w-[90vw] shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-red-400 to-rose-500 flex items-center justify-center shadow-lg">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800">注销账号</h3>
                <p className="text-sm text-slate-500">此操作不可恢复</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 mb-5">
              确定要注销账号吗？你的所有学习数据和经验值都将被永久删除。
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                disabled={deleting}
              >
                取消
              </button>
              <button
                onClick={handleDeleteAccount}
                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-red-500 to-rose-500 rounded-xl text-sm font-semibold text-white shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
                disabled={deleting}
              >
                {deleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    删除中...
                  </>
                ) : (
                  '确认注销'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
