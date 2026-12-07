import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  PlayCircle,
  ShieldAlert,
  X,
} from 'lucide-react'

export const DISCLAIMER_STORAGE_KEY = 'eve-tools:disclaimer-accepted:v1'

const EVE_THIRD_PARTY_POLICY_URL =
  'https://support.eveonline.com/hc/en-us/articles/8564030965660-Third-Party-Policies'

function EveThirdPartyPolicyLink() {
  return (
    <a
      href={EVE_THIRD_PARTY_POLICY_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 rounded-lg border border-sky-500/35 bg-sky-500/10 px-2.5 py-1.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-500/20 dark:border-sky-400/35 dark:text-sky-300"
    >
      欧服官方第三方工具政策
      <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
    </a>
  )
}

interface RuleGroup {
  category: string
  items: string[]
  highlightItems?: string[]
}

const NETEASE_FORBIDDEN_GROUPS: RuleGroup[] = [
  {
    category: '硬件类',
    items: ['DMA', 'KMbox', '同步器', '融合器等'],
    highlightItems: ['同步器'],
  },
  {
    category: '模拟 / 辅助类',
    items: ['预警插件', '按键精灵等'],
    highlightItems: ['预警插件', '按键精灵等'],
  },
  {
    category: '黑客 / 调试 / 监控工具',
    items: [
      'CheatEngine',
      'YDArk',
      'PowerTool',
      'PCHunter',
      'PYArk',
      'APIMonitor',
      'ProcMon',
      'x96dbg',
      'Windbg',
      'Ollydbg',
      'ProcExplorer',
      'ProcessHacker',
      'ProcessMonitor',
      'DbgPlugin',
      'noOne',
      'Ke64',
      'CrazyDbg 等',
    ],
  },
]

const NETEASE_DISCOURAGED_GROUPS: RuleGroup[] = [
  {
    category: '模拟与脚本类',
    items: [
      'AutoHotkey (AHK)',
      'DD键鼠驱动',
      'aardio',
      '大漠插件',
      'Python 脚本',
      '掘金大师',
      '代理 IP',
      '命令行工具等',
    ],
  },
  {
    category: '远程控制 / 云游戏类',
    items: [
      'TeamViewer',
      '向日葵',
      'ToDesk',
      'MouseWithoutBordersHelper',
      '云游戏等',
    ],
  },
  {
    category: '虚拟机类',
    items: ['VirtualBox', 'VMware 等'],
  },
]

function NeteaseRulesGrid({ compact = false }: { compact?: boolean }) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {/* Forbidden */}
        <div
          className={`rounded-xl border border-rose-500/30 bg-rose-500/[0.06] dark:border-rose-400/25 dark:bg-rose-500/10 ${
            compact ? 'p-3' : 'p-3.5'
          }`}
        >
          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-rose-700 dark:text-rose-300">
            <Ban className="h-3.5 w-3.5 shrink-0" />
            <span>运行游戏时【禁止】使用（高封号风险）</span>
          </div>
          <div className="space-y-2 text-[11.5px] leading-relaxed">
            {NETEASE_FORBIDDEN_GROUPS.map((group) => (
              <div key={group.category}>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {group.category}：
                </span>
                <span className="text-slate-600 dark:text-slate-300">
                  {group.items.map((item, idx) => {
                    const isHighlight = group.highlightItems?.includes(item)
                    return (
                      <span key={item}>
                        {idx > 0 && '、'}
                        {isHighlight ? (
                          <strong className="rounded bg-rose-500/15 px-1 py-0.5 font-semibold text-rose-700 dark:bg-rose-500/25 dark:text-rose-200">
                            {item}
                          </strong>
                        ) : (
                          item
                        )}
                      </span>
                    )
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Discouraged */}
        <div
          className={`rounded-xl border border-amber-500/30 bg-amber-500/[0.06] dark:border-amber-400/25 dark:bg-amber-500/10 ${
            compact ? 'p-3' : 'p-3.5'
          }`}
        >
          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>运行游戏时【不建议】使用（易触发验证/封禁）</span>
          </div>
          <div className="space-y-2 text-[11.5px] leading-relaxed">
            {NETEASE_DISCOURAGED_GROUPS.map((group) => (
              <div key={group.category}>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {group.category}：
                </span>
                <span className="text-slate-600 dark:text-slate-300">
                  {group.items.join('、')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
        <span>
          依据网易《星战前夜：晨曦》官方公告整理：同时运行上述软硬件可能触发动态视觉验证或不同时长的账号封禁，具体请以官方最新公告为准。国服与欧服（宁静服）均严禁按键同步、自动化脚本及非官方渠道线下现金交易（RMT）。
        </span>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <a
            href="https://evepc.163.com/shuguang/news/official/20250311/37751_1217817.html"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 font-medium text-sky-600 hover:underline dark:text-sky-400"
          >
            <span>查看网易官方原公告</span>
            <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href="https://support.eveonline.com/hc/en-us/articles/7370633552284-Real-Money-Trading-RMT"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 font-medium text-sky-600 hover:underline dark:text-sky-400"
          >
            <span>欧服官方 RMT 规定</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  )
}

interface SafetyNoticeBannerProps {
  onOpenDisclaimerModal: () => void
}

export function SafetyNoticeBanner({
  onOpenDisclaimerModal,
}: SafetyNoticeBannerProps) {
  const [expanded, setExpanded] = useState(false)

  return (
    <section
      aria-label="免责声明与官方第三方工具政策"
      className="rounded-xl border border-rose-500/30 bg-gradient-to-r from-rose-500/[0.08] via-amber-500/[0.05] to-white/90 px-4 py-3 shadow-xs backdrop-blur-sm dark:border-rose-400/25 dark:from-rose-500/12 dark:via-amber-500/[0.06] dark:to-[#0e1728]/90"
    >
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-start gap-2.5 xl:min-w-0 xl:flex-1">
          <ShieldAlert className="mt-0.5 h-4.5 w-4.5 shrink-0 text-rose-600 dark:text-rose-400" />
          <div className="min-w-0 flex-1 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
            <span className="font-bold text-rose-700 dark:text-rose-300">
              免责与防封提醒：
            </span>
            本站已主动不收录多开预览与频道/日志预警类高风险桌面工具，仅做网页端及离线/ESI 工具导航；
            <strong className="font-semibold text-slate-900 dark:text-white">
              使用任何第三方软件导致触发验证或封号均由用户自行承担责任，与本站无关
            </strong>
            （网易国服已明文禁止
            <strong className="mx-0.5 font-semibold text-rose-700 dark:text-rose-300">
              「预警插件」
            </strong>
            等软硬件，可展开下方官方名单自查）。
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 xl:shrink-0">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-lg border border-rose-500/35 bg-white/90 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-500/10 dark:border-rose-400/35 dark:bg-slate-900/75 dark:text-rose-300 dark:hover:bg-rose-500/20"
          >
            <span>
              {expanded ? '收起国服官方禁/慎用名单' : '网易国服官方禁/慎用名单'}
            </span>
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>

          <EveThirdPartyPolicyLink />

          <button
            type="button"
            onClick={onOpenDisclaimerModal}
            className="rounded-lg border border-slate-200/90 bg-white/85 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-sky-400 hover:text-sky-600 dark:border-slate-700 dark:bg-slate-900/75 dark:text-slate-300 dark:hover:text-sky-300"
          >
            完整免责声明
          </button>

          <a
            href="https://www.bilibili.com/video/BV1RJkez1E9f"
            target="_blank"
            rel="noopener noreferrer"
            title="前往 B 站观看 EVE 工具箱视频使用教程"
            className="inline-flex items-center gap-1 rounded-lg border border-pink-500/35 bg-pink-500/10 px-2.5 py-1.5 text-xs font-semibold text-pink-600 transition hover:bg-pink-500/18 dark:border-pink-400/35 dark:bg-pink-500/15 dark:text-pink-300 dark:hover:bg-pink-500/25"
          >
            <PlayCircle className="h-3.5 w-3.5" />
            <span>使用教程</span>
          </a>
        </div>
      </div>

      {expanded && (
        <div className="mt-3 border-t border-rose-500/20 pt-3 dark:border-rose-400/20">
          <NeteaseRulesGrid compact />
        </div>
      )}
    </section>
  )
}

interface DisclaimerModalProps {
  open: boolean
  requireAck: boolean
  onAccept: () => void
  onClose: () => void
}

export function DisclaimerModal({
  open,
  requireAck,
  onAccept,
  onClose,
}: DisclaimerModalProps) {
  useEffect(() => {
    if (!open || requireAck) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, requireAck, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
      onClick={requireAck ? undefined : onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="disclaimer-modal-title"
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-rose-500/35 bg-white shadow-2xl dark:border-rose-400/30 dark:bg-[#0d1526]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200/90 bg-rose-500/[0.06] px-5 py-4 dark:border-slate-800 dark:bg-rose-500/10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="disclaimer-modal-title"
                className="text-base font-bold text-slate-900 dark:text-slate-100"
              >
                免责声明与安全使用须知（请先阅读）
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                第三方工具使用风险与国服、欧服官方规定
              </p>
            </div>
          </div>

          {!requireAck && (
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭免责声明"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="space-y-4 overflow-y-auto p-5">
          {/* Disclaimer points */}
          <div className="rounded-xl border border-slate-200/90 bg-slate-50/90 p-4 dark:border-slate-800 dark:bg-slate-900/60">
            <h3 className="mb-2 text-xs font-bold tracking-wide text-slate-800 uppercase dark:text-slate-200">
              一、本站免责声明
            </h3>
            <ol className="list-decimal space-y-2 pl-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              <li>
                <strong className="text-slate-900 dark:text-white">
                  仅作信息聚合与网址导航：
                </strong>
                为降低账号风控隐患，本站已主动不收录多开窗口预览、频道/日志预警类桌面工具，仅整理收录公开网页工具及离线/ESI 开源项目链接；本站不开发、不托管、不运营任何第三方软件，亦不对其安全性、可用性与合规性作任何担保。
              </li>
              <li>
                <strong className="text-rose-700 dark:text-rose-300">
                  封号及风控风险完全由使用者自负：
                </strong>
                国服（网易晨曦/曙光）与欧服（宁静服）的用户协议及反作弊检测策略随时可能调整。
                <strong>
                  若您因下载或使用本站收录或自行获取的任何第三方软件、插件或脚本导致触发安全验证、功能限制或账号封禁，相关后果由使用者本人完全承担，本站及站长概不负责，请勿向本站追责或维权。
                </strong>
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  合规操作与 ESI 说明：
                </strong>
                纯网页查价、星图、百科与战报站均不触碰游戏客户端；标有 ESI 的欧服工具均通过欧服官方 OAuth 授权，不经手账号密码且可随时在官网撤销。请务必从官网或原始开源仓库下载软件，严禁按键同步（Input Broadcasting）、内存修改、自动化脚本以及非官方渠道现金交易（RMT）。
              </li>
            </ol>
          </div>

          {/* Official NetEase List */}
          <div>
            <h3 className="mb-2 text-xs font-bold tracking-wide text-slate-800 uppercase dark:text-slate-200">
              二、网易国服《星战前夜：晨曦》官方禁止 / 不建议使用软硬件列表
            </h3>
            <NeteaseRulesGrid />
          </div>

          <section className="space-y-2 rounded-xl border border-slate-200/90 bg-slate-50/90 p-4 dark:border-slate-800 dark:bg-slate-900/60">
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">
              三、欧服（宁静服）第三方工具规定
            </h3>
            <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              官方禁止修改客户端、抓取游戏缓存和使用机器人软件。使用第三方程序获取不公平优势、超出其预定用途或违反用户协议，可能导致封号。使用前请查阅官方英文原文。
            </p>
            <EveThirdPartyPolicyLink />
          </section>
        </div>

        {/* Footer Action */}
        <div className="flex flex-col gap-2.5 border-t border-slate-200/90 bg-slate-50/80 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-[#090f1d]/90">
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {requireAck
              ? '确认后将记住您的选择，不再重复弹出；您随时可在页面顶部或页脚重温本说明。'
              : '安全飞船，合规游戏。Fly Safe o7'}
          </p>

          <button
            type="button"
            onClick={requireAck ? onAccept : onClose}
            className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-rose-500/25 transition hover:bg-rose-500 sm:w-auto sm:py-2 dark:bg-rose-500 dark:hover:bg-rose-400"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>
              {requireAck
                ? '我已阅读并知晓风险自负，继续进入'
                : '我已知晓，关闭'}
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}
