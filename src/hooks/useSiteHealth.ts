import { useEffect, useMemo, useState } from 'react'
import { BASELINE_SITE_HEALTH } from '../data/siteHealth'
import { DEFAULT_EVE_TOOLS } from '../data/tools'
import type { SiteHealthItem, SiteHealthReport } from '../types/tool'

export interface SiteHealthSummary {
  total: number
  availableCount: number
  unavailableCount: number
  availabilityRate: number
  directCount: number
  slowCount: number
  proxyCount: number
  directRate: number
  generatedAt: string
  source: SiteHealthReport['source']
}

function isValidHealthItem(value: unknown): value is SiteHealthItem {
  if (!value || typeof value !== 'object') return false
  const item = value as Record<string, unknown>
  const validAvail =
    item.available === 'up' ||
    item.available === 'down' ||
    item.available === 'unknown'
  const validDirect =
    item.chinaDirect === 'direct' ||
    item.chinaDirect === 'slow' ||
    item.chinaDirect === 'proxy' ||
    item.chinaDirect === 'unknown'
  return validAvail && validDirect
}

function mergeHealthReport(remote: unknown): SiteHealthReport | null {
  if (!remote || typeof remote !== 'object') return null
  const raw = remote as Record<string, unknown>
  if (!raw.items || typeof raw.items !== 'object') return null

  const mergedItems: Record<string, SiteHealthItem> = {
    ...BASELINE_SITE_HEALTH.items,
  }
  let validEntries = 0

  for (const [id, item] of Object.entries(raw.items as Record<string, unknown>)) {
    if (isValidHealthItem(item)) {
      mergedItems[id] = {
        available: item.available,
        chinaDirect: item.chinaDirect,
        statusCode:
          typeof item.statusCode === 'number' ? item.statusCode : undefined,
        latencyMs:
          typeof item.latencyMs === 'number' ? item.latencyMs : undefined,
        checkedAt:
          typeof item.checkedAt === 'string'
            ? item.checkedAt
            : typeof raw.generatedAt === 'string'
              ? raw.generatedAt
              : BASELINE_SITE_HEALTH.generatedAt,
      }
      validEntries += 1
    }
  }

  if (validEntries === 0) return null

  const source =
    raw.source === 'cn-server' ||
    raw.source === 'global' ||
    raw.source === 'merged' ||
    raw.source === 'baseline'
      ? raw.source
      : 'cn-server'

  return {
    generatedAt:
      typeof raw.generatedAt === 'string'
        ? raw.generatedAt
        : BASELINE_SITE_HEALTH.generatedAt,
    source,
    items: mergedItems,
  }
}

export function useSiteHealth(jsonUrl = './site-health.json') {
  const [report, setReport] = useState<SiteHealthReport>(BASELINE_SITE_HEALTH)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!/^https?:$/.test(window.location.protocol)) return

    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 5000)

    fetch(jsonUrl, {
      cache: 'no-cache',
      credentials: 'omit',
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const merged = mergeHealthReport(data)
        if (merged) setReport(merged)
      })
      .catch(() => {
        // Fallback silently to built-in baseline
      })
      .finally(() => {
        window.clearTimeout(timeout)
      })

    return () => {
      controller.abort()
      window.clearTimeout(timeout)
    }
  }, [jsonUrl])

  const summary = useMemo<SiteHealthSummary>(() => {
    const total = DEFAULT_EVE_TOOLS.length
    let availableCount = 0
    let unavailableCount = 0
    let directCount = 0
    let slowCount = 0
    let proxyCount = 0

    for (const tool of DEFAULT_EVE_TOOLS) {
      const item = report.items[tool.id]
      if (!item) continue
      if (item.available === 'up') availableCount += 1
      else if (item.available === 'down') unavailableCount += 1

      if (item.chinaDirect === 'direct') directCount += 1
      else if (item.chinaDirect === 'slow') slowCount += 1
      else if (item.chinaDirect === 'proxy') proxyCount += 1
    }

    const chinaAccessibleCount = directCount + slowCount
    const availabilityRate =
      total > 0 ? Math.round((availableCount / total) * 1000) / 10 : 0
    const directRate =
      total > 0 ? Math.round((chinaAccessibleCount / total) * 1000) / 10 : 0

    return {
      total,
      availableCount,
      unavailableCount,
      availabilityRate,
      directCount: chinaAccessibleCount,
      slowCount,
      proxyCount,
      directRate,
      generatedAt: report.generatedAt,
      source: report.source,
    }
  }, [report])

  return {
    report,
    healthMap: report.items,
    summary,
  }
}
