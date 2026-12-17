import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import {
  Check,
  ClipboardPaste,
  Copy,
  Download,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react'
import { SITE_NAME } from '../config/siteCompliance'
import type { BackupPayload } from '../types/tool'

function parseBackupPayload(raw: string): BackupPayload {
  const parsed = JSON.parse(raw.trim()) as Partial<BackupPayload>
  if (
    !parsed ||
    typeof parsed !== 'object' ||
    Array.isArray(parsed) ||
    (!Array.isArray(parsed.favorites) &&
      !Array.isArray(parsed.recents) &&
      !Array.isArray(parsed.customTools))
  ) {
    throw new Error('Invalid backup payload')
  }
  return parsed as BackupPayload
}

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
  const pasteTextareaRef = useRef<HTMLTextAreaElement>(null)
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [copied, setCopied] = useState(false)
  const [pastePanelOpen, setPastePanelOpen] = useState(false)
  const [pasteText, setPasteText] = useState('')

  useEffect(() => {
    if (!open) return
    setStatusMessage(null)
    setConfirmReset(false)
    setCopied(false)
    setPastePanelOpen(false)
    setPasteText('')
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const applyBackupJson = (raw: string, successText: string, errorText: string) => {
    try {
      const parsed = parseBackupPayload(raw)
      onImport(parsed)
      setPastePanelOpen(false)
      setPasteText('')
      setStatusMessage({ type: 'success', text: successText })
      return true
    } catch {
      setStatusMessage({ type: 'error', text: errorText })
      return false
    }
  }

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
      setStatusMessage({ type: 'error', text: '复制失败，请使用导出备份文件功能。' })
    }
  }

  const handlePasteJson = async () => {
    if (pastePanelOpen) {
      setPastePanelOpen(false)
      return
    }
    if (navigator.clipboard?.readText) {
      try {
        const clipText = (await navigator.clipboard.readText()).trim()
        if (clipText) {
          const ok = applyBackupJson(
            clipText,
            '已从剪贴板粘贴 JSON 并恢复备份，收藏夹与自定义工具已同步。',
            `剪贴板内容不是有效的 ${SITE_NAME} 备份 JSON，请在下方手动粘贴。`
          )
          if (ok) return
        }
      } catch {
        // 剪贴板读取受限或未授权时，展开手动粘贴输入框
      }
    }
    setPastePanelOpen(true)
    window.setTimeout(() => pasteTextareaRef.current?.focus(), 0)
  }

  const handleConfirmManualPaste = () => {
    if (!pasteText.trim()) {
      setStatusMessage({ type: 'error', text: '请先粘贴备份 JSON 内容。' })
      return
    }
    applyBackupJson(
      pasteText,
      'JSON 备份恢复成功，收藏夹与自定义工具已同步。',
      `JSON 格式无效，请粘贴由 ${SITE_NAME} 复制或导出的备份内容。`
    )
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      applyBackupJson(
        String(reader.result ?? ''),
        '备份数据导入成功，收藏夹与自定义工具已同步恢复。',
        `文件格式无效，请选择由 ${SITE_NAME} 导出的 JSON 备份文件。`
      )
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
    reader.readAsText(file)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-sky-400/25 dark:bg-[#0d1526]"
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
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleCopyJson}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-500 px-3 py-2.5 text-xs font-semibold text-white shadow-sm shadow-sky-500/20 transition hover:bg-sky-400 dark:text-slate-950"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    已复制 JSON
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    复制 JSON
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handlePasteJson}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-700 transition hover:border-sky-400 hover:text-sky-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-sky-400/60 dark:hover:text-sky-300"
              >
                <ClipboardPaste className="h-3.5 w-3.5" />
                粘贴 JSON
              </button>
            </div>

            {pastePanelOpen && (
              <div className="space-y-2 rounded-xl border border-sky-400/35 bg-slate-50/90 p-3 dark:bg-[#090f1d]">
                <textarea
                  ref={pasteTextareaRef}
                  rows={4}
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder="在此粘贴之前复制的备份 JSON 内容（Ctrl+V）..."
                  className="w-full resize-none rounded-lg border border-slate-200 bg-white px-2.5 py-2 font-mono text-xs text-slate-800 placeholder-slate-400 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-200 dark:placeholder-slate-500"
                />
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPastePanelOpen(false)
                      setPasteText('')
                    }}
                    className="rounded-lg px-2.5 py-1 text-xs text-slate-500 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:bg-slate-800"
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmManualPaste}
                    className="rounded-lg bg-sky-500 px-3 py-1 text-xs font-semibold text-white hover:bg-sky-400 dark:text-slate-950"
                  >
                    确认恢复
                  </button>
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleDownloadJson}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-700 transition hover:border-sky-400 hover:text-sky-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-sky-400/60 dark:hover:text-sky-300"
              >
                <Download className="h-3.5 w-3.5" />
                导出备份文件
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-3 py-2.5 text-xs font-medium text-slate-700 transition hover:border-sky-400 hover:text-sky-600 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-300 dark:hover:border-sky-400/60 dark:hover:text-sky-300"
              >
                <Upload className="h-3.5 w-3.5" />
                从本地 JSON 文件恢复备份
              </button>
            </div>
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
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3">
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
