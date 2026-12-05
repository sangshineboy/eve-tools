import { useEffect, useState } from 'react'
import { Check, Clock, Copy, X } from 'lucide-react'

interface EveClockModalProps {
  open: boolean
  onClose: () => void
}

function getCountdownToUtcHour(now: Date, targetUtcHour: number): string {
  const target = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      targetUtcHour,
      0,
      0
    )
  )
  if (target.getTime() <= now.getTime()) {
    target.setUTCDate(target.getUTCDate() + 1)
  }
  const diffSec = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000))
  const h = String(Math.floor(diffSec / 3600)).padStart(2, '0')
  const m = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0')
  const s = String(diffSec % 60).padStart(2, '0')
  return `${h}:${m}:${s}`
}

export function EveClockModal({ open, onClose }: EveClockModalProps) {
  const [now, setNow] = useState(() => new Date())
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!open) return
    setNow(new Date())
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  const eveIso = `${now.toISOString().slice(0, 10)} ${now.toISOString().slice(11, 19)} EVE`
  const localTime = now.toLocaleString('zh-CN', {
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })

  // Tranquility DT: 11:00 UTC; Serenity (Beijing 11:00 CST) = 03:00 UTC
  const tqDowntime = getCountdownToUtcHour(now, 11)
  const cnDowntime = getCountdownToUtcHour(now, 3)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(eveIso)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // Ignore
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-sky-400/25 dark:bg-[#0d1526]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Clock className="h-4.5 w-4.5 text-sky-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              新伊甸时间与例行维护参考
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭时钟弹窗"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3.5 p-5">
          {/* Big EVE Time */}
          <div className="rounded-xl border border-sky-500/25 bg-sky-500/8 p-4 text-center">
            <div className="text-[11px] font-semibold tracking-wider text-sky-600 uppercase dark:text-sky-400">
              EVE 标准时间（UTC）
            </div>
            <div className="font-mono-num mt-1 text-3xl font-bold tracking-tight text-slate-900 dark:text-sky-200">
              {now.toISOString().slice(11, 19)}
            </div>
            <div className="font-mono-num mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {now.toISOString().slice(0, 10)} UTC
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-sky-500/30 bg-white/80 px-3 py-1 text-xs font-medium text-sky-700 hover:bg-white dark:bg-slate-900/70 dark:text-sky-300 dark:hover:bg-slate-900"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  已复制时间戳
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  复制 EVE 时间（集结/建筑定时器用）
                </>
              )}
            </button>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-[#090f1d]">
            <span className="text-slate-500 dark:text-slate-400">当前本地时间</span>
            <span className="font-mono-num font-semibold text-slate-800 dark:text-slate-200">
              {localTime}
            </span>
          </div>

          {/* Downtime countdowns */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090f1d]">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                欧服宁静维护 (11:00 UTC)
              </div>
              <div className="font-mono-num mt-1 text-lg font-bold text-sky-600 dark:text-sky-300">
                {tqDowntime}
              </div>
              <div className="text-[10px] text-slate-400">约北京时间 19:00</div>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090f1d]">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                国服晨曦维护 (11:00 CST)
              </div>
              <div className="font-mono-num mt-1 text-lg font-bold text-amber-600 dark:text-amber-300">
                {cnDowntime}
              </div>
              <div className="text-[10px] text-slate-400">对应 03:00 UTC</div>
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-slate-400 dark:text-slate-500">
            注：实际维护时间以官方公告为准，深渊/虫洞跑路前请预留充足时间防止停服卡死。
          </p>
        </div>
      </div>
    </div>
  )
}
