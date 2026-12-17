import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  LayoutGrid,
  MessageSquarePlus,
  PlayCircle,
  Sparkles,
  X,
} from 'lucide-react'
import { SITE_NAME } from '../config/siteCompliance'
import { TOOL_CATEGORIES } from '../data/categories'
import type { NavSection } from '../hooks/useEveToolsState'
import type { CategoryId } from '../types/tool'
import { getCategoryIcon } from '../utils/iconMap'
import { BilibiliTutorialLink } from './BilibiliTutorialLink'

interface SidebarProps {
  activeNav: NavSection
  activeScrollCategory: CategoryId | null
  totalCount: number
  favoriteCount: number
  recentCount: number
  customCount: number
  categoryCounts: Record<string, number>
  collapsed: boolean
  onToggleCollapse: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
  onSelectSpecialNav: (nav: 'all' | 'favorites' | 'recent' | 'custom') => void
  onSelectCategory: (categoryId: CategoryId) => void
  onOpenFeedback: () => void
}

export function Sidebar({
  activeNav,
  activeScrollCategory,
  totalCount,
  favoriteCount,
  recentCount,
  customCount,
  categoryCounts,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onSelectSpecialNav,
  onSelectCategory,
  onOpenFeedback,
}: SidebarProps) {
  const quickItems: {
    id: 'all' | 'favorites' | 'recent' | 'custom'
    label: string
    count: number
    icon: typeof LayoutGrid
    colorClass: string
  }[] = [
    {
      id: 'all',
      label: '全部工具',
      count: totalCount,
      icon: LayoutGrid,
      colorClass: 'text-sky-500 dark:text-sky-400',
    },
    {
      id: 'favorites',
      label: '我的收藏',
      count: favoriteCount,
      icon: Bookmark,
      colorClass: 'text-amber-500 dark:text-amber-400',
    },
    {
      id: 'recent',
      label: '最近访问',
      count: recentCount,
      icon: Clock,
      colorClass: 'text-cyan-500 dark:text-cyan-400',
    },
    {
      id: 'custom',
      label: '自定义工具',
      count: customCount,
      icon: Sparkles,
      colorClass: 'text-violet-500 dark:text-violet-400',
    },
  ]

  const renderSidebarContent = (isMobile: boolean) => {
    const isCollapsed = !isMobile && collapsed

    return (
      <div className="flex h-full flex-col">
        {isMobile && (
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              工具分类导航
            </span>
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="关闭侧边栏"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-2.5 py-3">
          {/* Quick Views */}
          {!isCollapsed && (
            <div className="mb-1.5 px-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500">
              快捷视图
            </div>
          )}
          <nav className="space-y-0.5" aria-label="快捷导航">
            {quickItems.map((item) => {
              const Icon = item.icon
              const isActive = activeNav === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  title={isCollapsed ? `${item.label} (${item.count})` : undefined}
                  onClick={() => {
                    onSelectSpecialNav(item.id)
                    if (isMobile) onCloseMobile()
                  }}
                  className={`flex w-full items-center rounded-lg px-2.5 py-2 text-sm transition ${
                    isCollapsed ? 'justify-center' : 'justify-between gap-2'
                  } ${
                    isActive
                      ? 'bg-sky-500/14 font-semibold text-sky-700 ring-1 ring-sky-500/30 dark:bg-sky-500/18 dark:text-sky-300 dark:ring-sky-400/30'
                      : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/75 dark:hover:text-slate-100'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon className={`h-4 w-4 shrink-0 ${item.colorClass}`} />
                    {!isCollapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </span>
                  {!isCollapsed && (
                    <span
                      className={`font-mono-num rounded-md px-1.5 py-0.5 text-[11px] ${
                        isActive
                          ? 'bg-sky-500/20 text-sky-700 dark:text-sky-200'
                          : 'bg-slate-200/75 text-slate-500 dark:bg-slate-800/90 dark:text-slate-400'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>

          <div className="my-3.5 border-t border-slate-200/80 dark:border-slate-800/90" />

          {/* EVE Categories */}
          {!isCollapsed && (
            <div className="mb-1.5 px-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500">
              EVE 工具分类
            </div>
          )}
          <nav className="space-y-0.5" aria-label="工具分类">
            {TOOL_CATEGORIES.map((category) => {
              const Icon = getCategoryIcon(category.icon)
              const count = categoryCounts[category.id] ?? 0
              const isHighlighted =
                activeNav === category.id ||
                (activeNav === 'all' && activeScrollCategory === category.id)

              return (
                <button
                  key={category.id}
                  type="button"
                  title={
                    isCollapsed
                      ? `${category.name} (${count})`
                      : category.description
                  }
                  onClick={() => {
                    onSelectCategory(category.id)
                    if (isMobile) onCloseMobile()
                  }}
                  className={`group flex w-full items-center rounded-lg px-2.5 py-2 text-sm transition ${
                    isCollapsed ? 'justify-center' : 'justify-between gap-2'
                  } ${
                    isHighlighted
                      ? 'bg-slate-200/80 font-semibold text-sky-700 dark:bg-sky-500/14 dark:text-sky-300'
                      : count === 0
                        ? 'text-slate-400 opacity-55 hover:bg-slate-100 dark:text-slate-500 dark:hover:bg-slate-800/40'
                        : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/75 dark:hover:text-slate-100'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs transition ${
                        isHighlighted
                          ? 'border-sky-500/40 bg-sky-500/20 text-sky-600 dark:text-sky-300'
                          : 'border-transparent bg-slate-200/70 text-slate-500 group-hover:text-slate-800 dark:bg-slate-800/80 dark:text-slate-400 dark:group-hover:text-slate-200'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    {!isCollapsed && (
                      <span className="truncate">{category.name}</span>
                    )}
                  </span>
                  {!isCollapsed && (
                    <span className="font-mono-num text-[11px] text-slate-400 dark:text-slate-500">
                      {count}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>
        </div>

        {/* Tutorial + Feedback + Desktop Collapse Footer */}
        <div className="space-y-1.5 border-t border-slate-200/80 p-2.5 dark:border-slate-800/90">
          <BilibiliTutorialLink
            onClick={() => {
              if (isMobile) onCloseMobile()
            }}
            title={`前往 B 站观看 ${SITE_NAME} 视频使用教程`}
            className={`flex w-full items-center rounded-lg border border-pink-500/30 bg-pink-500/8 px-2.5 py-2 text-xs font-medium text-pink-600 transition hover:bg-pink-500/15 dark:border-pink-400/30 dark:bg-pink-500/12 dark:text-pink-300 dark:hover:bg-pink-500/20 ${
              isCollapsed ? 'justify-center' : 'justify-between gap-2'
            }`}
          >
            <span className="flex min-w-0 items-center gap-2">
              <PlayCircle className="h-4 w-4 shrink-0" />
              {!isCollapsed && <span className="truncate">B 站视频使用教程</span>}
            </span>
            {!isCollapsed && <ExternalLink className="h-3 w-3 shrink-0 opacity-75" />}
          </BilibiliTutorialLink>

          <button
            type="button"
            onClick={() => {
              onOpenFeedback()
              if (isMobile) onCloseMobile()
            }}
            title="投稿新站点、加入 QQ 反馈群或提交问题反馈"
            className={`flex w-full items-center rounded-lg border border-sky-500/30 bg-sky-500/8 px-2.5 py-2 text-xs font-medium text-sky-700 transition hover:bg-sky-500/15 dark:border-sky-400/30 dark:bg-sky-500/12 dark:text-sky-300 dark:hover:bg-sky-500/20 ${
              isCollapsed ? 'justify-center' : 'justify-between gap-2'
            }`}
          >
            <span className="flex min-w-0 items-center gap-2">
              <MessageSquarePlus className="h-4 w-4 shrink-0" />
              {!isCollapsed && <span className="truncate">投稿 / 问题反馈</span>}
            </span>
            {!isCollapsed && (
              <span className="shrink-0 rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700 dark:text-sky-200">
                QQ群
              </span>
            )}
          </button>

          {!isMobile && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <>
                  <ChevronLeft className="h-4 w-4" />
                  <span>收起侧边栏</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`sticky top-16 hidden h-[calc(100vh-4rem)] shrink-0 border-r border-slate-200/80 bg-white/75 backdrop-blur-md transition-[width] duration-200 lg:block dark:border-sky-400/12 dark:bg-[#0b1222]/80 ${
          collapsed ? 'w-[68px]' : 'w-60'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="fixed inset-y-0 left-0 z-10 w-72 border-r border-slate-200 bg-white shadow-2xl dark:border-sky-400/20 dark:bg-[#0b1222]">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  )
}
