import { useEffect, useState } from 'react'
import {
  Check,
  Copy,
  ExternalLink,
  Mail,
  MessageSquarePlus,
  Users,
  X,
} from 'lucide-react'
import {
  CONTACT_EMAIL,
  GITHUB_ISSUES_URL,
  QQ_GROUP_JOIN_URL,
  QQ_GROUP_NUMBER,
} from '../config/siteCompliance'

interface ContactModalProps {
  open: boolean
  onClose: () => void
}

type CopiedTarget = 'qq' | 'email' | null

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
    } else {
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }
    return true
  } catch {
    // Ignore clipboard failures in restricted environments
    return false
  }
}

export function ContactModal({ open, onClose }: ContactModalProps) {
  const [copied, setCopied] = useState<CopiedTarget>(null)

  useEffect(() => {
    if (!open) return
    setCopied(null)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const handleCopy = async (target: Exclude<CopiedTarget, null>, text: string) => {
    if (!(await copyText(text))) return
    setCopied(target)
    window.setTimeout(() => setCopied((prev) => (prev === target ? null : prev)), 2000)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-xs sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-modal-title"
        className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-sky-400/25 dark:bg-[#0d1526] sm:max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200/80 px-4 py-3.5 sm:px-5 sm:py-4 dark:border-slate-800">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500/12 text-sky-600 dark:bg-sky-500/18 dark:text-sky-400">
              <Mail aria-hidden="true" className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <h2
                id="contact-modal-title"
                className="text-base font-bold text-slate-900 dark:text-slate-100"
              >
                反馈与申诉
              </h2>
              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                内容勘误、失效反馈与版权申诉
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="关闭反馈与申诉"
            className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X aria-hidden="true" className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-4 sm:p-5">
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            如发现内容有误、链接失效或涉及权利通知与版权申诉，请通过以下方式联系。
          </p>

          {/* 1. Email */}
          <section className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.05] p-4 dark:border-emerald-400/25 dark:bg-emerald-500/10">
            <div className="flex items-center gap-2">
              <Mail className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                电子邮箱（纠错与申诉首选）
              </h3>
            </div>
            <div className="mt-3 rounded-xl border border-emerald-500/25 bg-white/90 px-3.5 py-2.5 dark:border-emerald-400/20 dark:bg-slate-900/80">
              <span className="font-mono-num block text-sm font-semibold break-all text-slate-900 select-all dark:text-emerald-200">
                {CONTACT_EMAIL}
              </span>
              <div className="mt-2.5 flex w-full flex-wrap items-center gap-2 sm:w-auto">
                <button
                  type="button"
                  onClick={() => void handleCopy('email', CONTACT_EMAIL)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-emerald-400 hover:text-emerald-600 sm:flex-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:text-emerald-300"
                >
                  {copied === 'email' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      已复制
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      复制邮箱
                    </>
                  )}
                </button>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs shadow-emerald-500/25 transition hover:bg-emerald-500 sm:flex-none dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                >
                  <Mail className="h-3.5 w-3.5" />
                  发送邮件
                </a>
              </div>
            </div>
            <p className="mt-2.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              涉及版权申诉或内容下架，请附权属证明与具体页面链接，核实后第一时间处理。
            </p>
          </section>

          {/* 2. QQ Group */}
          <section className="rounded-xl border border-sky-500/30 bg-sky-500/[0.05] p-4 dark:border-sky-400/25 dark:bg-sky-500/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="h-4.5 w-4.5 text-sky-600 dark:text-sky-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  QQ 反馈群
                </h3>
              </div>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              用于反馈页面异常、链接失效或内容勘误（仅作站点维护反馈，群内禁止广告与违规内容）。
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
                    onClick={() => void handleCopy('qq', QQ_GROUP_NUMBER)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-sky-400 hover:text-sky-600 sm:flex-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:text-sky-300"
                  >
                    {copied === 'qq' ? (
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
          </section>

          {/* 3. GitHub Issues (public repository only) */}
          {GITHUB_ISSUES_URL && (
            <section className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-700/80 dark:bg-slate-900/60">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MessageSquarePlus className="h-4.5 w-4.5 text-slate-600 dark:text-slate-300" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    GitHub Issue
                  </h3>
                </div>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                熟悉 GitHub 的访客可直接提交内容勘误、页面异常或改进建议。
              </p>
              <div className="mt-3">
                <a
                  href={GITHUB_ISSUES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-sky-400 hover:text-sky-600 sm:w-auto dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-sky-400/60 dark:hover:text-sky-300"
                >
                  <span>前往 GitHub 提交 Issue</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
