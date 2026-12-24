import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { ExternalLink, Github, HelpCircle, Plus, RotateCcw, SearchX } from 'lucide-react'
import { AboutSiteModal } from './components/AboutSiteModal'
import { AddToolModal } from './components/AddToolModal'
import { BackToTop } from './components/BackToTop'
import { ContactModal } from './components/ContactModal'
import { DataManagerModal } from './components/DataManagerModal'
import { EveClockModal } from './components/EveClockModal'
import { FeedbackModal } from './components/FeedbackModal'
import { FriendLinksDialog } from './components/FriendLinksDialog'
import { Header } from './components/Header'
import { QuickAccessBar } from './components/QuickAccessBar'
import {
  DisclaimerModal,
  SafetyNoticeBanner,
} from './components/SafetyDisclaimer'
import { Sidebar } from './components/Sidebar'
import { SiteHealthBar } from './components/SiteHealthBar'
import { ToolCard } from './components/ToolCard'
import { ToolDetailModal } from './components/ToolDetailModal'
import { ToolSection } from './components/ToolSection'
import { UsageNoticeModal } from './components/UsageNoticeModal'
import { VisitorStatsInfoModal } from './components/VisitorStatsInfoModal'
import { WelcomeNoticeModal } from './components/WelcomeNoticeModal'
import {
  BRAND_NAME,
  GITHUB_REPO_URL,
  ICP_NUMBER,
  ICP_URL,
  NOTICE_VERSION,
  PUBLIC_SECURITY_NUMBER,
  PUBLIC_SECURITY_URL,
  STORAGE_KEY,
} from './config/siteCompliance'
import { TOOL_CATEGORIES } from './data/categories'
import { useEveToolsState } from './hooks/useEveToolsState'
import type { CategoryId, EveTool } from './types/tool'

