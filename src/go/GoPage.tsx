import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  Archive,
  ArrowLeft,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Flag,
  Lock,
  Moon,
  ShieldAlert,
  Sparkles,
  Sun,
} from 'lucide-react'
import { FeedbackModal } from '../components/FeedbackModal'
import { ToolIcon } from '../components/ToolIcon'
import { BRAND_NAME, SITE_NAME } from '../config/siteCompliance'
import { CATEGORY_MAP } from '../data/categories'
import { DEFAULT_EVE_TOOLS } from '../data/tools'
import { useSiteHealth } from '../hooks/useSiteHealth'
import type { EveTool, ThemeMode } from '../types/tool'
import {
  buildSnapshotHref,
  buildWaybackUrl,
  DEFAULT_VERIFIED_AT,
  isSafeHttpUrl,
  readSkipOutbound,
  subscribeSkipOutbound,
  writeSkipOutbound,
} from '../utils/outbound'
import {
  applyThemeToDocument,
  readSyncedTheme,
  subscribeThemeSync,
  writeSyncedTheme,
} from '../utils/theme'

const CUSTOM_TOOLS_STORAGE_KEY = 'eve-tools:custom-tools:v1'

const SERVER_BADGE: Record<
  EveTool['server'],
  { label: string; className: string }
> = {
  cn: {
    label: '国服',
    className:
      'border-amber-500/30 bg-amber-500/12 text-amber-700 dark:text-amber-300',
  },
  tq: {
    label: '欧服',
    className:
      'border-sky-500/30 bg-sky-500/12 text-sky-700 dark:text-sky-300',
  },
  all: {
    label: '全服通用',
    className:
      'border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
  },
}

function readLocalCustomTools(): EveTool[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(CUSTOM_TOOLS_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as EveTool[]) : []
  } catch {
    return []
  }
}

function parseQuery(): { id: string; subIndex?: number } {
  if (typeof window === 'undefined') return { id: '' }
  const params = new URLSearchParams(window.location.search)
  const id = (params.get('id') || '').trim()
  const subRaw = params.get('sub')
  if (subRaw !== null && /^\d+$/.test(subRaw.trim())) {
    return { id, subIndex: Number.parseInt(subRaw.trim(), 10) }
  }
  return { id }
}

function formatCustomDate(timestamp?: number): string {
  if (!timestamp) return DEFAULT_VERIFIED_AT
  try {
    const d = new Date(timestamp)
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  } catch {
    return DEFAULT_VERIFIED_AT
  }
}

