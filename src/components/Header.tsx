import { useEffect, useRef, useState, type Ref } from 'react'
import {
  Clock,
  DatabaseBackup,
  LayoutGrid,
  Link2,
  Menu,
  Moon,
  PlayCircle,
  Rows3,
  Search,
  Sun,
  X,
} from 'lucide-react'
import { BRAND_NAME, SITE_NAME } from '../config/siteCompliance'
import type { ServerScope, ThemeMode, ViewDensity } from '../types/tool'
import { BilibiliTutorialLink } from './BilibiliTutorialLink'

interface HeaderProps {
  ref: Ref<HTMLElement>
  searchQuery: string
  onSearchChange: (q: string) => void
  serverFilter: 'any' | ServerScope
  onServerFilterChange: (s: 'any' | ServerScope) => void
  theme: ThemeMode
  onToggleTheme: () => void
  density: ViewDensity
  onToggleDensity: () => void
  onOpenMobileMenu: () => void
  onOpenFriendLinks: () => void
  onOpenDataModal: () => void
  onOpenClockModal: () => void
  customCount: number
  onLogoClick: () => void
}

const SERVER_OPTIONS: { value: 'any' | ServerScope; label: string; short: string }[] = [
  { value: 'any', label: '全部服务器', short: '全部' },
  { value: 'cn', label: '国服（晨曦/曙光）', short: '国服' },
  { value: 'tq', label: '欧服（宁静）', short: '欧服' },
  { value: 'all', label: '全服通用', short: '通用' },
]

function formatEveClock(date: Date): string {
  return date.toISOString().slice(11, 19)
}

