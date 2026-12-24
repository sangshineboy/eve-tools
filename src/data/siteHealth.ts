import { DEFAULT_EVE_TOOLS } from './tools'
import type { SiteHealthItem, SiteHealthReport } from '../types/tool'

export const BASELINE_HEALTH_DATE = '2026-12-24'

/**
 * 初始基线中已知国内直连受限或常无法直接打开的站点 ID。
 * 当部署目录存在由国内服务器定时巡检生成的 `./site-health.json` 时，
 * 运行时会自动优先采用实测数据覆盖此基线。
 */
const BASELINE_PROXY_IDS = new Set<string>([
  // GitHub 及 GitHub Pages（国内直连不稳定）
  'pyfa',
  'pathfinder',
  'jeveassets',
  'evemon',
  'eve-exploration-guide',
  // 欧服官方海外节点（国内部分运营商直连缓慢或受限）
  'eve-tq-official',
  'eve-excel-addin',
  'eve-status',
  'eve-developers',
  'eve-support',
  'eve-forums',
  // 实测海外正常（HTTP 200），但国内直连常无法打开
  'anoik-is',
])

/**
 * 初始基线中国内可直连但海外线路响应偏慢的站点 ID。
 */
const BASELINE_SLOW_IDS = new Set<string>([
  'dotlan',
  'evetools-br',
  'warbeacon',
  'qsna',
  'winterco-site',
  'winterco-forums',
])

const baselineItems: Record<string, SiteHealthItem> = {}

for (const tool of DEFAULT_EVE_TOOLS) {
  const chinaDirect = BASELINE_PROXY_IDS.has(tool.id)
    ? 'proxy'
    : BASELINE_SLOW_IDS.has(tool.id)
      ? 'slow'
      : 'direct'
  baselineItems[tool.id] = {
    available: 'up',
    chinaDirect,
    checkedAt: BASELINE_HEALTH_DATE,
  }
}

export const BASELINE_SITE_HEALTH: SiteHealthReport = {
  generatedAt: BASELINE_HEALTH_DATE,
  source: 'baseline',
  items: baselineItems,
}
