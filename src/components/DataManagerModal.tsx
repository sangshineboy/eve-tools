import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import {
  Check,
  Copy,
  Download,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react'
import type { BackupPayload } from '../types/tool'

interface DataManagerModalProps {
  open: boolean
  favoriteCount: number
  recentCount: number
  customCount: number
  onClose: () => void
  onExport: () => BackupPayload
  onImport: (payload: BackupPayload) => void
  onReset: () => void
}

export function DataManagerModal({
  open,
  favoriteCount,
  recentCount,
  customCount,
  onClose,
  onExport,
  onImport,
  onReset,
}: DataManagerModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!open) return
    setStatusMessage(null)
    setConfirmReset(false)
    setCopied(false)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const handleDownloadJson = () => {
    const payload = onExport()
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    const dateStamp = new Date().toISOString().slice(0, 10)
    a.href = url
    a.download = `eve-tools-backup-${dateStamp}.json`
    a.click()
    URL.revokeObjectURL(url)
    setStatusMessage({ type: 'success', text: '已导出本地备份文件（JSON）。' })
  }

  const handleCopyJson = async () => {
    try {
      const payload = onExport()
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2))
      setCopied(true)
      setStatusMessage({ type: 'success', text: '已复制备份 JSON 到剪贴板。' })
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setStatusMessage({ type: 'error', text: '复制失败，请使用导出文件功能。' })
    }
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as BackupPayload
        if (!parsed || typeof parsed !== 'object') {
          throw new Error('Invalid format')
        }
        onImport(parsed)
        setStatusMessage({
          type: 'success',
          text: '备份数据导入成功，收藏夹与自定义工具已同步恢复。',
        })
      } catch {
        setStatusMessage({
          type: 'error',
          text: '文件格式无效，请选择由 EVE 工具箱导出的 JSON 备份文件。',
        })
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = ''
      }
    }
    reader.readAsText(file)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-sky-400/25 dark:bg-[#0d1526]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              本地数据与收藏备份
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              参考菜鸟工具机制：数据仅保存在本机浏览器，支持跨设备导入导出
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭窗口"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {/* Stats */}
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090f1d]">
              <div className="font-mono-num text-lg font-bold text-amber-500 dark:text-amber-400">
                {favoriteCount}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                收藏工具
              </div>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090f1d]">
              <div className="font-mono-num text-lg font-bold text-cyan-500 dark:text-cyan-400">
                {recentCount}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                访问历史
              </div>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090f1d]">
              <div className="font-mono-num text-lg font-bold text-violet-500 dark:text-violet-400">
                {customCount}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                自定义链接
              </div>
            </div>
          </div>

          {statusMessage && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                statusMessage.type === 'success'
                  ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300'
              }`}
            >
              {statusMessage.text}
            </div>
          )}

          {/* Export / Import Buttons */}
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleDownloadJson}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-500 px-3 py-2.5 text-xs font-semibold text-white shadow-sm shadow-sky-500/20 hover:bg-sky-400 dark:text-slate-950"
              >
                <Download className="h-3.5 w-3.5" />
                导出备份文件
              </button>

              <button
                type="button"
                onClick={handleCopyJson}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-700 hover:border-sky-400 hover:text-sky-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    已复制 JSON
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    复制 JSON
                  </>
                )}
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-3 py-2.5 text-xs font-medium text-slate-700 transition hover:border-sky-400 hover:text-sky-600 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-300 dark:hover:border-sky-400/60 dark:hover:text-sky-300"
            >
              <Upload className="h-3.5 w-3.5" />
              从本地 JSON 文件恢复备份
            </button>
          </div>

          {/* Reset Danger Zone */}
          <div className="border-t border-slate-200/80 pt-3.5 dark:border-slate-800">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-rose-500 dark:hover:text-rose-400"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                恢复默认收藏与清空自定义工具
              </button>
            ) : (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3">
                <span className="text-xs text-rose-700 dark:text-rose-300">
                  确定清空自定义工具并重置收藏吗？
                </span>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-lg px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onReset()
                      setConfirmReset(false)
                      setStatusMessage({
                        type: 'success',
                        text: '已恢复初始默认收藏与本地状态。',
                      })
                    }}
                    className="rounded-lg bg-rose-500 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-600"
                  >
                    确认重置
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
