import {
  AlertTriangle,
  ExternalLink,
  Info,
  Monitor,
  Pencil,
  Plug,
  Star,
} from 'lucide-react'
import type { EveTool, SiteHealthItem, ViewDensity } from '../types/tool'
import { extractHostname } from '../utils/iconMap'
import { resolveOutboundLink } from '../utils/outbound'
import { ToolIcon } from './ToolIcon'

interface ToolCardProps {
  tool: EveTool
  isFavorite: boolean
  density: ViewDensity
  skipOutboundConfirm: boolean
  health?: SiteHealthItem
  onToggleFavorite: (toolId: string) => void
  onVisit: (toolId: string) => void
  onOpenDetail: (tool: EveTool) => void
  onEditCustom?: (tool: EveTool) => void
}

const SERVER_BADGE: Record<
  EveTool['server'],
  { label: string; className: string }
> = {
  cn: {
    label: '国服',
    className:
      'border-amber-500/30 bg-amber-500/12 text-amber-700 dark:text-amber-300',
  },
  tq: {
    label: '欧服',
    className:
      'border-sky-500/30 bg-sky-500/12 text-sky-700 dark:text-sky-300',
  },
  all: {
    label: '全服',
    className:
      'border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
  },
}

const LANG_LABEL: Record<EveTool['language'], string> = {
  zh: '中文',
  en: 'EN',
  bilingual: '中/EN',
}

