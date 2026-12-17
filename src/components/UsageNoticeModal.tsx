import { useEffect } from 'react'
import { CheckCircle2, Mail, X } from 'lucide-react'
import { CONTACT_EMAIL, SITE_NAME } from '../config/siteCompliance'
import { FullNoticeSections } from './UsageNoticeContent'

interface UsageNoticeModalProps {
  open: boolean
  onClose: () => void
}

export function UsageNoticeModal({ open, onClose }: UsageNoticeModalProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-xs sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="usage-notice-title"
        className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-sky-400/25 dark:bg-[#0d1526] sm:max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200/80 px-4 py-3.5 sm:px-5 sm:py-4 dark:border-slate-800">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500/12 text-sky-600 dark:bg-sky-500/18 dark:text-sky-400">
              <CheckCircle2 aria-hidden="true" className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <h2
                id="usage-notice-title"
                className="text-base font-bold text-slate-900 dark:text-slate-100"
              >
                使用本站前必读
              </h2>
              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                {SITE_NAME} · 完整声明
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="关闭使用本站前必读"
            className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X aria-hidden="true" className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5">
          <FullNoticeSections idPrefix="usage" />
          <p className="mt-4 flex items-center gap-1.5 border-t border-slate-200/80 pt-3 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <Mail aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            <span>联系邮箱：{CONTACT_EMAIL}</span>
          </p>
        </div>
      </div>
    </div>
  )
}
