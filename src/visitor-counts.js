const isLoopback = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const apiBase = import.meta.env.VITE_VISITOR_API_URL || (isLoopback ? 'http://127.0.0.1:4331' : '');
const officialOrigin = 'https://tools.xn--eve-0i3e503eduh.top';
const canReadVercount = !import.meta.env.VITE_VISITOR_API_URL && (isLoopback || location.origin === officialOrigin);
const countSelector = '[data-eve-visitor-counts]';
const dayKey = () => new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);

try {
  localStorage.removeItem('eve-privacy-choice-v2');
  localStorage.removeItem('eve-visitor-id-v1');
} catch {
  // Browsers can block local storage.
}
const legacyCookie = 'vercount_uv_' + location.host.replace(/[^a-zA-Z0-9_-]/g, '_');
document.cookie = legacyCookie + '=; Path=/; Max-Age=0; SameSite=Lax';

let counts = null;
let loading = false;
let countStatus = '正在加载访问统计…';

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

async function readJson(endpoint) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(endpoint, {
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: controller.signal,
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

async function readConfiguredCounts() {
  const data = await readJson(apiBase.replace(/\/+$/, '') + '/api/v1/visitors/tools');
  if (!validCount(data.today) || !validCount(data.total) ||
      data.total < data.today || typeof data.day !== 'string') {
    throw new Error('Invalid visitor counts');
  }
  const { todayViews, totalViews } = data;
  const validViews = validCount(todayViews) && validCount(totalViews) && totalViews >= todayViews;
  return { total: data.total, day: data.day, todayViews: validViews ? todayViews : null, totalViews: validViews ? totalViews : null };
}

async function readVercount(day) {
  const endpoint = new URL('https://events.vercount.one/api/v2/log');
  endpoint.searchParams.set('url', officialOrigin + '/daily/' + day);
  const { status, data } = await readJson(endpoint);
  if (status !== 'success' || !validCount(data?.site_uv) || !validCount(data?.site_pv) ||
      !validCount(data?.page_pv) || data.page_pv > data.site_pv) {
    throw new Error('Invalid Vercount statistics');
  }
  return { total: data.site_uv, day, todayViews: data.page_pv, totalViews: data.site_pv };
}

async function updateCounts() {
  if ((!apiBase && !canReadVercount) || !/^https?:$/.test(location.protocol)) {
    countStatus = '访客统计服务未配置';
    renderCounts();
    return;
  }
  const day = dayKey();
  if (loading || counts?.day === day) return;

  loading = true;
  countStatus = '正在加载访问统计…';
  renderCounts();
  try {
    if (apiBase) {
      try {
        counts = await readConfiguredCounts();
        return;
      } catch (error) {
        if (!canReadVercount) throw error;
      }
    }
    counts = await readVercount(day);
  } catch {
    countStatus = '访客统计暂不可用';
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
  void updateCounts();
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
