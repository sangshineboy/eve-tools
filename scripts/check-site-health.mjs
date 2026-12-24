#!/usr/bin/env node
/**
 * 零依赖站点可用性与国内直连巡检脚本（支持 Node.js 18+）
 *
 * 用法示例：
 *   1) 本地仓库内运行（自动读取 src/data/tools.ts 并输出 public/site-health.json）：
 *      node scripts/check-site-health.mjs
 *
 *   2) 阿里云宝塔面板计划任务（每日国内直连自动巡检，无需源码与 node_modules）：
 *      node /root/check-site-health.mjs \
 *        --targets=/www/wwwroot/eve-tools/site-health-targets.json \
 *        --out=/www/wwwroot/eve-tools/site-health.json \
 *        --source=cn-server
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

function parseArgs(argv) {
  const args = {}
  for (const item of argv) {
    if (item.startsWith('--')) {
      const eq = item.indexOf('=')
      if (eq === -1) {
        args[item.slice(2)] = true
      } else {
        args[item.slice(2, eq)] = item.slice(eq + 1)
      }
    }
  }
  return args
}

const args = parseArgs(process.argv.slice(2))
const CONCURRENCY = Math.max(1, Number(args.concurrency) || 6)
const TIMEOUT_MS = Math.max(2000, Number(args.timeout) || 8000)
const SLOW_THRESHOLD_MS = Math.max(1000, Number(args.slowMs) || 2500)
const SOURCE = String(args.source || 'cn-server')

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

const DOMESTIC_HOST_HINTS = [
  '.cn',
  '163.com',
  'baidu.com',
  'huijiwiki.com',
  'ceve-market.org',
  'tcloudbase.com',
  'navexor.top',
  'eveai.vip',
  'cs-eve.com',
]

function isLikelyDomesticSite(target) {
  if (target.server === 'cn') return true
  try {
    const host = new URL(target.url).hostname.toLowerCase()
    return DOMESTIC_HOST_HINTS.some(
      (hint) => host === hint || host.endsWith(hint)
    )
  } catch {
    return false
  }
}

function loadTargets() {
  if (args.targets) {
    const raw = fs.readFileSync(path.resolve(String(args.targets)), 'utf8')
    return JSON.parse(raw)
  }

  const repoToolsPath = path.resolve(__dirname, '..', 'src', 'data', 'tools.ts')
  if (fs.existsSync(repoToolsPath)) {
    const content = fs.readFileSync(repoToolsPath, 'utf8')
    const regex =
      /id:\s*'([^']+)'[\s\S]*?url:\s*'([^']+)'[\s\S]*?server:\s*'([^']+)'/g
    const targets = []
    let match
    while ((match = regex.exec(content)) !== null) {
      targets.push({ id: match[1], url: match[2], server: match[3] })
    }
    if (targets.length > 0) return targets
  }

  const localTargetsPath = path.resolve(process.cwd(), 'site-health-targets.json')
  if (fs.existsSync(localTargetsPath)) {
    return JSON.parse(fs.readFileSync(localTargetsPath, 'utf8'))
  }

  throw new Error(
    '未找到巡检目标列表，请通过 --targets=/path/to/site-health-targets.json 指定。'
  )
}

async function fetchWithTimeout(url, method) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  const started = Date.now()
  try {
    const res = await fetch(url, {
      method,
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'user-agent': USER_AGENT,
        accept:
          'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
    })
    // Discard body to free socket promptly
    try {
      await res.body?.cancel()
    } catch {
      // ignore
    }
    return { ok: true, status: res.status, latencyMs: Date.now() - started }
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
      latencyMs: Date.now() - started,
    }
  } finally {
    clearTimeout(timer)
  }
}

async function probeTarget(target, checkedAt) {
  let result = await fetchWithTimeout(target.url, 'HEAD')
  if (
    !result.ok ||
    result.status === 405 ||
    result.status === 403 ||
    result.status === 501
  ) {
    const getResult = await fetchWithTimeout(target.url, 'GET')
    if (getResult.ok || !result.ok) {
      result = getResult
    }
  }

  if (result.ok) {
    // 2xx/3xx/401/403/405/429 mean the host is reachable directly (including WAF/Cloudflare challenges)
    const isServerError = result.status >= 500
    const chinaDirect =
      !isServerError && result.latencyMs >= SLOW_THRESHOLD_MS
        ? 'slow'
        : 'direct'
    return {
      available: isServerError ? 'down' : 'up',
      chinaDirect,
      statusCode: result.status,
      latencyMs: result.latencyMs,
      checkedAt,
    }
  }

  // Request timed out / reset / DNS blocked
  if (SOURCE === 'cn-server' && !isLikelyDomesticSite(target)) {
    return {
      available: 'up',
      chinaDirect: 'proxy',
      checkedAt,
    }
  }

  return {
    available: 'down',
    chinaDirect: isLikelyDomesticSite(target) ? 'direct' : 'proxy',
    checkedAt,
  }
}

function getBeijingDateString() {
  const now = new Date(Date.now() + 8 * 3600 * 1000)
  return now.toISOString().slice(0, 10)
}

async function main() {
  const targets = loadTargets()
  const checkedAt = getBeijingDateString()
  const items = {}
  let cursor = 0
  let completed = 0

  console.log(
    `[site-health] 开始巡检 ${targets.length} 个站点（并发 ${CONCURRENCY}，超时 ${TIMEOUT_MS}ms，来源 ${SOURCE}）...`
  )

  async function worker() {
    while (cursor < targets.length) {
      const current = targets[cursor++]
      const record = await probeTarget(current, checkedAt)
      items[current.id] = record
      completed += 1
      if (completed % 15 === 0 || completed === targets.length) {
        console.log(`[site-health] 进度：${completed}/${targets.length}`)
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()))

  const report = {
    generatedAt: checkedAt,
    source: SOURCE,
    items,
  }

  const defaultOut = fs.existsSync(path.resolve(__dirname, '..', 'public'))
    ? path.resolve(__dirname, '..', 'public', 'site-health.json')
    : path.resolve(process.cwd(), 'site-health.json')
  const outPath = args.out ? path.resolve(String(args.out)) : defaultOut
  const tmpPath = `${outPath}.tmp`

  fs.mkdirSync(path.dirname(outPath), { recursive: true })
  fs.writeFileSync(tmpPath, JSON.stringify(report, null, 2) + '\n', 'utf8')
  fs.renameSync(tmpPath, outPath)

  const list = Object.values(items)
  const upCount = list.filter((x) => x.available === 'up').length
  const directCount = list.filter(
    (x) => x.chinaDirect === 'direct' || x.chinaDirect === 'slow'
  ).length
  const slowCount = list.filter((x) => x.chinaDirect === 'slow').length
  const restrictedCount = list.filter((x) => x.chinaDirect === 'proxy').length
  console.log(
    `[site-health] 完成！可用 ${upCount}/${targets.length}，国内可直连 ${directCount}（其中较慢 ${slowCount}），访问受限 ${restrictedCount} -> ${outPath}`
  )
}

main().catch((err) => {
  console.error('[site-health] 执行失败：', err)
  process.exit(1)
})
