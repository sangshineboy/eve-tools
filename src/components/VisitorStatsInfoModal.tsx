import { useEffect } from 'react'
import { BarChart3, Clock, ShieldCheck, Users, X } from 'lucide-react'

interface VisitorStatsInfoModalProps {
  open: boolean
  onClose: () => void
}

export function VisitorStatsInfoModal({
  open,
  onClose,
}: VisitorStatsInfoModalProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="visitor-stats-info-title"
        className="max-h-[88vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-sky-400/25 dark:bg-[#0d1526]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-500/12 text-sky-600 dark:bg-sky-500/18 dark:text-sky-400">
              <BarChart3 className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="visitor-stats-info-title"
                className="text-sm font-bold text-slate-900 dark:text-slate-100"
              >
                访问统计说明
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                指标口径与防刷新冷却规则
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="关闭访问统计说明"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-3 p-5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          <div className="rounded-xl border border-slate-200/85 bg-slate-50/90 p-3.5 dark:border-slate-800 dark:bg-[#090f1d]">
            <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100">
              <Clock className="h-3.5 w-3.5 text-sky-500" />
              <span>今日访问量 / 总访问量（PV）</span>
            </div>
            <p className="mt-1.5">
              按<strong className="font-semibold text-slate-800 dark:text-slate-200">北京时间（UTC+8）</strong>自然日切分统计。为避免频繁刷新导致数据失真，同一浏览器在 <strong className="font-mono-num font-semibold text-slate-800 dark:text-slate-200">30 分钟</strong>冷却期内重复刷新仅读取最新数据、不重复计次；超过 30 分钟或跨日后再次访问才计入新一次访问。
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/85 bg-slate-50/90 p-3.5 dark:border-slate-800 dark:bg-[#090f1d]">
            <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100">
              <Users className="h-3.5 w-3.5 text-emerald-500" />
              <span>总访问人数（UV）</span>
            </div>
            <p className="mt-1.5">
              按浏览器本地存储的匿名标记去重统计累计独立访客数：同一设备同一浏览器首次访问计为 1 人，后续重复访问不再增加人数（清除浏览器本地数据、使用无痕模式或更换设备/浏览器会重新计入）。
            </p>
          </div>

          <div className="rounded-xl border border-sky-500/20 bg-sky-500/[0.05] p-3.5 dark:border-sky-400/20 dark:bg-sky-500/10">
            <div className="flex items-center gap-1.5 font-semibold text-sky-800 dark:text-sky-200">
              <ShieldCheck className="h-3.5 w-3.5 text-sky-500 dark:text-sky-400" />
              <span>隐私与预览说明</span>
            </div>
            <p className="mt-1.5 text-slate-600 dark:text-slate-300">
              本站采用轻量计数服务，仅统计不关联个人身份的匿名聚合数值，不收集个人身份信息、不跨站追踪。后台标签页与本地离线预览模式下仅只读展示，不污染线上统计数据。详细说明见《使用本站前必读》「隐私权保护声明」。
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
