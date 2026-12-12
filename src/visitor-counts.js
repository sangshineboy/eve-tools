const isLoopback = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const apiBase = import.meta.env.VITE_VISITOR_API_URL || (isLoopback ? 'http://127.0.0.1:4331' : '');
const officialOrigin = 'https://tools.xn--eve-0i3e503eduh.top';
const isOfficialSite = location.origin === officialOrigin;
const canUseVercount = !import.meta.env.VITE_VISITOR_API_URL && (isLoopback || isOfficialSite);
const countSelector = '[data-eve-visitor-counts]';

const VERCOUNT_ENDPOINT = 'https://events.vercount.one/api/v2/log';
const LAST_VIEW_KEY = 'eve-tools:visitor-last-view:v1';
const UV_MARK_KEY = 'eve-tools:visitor-uv-counted:v1';
const VIEW_COOLDOWN_MS = 30 * 60 * 1000;

const dayKey = () => new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);

let counts = null;
let loading = false;
let countStatus = '正在加载访问统计…';
let memoryLastReport = { day: '', ts: 0 };
let memoryUvCounted = false;

function safeStorageGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeStorageSet(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function shouldReportVisit(day) {
  if (!isOfficialSite || document.hidden) return false;
  if (memoryLastReport.day === day && Date.now() - memoryLastReport.ts < VIEW_COOLDOWN_MS) {
    return false;
  }
  const raw = safeStorageGet(LAST_VIEW_KEY);
  if (!raw) return true;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return true;
    if (parsed.day !== day) return true;
    const lastTs = Number(parsed.ts);
    if (!Number.isFinite(lastTs)) return true;
    return Date.now() - lastTs >= VIEW_COOLDOWN_MS;
  } catch {
    return true;
  }
}

function isNewUniqueVisitor() {
  if (memoryUvCounted) return false;
  return safeStorageGet(UV_MARK_KEY) !== '1';
}

function markVisitRecorded(day) {
  const now = Date.now();
  memoryLastReport = { day, ts: now };
  memoryUvCounted = true;
  safeStorageSet(LAST_VIEW_KEY, JSON.stringify({ day, ts: now }));
  safeStorageSet(UV_MARK_KEY, '1');
}

function renderCounts() {
  const number = value => value?.toLocaleString('zh-CN') ?? '—';
  const metrics = counts && [
    `今日访问量 ${number(counts.todayViews)}${counts.todayViews == null ? '' : ' 次'}`,
    `总访问量 ${number(counts.totalViews)}${counts.totalViews == null ? '' : ' 次'}`,
    `总访问人数 ${number(counts.total)} 人`,
  ];
  document.querySelectorAll(countSelector).forEach(element => {
    if (!metrics) {
      if (element.textContent !== countStatus) element.textContent = countStatus;
      return;
    }
    if (element.children.length === metrics.length && metrics.every((text, index) => element.children[index].textContent === text)) return;
    element.replaceChildren(...metrics.map(text => {
      const metric = document.createElement('span');
      metric.className = 'whitespace-nowrap';
      metric.textContent = text;
      return metric;
    }));
  });
}

async function fetchJson(endpoint, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(endpoint, {
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: controller.signal,
      ...options,
    });
    if (!response.ok) throw new Error('Visitor statistics unavailable');
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

function validCount(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function parseVercountResponse(payload, day) {
  const { status, data } = payload || {};
  if (status !== 'success' || !validCount(data?.site_uv) || !validCount(data?.site_pv) ||
      !validCount(data?.page_pv) || data.page_pv > data.site_pv) {
    throw new Error('Invalid Vercount statistics');
  }
  return { total: data.site_uv, day, todayViews: data.page_pv, totalViews: data.site_pv };
}

async function readConfiguredCounts() {
  const data = await fetchJson(apiBase.replace(/\/+$/, '') + '/api/v1/visitors/tools');
  if (!validCount(data.today) || !validCount(data.total) ||
      data.total < data.today || typeof data.day !== 'string') {
    throw new Error('Invalid visitor counts');
  }
  const { todayViews, totalViews } = data;
  const validViews = validCount(todayViews) && validCount(totalViews) && totalViews >= todayViews;
  return { total: data.total, day: data.day, todayViews: validViews ? todayViews : null, totalViews: validViews ? totalViews : null };
}

async function readVercount(day) {
  const endpoint = new URL(VERCOUNT_ENDPOINT);
  endpoint.searchParams.set('url', officialOrigin + '/daily/' + day);
  const payload = await fetchJson(endpoint);
  return parseVercountResponse(payload, day);
}

async function reportVercount(day) {
  const dailyUrl = officialOrigin + '/daily/' + day;
  const payload = await fetchJson(VERCOUNT_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      url: dailyUrl,
      isNewUv: isNewUniqueVisitor(),
    }),
  });
  const parsed = parseVercountResponse(payload, day);
  markVisitRecorded(day);
  return parsed;
}

async function syncVercount(day) {
  if (shouldReportVisit(day)) {
    try {
      return await reportVercount(day);
    } catch {
      // Fall back to read-only GET if POST fails
    }
  }
  return readVercount(day);
}

async function updateCounts({ force = false } = {}) {
  if ((!apiBase && !canUseVercount) || !/^https?:$/.test(location.protocol)) {
    countStatus = '访客统计服务未配置';
    renderCounts();
    return;
  }
  const day = dayKey();
  if (loading) return;
  if (!force && counts?.day === day && !shouldReportVisit(day)) return;

  loading = true;
  if (!counts) {
    countStatus = '正在加载访问统计…';
    renderCounts();
  }
  try {
    if (apiBase) {
      try {
        counts = await readConfiguredCounts();
        return;
      } catch (error) {
        if (!canUseVercount) throw error;
      }
    }
    counts = await syncVercount(day);
  } catch {
    if (!counts) countStatus = '访客统计暂不可用';
  } finally {
    loading = false;
    renderCounts();
  }
}

let lastDay = dayKey();
setInterval(() => {
  const day = dayKey();
  if (day === lastDay) return;
  lastDay = day;
  counts = null;
  if (!document.hidden) void updateCounts({ force: true });
}, 30000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) void updateCounts();
});
new MutationObserver(records => {
  if (records.some(record => Array.from(record.addedNodes).some(node =>
    node instanceof Element && (node.matches(countSelector) || node.querySelector(countSelector))))) {
    renderCounts();
  }
}).observe(document.body, { childList: true, subtree: true });

void updateCounts();
