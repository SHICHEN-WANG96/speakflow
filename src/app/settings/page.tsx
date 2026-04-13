'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { ArrowLeft, Check, Eye, EyeOff, Save, User, AlertCircle, Lock, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useConfigStore } from '@/lib/api-config'
import { createClient } from '@/lib/supabase/client'

type Provider = 'minimax' | 'deepseek' | 'nvidia' | 'openai'

const PROVIDERS: { id: Provider; name: string; desc: string }[] = [
  { id: 'minimax', name: 'MiniMax', desc: '中国区推荐' },
  { id: 'deepseek', name: 'DeepSeek', desc: '便宜好用' },
  { id: 'nvidia', name: 'NVIDIA', desc: '免费额度' },
  { id: 'openai', name: 'OpenAI', desc: '国际用户' },
]

const MODEL_OPTIONS: Record<Provider, { value: string; label: string }[]> = {
  minimax: [
    { value: 'MiniMax-M2.7-highspeed', label: 'MiniMax-M2.7-highspeed（最新）' },
    { value: 'MiniMax-M2.5', label: 'MiniMax-M2.5' },
    { value: 'MiniMax-M2.1', label: 'MiniMax-M2.1' },
    { value: 'MiniMax-M2', label: 'MiniMax-M2' },
  ],
  deepseek: [
    { value: 'deepseek-chat', label: 'DeepSeek Chat（推荐）' },
    { value: 'deepseek-coder', label: 'DeepSeek Coder' },
  ],
  nvidia: [
    { value: 'nvidia/llama3.1-nemotron-70b-instruct', label: 'Llama3.1 70B（推荐）' },
    { value: 'nvidia/llama-3.1-nemotron8b-instruct', label: 'Llama3.1 8B' },
    { value: 'meta/llama-3.1-405b-instruct', label: 'Llama3.1 405B' },
  ],
  openai: [
    { value: 'gpt-4o-mini', label: 'GPT-4o Mini（推荐）' },
    { value: 'gpt-4o', label: 'GPT-4o' },
    { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo' },
  ],
}

const ACCESS_PASSWORD = '021100'

export default function SettingsPage() {
  const { config, setConfig } = useConfigStore()

  const [selectedProvider, setSelectedProvider] = useState<Provider>(() => {
    if (config.minimax?.apiKey) return 'minimax'
    if (config.deepseek?.apiKey) return 'deepseek'
    if (config.nvidia?.apiKey) return 'nvidia'
    if (config.openai?.apiKey) return 'openai'
    return 'minimax'
  })
  const [showKeys, setShowKeys] = useState<Record<Provider, boolean>>({
    minimax: false,
    deepseek: false,
    nvidia: false,
    openai: false,
  })
  const [saveSuccess, setSaveSuccess] = useState(false)

  // 密码验证状态
  const [isVerified, setIsVerified] = useState(false)
  const [passwordInput, setPasswordInput] = useState('')
  const [passwordError, setPasswordError] = useState(false)

  // 用户资料
  const [nickname, setNickname] = useState('')
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [savingProfile, setSavingProfile] = useState(false)
  const [checkingNickname, setCheckingNickname] = useState(false)
  const [nicknameError, setNicknameError] = useState<string | null>(null)
  const supabase = createClient()

  // 检查昵称是否可用
  const checkNickname = useCallback(async (value: string) => {
    if (value.length < 2) {
      setNicknameError(null)
      return
    }

    if (value === nickname) {
      setNicknameError(null)
      return
    }

    setCheckingNickname(true)
    try {
      const res = await fetch(`/api/user/nickname-check?nickname=${encodeURIComponent(value)}`)
      const data = await res.json()
      if (!data.available) {
        setNicknameError('该昵称已被使用')
      } else {
        setNicknameError(null)
      }
    } catch {
      // 忽略错误
    } finally {
      setCheckingNickname(false)
    }
  }, [nickname])

  // 防抖检查昵称
  useEffect(() => {
    const timer = setTimeout(() => {
      checkNickname(nickname)
    }, 500)
    return () => clearTimeout(timer)
  }, [nickname, checkNickname])

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('nickname')
          .eq('id', user.id)
          .single()
        if (profile?.nickname) {
          setNickname(profile.nickname)
        }
      }
      setLoadingProfile(false)
    }
    fetchProfile()
  }, [])

  const handleVerifyPassword = () => {
    if (passwordInput === ACCESS_PASSWORD) {
      setIsVerified(true)
      setPasswordError(false)
    } else {
      setPasswordError(true)
    }
  }

  const toggleShowKey = (provider: Provider) => {
    if (!isVerified) return
    setShowKeys((prev) => ({ ...prev, [provider]: !prev[provider] }))
  }

  const handleSave = () => {
    setSaveSuccess(true)
    setTimeout(() => setSaveSuccess(false), 2000)
  }

  const handleSaveNickname = async () => {
    if (!nickname.trim() || nicknameError || checkingNickname) return
    setSavingProfile(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      await supabase
        .from('user_profiles')
        .update({ nickname: nickname.trim(), updated_at: new Date().toISOString() })
        .eq('id', user.id)
    }

    setSavingProfile(false)
    setSaveSuccess(true)
    setTimeout(() => setSaveSuccess(false), 2000)
  }

  // 未验证密码时的界面
  if (!isVerified) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
        <header className="sticky top-0 z-50 w-full border-b border-pink-100 bg-white/95 backdrop-blur-sm">
          <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <ArrowLeft className="w-5 h-5 text-slate-600" />
              <span className="text-slate-600">返回</span>
            </Link>
            <span className="font-semibold text-slate-900">设置</span>
            <div className="w-16" />
          </div>
        </header>

        <main className="max-w-md mx-auto px-4 py-16">
          <Card>
            <CardContent className="pt-8 pb-8 text-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center mx-auto mb-6 shadow-lg">
                <Lock className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-xl font-bold text-slate-800 mb-2">访问受保护</h2>
              <p className="text-slate-500 mb-6">请输入密码查看 API 配置</p>

              <div className="space-y-3">
                <Input
                  type="password"
                  placeholder="输入访问密码"
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value)
                    setPasswordError(false)
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && handleVerifyPassword()}
                  className={`text-center text-lg ${passwordError ? 'border-red-300 focus:border-red-500' : ''}`}
                />
                {passwordError && (
                  <p className="text-red-500 text-sm flex items-center justify-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    密码错误
                  </p>
                )}
                <Button
                  onClick={handleVerifyPassword}
                  className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600"
                  disabled={!passwordInput}
                >
                  验证
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
      <header className="sticky top-0 z-50 w-full border-b border-pink-100 bg-white/95 backdrop-blur-sm">
        <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
            <span className="text-slate-600">返回</span>
          </Link>
          <span className="font-semibold text-slate-900">设置</span>
          <div className="w-16" />
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-8 space-y-6">
        {saveSuccess && (
          <div className="bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
              <Check className="w-4 h-4 text-emerald-600" />
            </div>
            <span className="text-emerald-700 font-medium">保存成功</span>
          </div>
        )}

        {/* 用户资料 */}
        <Card className="border-pink-100 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              个人资料
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {loadingProfile ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="nickname" className="text-sm font-medium">昵称</Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Input
                        id="nickname"
                        placeholder="给自己起个昵称"
                        value={nickname}
                        onChange={(e) => setNickname(e.target.value)}
                        maxLength={20}
                        className="border-pink-200 focus:border-pink-400"
                      />
                      {checkingNickname && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                          <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                        </div>
                      )}
                    </div>
                    <Button
                      size="sm"
                      onClick={handleSaveNickname}
                      disabled={savingProfile || !nickname.trim() || !!nicknameError || checkingNickname || nickname === nickname}
                      className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600"
                    >
                      {savingProfile ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Save className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                  {nicknameError ? (
                    <p className="text-xs text-red-500 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {nicknameError}
                    </p>
                  ) : (
                    <p className="text-xs text-slate-400">排行榜上显示的昵称，2-20个字符</p>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* AI 模型选择 */}
        <Card className="border-pink-100 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center">
                <Lock className="w-4 h-4 text-white" />
              </div>
              AI 模型配置
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {PROVIDERS.map((provider) => {
              const isActive = selectedProvider === provider.id
              const modelOptions = MODEL_OPTIONS[provider.id]

              return (
                <div
                  key={provider.id}
                  onClick={() => setSelectedProvider(provider.id)}
                  className={`border rounded-2xl p-4 cursor-pointer transition-all ${
                    isActive
                      ? 'border-pink-300 bg-pink-50/50'
                      : 'border-slate-200 hover:border-pink-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                        isActive
                          ? 'border-pink-500 bg-pink-500'
                          : 'border-slate-300'
                      }`}
                    >
                      {isActive && (
                        <div className="w-2 h-2 rounded-full bg-white" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-slate-800">{provider.name}</p>
                      <p className="text-xs text-slate-400">{provider.desc}</p>
                    </div>
                  </div>

                  {isActive && (
                    <div className="mt-4 pl-8 space-y-3">
                      <div className="space-y-2">
                        <Label htmlFor={`${provider.id}-key`} className="text-sm font-medium">API Key</Label>
                        <div className="relative">
                          <Input
                            id={`${provider.id}-key`}
                            type={showKeys[provider.id] ? 'text' : 'password'}
                            placeholder="输入 API Key"
                            value={config[provider.id]?.apiKey || ''}
                            onChange={(e) =>
                              setConfig({ [provider.id]: { ...config[provider.id], apiKey: e.target.value } })
                            }
                            onClick={(e) => e.stopPropagation()}
                            className="pr-10 border-pink-200 focus:border-pink-400"
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              toggleShowKey(provider.id)
                            }}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-pink-500 transition-colors"
                          >
                            {showKeys[provider.id] ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor={`${provider.id}-model`} className="text-sm font-medium">模型</Label>
                        <select
                          id={`${provider.id}-model`}
                          className="w-full h-10 px-3 border rounded-xl bg-white text-sm border-pink-200 focus:border-pink-400"
                          value={config[provider.id]?.model || modelOptions[0].value}
                          onChange={(e) =>
                            setConfig({ [provider.id]: { ...config[provider.id], model: e.target.value } })
                          }
                          onClick={(e) => e.stopPropagation()}
                        >
                          {modelOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </CardContent>
        </Card>

        {/* 保存按钮 */}
        <Button
          onClick={handleSave}
          className="w-full h-12 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 shadow-lg text-lg font-semibold"
        >
          <Check className="w-5 h-5 mr-2" />
          保存配置
        </Button>

        {/* 帮助说明 */}
        <Card className="bg-slate-50 border-slate-200">
          <CardContent className="p-4 text-sm text-slate-600">
            <p className="font-semibold text-slate-700 mb-2">如何获取 API Key？</p>
            <ul className="space-y-1">
              <li>
                <a href="https://www.minimaxi.com/" target="_blank" className="text-pink-500 hover:underline">
                  MiniMax
                </a>{' '}
                - 中国区推荐
              </li>
              <li>
                <a href="https://platform.deepseek.com/" target="_blank" className="text-pink-500 hover:underline">
                  DeepSeek
                </a>{' '}
                - 便宜好用
              </li>
              <li>
                <a href="https://build.nvidia.com/" target="_blank" className="text-pink-500 hover:underline">
                  NVIDIA
                </a>{' '}
                - 免费额度
              </li>
              <li>
                <a href="https://platform.openai.com/" target="_blank" className="text-pink-500 hover:underline">
                  OpenAI
                </a>{' '}
                - 国际用户
              </li>
            </ul>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
