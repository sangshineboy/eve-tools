import { useEffect, useState } from 'react'
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
} from 'lucide-react'
import { SITE_NAME } from '../config/siteCompliance'
import { FullNoticeSections, WelcomePointsList } from './UsageNoticeContent'

interface WelcomeNoticeModalProps {
  open: boolean
  onAccept: () => void
}

export function WelcomeNoticeModal({
  open,
  onAccept,
}: WelcomeNoticeModalProps) {
  const [agreed, setAgreed] = useState(false)
  const [fullNoticeOpen, setFullNoticeOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    setAgreed(false)
    setFullNoticeOpen(false)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/75 p-2 backdrop-blur-xs sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome-notice-title"
        className="flex max-h-[calc(100dvh-1rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-sky-400/25 dark:bg-[#0d1526] sm:max-h-[88vh]"
      >
        <div className="flex shrink-0 items-start gap-3 border-b border-slate-200/90 bg-sky-500/[0.05] px-4 py-3.5 sm:px-5 sm:py-4 dark:border-slate-800 dark:bg-sky-500/10">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600 dark:bg-sky-500/20 dark:text-sky-400">
            <ShieldCheck aria-hidden="true" className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2
              id="welcome-notice-title"
              className="text-base font-bold text-slate-900 dark:text-slate-100"
            >
              使用本站前必读
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              欢迎来到 {SITE_NAME}，请先阅读以下访客须知
            </p>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
          <div className="rounded-xl border border-slate-200/90 bg-slate-50/90 p-3.5 sm:p-4 dark:border-slate-800 dark:bg-slate-900/60">
            <h3 className="mb-2 text-xs font-bold tracking-wide text-slate-800 dark:text-slate-200">
              访客须知（简洁要点）
            </h3>
            <WelcomePointsList />
          </div>

          <button
            type="button"
            aria-expanded={fullNoticeOpen}
            aria-controls="welcome-full-notice"
            onClick={() => setFullNoticeOpen((open) => !open)}
            className="mt-3 inline-flex w-full items-center justify-between gap-2 rounded-xl border border-sky-500/30 bg-sky-500/[0.06] px-3.5 py-2.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-500/12 dark:border-sky-400/25 dark:bg-sky-500/10 dark:text-sky-300 dark:hover:bg-sky-500/18"
          >
            <span className="flex min-w-0 items-center gap-1.5 text-left">
              <BookOpen aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              <span>
                {fullNoticeOpen
                  ? '收起完整版《使用本站前必读》'
                  : '展开查看完整版《使用本站前必读》'}
              </span>
            </span>
            {fullNoticeOpen ? (
              <ChevronUp aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <ChevronDown aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            )}
          </button>

          {fullNoticeOpen && (
            <div
              id="welcome-full-notice"
              className="mt-3 max-h-[42dvh] overflow-y-auto overscroll-contain rounded-xl border border-slate-200/90 bg-slate-50/60 p-3.5 sm:p-4 dark:border-slate-800 dark:bg-[#090f1d]/60"
            >
              <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-slate-100">
                完整版《使用本站前必读》
              </h3>
              <FullNoticeSections idPrefix="welcome" />
            </div>
          )}
        </div>

        <div className="flex shrink-0 flex-col gap-2.5 border-t border-slate-200/90 bg-slate-50/85 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5 dark:border-slate-800 dark:bg-[#090f1d]/90">
          <label className="flex cursor-pointer items-start gap-2 text-xs leading-relaxed text-slate-600 select-none dark:text-slate-300">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(event) => setAgreed(event.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-sky-600 focus:ring-sky-500 dark:border-slate-600 dark:bg-slate-800"
            />
            <span>我已阅读并同意《使用本站前必读》</span>
          </label>

          <button
            type="button"
            disabled={!agreed}
            onClick={onAccept}
            className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-sky-500/25 transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto sm:py-2 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
          >
            <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
            <span>确认并进入网站</span>
          </button>
        </div>
      </div>
    </div>
  )
}
