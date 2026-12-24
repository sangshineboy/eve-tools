import { ChevronDown } from 'lucide-react'
import type {
  EveTool,
  SiteHealthItem,
  ToolCategory,
  ViewDensity,
} from '../types/tool'
import { getCategoryIcon } from '../utils/iconMap'
import { ToolCard } from './ToolCard'

interface ToolSectionProps {
  category: ToolCategory
  tools: EveTool[]
  favoriteSet: Set<string>
  healthMap: Record<string, SiteHealthItem>
  density: ViewDensity
  skipOutboundConfirm: boolean
  collapsed: boolean
  onToggleCollapsed: () => void
  onToggleFavorite: (toolId: string) => void
  onVisit: (toolId: string) => void
  onOpenDetail: (tool: EveTool) => void
  onEditCustom: (tool: EveTool) => void
}

export function ToolSection({
  category,
  tools,
  favoriteSet,
  healthMap,
  density,
  skipOutboundConfirm,
  collapsed,
  onToggleCollapsed,
  onToggleFavorite,
  onVisit,
  onOpenDetail,
  onEditCustom,
}: ToolSectionProps) {
  if (tools.length === 0) return null

  const Icon = getCategoryIcon(category.icon)
  const toolListId = `cat-${category.id}-tools`

  return (
    <section
      id={`cat-${category.id}`}
      data-category-section={category.id}
      className="scroll-mt-[calc(var(--tool-header-height)+var(--tool-filter-height)+0.75rem)]"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${category.accentClass}`}
          >
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[15.5px] font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {category.name}
              </h2>
              <span className="font-mono-num rounded-full bg-slate-200/80 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                {tools.length}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {category.description}
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-label={`${collapsed ? '展开' : '折叠'}${category.name}`}
          aria-expanded={!collapsed}
          aria-controls={toolListId}
          onClick={onToggleCollapsed}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white/85 text-slate-600 transition hover:border-sky-400/50 hover:text-sky-700 dark:border-slate-800 dark:bg-[#0e1728]/85 dark:text-slate-300 dark:hover:text-sky-300"
        >
          <ChevronDown aria-hidden="true" className={`h-4 w-4 ${collapsed ? '-rotate-90' : ''}`} />
        </button>
      </div>

      <div
        id={toolListId}
        className={
          collapsed ? 'hidden' : density === 'compact'
            ? 'mt-3.5 grid grid-cols-2 gap-2 sm:gap-2.5 lg:grid-cols-3 2xl:grid-cols-4'
            : 'mt-3.5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4'
        }
      >
        {!collapsed && tools.map((tool) => (
          <ToolCard
            key={tool.id}
            tool={tool}
            isFavorite={favoriteSet.has(tool.id)}
            density={density}
            skipOutboundConfirm={skipOutboundConfirm}
            health={healthMap[tool.id]}
            onToggleFavorite={onToggleFavorite}
            onVisit={onVisit}
            onOpenDetail={onOpenDetail}
            onEditCustom={onEditCustom}
          />
        ))}
      </div>
    </section>
  )
}
