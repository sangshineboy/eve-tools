import { Activity, Clock, Globe, ShieldAlert, Wifi } from 'lucide-react'
import type { SiteHealthSummary } from '../hooks/useSiteHealth'
import type { QuickFilterMode } from '../types/tool'

interface SiteHealthBarProps {
  summary: SiteHealthSummary
  quickFilter: QuickFilterMode
  onQuickFilterChange: (mode: QuickFilterMode) => void
}

const SOURCE_LABEL: Record<SiteHealthSummary['source'], string> = {
  baseline: '基线参考',
  'cn-server': '国内实测',
  global: '全球实测',
  merged: '双端实测',
}

export function SiteHealthBar({
  summary,
  quickFilter,
  onQuickFilterChange,
}: SiteHealthBarProps) {
  const toggleFilter = (mode: QuickFilterMode) => {
    onQuickFilterChange(quickFilter === mode ? 'all' : mode)
  }

  return (
    <section
      aria-label="网站可用性与国内可访问统计"
      className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-xl border border-slate-200/85 bg-white/85 px-3.5 py-2.5 text-xs backdrop-blur-sm dark:border-slate-800/90 dark:bg-[#0e1728]/85"
    >
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        <span className="inline-flex shrink-0 items-center gap-1 text-[11.5px] font-semibold whitespace-nowrap text-slate-600 dark:text-slate-300">
          <Activity className="h-3.5 w-3.5 text-sky-500 dark:text-sky-400" />
          收录状态：
        </span>

        {/* 网站可用性统计 */}
        <button
          type="button"
          onClick={() => toggleFilter('available')}
          title="点击筛选正常可用的站点"
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2 py-1 text-[11.5px] font-medium whitespace-nowrap transition ${
            quickFilter === 'available'
              ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-700 dark:border-emerald-400/45 dark:text-emerald-300'
              : 'border-slate-200/90 bg-slate-50/90 text-slate-700 hover:border-emerald-400/60 hover:text-emerald-700 dark:border-slate-700/80 dark:bg-slate-900/75 dark:text-slate-200 dark:hover:text-emerald-300'
          }`}
        >
          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
          <span>
            可用{' '}
            <strong className="font-mono-num text-emerald-700 dark:text-emerald-300">
              {summary.availableCount}
            </strong>
            /{summary.total}
            <span className="font-mono-num ml-1 text-[11px] text-slate-500 dark:text-slate-400">
              ({summary.availabilityRate}%)
            </span>
          </span>
          {summary.unavailableCount > 0 && (
            <span className="font-mono-num rounded bg-rose-500/15 px-1 text-[10.5px] text-rose-600 dark:text-rose-300">
              异常 {summary.unavailableCount}
            </span>
          )}
        </button>

        {/* 国内可直连统计（含直连较慢） */}
        <button
          type="button"
          onClick={() => toggleFilter('direct')}
          title="点击筛选国内可直接访问的站点（含直连较慢）"
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2 py-1 text-[11.5px] font-medium whitespace-nowrap transition ${
            quickFilter === 'direct'
              ? 'border-teal-500/45 bg-teal-500/15 text-teal-700 dark:border-teal-400/45 dark:text-teal-300'
              : 'border-slate-200/90 bg-slate-50/90 text-slate-700 hover:border-teal-400/60 hover:text-teal-700 dark:border-slate-700/80 dark:bg-slate-900/75 dark:text-slate-200 dark:hover:text-teal-300'
          }`}
        >
          <Wifi className="h-3 w-3 shrink-0 text-teal-600 dark:text-teal-400" />
          <span>
            国内可直连{' '}
            <strong className="font-mono-num text-teal-700 dark:text-teal-300">
              {summary.directCount}
            </strong>
            /{summary.total}
            <span className="font-mono-num ml-1 text-[11px] text-slate-500 dark:text-slate-400">
              ({summary.directRate}%)
            </span>
          </span>
        </button>

        {/* 直连较慢统计 */}
        {summary.slowCount > 0 && (
          <button
            type="button"
            onClick={() => toggleFilter('slow')}
            title="点击筛选国内可直连但响应较慢的站点"
            className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1 text-[11.5px] font-medium whitespace-nowrap transition ${
              quickFilter === 'slow'
                ? 'border-amber-500/45 bg-amber-500/15 text-amber-700 dark:border-amber-400/45 dark:text-amber-300'
                : 'border-slate-200/90 bg-slate-50/90 text-slate-600 hover:border-amber-400/60 hover:text-amber-700 dark:border-slate-700/80 dark:bg-slate-900/75 dark:text-slate-300 dark:hover:text-amber-300'
            }`}
          >
            <Clock className="h-3 w-3 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>
              直连较慢{' '}
              <strong className="font-mono-num text-amber-700 dark:text-amber-300">
                {summary.slowCount}
              </strong>
            </span>
          </button>
        )}

        {/* 访问受限统计 */}
        <button
          type="button"
          onClick={() => toggleFilter('proxy')}
          title="点击筛选国内直连受限或可能无法打开的站点"
          className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1 text-[11.5px] font-medium whitespace-nowrap transition ${
            quickFilter === 'proxy'
              ? 'border-orange-500/45 bg-orange-500/15 text-orange-700 dark:border-orange-400/45 dark:text-orange-300'
              : 'border-slate-200/90 bg-slate-50/90 text-slate-600 hover:border-orange-400/60 hover:text-orange-700 dark:border-slate-700/80 dark:bg-slate-900/75 dark:text-slate-300 dark:hover:text-orange-300'
          }`}
        >
          <Globe className="h-3 w-3 shrink-0 text-orange-600 dark:text-orange-400" />
          <span>
            访问受限{' '}
            <strong className="font-mono-num text-orange-700 dark:text-orange-300">
              {summary.proxyCount}
            </strong>
          </span>
        </button>
      </div>

      {/* Right: Check Date & Source */}
      <div className="flex items-center gap-1.5 text-[11px] text-slate-400 dark:text-slate-500">
        {summary.unavailableCount > 0 && (
          <ShieldAlert className="h-3.5 w-3.5 text-rose-500" />
        )}
        <span className="whitespace-nowrap">
          更新：<span className="font-mono-num">{summary.generatedAt}</span>
        </span>
        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10.5px] whitespace-nowrap text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          {SOURCE_LABEL[summary.source]}
        </span>
      </div>
    </section>
  )
}
