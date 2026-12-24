import {
  Bookmark,
  ChevronDown,
  Clock,
  ExternalLink,
  LayoutGrid,
  ListFilter,
  Rows3,
  Trash2,
} from 'lucide-react'
import { useId, useLayoutEffect, useRef, useState, type Ref } from 'react'
import type {
  EveTool,
  QuickFilterMode,
  RecentVisit,
  ViewDensity,
} from '../types/tool'
import { formatRelativeTime } from '../utils/iconMap'
import { resolveOutboundLink } from '../utils/outbound'
import { ToolIcon } from './ToolIcon'

interface QuickAccessBarProps {
  filterBarRef: Ref<HTMLDivElement>
  totalVisible: number
  totalTools: number
  quickFilter: QuickFilterMode
  onQuickFilterChange: (mode: QuickFilterMode) => void
  density: ViewDensity
  onToggleDensity: () => void
  skipOutboundConfirm: boolean
  favoriteTools: EveTool[]
  recentTools: (RecentVisit & { tool: EveTool })[]
  showQuickShelves: boolean
  onVisit: (toolId: string) => void
  onClearRecents: () => void
  onOpenFavoritesView: () => void
}

const QUICK_FILTERS: { id: QuickFilterMode; label: string }[] = [
  { id: 'all', label: '全部形态' },
  { id: 'featured', label: '高频精选' },
  { id: 'direct', label: '国内直连' },
  { id: 'zh', label: '中文界面' },
  { id: 'desktop', label: '桌面客户端' },
  { id: 'opensource', label: '开源项目' },
]