export function App() {
  const state = useEveToolsState()

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeScrollCategory, setActiveScrollCategory] =
    useState<CategoryId | null>(TOOL_CATEGORIES[0]?.id ?? null)
  const [collapsedCategories, setCollapsedCategories] =
    useState<Partial<Record<CategoryId, boolean>>>({})

  const [detailTool, setDetailTool] = useState<EveTool | null>(null)
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [editingTool, setEditingTool] = useState<EveTool | null>(null)
  const [dataModalOpen, setDataModalOpen] = useState(false)
  const [clockModalOpen, setClockModalOpen] = useState(false)
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false)
  const [statsInfoModalOpen, setStatsInfoModalOpen] = useState(false)
  const [aboutModalOpen, setAboutModalOpen] = useState(false)
  const [usageNoticeModalOpen, setUsageNoticeModalOpen] = useState(false)
  const [contactModalOpen, setContactModalOpen] = useState(false)
  const [disclaimerModalOpen, setDisclaimerModalOpen] = useState(false)
  const friendLinksDialog = useRef<HTMLDialogElement>(null)
  const header = useRef<HTMLElement>(null)
  const filterAnchor = useRef<HTMLDivElement>(null)
  const filterBar = useRef<HTMLDivElement>(null)
  const [headerHeight, setHeaderHeight] = useState(0)
  const [filterBarHeight, setFilterBarHeight] = useState(0)
  const [noticeAccepted, setNoticeAccepted] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === NOTICE_VERSION
    } catch {
      return false
    }
  })

  useLayoutEffect(() => {
    const headerElement = header.current
    const filterElement = filterBar.current
    if (!headerElement || !filterElement) return

    const measure = () => {
      setHeaderHeight(headerElement.getBoundingClientRect().height)
      setFilterBarHeight(filterElement.getBoundingClientRect().height)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(headerElement)
    observer.observe(filterElement)
    measure()
    return () => observer.disconnect()
  }, [])

  const handleAcceptNotice = () => {
    setNoticeAccepted(true)
    try {
      window.localStorage.setItem(STORAGE_KEY, NOTICE_VERSION)
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }

  // Group filtered tools by category when displaying categorized stream
  const toolsByCategory = useMemo(() => {
    const grouped: Record<CategoryId, EveTool[]> = {
      market: [],
      fitting: [],
      industry: [],
      maps: [],
      combat: [],
      character: [],
      wiki: [],
      official: [],
      community: [],
    }
    for (const tool of state.filteredTools) {
      grouped[tool.category].push(tool)
    }
    return grouped
  }, [state.filteredTools])

  // ScrollSpy for left sidebar category highlight (Runoob-style anchor sync)
  useEffect(() => {
    if (state.activeNav !== 'all') return
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('[data-category-section]')
    )
    if (sections.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top
          )
        const first = visible[0]
        if (first) {
          const catId = first.target.getAttribute(
            'data-category-section'
          ) as CategoryId | null
          if (catId) setActiveScrollCategory(catId)
        }
      },
      { rootMargin: `-${headerHeight + filterBarHeight}px 0px -45% 0px`, threshold: 0.05 }
    )

    sections.forEach((sec) => observer.observe(sec))
    return () => observer.disconnect()
  }, [state.activeNav, state.filteredTools, headerHeight, filterBarHeight])

  const handleSelectCategory = (categoryId: CategoryId) => {
    setCollapsedCategories((current) =>
      current[categoryId] ? { ...current, [categoryId]: false } : current
    )
    state.setActiveNav('all')
    window.requestAnimationFrame(() => {
      document
        .getElementById(`cat-${categoryId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
    setActiveScrollCategory(categoryId)
  }

  const handleSelectSpecialNav = (
    nav: 'all' | 'favorites' | 'recent' | 'custom'
  ) => {
    state.setActiveNav(nav)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleResetFilters = () => {
    state.setSearchQuery('')
    state.setServerFilter('any')
    state.setQuickFilter('all')
    state.setActiveNav('all')
  }

  const handleAddTool = () => {
    setEditingTool(null)
    setAddModalOpen(true)
  }

  const relatedTools = useMemo(() => {
    if (!detailTool) return []
    return state.allTools.filter(
      (t) => t.category === detailTool.category && t.id !== detailTool.id
    )
  }, [detailTool, state.allTools])

  const isSpecialFlatView =
    state.activeNav === 'favorites' ||
    state.activeNav === 'recent' ||
    state.activeNav === 'custom'

  const specialViewHeader: Record<
    'favorites' | 'recent' | 'custom',
    { title: string; subtitle: string }
  > = {
    favorites: {
      title: '我的收藏工具',
      subtitle: '常用站点保存在本地浏览器，可通过右上角「备份」导出同步到其他设备',
    },
    recent: {
      title: '最近访问记录',
      subtitle: '自动按最近点击时间排序，快速回到你刚才查看的 EVE 工具',
    },
    custom: {
      title: '我的自定义工具',
      subtitle: '添加你的军团 Auth、SeAT、私有虫洞地图或联盟市场链接',
    },
  }

  // Sort recents by visit time when in "recent" flat view
  const flatViewTools = useMemo(() => {
    if (state.activeNav === 'recent') {
      const visitOrder = new Map(
        state.recentTools.map((r, index) => [r.tool.id, index])
      )
      return [...state.filteredTools].sort(
        (a, b) =>
          (visitOrder.get(a.id) ?? 9999) - (visitOrder.get(b.id) ?? 9999)
      )
    }
    return state.filteredTools
  }, [state.activeNav, state.filteredTools, state.recentTools])

  return (
    <div className="min-h-screen text-slate-900 dark:text-slate-100">
      <Header
        ref={header}
        searchQuery={state.searchQuery}
        onSearchChange={state.setSearchQuery}
        serverFilter={state.serverFilter}
        onServerFilterChange={state.setServerFilter}
        theme={state.theme}
        onToggleTheme={state.toggleTheme}
        density={state.density}
        onToggleDensity={state.toggleDensity}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        onOpenFriendLinks={() => friendLinksDialog.current?.showModal()}
        onOpenDataModal={() => setDataModalOpen(true)}
        onOpenClockModal={() => setClockModalOpen(true)}
        customCount={state.customTools.length}
        onLogoClick={handleResetFilters}
      />

      <div className="mx-auto flex max-w-[1600px]">
        <Sidebar
          activeNav={state.activeNav}
          activeScrollCategory={activeScrollCategory}
          totalCount={state.allTools.length}
          favoriteCount={state.favoriteTools.length}
          recentCount={state.recentTools.length}
          customCount={state.customTools.length}
          categoryCounts={state.categoryCounts}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onSelectSpecialNav={handleSelectSpecialNav}
          onSelectCategory={handleSelectCategory}
          onOpenFeedback={() => setFeedbackModalOpen(true)}
        />

        <main
          className="min-w-0 flex-1 px-4 pt-5 pb-[calc(5rem+env(safe-area-inset-bottom))] sm:px-6 lg:px-7"
          style={{
            '--tool-header-height': `${headerHeight}px`,
            '--tool-filter-height': `${filterBarHeight}px`,
          } as CSSProperties}
        >
          <div className="space-y-6">
            {/* Special view banner */}
            {isSpecialFlatView && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-500/25 bg-white/85 px-5 py-4 backdrop-blur-sm dark:border-sky-400/20 dark:bg-[#0e1728]/85">
                <div>
                  <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    {
                      specialViewHeader[
                        state.activeNav as 'favorites' | 'recent' | 'custom'
                      ].title
                    }
                  </h1>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {
                      specialViewHeader[
                        state.activeNav as 'favorites' | 'recent' | 'custom'
                      ].subtitle
                    }
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {state.activeNav === 'custom' && (
                    <button
                      type="button"
                      onClick={handleAddTool}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-400 dark:text-slate-950"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      新增工具
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => state.setActiveNav('all')}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-sky-400 hover:text-sky-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300"
                  >
                    返回全部工具
                  </button>
                </div>
              </div>
            )}

            {/* Safety Disclaimer & NetEase Official Rules Banner */}
            <SafetyNoticeBanner
              onOpenDisclaimerModal={() => setDisclaimerModalOpen(true)}
            />

            {/* Site Availability & China Direct Connectivity Summary */}
            <SiteHealthBar
              summary={state.healthSummary}
              quickFilter={state.quickFilter}
              onQuickFilterChange={state.setQuickFilter}
            />

            {/* Quick filters + Favorites/Recent shelf */}
            <div ref={filterAnchor} aria-hidden="true" className="mb-0! scroll-mt-[calc(var(--tool-header-height)+0.75rem)]" />
            <QuickAccessBar
              filterBarRef={filterBar}
              totalVisible={state.filteredTools.length}
              totalTools={state.allTools.length}
              quickFilter={state.quickFilter}
              onQuickFilterChange={state.setQuickFilter}
              density={state.density}
              onToggleDensity={state.toggleDensity}
              skipOutboundConfirm={state.skipOutboundConfirm}
              favoriteTools={state.favoriteTools}
              recentTools={state.recentTools}
              showQuickShelves={
                state.activeNav === 'all' && state.searchQuery.trim() === ''
              }
              onVisit={state.recordVisit}
              onClearRecents={state.clearRecents}
              onOpenFavoritesView={() => handleSelectSpecialNav('favorites')}
            />

            {/* Content Area */}
            {state.filteredTools.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/90 bg-white/70 px-6 py-16 text-center dark:border-slate-700/80 dark:bg-[#0d1526]/70">
                <SearchX className="h-10 w-10 text-slate-400 dark:text-slate-500" />
                <h2 className="mt-3 text-base font-semibold text-slate-800 dark:text-slate-200">
                  没有找到符合条件的 EVE 工具
                </h2>
                <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                  {state.activeNav === 'custom'
                    ? '你还没有添加自定义工具，点击右下角「添加工具」可收藏军团网站或私有工具链接。'
                    : state.activeNav === 'recent'
                      ? '还没有访问记录，点击任意工具卡片后将自动记录在这里。'
                      : '尝试更换关键词、切换服务器筛选，或者添加你常用的自定义站点。'}
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:border-sky-400 hover:text-sky-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    重置全部筛选
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTool(null)
                      setAddModalOpen(true)
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-400 dark:text-slate-950"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    手动添加该工具
                  </button>
                </div>
              </div>
            ) : isSpecialFlatView ? (
              <div
                className={
                  state.density === 'compact'
                    ? 'grid grid-cols-2 gap-2 sm:gap-2.5 lg:grid-cols-3 2xl:grid-cols-4'
                    : 'grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4'
                }
              >
                {flatViewTools.map((tool) => (
                  <ToolCard
                    key={tool.id}
                    tool={tool}
                    isFavorite={state.favoriteSet.has(tool.id)}
                    density={state.density}
                    skipOutboundConfirm={state.skipOutboundConfirm}
                    health={state.healthMap[tool.id]}
                    onToggleFavorite={state.toggleFavorite}
                    onVisit={state.recordVisit}
                    onOpenDetail={setDetailTool}
                    onEditCustom={(t) => {
                      setEditingTool(t)
                      setAddModalOpen(true)
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-8">
                {TOOL_CATEGORIES.map((category) => (
                  <ToolSection
                    key={category.id}
                    category={category}
                    tools={toolsByCategory[category.id]}
                    favoriteSet={state.favoriteSet}
                    healthMap={state.healthMap}
                    density={state.density}
                    skipOutboundConfirm={state.skipOutboundConfirm}
                    collapsed={collapsedCategories[category.id] === true}
                    onToggleCollapsed={() => setCollapsedCategories((current) => ({
                      ...current,
                      [category.id]: !current[category.id],
                    }))}
                    onToggleFavorite={state.toggleFavorite}
                    onVisit={state.recordVisit}
                    onOpenDetail={setDetailTool}
                    onEditCustom={(t) => {
                      setEditingTool(t)
                      setAddModalOpen(true)
                    }}
                  />
                ))}
              </div>
            )}

            {/* Footer */}
            <footer className="mt-10 border-t border-slate-200/80 pt-5 pb-2 pr-12 text-xs text-slate-500 dark:border-slate-800/90 dark:text-slate-400">
              <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
                <nav aria-label="站点信息" className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <button
                    type="button"
                    onClick={() => setAboutModalOpen(true)}
                    className="font-medium text-slate-600 hover:text-sky-600 hover:underline dark:text-slate-300 dark:hover:text-sky-300"
                  >
                    关于本站
                  </button>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                  <button
                    type="button"
                    onClick={() => setUsageNoticeModalOpen(true)}
                    className="font-medium text-slate-600 hover:text-sky-600 hover:underline dark:text-slate-300 dark:hover:text-sky-300"
                  >
                    使用本站前必读
                  </button>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                  <button
                    type="button"
                    onClick={() => setContactModalOpen(true)}
                    className="font-medium text-slate-600 hover:text-sky-600 hover:underline dark:text-slate-300 dark:hover:text-sky-300"
                  >
                    反馈与申诉
                  </button>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                  <button
                    type="button"
                    onClick={() => setDisclaimerModalOpen(true)}
                    className="font-medium text-slate-600 hover:text-rose-600 hover:underline dark:text-slate-300 dark:hover:text-rose-300"
                  >
                    工具安全提示
                  </button>
                  {GITHUB_REPO_URL && (
                    <>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                      <a
                        href={GITHUB_REPO_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-sky-600 hover:underline dark:text-slate-300 dark:hover:text-sky-300"
                      >
                        <Github aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                        <span>GitHub 开源仓库</span>
                        <ExternalLink aria-hidden="true" className="h-3 w-3 shrink-0" />
                      </a>
                    </>
                  )}
                </nav>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                  <span data-eve-visitor-counts role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums" />
                  <button
                    type="button"
                    onClick={() => setStatsInfoModalOpen(true)}
                    title="查看访问统计口径与 30 分钟防刷新冷却说明"
                    className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200/90 bg-slate-50/90 px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-slate-500 transition hover:border-sky-400 hover:text-sky-600 dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-400 dark:hover:text-sky-300"
                  >
                    <HelpCircle className="h-3 w-3 shrink-0" />
                    <span>统计说明</span>
                  </button>
                </div>
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-slate-400 dark:text-slate-500">
                <span>© 2026 {BRAND_NAME}</span>
                <span aria-hidden="true">·</span>
                <a
                  href={ICP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-all hover:text-sky-600 hover:underline dark:hover:text-sky-300"
                >
                  {ICP_NUMBER}
                </a>
                {PUBLIC_SECURITY_NUMBER && (
                  <>
                    <span aria-hidden="true">·</span>
                    <a
                      href={PUBLIC_SECURITY_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="break-all hover:text-sky-600 hover:underline dark:hover:text-sky-300"
                    >
                      {PUBLIC_SECURITY_NUMBER}
                    </a>
                  </>
                )}
              </div>
            </footer>
          </div>
        </main>
      </div>

      {/* Modals & Floating Helpers */}
      <ToolDetailModal
        tool={detailTool}
        isFavorite={detailTool ? state.favoriteSet.has(detailTool.id) : false}
        skipOutboundConfirm={state.skipOutboundConfirm}
        health={detailTool ? state.healthMap[detailTool.id] : undefined}
        relatedTools={relatedTools}
        onClose={() => setDetailTool(null)}
        onToggleFavorite={state.toggleFavorite}
        onToggleSkipOutboundConfirm={state.toggleSkipOutboundConfirm}
        onVisit={state.recordVisit}
        onSelectRelated={setDetailTool}
        onEditCustom={(t) => {
          setEditingTool(t)
          setAddModalOpen(true)
        }}
        onDeleteCustom={state.deleteCustomTool}
      />

      <AddToolModal
        open={addModalOpen}
        editingTool={editingTool}
        onClose={() => {
          setAddModalOpen(false)
          setEditingTool(null)
        }}
        onSave={(data, editingId) => {
          if (editingId) {
            state.updateCustomTool(editingId, data)
          } else {
            state.addCustomTool(data)
          }
        }}
      />

      <DataManagerModal
        open={dataModalOpen}
        favoriteCount={state.favoriteTools.length}
        recentCount={state.recentTools.length}
        customCount={state.customTools.length}
        onClose={() => setDataModalOpen(false)}
        onExport={state.exportBackup}
        onImport={state.importBackup}
        onReset={state.resetAllLocalData}
      />

      <EveClockModal
        open={clockModalOpen}
        onClose={() => setClockModalOpen(false)}
      />

      <FeedbackModal
        open={feedbackModalOpen}
        onClose={() => setFeedbackModalOpen(false)}
      />

      <VisitorStatsInfoModal
        open={statsInfoModalOpen}
        onClose={() => setStatsInfoModalOpen(false)}
      />

      <AboutSiteModal
        open={aboutModalOpen}
        onClose={() => setAboutModalOpen(false)}
      />

      <UsageNoticeModal
        open={usageNoticeModalOpen}
        onClose={() => setUsageNoticeModalOpen(false)}
      />

      <ContactModal
        open={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
      />

      <DisclaimerModal
        open={disclaimerModalOpen}
        onClose={() => setDisclaimerModalOpen(false)}
      />

      <FriendLinksDialog ref={friendLinksDialog} />

      <WelcomeNoticeModal
        open={!noticeAccepted}
        onAccept={handleAcceptNotice}
      />

      <div className="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[calc(1rem+env(safe-area-inset-bottom))] z-30 flex flex-col items-end gap-2 sm:right-5 sm:bottom-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <BackToTop targetRef={filterAnchor} focusRef={filterBar} />
        <button
          type="button"
          onClick={handleAddTool}
          aria-haspopup="dialog"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-sky-700 px-4 text-xs font-semibold text-white shadow-lg transition hover:bg-sky-800 dark:bg-sky-400 dark:text-slate-950 dark:hover:bg-sky-300"
        >
          <Plus aria-hidden="true" className="h-4 w-4" />
          添加工具
        </button>
      </div>
    </div>
  )
}

export default App