export function ToolCard({
  tool,
  isFavorite,
  density,
  skipOutboundConfirm,
  health,
  onToggleFavorite,
  onVisit,
  onOpenDetail,
  onEditCustom,
}: ToolCardProps) {
  const serverBadge = SERVER_BADGE[tool.server]
  const isCompact = density === 'compact'
  const linkProps = resolveOutboundLink(tool, skipOutboundConfirm)

  const actionButtons = (
    <>
      {tool.isCustom && onEditCustom && (
        <button
          type="button"
          onClick={() => onEditCustom(tool)}
          title="编辑自定义工具"
          className="rounded-md p-1 text-slate-400 opacity-70 transition hover:bg-slate-100 hover:text-sky-600 hover:opacity-100 dark:hover:bg-slate-800 dark:hover:text-sky-300"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
      )}
      <button
        type="button"
        onClick={() => onOpenDetail(tool)}
        title="查看详细介绍与使用提示"
        className="rounded-md p-1 text-slate-400 opacity-70 transition hover:bg-slate-100 hover:text-sky-600 hover:opacity-100 dark:hover:bg-slate-800 dark:hover:text-sky-300"
      >
        <Info className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={() => onToggleFavorite(tool.id)}
        title={isFavorite ? '取消收藏' : '加入我的收藏'}
        aria-label={isFavorite ? '取消收藏' : '加入收藏'}
        className={`rounded-md p-1 transition ${
          isFavorite
            ? 'text-amber-400 hover:bg-amber-500/15'
            : 'text-slate-400 opacity-65 hover:bg-slate-100 hover:text-amber-400 hover:opacity-100 dark:hover:bg-slate-800'
        }`}
      >
        <Star
          className="h-3.5 w-3.5"
          fill={isFavorite ? 'currentColor' : 'none'}
        />
      </button>
    </>
  )

  return (
    <article
      className={`eve-card group flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white/95 hover:-translate-y-0.5 hover:border-sky-400/60 dark:border-slate-800/90 dark:bg-[#0f182a]/92 dark:hover:border-sky-400/45 dark:hover:bg-[#132037] ${
        isCompact ? 'p-2.5 sm:p-3' : 'p-4'
      }`}
    >
      <div className={`grid grid-cols-[auto_minmax(0,1fr)] items-start gap-y-1.5 ${isCompact ? 'gap-x-2 sm:gap-x-3' : 'gap-x-3'}`}>
        {/* Top Row: Icon + Title + Quick Actions */}
        <a
          {...linkProps}
          onClick={() => onVisit(tool.id)}
          className={`transition group-hover:scale-[1.03] ${isCompact ? 'sm:row-span-2' : 'row-span-2'}`}
          aria-label={`访问 ${tool.name}`}
        >
          {isCompact ? (
            <>
              <span className="block sm:hidden">
                <ToolIcon tool={tool} size="sm" />
              </span>
              <span className="hidden sm:block">
                <ToolIcon tool={tool} size="md" />
              </span>
            </>
          ) : (
            <ToolIcon tool={tool} size="lg" />
          )}
        </a>

        <div className="min-w-0">
          <div className="flex items-start justify-between gap-1.5">
            <a
              {...linkProps}
              onClick={() => onVisit(tool.id)}
              className="group/link min-w-0 flex-1 focus:outline-none"
            >
              <div className="flex items-center gap-1">
                <h3
                  className={`font-semibold text-slate-900 transition group-hover/link:text-sky-600 dark:text-slate-100 dark:group-hover/link:text-sky-300 ${
                    isCompact
                      ? 'line-clamp-2 wrap-anywhere text-[12.5px] leading-snug sm:line-clamp-none sm:truncate sm:text-[13.5px]'
                      : 'truncate text-[14.5px]'
                  }`}
                >
                  {tool.name}
                </h3>
                <ExternalLink className="hidden h-3.5 w-3.5 shrink-0 text-slate-400 opacity-0 transition group-hover:opacity-100 sm:block dark:text-sky-400" />
              </div>
              <p
                className={`truncate font-mono text-slate-400 dark:text-slate-500 ${
                  isCompact ? 'text-[10px] sm:text-[11px]' : 'text-[11px]'
                }`}
              >
                {extractHostname(tool.url)}
              </p>
            </a>

            {/* Action Buttons (hidden on mobile compact so title gets full width) */}
            <div
              className={`shrink-0 items-center gap-0.5 ${
                isCompact ? 'hidden sm:flex' : 'flex'
              }`}
            >
              {actionButtons}
            </div>
          </div>
        </div>

        <div className={`min-w-0 ${isCompact ? 'col-span-2 sm:col-span-1 sm:col-start-2' : 'col-start-2'}`}>
          <a
            {...linkProps}
            onClick={() => onVisit(tool.id)}
            className={`block wrap-anywhere text-slate-600 dark:text-slate-400 ${
              isCompact ? 'text-[11px] leading-snug sm:text-xs sm:leading-relaxed' : 'text-[12.5px] leading-relaxed'
            }`}
          >
            {tool.description}
          </a>
        </div>
      </div>

      {/* Bottom Badges Row */}
      <div
        className={`flex flex-wrap items-center justify-between gap-1 border-t border-slate-100 dark:border-slate-800/80 ${
          isCompact ? 'mt-2 pt-1.5 sm:mt-2.5 sm:pt-2' : 'mt-3.5 pt-2.5'
        }`}
      >
        <div className={`flex flex-wrap items-center ${isCompact ? 'gap-1 sm:gap-1.5' : 'gap-1.5'}`}>
          <span
            className={`inline-flex items-center rounded-md border px-1.5 py-0.5 font-medium ${
              isCompact ? 'text-[10px] sm:text-[10.5px]' : 'text-[10.5px]'
            } ${serverBadge.className}`}
          >
            {serverBadge.label}
          </span>

          <span
            className={`inline-flex items-center rounded-md border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-medium text-slate-600 dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-300 ${
              isCompact ? 'text-[10px] sm:text-[10.5px]' : 'text-[10.5px]'
            }`}
          >
            {LANG_LABEL[tool.language]}
          </span>

          {health?.chinaDirect === 'direct' && (
            <span
              title={
                health.latencyMs
                  ? `国内可直连（最近响应 ${health.latencyMs}ms）`
                  : '国内网络通常可直接访问'
              }
              className={`inline-flex items-center rounded-md border border-teal-500/30 bg-teal-500/12 px-1.5 py-0.5 font-medium whitespace-nowrap text-teal-700 dark:text-teal-300 ${
                isCompact ? 'text-[10px] sm:text-[10.5px]' : 'text-[10.5px]'
              }`}
            >
              国内直连
            </span>
          )}

          {health?.chinaDirect === 'slow' && (
            <span
              title={
                health.latencyMs
                  ? `国内可直连但海外线路响应较慢（最近响应 ${health.latencyMs}ms）`
                  : '国内可直连但海外线路响应偏慢'
              }
              className={`inline-flex items-center rounded-md border border-amber-500/30 bg-amber-500/12 px-1.5 py-0.5 font-medium whitespace-nowrap text-amber-700 dark:text-amber-300 ${
                isCompact ? 'text-[10px] sm:text-[10.5px]' : 'text-[10.5px]'
              }`}
            >
              直连较慢
            </span>
          )}

          {health?.chinaDirect === 'proxy' && (
            <span
              title="国内直连可能超时或无法打开"
              className={`inline-flex items-center rounded-md border border-orange-500/30 bg-orange-500/12 px-1.5 py-0.5 font-medium whitespace-nowrap text-orange-700 dark:text-orange-300 ${
                isCompact ? 'text-[10px] sm:text-[10.5px]' : 'text-[10.5px]'
              }`}
            >
              访问受限
            </span>
          )}

          {health?.available === 'down' && (
            <span
              title="最近巡检检测到目标站响应异常，可能暂时无法打开"
              className={`inline-flex items-center rounded-md border border-rose-500/35 bg-rose-500/12 px-1.5 py-0.5 font-medium whitespace-nowrap text-rose-700 dark:text-rose-300 ${
                isCompact ? 'text-[10px] sm:text-[10.5px]' : 'text-[10.5px]'
              }`}
            >
              暂不可用
            </span>
          )}

          {tool.platform === 'desktop' && (
            <span
              className={`items-center gap-0.5 rounded-md border border-violet-500/30 bg-violet-500/12 px-1.5 py-0.5 text-[10.5px] font-medium text-violet-700 dark:text-violet-300 ${
                isCompact ? 'hidden sm:inline-flex' : 'inline-flex'
              }`}
            >
              <Monitor className="h-2.5 w-2.5" />
              客户端
            </span>
          )}

          {tool.platform === 'plugin' && (
            <span
              className={`items-center gap-0.5 rounded-md border border-teal-500/30 bg-teal-500/12 px-1.5 py-0.5 text-[10.5px] font-medium text-teal-700 dark:text-teal-300 ${
                isCompact ? 'hidden sm:inline-flex' : 'inline-flex'
              }`}
            >
              <Plug className="h-2.5 w-2.5" />
              插件
            </span>
          )}

          {tool.isCustom && (
            <span className="inline-flex items-center rounded-md border border-fuchsia-500/30 bg-fuchsia-500/12 px-1.5 py-0.5 text-[10.5px] font-medium text-fuchsia-700 dark:text-fuchsia-300">
              自定义
            </span>
          )}

          {tool.riskWarning && (
            <button
              type="button"
              onClick={() => onOpenDetail(tool)}
              title={tool.riskWarning}
              className="inline-flex items-center gap-0.5 rounded-md border border-rose-500/35 bg-rose-500/12 px-1.5 py-0.5 text-[10.5px] font-medium text-rose-700 transition hover:bg-rose-500/20 dark:text-rose-300"
            >
              <AlertTriangle className="h-2.5 w-2.5" />
              {tool.riskBadge || '风险提示'}
            </button>
          )}
        </div>

        {/* Action buttons placed cleanly in bottom-right on mobile 2-col compact */}
        {isCompact && (
          <div className="flex shrink-0 items-center gap-0.5 sm:hidden">
            {actionButtons}
          </div>
        )}

        {!isCompact && tool.tags.length > 0 && (
          <div className="hidden items-center gap-1 sm:flex">
            {tool.tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="text-[11px] text-slate-400 dark:text-slate-500"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  )
}
