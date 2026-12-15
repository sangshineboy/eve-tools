import type { EveTool } from '../types/tool'

export const SKIP_OUTBOUND_STORAGE_KEY = 'eve-tools:skip-outbound-confirm:v1'
export const DEFAULT_VERIFIED_AT = '2026-12-06'

export function readSkipOutbound(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const raw = window.localStorage.getItem(SKIP_OUTBOUND_STORAGE_KEY)
    return raw === '1' || raw === 'true'
  } catch {
    return false
  }
}

export function writeSkipOutbound(skip: boolean): void {
  if (typeof window === 'undefined') return
  try {
    if (skip) {
      window.localStorage.setItem(SKIP_OUTBOUND_STORAGE_KEY, '1')
    } else {
      window.localStorage.removeItem(SKIP_OUTBOUND_STORAGE_KEY)
    }
  } catch {
    // Ignore storage quota / private-mode restrictions
  }
}

export function subscribeSkipOutbound(
  onChange: (skip: boolean) => void
): () => void {
  if (typeof window === 'undefined') return () => {}
  const sync = () => onChange(readSkipOutbound())
  const onStorage = (e: StorageEvent) => {
    if (e.key === SKIP_OUTBOUND_STORAGE_KEY || e.key === null) sync()
  }
  const onVisibility = () => {
    if (document.visibilityState === 'visible') sync()
  }
  window.addEventListener('storage', onStorage)
  window.addEventListener('pageshow', sync)
  window.addEventListener('focus', sync)
  document.addEventListener('visibilitychange', onVisibility)
  return () => {
    window.removeEventListener('storage', onStorage)
    window.removeEventListener('pageshow', sync)
    window.removeEventListener('focus', sync)
    document.removeEventListener('visibilitychange', onVisibility)
  }
}

export function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export function buildSnapshotHref(
  toolId: string,
  subIndex?: number,
  basePath = './go/'
): string {
  const params = new URLSearchParams()
  params.set('id', toolId)
  if (typeof subIndex === 'number' && Number.isInteger(subIndex) && subIndex >= 0) {
    params.set('sub', String(subIndex))
  }
  return `${basePath}?${params.toString()}`
}

export function buildWaybackUrl(targetUrl: string): string {
  return `https://web.archive.org/web/*/${targetUrl}`
}

export function resolveOutboundLink(
  tool: Pick<EveTool, 'id' | 'url' | 'backupUrls'>,
  skipOutboundConfirm: boolean,
  subIndex?: number
): { href: string; target?: '_blank'; rel?: string } {
  const targetUrl =
    typeof subIndex === 'number' && tool.backupUrls?.[subIndex]
      ? tool.backupUrls[subIndex].url
      : tool.url

  if (skipOutboundConfirm) {
    return {
      href: targetUrl,
      target: '_blank',
      rel: 'noopener noreferrer',
    }
  }

  return {
    href: buildSnapshotHref(tool.id, subIndex),
  }
}
