import type { ToolCategory } from '../types/tool'

export const TOOL_CATEGORIES: ToolCategory[] = [
  {
    id: 'market',
    name: '市场行情与估值',
    shortName: '市场估值',
    description: '各星域买卖订单查询、快速资产估值、倒货套利与市场趋势分析',
    icon: 'TrendingUp',
    accentClass: 'text-amber-400 bg-amber-500/12 border-amber-500/25',
  },
  {
    id: 'fitting',
    name: '舰船装配与模拟',
    shortName: '舰船装配',
    description: '离线配船模拟器、配船方案社区、深渊突变装备查询与配装分享',
    icon: 'Crosshair',
    accentClass: 'text-sky-400 bg-sky-500/12 border-sky-500/25',
  },
  {
    id: 'industry',
    name: '工业制造与蓝图',
    shortName: '工业制造',
    description: '蓝图制造利润、材料清单、卫星反应、行星开发（PI）与化矿计算',
    icon: 'Factory',
    accentClass: 'text-orange-400 bg-orange-500/12 border-orange-500/25',
  },
  {
    id: 'maps',
    name: '星图导航与虫洞',
    shortName: '星图虫洞',
    description: '宇宙星图、旗舰跳桥规划、堵门风险预警、虫洞图谱与席拉航线',
    icon: 'Compass',
    accentClass: 'text-cyan-400 bg-cyan-500/12 border-cyan-500/25',
  },
  {
    id: 'combat',
    name: '战斗情报与战报',
    shortName: '战斗情报',
    description: '全宇宙击杀榜（KB）、D-Scan 定向扫描解析、舰队战报与深渊数据',
    icon: 'ShieldAlert',
    accentClass: 'text-rose-400 bg-rose-500/12 border-rose-500/25',
  },
  {
    id: 'character',
    name: '角色助手与多开工具',
    shortName: '助手多开',
    description: '多开窗口预览、技能规划、资产统计、频道预警与综合桌面工具箱',
    icon: 'Cpu',
    accentClass: 'text-violet-400 bg-violet-500/12 border-violet-500/25',
  },
  {
    id: 'wiki',
    name: '百科攻略与数据库',
    shortName: '百科资料',
    description: '中文维基、EVE 大学百科、SDE 物品属性数据库与任务/异常攻略',
    icon: 'BookOpen',
    accentClass: 'text-emerald-400 bg-emerald-500/12 border-emerald-500/25',
  },
  {
    id: 'official',
    name: '官方站点与开发接口',
    shortName: '官方开发',
    description: '国服晨曦/曙光官网、欧服宁静官网、服务器状态、ESI API 与开发文档',
    icon: 'Globe',
    accentClass: 'text-blue-400 bg-blue-500/12 border-blue-500/25',
  },
  {
    id: 'community',
    name: '社区资讯与军团生态',
    shortName: '社区资讯',
    description: '玩家论坛、中文交流社区、新伊甸新闻媒体与舰船鉴赏资源',
    icon: 'Users',
    accentClass: 'text-teal-400 bg-teal-500/12 border-teal-500/25',
  },
]

export const CATEGORY_MAP = Object.fromEntries(
  TOOL_CATEGORIES.map((cat) => [cat.id, cat])
) as Record<ToolCategory['id'], ToolCategory>
