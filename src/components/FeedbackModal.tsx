import { useEffect, useState } from 'react'
import {
  Check,
  Copy,
  ExternalLink,
  MessageSquarePlus,
  PlayCircle,
  Users,
  X,
} from 'lucide-react'

const BILIBILI_TUTORIAL_URL = 'https://www.bilibili.com/video/BV1RJkez1E9f'
const QQ_GROUP_NUMBER = '684345223'
const QQ_GROUP_JOIN_URL = 'https://qm.qq.com/q/EPRc1bJbCU'
const GITHUB_ISSUES_URL =
  'https://github.com/sangshineboy/eve-tools/issues/new/choose'

interface FeedbackModalProps {
  open: boolean
  onClose: () => void
}

export function FeedbackModal({ open, onClose }: FeedbackModalProps) {
  const [copiedQq, setCopiedQq] = useState(false)

  useEffect(() => {
    if (!open) return
    setCopiedQq(false)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const handleCopyQq = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(QQ_GROUP_NUMBER)
      } else {
        const textarea = document.createElement('textarea')
        textarea.value = QQ_GROUP_NUMBER
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
      }
      setCopiedQq(true)
      window.setTimeout(() => setCopiedQq(false), 2000)
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedback-modal-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-sky-400/25 dark:bg-[#0d1526]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500/12 text-sky-600 dark:bg-sky-500/18 dark:text-sky-400">
              <MessageSquarePlus className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2
                id="feedback-modal-title"
                className="text-base font-bold text-slate-900 dark:text-slate-100"
              >
                投稿新站与问题反馈
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                推荐实用 EVE 工具、反馈失效链接或提出页面建议
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="关闭投稿与反馈弹窗"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-3.5 p-5">
          {/* Submission Guidelines */}
          <div className="rounded-xl border border-slate-200/85 bg-slate-50/90 px-3.5 py-2.5 text-[11.5px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-[#090f1d] dark:text-slate-400">
            <p>
              <strong className="text-slate-800 dark:text-slate-200">
                收录原则：
              </strong>
              仅收录公开网页工具及离线/ESI 合规项目；为保护账号安全，不收录多开预览、频道/日志预警类软件及联盟内部认证后台（如 SeAT）。
            </p>
            <p className="mt-1">
              <strong className="text-slate-800 dark:text-slate-200">
                报障提示：
              </strong>
              反馈站点打不开时，建议顺手说明所在区服（国服/欧服）及是否开启代理（部分国内站需直连）。
            </p>
          </div>

          {/* Primary 1: Bilibili Video Comments */}
          <div className="rounded-xl border border-pink-500/30 bg-pink-500/[0.05] p-4 dark:border-pink-400/25 dark:bg-pink-500/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <PlayCircle className="h-4.5 w-4.5 text-pink-600 dark:text-pink-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  B 站使用教程评论区
                </h3>
                <span className="rounded-full bg-pink-500/15 px-2 py-0.5 text-[10.5px] font-semibold text-pink-700 dark:text-pink-300">
                  主推 · 免加群
                </span>
              </div>
            </div>

            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              不想加群可直接去教程视频下方评论留言「推荐收录 xxx」或「xxx 链接打不开」，站长会及时查看处理。
            </p>

            <div className="mt-3">
              <a
                href={BILIBILI_TUTORIAL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-pink-500/35 bg-white/90 px-3.5 py-2 text-xs font-semibold text-pink-600 transition hover:bg-pink-500/12 sm:w-auto dark:border-pink-400/35 dark:bg-slate-900/80 dark:text-pink-300 dark:hover:bg-pink-500/20"
              >
                <span>前往 B 站视频评论区留言</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Primary 2: QQ Group */}
          <div className="rounded-xl border border-sky-500/30 bg-sky-500/[0.05] p-4 dark:border-sky-400/25 dark:bg-sky-500/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="h-4.5 w-4.5 text-sky-600 dark:text-sky-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  QQ 反馈交流群
                </h3>
                <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[10.5px] font-semibold text-sky-700 dark:text-sky-300">
                  主推 · 实时交流
                </span>
              </div>
            </div>

            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              第一时间报障、推荐宝藏站点或聊体验优化（群内禁止广告、RMT 及外挂/预警类软件）。
            </p>

            <div className="mt-3 rounded-xl border border-sky-500/25 bg-white/90 px-3.5 py-2.5 dark:border-sky-400/20 dark:bg-slate-900/80">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-baseline gap-2">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    QQ 群号
                  </span>
                  <span className="font-mono-num text-base font-bold tracking-wider text-slate-900 select-all dark:text-sky-200">
                    {QQ_GROUP_NUMBER}
                  </span>
                </div>

                <div className="flex w-full items-center gap-2 sm:w-auto">
                  <button
                    type="button"
                    onClick={handleCopyQq}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-sky-400 hover:text-sky-600 sm:flex-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:text-sky-300"
                  >
                    {copiedQq ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                        已复制
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        复制群号
                      </>
                    )}
                  </button>

                  <a
                    href={QQ_GROUP_JOIN_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-white shadow-xs shadow-sky-500/25 transition hover:bg-sky-400 sm:flex-none dark:text-slate-950"
                  >
                    <span>一键加群</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Secondary: GitHub Issues (low-key) */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3 text-[11.5px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <span>
              熟悉 GitHub 的玩家也可通过{' '}
              <a
                href={GITHUB_ISSUES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 font-medium text-sky-600 hover:underline dark:text-sky-400"
              >
                <span>GitHub Issues</span>
                <ExternalLink className="h-3 w-3" />
              </a>{' '}
              提交站点投稿、纠错或直接发起 PR。
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