export function QuickAccessBar({
  filterBarRef,
  totalVisible,
  totalTools,
  quickFilter,
  onQuickFilterChange,
  density,
  onToggleDensity,
  skipOutboundConfirm,
  favoriteTools,
  recentTools,
  showQuickShelves,
  onVisit,
  onClearRecents,
  onOpenFavoritesView,
}: QuickAccessBarProps) {
  const [filtersExpanded, setFiltersExpanded] = useState(true)
  const [filtersWrap, setFiltersWrap] = useState(false)
  const [favoritesExpanded, setFavoritesExpanded] = useState(true)
  const [recentsExpanded, setRecentsExpanded] = useState(true)
  const filterLayout = useRef<HTMLDivElement>(null)
  const filtersId = useId()
  const favoritesId = useId()
  const recentsId = useId()
  const showFilters = !filtersWrap || filtersExpanded

  useLayoutEffect(() => {
    const layout = filterLayout.current
    if (!layout) return

    const controls = [...layout.querySelectorAll<HTMLElement>('[data-filter-control]')]
    const measure = () => {
      const widths = controls.map((control) => control.getBoundingClientRect().width).filter(Boolean)
      const gap = Number.parseFloat(window.getComputedStyle(layout).columnGap)
      const requiredWidth = widths.reduce((total, width) => total + width, 0) + gap * (widths.length - 1)
      const wraps = requiredWidth > layout.getBoundingClientRect().width
      setFiltersWrap(wraps)
      if (!wraps) setFiltersExpanded(true)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(layout)
    controls.forEach((control) => observer.observe(control))
    measure()
    return () => observer.disconnect()
  }, [])

  return (
    <>
      {/* Compact Filter & View Toolbar */}
      <div
        ref={filterBarRef}
        role="group"
        aria-label="工具筛选"
        tabIndex={-1}
        className="sticky top-[var(--tool-header-height)] z-20 min-h-12 rounded-xl border border-slate-200/90 bg-white px-4 py-3 shadow-xs dark:border-sky-400/15 dark:bg-[#0e1728]"
      >
        <div ref={filterLayout} className={`flex flex-wrap items-center gap-x-1.5 gap-y-2 ${filtersWrap ? 'pr-7' : ''}`}>
          <span data-filter-control className="inline-flex shrink-0 items-center gap-1 pr-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            <ListFilter className="h-3.5 w-3.5 text-sky-500 dark:text-sky-400" />
            筛选：
          </span>
          {filtersWrap && <button
            type="button"
            aria-expanded={filtersExpanded}
            aria-controls={filtersId}
            aria-label={filtersExpanded ? '折叠筛选' : '展开筛选'}
            title={filtersExpanded ? '折叠筛选' : '展开筛选'}
            onClick={() => setFiltersExpanded((expanded) => !expanded)}
            className="absolute top-1 right-1.5 inline-flex size-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-sky-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-sky-300"
          >
            <ChevronDown aria-hidden="true" className={`size-4 ${filtersExpanded ? 'rotate-180' : ''}`} />
          </button>}

          <div id={filtersId} inert={!showFilters} className={showFilters ? 'contents' : 'invisible absolute inset-0 flex items-start gap-1.5 overflow-hidden'}>
            {QUICK_FILTERS.map((f) => {
              const active = quickFilter === f.id
              return (
                <button
                  key={f.id}
                  data-filter-control
                  type="button"
                  onClick={() => onQuickFilterChange(f.id)}
                  className={`shrink-0 rounded-lg px-2 py-1 text-xs font-medium whitespace-nowrap transition sm:px-2.5 ${
                    active
                      ? 'bg-sky-500/16 text-sky-700 ring-1 ring-sky-500/35 dark:bg-sky-500/20 dark:text-sky-300 dark:ring-sky-400/35'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/80 dark:hover:text-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              )
            })}
          </div>

          <span data-filter-control className="ml-auto shrink-0 pl-2 text-xs whitespace-nowrap text-slate-500 dark:text-slate-400">
            显示{' '}
            <strong className="font-mono-num text-slate-800 dark:text-sky-300">
              {totalVisible}
            </strong>{' '}
            / <span className="font-mono-num">{totalTools}</span> 个工具
          </span>

          <button
            data-filter-control
            type="button"
            inert={!showFilters}
            onClick={onToggleDensity}
            title={density === 'comfortable' ? '切换到紧凑高密度视图' : '切换到标准卡片视图'}
            className={`hidden shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-slate-600 transition hover:border-sky-400/50 hover:text-sky-600 xl:inline-flex dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:text-sky-300 ${showFilters ? '' : 'invisible absolute top-0 left-0'}`}
          >
            {density === 'comfortable' ? (
              <>
                <Rows3 className="h-3.5 w-3.5" />
                <span>紧凑视图</span>
              </>
            ) : (
              <>
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>标准卡片</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Pinned Favorites & Recents Shelf (Runoob-inspired quick launch) */}
      {showQuickShelves && (favoriteTools.length > 0 || recentTools.length > 0) && (
        <div className="grid items-start gap-3 xl:grid-cols-2">
          {favoriteTools.length > 0 && (
            <section className="rounded-xl border border-amber-500/20 bg-white/85 p-3.5 backdrop-blur-sm dark:border-amber-400/18 dark:bg-[#0e1728]/85">
              <div className="flex flex-wrap items-center justify-between gap-x-2">
                <button
                  type="button"
                  aria-expanded={favoritesExpanded}
                  aria-controls={favoritesId}
                  onClick={() => setFavoritesExpanded((expanded) => !expanded)}
                  className="flex min-h-8 flex-1 items-center gap-1.5 rounded text-left text-xs font-semibold text-slate-800 hover:text-amber-700 dark:text-slate-200 dark:hover:text-amber-300"
                >
                  <Bookmark aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <span>我的常用收藏</span>
                  <span className="font-mono-num rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-600 dark:text-amber-300">
                    {favoriteTools.length}
                  </span>
                  <ChevronDown aria-hidden="true" className={`h-3.5 w-3.5 shrink-0 ${favoritesExpanded ? '' : '-rotate-90'}`} />
                </button>
                <button
                  type="button"
                  onClick={onOpenFavoritesView}
                  className="text-[11px] text-slate-400 hover:text-sky-500 dark:hover:text-sky-300"
                >
                  全部收藏 →
                </button>
              </div>
              <div id={favoritesId} className={favoritesExpanded ? 'mt-2.5 grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap' : 'hidden'}>
                {favoritesExpanded && favoriteTools.slice(0, 10).map((tool) => {
                  const linkProps = resolveOutboundLink(tool, skipOutboundConfirm)
                  return (
                  <a
                    key={tool.id}
                    {...linkProps}
                    onClick={() => onVisit(tool.id)}
                    className="group flex min-w-0 items-center gap-1.5 rounded-lg border border-slate-200/90 bg-slate-50/90 px-2 py-1.5 text-xs text-slate-700 transition hover:border-amber-400/60 hover:bg-amber-500/10 hover:text-slate-950 sm:inline-flex sm:px-2.5 sm:py-1 dark:border-slate-700/80 dark:bg-slate-900/75 dark:text-slate-200 dark:hover:border-amber-400/45 dark:hover:text-amber-200"
                  >
                    <ToolIcon tool={tool} size="xs" />
                    <span className="min-w-0 flex-1 truncate sm:max-w-[140px] sm:flex-none">
                      {tool.name}
                    </span>
                    <ExternalLink className="hidden h-3 w-3 shrink-0 opacity-0 transition group-hover:opacity-70 sm:block" />
                  </a>
                  )
                })}
              </div>
            </section>
          )}

          {recentTools.length > 0 && (
            <section className="rounded-xl border border-cyan-500/20 bg-white/85 p-3.5 backdrop-blur-sm dark:border-cyan-400/18 dark:bg-[#0e1728]/85">
              <div className="flex flex-wrap items-center justify-between gap-x-2">
                <button
                  type="button"
                  aria-expanded={recentsExpanded}
                  aria-controls={recentsId}
                  onClick={() => setRecentsExpanded((expanded) => !expanded)}
                  className="flex min-h-8 flex-1 items-center gap-1.5 rounded text-left text-xs font-semibold text-slate-800 hover:text-cyan-700 dark:text-slate-200 dark:hover:text-cyan-300"
                >
                  <Clock aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                  <span>最近访问记录</span>
                  <ChevronDown aria-hidden="true" className={`h-3.5 w-3.5 shrink-0 ${recentsExpanded ? '' : '-rotate-90'}`} />
                </button>
                <button
                  type="button"
                  onClick={onClearRecents}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-500 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-3 w-3" />
                  清空
                </button>
              </div>
              <div id={recentsId} className={recentsExpanded ? 'mt-2.5 grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap' : 'hidden'}>
                {recentsExpanded && recentTools.slice(0, 8).map(({ tool, visitedAt }) => {
                  const linkProps = resolveOutboundLink(tool, skipOutboundConfirm)
                  return (
                  <a
                    key={tool.id}
                    {...linkProps}
                    onClick={() => onVisit(tool.id)}
                    className="flex min-w-0 items-center justify-between gap-1 rounded-lg border border-slate-200/90 bg-slate-50/90 px-2 py-1.5 text-xs text-slate-700 transition hover:border-cyan-400/60 hover:bg-cyan-500/10 sm:inline-flex sm:justify-start sm:gap-1.5 sm:px-2.5 sm:py-1 dark:border-slate-700/80 dark:bg-slate-900/75 dark:text-slate-200 dark:hover:border-cyan-400/45 dark:hover:text-cyan-200"
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <ToolIcon tool={tool} size="xs" />
                      <span className="truncate sm:max-w-[130px]">{tool.name}</span>
                    </span>
                    <span className="shrink-0 text-[10px] text-slate-400 dark:text-slate-500">
                      {formatRelativeTime(visitedAt)}
                    </span>
                  </a>
                  )
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </>
  )
}