export function Header({
  ref,
  searchQuery,
  onSearchChange,
  serverFilter,
  onServerFilterChange,
  theme,
  onToggleTheme,
  density,
  onToggleDensity,
  onOpenMobileMenu,
  onOpenFriendLinks,
  onOpenDataModal,
  onOpenClockModal,
  customCount,
  onLogoClick,
}: HeaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [eveTime, setEveTime] = useState(() => formatEveClock(new Date()))

  useEffect(() => {
    const timer = window.setInterval(() => {
      setEveTime(formatEveClock(new Date()))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  // Keyboard shortcuts: "/" or Ctrl+K focuses search; Esc clears when focused
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const isEditing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
        inputRef.current?.select()
      } else if (e.key === '/' && !isEditing) {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <header ref={ref} className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl dark:border-sky-400/15 dark:bg-[#090f1d]/88">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-2 px-3 sm:h-16 sm:gap-3 sm:px-5">
        {/* Left: Mobile Menu + Brand */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="打开分类导航"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:border-sky-400/50 hover:text-sky-600 lg:hidden dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:text-sky-300"
          >
            <Menu className="h-4.5 w-4.5" />
          </button>

          <button
            type="button"
            onClick={onLogoClick}
            title={SITE_NAME}
            className="group flex items-center gap-2.5 text-left focus:outline-none"
          >
            <div className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-sky-500/35 bg-gradient-to-br from-sky-500/20 via-cyan-500/10 to-slate-900 shadow-inner">
              <svg viewBox="0 0 36 36" className="h-5.5 w-5.5" fill="none">
                <polygon
                  points="18,3 31,10.5 31,25.5 18,33 5,25.5 5,10.5"
                  className="stroke-sky-500 dark:stroke-sky-400"
                  strokeWidth="2"
                  fill="currentColor"
                  fillOpacity="0.08"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="5.2"
                  className="stroke-sky-600 dark:stroke-cyan-300"
                  strokeWidth="1.8"
                />
                <circle cx="18" cy="18" r="2" className="fill-amber-400" />
              </svg>
            </div>
            <div className="hidden sm:block">
              <div className="flex items-baseline gap-1">
                <span className="text-[15px] font-bold tracking-tight text-slate-900 group-hover:text-sky-600 dark:text-slate-100 dark:group-hover:text-sky-300">
                  {BRAND_NAME}
                </span>
                <span className="text-[13px] font-semibold whitespace-nowrap text-slate-500 dark:text-slate-400">
                  · 工具箱
                </span>
              </div>
              <p className="text-[11px] leading-tight text-slate-500 dark:text-slate-400">
                EVE 工具索引 · 个人学习与资料归档
              </p>
            </div>
          </button>
        </div>

        {/* Center: Search Bar + Server Pills */}
        <div className="flex min-w-0 flex-1 items-center justify-center gap-2.5">
          <div className="relative w-full max-w-xl">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-slate-400 sm:left-3.5 dark:text-slate-500" />
            <input
              ref={inputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  onSearchChange('')
                  inputRef.current?.blur()
                }
              }}
              placeholder="搜索 EVE 工具、域名、用途..."
              className="h-9 w-full rounded-xl border border-slate-200/90 bg-slate-100/80 pr-8 pl-8 text-sm text-slate-900 placeholder-slate-400 transition focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/20 focus:outline-none sm:h-10 sm:pr-14 sm:pl-10 dark:border-slate-700/80 dark:bg-[#0e1729] dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-sky-400/70 dark:focus:bg-[#101c31]"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => {
                  onSearchChange('')
                  inputRef.current?.focus()
                }}
                aria-label="清空搜索"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded border border-slate-300/80 bg-white px-1.5 py-0.5 font-mono text-[11px] text-slate-400 sm:inline-block dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-500">
                /
              </kbd>
            )}
          </div>

          {/* Desktop Server Switcher */}
          <div
            className="hidden shrink-0 items-center rounded-xl border border-slate-200/90 bg-slate-100/80 p-1 xl:flex dark:border-slate-700/75 dark:bg-[#0e1729]"
            role="group"
            aria-label="服务器筛选"
          >
            {SERVER_OPTIONS.map((opt) => {
              const active = serverFilter === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  title={opt.label}
                  onClick={() => onServerFilterChange(opt.value)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    active
                      ? 'bg-sky-500 text-white shadow-sm shadow-sky-500/25 dark:bg-sky-500/90 dark:text-slate-950'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {opt.short}
                </button>
              )
            })}
          </div>
        </div>

        {/* Right: EVE Clock + Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenClockModal}
            title="点击查看 EVE 时间（UTC）与例行停服维护倒计时"
            className="hidden items-center gap-1.5 rounded-lg border border-slate-200/90 bg-slate-100/80 px-2.5 py-1.5 text-xs text-slate-700 transition hover:border-sky-400/50 hover:text-sky-600 md:inline-flex dark:border-sky-500/20 dark:bg-[#0e1729] dark:text-sky-300 dark:hover:border-sky-400/50 dark:hover:bg-sky-500/10"
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            <Clock className="h-3.5 w-3.5 opacity-80" />
            <span className="font-mono-num font-medium">{eveTime}</span>
            <span className="text-[10px] tracking-wide opacity-70">EVE</span>
          </button>

          <BilibiliTutorialLink
            title={`前往 B 站观看 ${SITE_NAME} 视频使用教程`}
            className="hidden h-9 items-center gap-1.5 rounded-lg border border-pink-500/35 bg-pink-500/10 px-2.5 text-xs font-medium text-pink-600 transition hover:bg-pink-500/18 md:inline-flex dark:border-pink-400/35 dark:bg-pink-500/15 dark:text-pink-300 dark:hover:bg-pink-500/25"
          >
            <PlayCircle className="h-4 w-4" />
            <span>使用教程</span>
          </BilibiliTutorialLink>

          <button
            type="button"
            onClick={onOpenFriendLinks}
            aria-label="友情链接"
            aria-haspopup="dialog"
            title="友情链接"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/12 px-2.5 text-xs font-medium text-sky-700 transition hover:bg-sky-500/20 sm:px-3 dark:border-sky-400/35 dark:bg-sky-500/15 dark:text-sky-300 dark:hover:bg-sky-500/25"
          >
            <Link2 className="h-4 w-4" />
            <span className="hidden sm:inline">友情链接</span>
          </button>

          <button
            type="button"
            onClick={onOpenDataModal}
            title="收藏夹与自定义工具备份/导入"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-sky-400/50 hover:text-sky-600 dark:border-slate-700/80 dark:bg-[#0e1729] dark:text-slate-300 dark:hover:border-sky-400/45 dark:hover:text-sky-300"
          >
            <DatabaseBackup className="h-4 w-4" />
            {customCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-slate-950">
                {customCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? '切换浅色清爽模式（菜鸟风格）' : '切换 EVE 深空暗色模式'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-sky-400/50 hover:text-sky-600 dark:border-slate-700/80 dark:bg-[#0e1729] dark:text-slate-300 dark:hover:border-sky-400/45 dark:hover:text-amber-300"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile/Tablet Server Filter Bar + View Density Toggle */}
      <div className="flex items-center justify-between gap-2 border-t border-slate-200/70 px-3 py-2 xl:hidden dark:border-slate-800/80">
        <div className="no-scrollbar flex min-w-0 items-center gap-1 overflow-x-auto sm:gap-1.5">
          <span className="shrink-0 text-[11px] text-slate-400 dark:text-slate-500">
            服务器：
          </span>
          {SERVER_OPTIONS.map((opt) => {
            const active = serverFilter === opt.value
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onServerFilterChange(opt.value)}
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium transition ${
                  active
                    ? 'bg-sky-500 text-white dark:bg-sky-500/90 dark:text-slate-950'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800/80 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <span className="sm:hidden">{opt.short}</span>
                <span className="hidden sm:inline">{opt.label}</span>
              </button>
            )
          })}
        </div>

        <button
          type="button"
          onClick={onToggleDensity}
          title={
            density === 'comfortable'
              ? '切换到双排紧凑视图'
              : '切换到标准卡片视图'
          }
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600 transition hover:border-sky-400/50 hover:text-sky-600 sm:px-2.5 sm:text-xs dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:text-sky-300"
        >
          {density === 'comfortable' ? (
            <>
              <LayoutGrid className="h-3.5 w-3.5 text-sky-500 dark:text-sky-400" />
              <span className="sm:hidden">双排紧凑</span>
              <span className="hidden sm:inline">紧凑视图</span>
            </>
          ) : (
            <>
              <Rows3 className="h-3.5 w-3.5 text-sky-500 dark:text-sky-400" />
              <span>标准卡片</span>
            </>
          )}
        </button>
      </div>
    </header>
  )
}
