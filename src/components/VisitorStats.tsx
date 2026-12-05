import { useEffect, useState } from 'react'
import { CalendarDays, Eye } from 'lucide-react'

const VERCOUNT_API = 'https://events.vercount.one/api/v2/log'
const UV_COOKIE_PREFIX = 'vercount_uv_'

interface StatsData {
  todayPv: number
  totalPv: number
}

// Guard against React 19 StrictMode double-invoking effects in dev
let cachedStatsPromise: Promise<StatsData | null> | null = null

function isLocalPreviewHost(): boolean {
  if (typeof window === 'undefined') return false
  const { hostname, protocol } = window.location
  return (
    protocol === 'file:' ||
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '::1' ||
    hostname === '[::1]'
  )
}

function getBeijingDateKey(): string {
  const utc8 = new Date(Date.now() + 8 * 60 * 60 * 1000)
  return utc8.toISOString().slice(0, 10)
}

function checkAndMarkNewUv(): boolean {
  try {
    const hostKey = `${UV_COOKIE_PREFIX}${(window.location.host || 'unknown').replace(/[^a-zA-Z0-9_-]/g, '_')}`
    const existing = document.cookie
      .split('; ')
      .find((entry) => entry.startsWith(`${hostKey}=`))
    if (existing && existing.slice(hostKey.length + 1) === '1') {
      return false
    }
    document.cookie = `${hostKey}=1; path=/; max-age=31536000; samesite=lax`
    return true
  } catch {
    return false
  }
}

async function fetchVisitorStats(): Promise<StatsData | null> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 5000)
  try {
    const dailyUrl = `${window.location.origin}/daily/${getBeijingDateKey()}`
    const res = await fetch(VERCOUNT_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        url: dailyUrl,
        isNewUv: checkAndMarkNewUv(),
      }),
      signal: controller.signal,
    })
    if (!res.ok) return null
    const json = (await res.json()) as {
      status?: string
      data?: { site_pv?: number; page_pv?: number }
      site_pv?: number
      page_pv?: number
    }
    const payload = json?.data ?? json
    const totalPv = Number(payload?.site_pv ?? 0)
    const todayPv = Number(payload?.page_pv ?? 0)
    if (!Number.isFinite(totalPv) || !Number.isFinite(todayPv)) return null
    return { todayPv, totalPv }
  } catch {
    return null
  } finally {
    window.clearTimeout(timer)
  }
}

export function VisitorStats() {
  const isLocal = isLocalPreviewHost()
  const [stats, setStats] = useState<StatsData | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (isLocal) return
    let active = true
    if (!cachedStatsPromise) {
      cachedStatsPromise = fetchVisitorStats()
    }
    cachedStatsPromise.then((data) => {
      if (!active) return
      if (data) {
        setStats(data)
      } else {
        setFailed(true)
      }
    })
    return () => {
      active = false
    }
  }, [isLocal])

  if (failed) return null

  if (isLocal) {
    return (
      <div
        aria-label="站点访问统计（本地预览）"
        className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 dark:text-slate-500"
      >
        <Eye className="h-3.5 w-3.5 shrink-0 text-sky-500/75 dark:text-sky-400/75" />
        <span>本地预览 · 部署至线上域名后自动统计今日与总访问量</span>
      </div>
    )
  }

  return (
    <div
      aria-label="站点访问统计"
      className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400 dark:text-slate-500"
    >
      <span className="inline-flex items-center gap-1">
        <CalendarDays className="h-3.5 w-3.5 shrink-0 text-sky-500/80 dark:text-sky-400/80" />
        <span>今日访问</span>
        <strong className="font-mono-num mx-0.5 font-semibold text-slate-600 dark:text-slate-300">
          {stats ? stats.todayPv.toLocaleString('zh-CN') : '...'}
        </strong>
        <span>次</span>
      </span>

      <span className="text-slate-300 dark:text-slate-700">·</span>

      <span className="inline-flex items-center gap-1">
        <Eye className="h-3.5 w-3.5 shrink-0 text-cyan-500/80 dark:text-cyan-400/80" />
        <span>总访问量</span>
        <strong className="font-mono-num mx-0.5 font-semibold text-slate-600 dark:text-slate-300">
          {stats ? stats.totalPv.toLocaleString('zh-CN') : '...'}
        </strong>
        <span>次</span>
      </span>
    </div>
  )
}