export function GoPage() {
  const [theme, setTheme] = useState<ThemeMode>(() => readSyncedTheme())
  const [skipOutbound, setSkipOutbound] = useState<boolean>(() =>
    readSkipOutbound()
  )
  const [copiedUrl, setCopiedUrl] = useState(false)
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const { healthMap } = useSiteHealth('../site-health.json')

  useEffect(() => {
    applyThemeToDocument(theme)
    writeSyncedTheme(theme)
  }, [theme])

  useEffect(() => {
    return subscribeThemeSync((next) => {
      setTheme((prev) => (prev === next ? prev : next))
    })
  }, [])

  useEffect(() => {
    return subscribeSkipOutbound((next) => {
      setSkipOutbound((prev) => (prev === next ? prev : next))
    })
  }, [])

  const { id, subIndex } = useMemo(() => parseQuery(), [])

  const tool = useMemo<EveTool | null>(() => {
    if (!id) return null
    const builtIn = DEFAULT_EVE_TOOLS.find((item) => item.id === id)
    if (builtIn) return builtIn
    const custom = readLocalCustomTools().find((item) => item.id === id)
    return custom ?? null
  }, [id])

  const activeSubLink = useMemo(() => {
    if (!tool || typeof subIndex !== 'number') return null
    return tool.backupUrls?.[subIndex] ?? null
  }, [tool, subIndex])

  const targetUrl = activeSubLink ? activeSubLink.url : tool?.url ?? ''
  const validTargetUrl = isSafeHttpUrl(targetUrl) ? targetUrl : ''

  const parsedTarget = useMemo(() => {
    if (!validTargetUrl) return null
    try {
      const url = new URL(validTargetUrl)
      return {
        hostname: url.hostname,
        isHttps: url.protocol === 'https:',
      }
    } catch {
      return null
    }
  }, [validTargetUrl])

  useEffect(() => {
    if (tool) {
      document.title = `前往 ${tool.name} · ${SITE_NAME}`
    } else {
      document.title = `未找到目标站点 · ${SITE_NAME}`
    }
  }, [tool])

  const handleToggleSkip = (checked: boolean) => {
    setSkipOutbound(checked)
    writeSkipOutbound(checked)
  }

  const handleGoBack = () => {
    try {
      if (
        document.referrer &&
        new URL(document.referrer).origin === window.location.origin &&
        window.history.length > 1
      ) {
        window.history.back()
        return
      }
    } catch {
      // Fallback to relative homepage link
    }
    window.location.href = '../'
  }

  const handleCopyUrl = async () => {
    if (!validTargetUrl) return
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(validTargetUrl)
      } else {
        const textarea = document.createElement('textarea')
        textarea.value = validTargetUrl
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
      }
      setCopiedUrl(true)
      window.setTimeout(() => setCopiedUrl(false), 2000)
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  }

  const verifiedAt = tool
    ? tool.verifiedAt ??
      (tool.isCustom ? formatCustomDate(tool.createdAt) : DEFAULT_VERIFIED_AT)
    : DEFAULT_VERIFIED_AT

  const category = tool ? CATEGORY_MAP[tool.category] : null
  const serverBadge = tool ? SERVER_BADGE[tool.server] : null
  const health = tool ? healthMap[tool.id] : undefined
  const hasExtraNotes = Boolean(
    tool && ((tool.detail && tool.detail !== tool.description) || tool.tips || tool.serverNote)
  )

  return (
    <div className="flex min-h-screen flex-col text-slate-900 dark:text-slate-100">
      {/* Minimal Header */}
      <header className="border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/90 dark:bg-[#090f1d]/85">
        <div className="mx-auto flex h-13 max-w-2xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <a
              href="../"
              className="flex items-center gap-2 text-sm font-bold text-slate-900 transition hover:text-sky-600 dark:text-slate-100 dark:hover:text-sky-400"
            >
              <img
                src="../favicon.svg"
                alt=""
                className="h-5.5 w-5.5 shrink-0 rounded-md"
              />
              <span className="truncate">{SITE_NAME}</span>
            </a>
            <span
              aria-hidden="true"
              className="h-3.5 w-px shrink-0 bg-slate-300 dark:bg-slate-700"
            />
            <span className="truncate text-xs text-slate-500 dark:text-slate-400">
              外链安全提示
            </span>
          </div>

          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            aria-label={theme === 'dark' ? '切换为亮色模式' : '切换为暗色模式'}
            title={theme === 'dark' ? '切换为亮色模式' : '切换为暗色模式'}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-sky-400 hover:text-sky-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:text-sky-300"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
      </header>

      {/* Main Centered Container */}
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 py-6 sm:px-6 sm:py-10">
        {!tool || !validTargetUrl || !parsedTarget ? (
          <section className="rounded-2xl border border-slate-200 bg-white/95 p-6 text-center shadow-sm sm:p-9 dark:border-slate-800 dark:bg-[#0e1728]/95">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/12 text-amber-600 dark:bg-amber-500/18 dark:text-amber-400">
              <AlertTriangle className="h-5.5 w-5.5" />
            </div>
            <h1 className="mt-4 text-base font-bold text-slate-900 sm:text-lg dark:text-slate-100">
              未找到对应的工具链接
            </h1>
            <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              请从 {SITE_NAME} 首页点击工具卡片进入，或检查该工具是否已下架。为防恶意跳转，本页面仅支持站内已收录或本机保存的合法链接。
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <a
                href="../"
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-sky-500 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>返回 {BRAND_NAME}</span>
              </a>
              <button
                type="button"
                onClick={() => setFeedbackOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-700 transition hover:border-sky-400 hover:text-sky-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
              >
                <Flag className="h-3.5 w-3.5" />
                <span>反馈失效链接</span>
              </button>
            </div>
          </section>
        ) : (
          <section className="overflow-hidden rounded-2xl border border-slate-200/95 bg-white/95 shadow-sm dark:border-slate-800 dark:bg-[#0e1728]/95">
            {/* Concise Baidu-Baike-style Top Notice */}
            <div className="border-b border-slate-200/85 bg-slate-50/90 px-4 py-3 text-xs leading-relaxed text-slate-600 sm:px-6 dark:border-slate-800 dark:bg-[#0a1120] dark:text-slate-300">
              <p>
                您即将离开 {SITE_NAME} 访问外部网站（最近核验{' '}
                <span className="font-mono-num font-medium text-slate-700 dark:text-slate-200">
                  {verifiedAt}
                </span>
                ）。原网址可能无法打开或内容已变更，您可以
                <a
                  href={validTargetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mx-1 font-semibold text-sky-600 underline decoration-sky-400/60 underline-offset-2 hover:text-sky-700 dark:text-sky-400 dark:hover:text-sky-300"
                >
                  继续访问
                </a>
                或
                <button
                  type="button"
                  onClick={handleGoBack}
                  className="mx-1 font-semibold text-sky-600 underline decoration-sky-400/60 underline-offset-2 hover:text-sky-700 dark:text-sky-400 dark:hover:text-sky-300"
                >
                  返回工具箱
                </button>
                。
              </p>
            </div>

            {/* Card Body */}
            <div className="p-5 sm:p-6">
              {/* Site Identity */}
              <div className="flex items-start gap-3.5">
                <ToolIcon tool={tool} size="xl" assetBasePrefix=".." />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-lg font-bold text-slate-900 sm:text-xl dark:text-slate-100">
                      {tool.name}
                    </h1>
                    {serverBadge && (
                      <span
                        className={`inline-flex shrink-0 items-center rounded-md border px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${serverBadge.className}`}
                      >
                        {serverBadge.label}
                      </span>
                    )}
                    {category && (
                      <span className="inline-flex shrink-0 items-center rounded-md border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {category.shortName}
                      </span>
                    )}
                    {health?.chinaDirect === 'direct' && (
                      <span className="inline-flex shrink-0 items-center rounded-md border border-teal-500/30 bg-teal-500/12 px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-teal-700 dark:text-teal-300">
                        国内直连
                      </span>
                    )}
                    {health?.chinaDirect === 'slow' && (
                      <span className="inline-flex shrink-0 items-center rounded-md border border-amber-500/30 bg-amber-500/12 px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-amber-700 dark:text-amber-300">
                        直连较慢
                      </span>
                    )}
                    {health?.chinaDirect === 'proxy' && (
                      <span className="inline-flex shrink-0 items-center rounded-md border border-orange-500/30 bg-orange-500/12 px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-orange-700 dark:text-orange-300">
                        访问受限
                      </span>
                    )}
                    {health?.available === 'down' && (
                      <span className="inline-flex shrink-0 items-center rounded-md border border-rose-500/35 bg-rose-500/12 px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-rose-700 dark:text-rose-300">
                        暂不可用
                      </span>
                    )}
                  </div>

                  {activeSubLink && (
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-sky-700 dark:text-sky-300">
                      <span className="font-medium">
                        子入口：{activeSubLink.label}
                      </span>
                      <a
                        href={buildSnapshotHref(tool.id, undefined, './')}
                        className="underline underline-offset-2 hover:text-sky-900 dark:hover:text-sky-100"
                      >
                        切回主站
                      </a>
                    </div>
                  )}

                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {tool.description}
                  </p>
                </div>
              </div>

              {/* Risk Warning if present */}
              {tool.riskWarning && (
                <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/8 px-3.5 py-2.5 text-xs leading-relaxed text-rose-800 dark:border-rose-400/25 dark:bg-rose-500/12 dark:text-rose-200">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                  <span>{tool.riskWarning}</span>
                </div>
              )}

              {/* Target Domain & URL Box */}
              <div className="mt-5 rounded-xl border border-slate-200/90 bg-slate-50/90 px-3.5 py-3 dark:border-slate-800 dark:bg-[#090f1d]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    {parsedTarget.isHttps ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[11px] font-semibold whitespace-nowrap text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                        <Lock className="h-3 w-3 shrink-0" />
                        HTTPS
                      </span>
                    ) : (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-amber-500/35 bg-amber-500/12 px-1.5 py-0.5 text-[11px] font-semibold whitespace-nowrap text-amber-800 dark:border-amber-400/35 dark:bg-amber-500/18 dark:text-amber-300">
                        <ShieldAlert className="h-3 w-3 shrink-0" />
                        HTTP
                      </span>
                    )}
                    <span className="font-mono-num break-all text-sm font-bold text-sky-700 sm:text-[15px] dark:text-sky-300">
                      {parsedTarget.hostname}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11.5px] font-medium whitespace-nowrap text-slate-600 transition hover:border-sky-400 hover:text-sky-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-sky-300"
                  >
                    {copiedUrl ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                        已复制
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        复制网址
                      </>
                    )}
                  </button>
                </div>

                <p className="mt-1.5 font-mono-num break-all text-[11.5px] leading-relaxed text-slate-500 select-all dark:text-slate-400">
                  {validTargetUrl}
                </p>

                {/* Inline sub-link switcher if any */}
                {tool.backupUrls && tool.backupUrls.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-slate-200/80 pt-2.5 dark:border-slate-800">
                    <span className="text-[11px] text-slate-400 dark:text-slate-500">
                      切换入口：
                    </span>
                    <a
                      href={buildSnapshotHref(tool.id, undefined, './')}
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${
                        !activeSubLink
                          ? 'border-sky-500/45 bg-sky-500/12 text-sky-700 dark:text-sky-300'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-sky-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      主站
                    </a>
                    {tool.backupUrls.map((sub, idx) => (
                      <a
                        key={sub.url}
                        href={buildSnapshotHref(tool.id, idx, './')}
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${
                          subIndex === idx
                            ? 'border-sky-500/45 bg-sky-500/12 text-sky-700 dark:text-sky-300'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-sky-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {sub.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              {/* Primary Buttons */}
              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                <a
                  href={validTargetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-sky-500/20 transition hover:bg-sky-500 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                >
                  <span>继续访问原站</span>
                  <ExternalLink className="h-4 w-4" />
                </a>

                <button
                  type="button"
                  onClick={handleGoBack}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:border-sky-400 hover:text-sky-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:text-sky-300"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>返回工具箱</span>
                </button>
              </div>

              {/* Secondary Links: Wayback Archive & Report Broken */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                <a
                  href={buildWaybackUrl(validTargetUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="当原站无法打开时，可在 Internet Archive 查看该网址的历史网页存档"
                  className="inline-flex items-center gap-1.5 font-medium text-amber-700 hover:underline dark:text-amber-300"
                >
                  <Archive className="h-3.5 w-3.5 shrink-0" />
                  <span>打不开？查看 Wayback 历史网页快照</span>
                  <ExternalLink className="h-3 w-3 opacity-70" />
                </a>

                <button
                  type="button"
                  onClick={() => setFeedbackOpen(true)}
                  className="inline-flex items-center gap-1 font-medium text-rose-600 hover:underline dark:text-rose-400"
                >
                  <Flag className="h-3 w-3 shrink-0" />
                  <span>反馈失效或异常</span>
                </button>
              </div>

              {/* Optional Collapsible Extra Info (hidden by default to keep 1-screen clean) */}
              {hasExtraNotes && (
                <details className="group mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300">
                  <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-slate-700 select-none dark:text-slate-200">
                    <span>展开更多站点说明与使用提示</span>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400 transition group-open:rotate-180" />
                  </summary>
                  <div className="mt-2.5 space-y-2 border-t border-slate-200/80 pt-2.5 leading-relaxed dark:border-slate-800">
                    {tool.detail && tool.detail !== tool.description && (
                      <p>{tool.detail}</p>
                    )}
                    {tool.serverNote && (
                      <p className="text-slate-500 dark:text-slate-400">
                        <strong className="text-slate-700 dark:text-slate-200">
                          区服说明：
                        </strong>
                        {tool.serverNote}
                      </p>
                    )}
                    {tool.tips && (
                      <p className="flex items-start gap-1.5 text-amber-800 dark:text-amber-200">
                        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                        <span>{tool.tips}</span>
                      </p>
                    )}
                  </div>
                </details>
              )}

              {/* Direct-jump preference */}
              <div className="mt-4 flex flex-col gap-1 border-t border-slate-200/80 pt-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600 select-none dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={skipOutbound}
                    onChange={(e) => handleToggleSkip(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  <span>下次直接跳转，不再经过此安全提示页</span>
                </label>
                <span className="pl-6 text-[11px] text-slate-400 sm:pl-0 dark:text-slate-500">
                  可在工具详情页随时恢复
                </span>
              </div>
            </div>
          </section>
        )}
      </main>

      <FeedbackModal
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
      />
    </div>
  )
}
