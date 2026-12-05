import type { EveTool, ToolCategory, ViewDensity } from '../types/tool'
import { getCategoryIcon } from '../utils/iconMap'
import { ToolCard } from './ToolCard'

interface ToolSectionProps {
  category: ToolCategory
  tools: EveTool[]
  favoriteSet: Set<string>
  density: ViewDensity
  onToggleFavorite: (toolId: string) => void
  onVisit: (toolId: string) => void
  onOpenDetail: (tool: EveTool) => void
  onEditCustom: (tool: EveTool) => void
}

export function ToolSection({
  category,
  tools,
  favoriteSet,
  density,
  onToggleFavorite,
  onVisit,
  onOpenDetail,
  onEditCustom,
}: ToolSectionProps) {
  if (tools.length === 0) return null

  const Icon = getCategoryIcon(category.icon)

  return (
    <section
      id={`cat-${category.id}`}
      data-category-section={category.id}
      className="scroll-mt-28 xl:scroll-mt-20"
    >
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-lg border ${category.accentClass}`}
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
      </div>

      <div
        className={
          density === 'compact'
            ? 'grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4'
            : 'grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4'
        }
      >
        {tools.map((tool) => (
          <ToolCard
            key={tool.id}
            tool={tool}
            isFavorite={favoriteSet.has(tool.id)}
            density={density}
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
