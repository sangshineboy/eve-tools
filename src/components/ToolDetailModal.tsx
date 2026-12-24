import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  Lightbulb,
  Link2,
  Pencil,
  Server,
  ShieldCheck,
  Star,
  Trash2,
  X,
} from 'lucide-react'
import { CATEGORY_MAP } from '../data/categories'
import type { EveTool, SiteHealthItem } from '../types/tool'
import { extractHostname } from '../utils/iconMap'
import { buildSnapshotHref, resolveOutboundLink } from '../utils/outbound'
import { ToolIcon } from './ToolIcon'

interface ToolDetailModalProps {
  tool: EveTool | null
  isFavorite: boolean
  skipOutboundConfirm: boolean
  health?: SiteHealthItem
  relatedTools: EveTool[]
  onClose: () => void
  onToggleFavorite: (toolId: string) => void
  onToggleSkipOutboundConfirm: () => void
  onVisit: (toolId: string) => void
  onSelectRelated: (tool: EveTool) => void
  onEditCustom: (tool: EveTool) => void
  onDeleteCustom: (toolId: string) => void
}

export function ToolDetailModal({
  tool,
  isFavorite,
  skipOutboundConfirm,
  health,
  relatedTools,
  onClose,
  onToggleFavorite,
  onToggleSkipOutboundConfirm,
  onVisit,
  onSelectRelated,
  onEditCustom,
  onDeleteCustom,
}: ToolDetailModalProps) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setCopied(false)
  }, [tool?.id])

  useEffect(() => {
    if (!tool) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [tool, onClose])

  if (!tool) return null

  const category = CATEGORY_MAP[tool.category]
  const mainLinkProps = resolveOutboundLink(tool, skipOutboundConfirm)

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(tool.url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Fallback ignored
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-sky-400/25 dark:bg-[#0d1526]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 p-5 dark:border-slate-800">
          <div className="flex items-start gap-3.5">
            <ToolIcon tool={tool} size="xl" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {tool.name}
                </h2>
                {tool.enName && tool.enName !== tool.name && (
                  <span className="text-xs text-slate-400 dark:text-slate-500">
                    {tool.enName}
                  </span>
                )}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="rounded bg-slate-100 px-2 py-0.5 dark:bg-slate-800">
                  {category?.name}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Server className="h-3 w-3 text-sky-400" />
                  {tool.serverNote ??
                    (tool.server === 'cn'
                      ? '国服'
                      : tool.server === 'tq'
                        ? '欧服宁静'
                        : '全服通用')}
                </span>
                {tool.requiresEsi && (
                  <span className="rounded bg-sky-500/15 px-1.5 py-0.5 text-[11px] text-sky-600 dark:text-sky-300">
                    支持/需 ESI 授权
                  </span>
                )}
                {tool.openSource && (
                  <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[11px] text-emerald-700 dark:text-emerald-300">
                    开源项目
                  </span>
                )}
                {health?.chinaDirect === 'direct' && (
                  <span className="rounded bg-teal-500/15 px-1.5 py-0.5 text-[11px] font-medium text-teal-700 dark:text-teal-300">
                    国内直连{health.latencyMs ? ` · ${health.latencyMs}ms` : ''}
                  </span>
                )}
                {health?.chinaDirect === 'slow' && (
                  <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                    直连较慢{health.latencyMs ? ` · ${health.latencyMs}ms` : ''}
                  </span>
                )}
                {health?.chinaDirect === 'proxy' && (
                  <span className="rounded bg-orange-500/15 px-1.5 py-0.5 text-[11px] font-medium text-orange-700 dark:text-orange-300">
                    访问受限
                  </span>
                )}
                {health?.available === 'down' && (
                  <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[11px] font-medium text-rose-700 dark:text-rose-300">
                    最近巡检异常
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="关闭详情"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 p-5">
          <div>
            <h3 className="mb-1.5 text-xs font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500">
              功能介绍
            </h3>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {tool.detail || tool.description}
            </p>
          </div>

          {tool.riskWarning && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs leading-relaxed text-rose-800 dark:text-rose-200/95">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500 dark:text-rose-400" />
              <div>
                <span className="font-semibold">安全与封号风险提示：</span>
                {tool.riskWarning}
              </div>
            </div>
          )}

          {tool.tips && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/8 p-3.5 text-xs leading-relaxed text-amber-800 dark:text-amber-200/90">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500 dark:text-amber-400" />
              <div>
                <span className="font-semibold">使用建议：</span>
                {tool.tips}
              </div>
            </div>
          )}

          {/* URL & Copy */}
          <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-[#090f1d]">
            <div className="flex min-w-0 items-center gap-2">
              <Link2 className="h-4 w-4 shrink-0 text-slate-400" />
              <span className="truncate font-mono text-xs text-slate-600 dark:text-slate-300">
                {tool.url}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-sky-400 hover:text-sky-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:text-sky-300"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  已复制
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  复制网址
                </>
              )}
            </button>
          </div>

          {/* Backup / Sub-pages */}
          {tool.backupUrls && tool.backupUrls.length > 0 && (
            <div>
              <h3 className="mb-2 text-xs font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500">
                快捷子入口 / 下载页
              </h3>
              <div className="flex flex-wrap gap-2">
                {tool.backupUrls.map((sub, subIdx) => {
                  const subLinkProps = resolveOutboundLink(
                    tool,
                    skipOutboundConfirm,
                    subIdx
                  )
                  return (
                  <a
                    key={sub.url}
                    {...subLinkProps}
                    onClick={() => onVisit(tool.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-sky-400 hover:text-sky-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-sky-400/50 dark:hover:text-sky-300"
                  >
                    <span>{sub.label}</span>
                    <ExternalLink className="h-3 w-3 opacity-70" />
                  </a>
                  )
                })}
              </div>
            </div>
          )}

          {/* Tags */}
          {tool.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {tool.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800/90 dark:text-slate-400"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-4 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleFavorite(tool.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                  isFavorite
                    ? 'border-amber-400/50 bg-amber-500/15 text-amber-600 dark:text-amber-300'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-amber-400/50 hover:text-amber-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300'
                }`}
              >
                <Star
                  className="h-3.5 w-3.5"
                  fill={isFavorite ? 'currentColor' : 'none'}
                />
                {isFavorite ? '已收藏' : '加入收藏'}
              </button>

              {tool.isCustom && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onClose()
                      onEditCustom(tool)
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 hover:border-sky-400 hover:text-sky-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    编辑
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteCustom(tool.id)
                      onClose()
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-500/20 dark:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    删除
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={buildSnapshotHref(tool.id)}
                onClick={() => onVisit(tool.id)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-sky-400 hover:text-sky-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:text-sky-300"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-sky-500" />
                <span>安全跳转页</span>
              </a>

              <a
                {...mainLinkProps}
                onClick={() => onVisit(tool.id)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-sky-500/30 transition hover:bg-sky-400 dark:text-slate-950"
              >
                <span>访问 {extractHostname(tool.url)}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Outbound Snapshot Toggle Hint */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2 text-[11.5px] text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
            <span>
              当前外链模式：
              <strong className="font-semibold text-slate-700 dark:text-slate-200">
                {skipOutboundConfirm ? '点击直接跳转原站' : '经过外链安全提示页'}
              </strong>
            </span>
            <button
              type="button"
              onClick={onToggleSkipOutboundConfirm}
              className="font-medium text-sky-600 hover:underline dark:text-sky-400"
            >
              {skipOutboundConfirm ? '重新开启安全提示' : '改为直接跳转'}
            </button>
          </div>

          {/* Related Tools */}
          {relatedTools.length > 0 && (
            <div className="border-t border-slate-200/80 pt-4 dark:border-slate-800">
              <h3 className="mb-2 text-xs font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500">
                同分类相关工具
              </h3>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {relatedTools.slice(0, 4).map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onSelectRelated(rel)}
                    className="flex items-center gap-2.5 rounded-lg border border-slate-200/80 bg-slate-50/80 p-2 text-left transition hover:border-sky-400/50 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-sky-400/40"
                  >
                    <ToolIcon tool={rel} size="sm" />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-medium text-slate-800 dark:text-slate-200">
                        {rel.name}
                      </div>
                      <div className="truncate text-[11px] text-slate-400">
                        {extractHostname(rel.url)}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
