/**
 * Comprehensive Cron Engine: parsing, next execution calculation, and natural language explanation
 */

export interface CronFieldConfig {
  type: 'every' | 'range' | 'step' | 'specific' | 'unspecified' | 'last' | 'weekday';
  rangeStart: number;
  rangeEnd: number;
  stepStart: number;
  stepEvery: number;
  specificValues: number[];
  weekdayDay?: number;
  lastDay?: boolean;
}

export interface ParsedCron {
  seconds?: string;
  minutes: string;
  hours: string;
  dayOfMonth: string;
  month: string;
  dayOfWeek: string;
  year?: string;
  hasSeconds: boolean;
  hasYear: boolean;
  isValid: boolean;
  error?: string;
}

export interface NextRunItem {
  date: Date;
  formatted: string;
  relative: string;
}

// Convert cron expression string to individual fields
export function parseCronExpression(cron: string): ParsedCron {
  const parts = cron.trim().split(/\s+/);
  if (parts.length === 5) {
    return {
      minutes: parts[0],
      hours: parts[1],
      dayOfMonth: parts[2],
      month: parts[3],
      dayOfWeek: parts[4],
      hasSeconds: false,
      hasYear: false,
      isValid: true,
    };
  } else if (parts.length === 6) {
    return {
      seconds: parts[0],
      minutes: parts[1],
      hours: parts[2],
      dayOfMonth: parts[3],
      month: parts[4],
      dayOfWeek: parts[5],
      hasSeconds: true,
      hasYear: false,
      isValid: true,
    };
  } else if (parts.length === 7) {
    return {
      seconds: parts[0],
      minutes: parts[1],
      hours: parts[2],
      dayOfMonth: parts[3],
      month: parts[4],
      dayOfWeek: parts[5],
      year: parts[6],
      hasSeconds: true,
      hasYear: true,
      isValid: true,
    };
  }
  return {
    minutes: '*',
    hours: '*',
    dayOfMonth: '*',
    month: '*',
    dayOfWeek: '*',
    hasSeconds: false,
    hasYear: false,
    isValid: false,
    error: 'Cron 表达式必须包含 5 个 (Linux)、6 个 (Spring) 或 7 个 (Quartz含年) 字段',
  };
}

// Translate cron to natural Chinese description
export function explainCronChinese(parsed: ParsedCron): string {
  if (!parsed.isValid) return parsed.error || '无效的表达式';

  const { seconds, minutes, hours, dayOfMonth, month, dayOfWeek, year, hasSeconds, hasYear } = parsed;

  const descParts: string[] = [];

  // Year
  if (hasYear && year && year !== '*' && year !== '?') {
    if (year.includes('/')) {
      const [start, step] = year.split('/');
      descParts.push(`从 ${start} 年起每隔 ${step} 年`);
    } else if (year.includes('-')) {
      const [start, end] = year.split('-');
      descParts.push(`在 ${start} 至 ${end} 年期间`);
    } else if (year.includes(',')) {
      descParts.push(`在 ${year} 年`);
    } else {
      descParts.push(`在 ${year} 年`);
    }
  }

  // Month
  if (month === '*') {
    // each month
  } else if (month.includes('/')) {
    const [start, step] = month.split('/');
    descParts.push(`从 ${start} 月开始每隔 ${step} 个月`);
  } else if (month.includes('-')) {
    const [start, end] = month.split('-');
    descParts.push(`每年的 ${start}月至${end}月`);
  } else if (month.includes(',')) {
    descParts.push(`在每年的 ${month} 月`);
  } else {
    descParts.push(`每年的 ${month} 月`);
  }

  // Day of Month & Day of Week
  const hasSpecificDom = dayOfMonth !== '*' && dayOfMonth !== '?';
  const hasSpecificDow = dayOfWeek !== '*' && dayOfWeek !== '?';

  const WEEK_NAME: Record<string, string> = {
    '0': '周日', '1': '周一', '2': '周二', '3': '周三',
    '4': '周四', '5': '周五', '6': '周六', '7': '周日',
    'MON': '周一', 'TUE': '周二', 'WED': '周三', 'THU': '周四',
    'FRI': '周五', 'SAT': '周六', 'SUN': '周日',
    '1-5': '工作日 (周一至周五)', 'MON-FRI': '工作日 (周一至周五)',
  };

  if (hasSpecificDom) {
    if (dayOfMonth === 'L') {
      descParts.push('每月的最后一天');
    } else if (dayOfMonth.endsWith('W')) {
      descParts.push(`每月 ${dayOfMonth.replace('W', '')} 号最近的工作日`);
    } else if (dayOfMonth.includes('/')) {
      const [start, step] = dayOfMonth.split('/');
      descParts.push(`从 ${start} 号开始每隔 ${step} 天`);
    } else if (dayOfMonth.includes('-')) {
      const [start, end] = dayOfMonth.split('-');
      descParts.push(`每月 ${start}号至${end}号`);
    } else {
      descParts.push(`每月 ${dayOfMonth} 号`);
    }
  }

  if (hasSpecificDow) {
    if (dayOfWeek.includes('-')) {
      const [s, e] = dayOfWeek.split('-');
      descParts.push(`${WEEK_NAME[s] || `周${s}`} 至 ${WEEK_NAME[e] || `周${e}`}`);
    } else if (dayOfWeek.includes(',')) {
      const days = dayOfWeek.split(',').map((d) => WEEK_NAME[d] || d).join('、');
      descParts.push(`每逢 ${days}`);
    } else {
      descParts.push(`每逢 ${WEEK_NAME[dayOfWeek] || `星期 ${dayOfWeek}`}`);
    }
  }

  if (!hasSpecificDom && !hasSpecificDow) {
    descParts.push('每天');
  }

  // Hours
  if (hours === '*') {
    if (minutes === '*') {
      descParts.push('每小时的每一分钟');
    } else if (minutes.includes('/')) {
      const [, step] = minutes.split('/');
      descParts.push(`每小时每隔 ${step} 分钟`);
    } else {
      descParts.push(`每小时的第 ${minutes} 分钟`);
    }
  } else if (hours.includes('/')) {
    const [start, step] = hours.split('/');
    descParts.push(`从 ${start} 点开始每隔 ${step} 小时`);
  } else if (hours.includes('-')) {
    const [s, e] = hours.split('-');
    descParts.push(`在 ${s}:00 至 ${e}:59 期间`);
  } else if (hours.includes(',')) {
    descParts.push(`在 ${hours} 点整`);
  } else {
    // Specific hour
    if (minutes.includes('/')) {
      const [, step] = minutes.split('/');
      descParts.push(`在 ${hours} 点期间每隔 ${step} 分钟`);
    } else {
      const hStr = hours.padStart(2, '0');
      const mStr = minutes.padStart(2, '0');
      if (hasSeconds && seconds) {
        const sStr = seconds.padStart(2, '0');
        descParts.push(`在 ${hStr}:${mStr}:${sStr}`);
      } else {
        descParts.push(`在 ${hStr}:${mStr}`);
      }
    }
  }

  if (hasSeconds && seconds && seconds !== '0' && seconds !== '*') {
    if (seconds.includes('/')) {
      const [, s] = seconds.split('/');
      descParts.push(`每隔 ${s} 秒`);
    } else {
      descParts.push(`第 ${seconds} 秒`);
    }
  }

  return descParts.join(' ') + ' 执行任务';
}

// Calculate the next N upcoming execution times
export function calculateNextExecutions(cron: string, count: number = 10): NextRunItem[] {
  const parsed = parseCronExpression(cron);
  if (!parsed.isValid) return [];

  const results: NextRunItem[] = [];
  const start = new Date();
  // Round to next second
  start.setMilliseconds(0);
  start.setSeconds(start.getSeconds() + 1);

  let current = new Date(start);
  const maxIterations = 20000;
  let iterations = 0;

  // Helper match functions
  const matchField = (val: number, expr: string, minVal: number = 0): boolean => {
    if (expr === '*' || expr === '?') return true;
    if (expr.includes(',')) {
      return expr.split(',').some((sub) => matchField(val, sub, minVal));
    }
    if (expr.includes('/')) {
      const [startStr, stepStr] = expr.split('/');
      const step = parseInt(stepStr, 10) || 1;
      const startNum = startStr === '*' ? minVal : parseInt(startStr, 10);
      return val >= startNum && (val - startNum) % step === 0;
    }
    if (expr.includes('-')) {
      const [sStr, eStr] = expr.split('-');
      const s = parseInt(sStr, 10);
      const e = parseInt(eStr, 10);
      return val >= s && val <= e;
    }
    return parseInt(expr, 10) === val;
  };

  const matchDayOfWeek = (date: Date, expr: string): boolean => {
    if (expr === '*' || expr === '?') return true;
    const day = date.getDay(); // 0 is Sunday, 6 is Saturday
    // In some cron, 7 is also Sunday
    if (expr.includes(',')) {
      return expr.split(',').some((sub) => matchDayOfWeek(date, sub));
    }
    if (expr.includes('-')) {
      const [sStr, eStr] = expr.split('-');
      const s = parseInt(sStr, 10);
      const e = parseInt(eStr, 10);
      const matchDay = (d: number) => (day === 0 ? (d === 0 || d === 7) : day === d);
      for (let i = s; i <= e; i++) {
        if (matchDay(i)) return true;
      }
      return false;
    }
    const target = parseInt(expr, 10);
    if (target === 7 && day === 0) return true;
    return day === target;
  };

  const stepSeconds = parsed.hasSeconds ? 1 : 60;
  if (!parsed.hasSeconds) {
    current.setSeconds(0);
  }

  while (results.length < count && iterations < maxIterations) {
    iterations++;

    const sec = current.getSeconds();
    const min = current.getMinutes();
    const hr = current.getHours();
    const dom = current.getDate();
    const mon = current.getMonth() + 1;

    const secMatch = parsed.hasSeconds && parsed.seconds ? matchField(sec, parsed.seconds, 0) : true;
    const minMatch = matchField(min, parsed.minutes, 0);
    const hrMatch = matchField(hr, parsed.hours, 0);
    const domMatch = matchField(dom, parsed.dayOfMonth, 1);
    const monMatch = matchField(mon, parsed.month, 1);
    const dowMatch = matchDayOfWeek(current, parsed.dayOfWeek);
    const yr = current.getFullYear();
    const yearMatch = parsed.hasYear && parsed.year ? matchField(yr, parsed.year, 1970) : true;

    if (secMatch && minMatch && hrMatch && domMatch && monMatch && dowMatch && yearMatch) {
      const d = new Date(current);
      results.push({
        date: d,
        formatted: formatFullDate(d),
        relative: formatRelativeTime(d, new Date()),
      });
    }

    current = new Date(current.getTime() + stepSeconds * 1000);
  }

  return results;
}

function formatFullDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  const s = String(d.getSeconds()).padStart(2, '0');
  const weekMap = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return `${y}-${m}-${day} ${h}:${min}:${s} (${weekMap[d.getDay()]})`;
}

function formatRelativeTime(target: Date, now: Date): string {
  const diffSec = Math.floor((target.getTime() - now.getTime()) / 1000);
  if (diffSec <= 0) return '即将执行';
  if (diffSec < 60) return `${diffSec} 秒后`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} 分钟后`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} 小时 ${diffMin % 60} 分钟后`;
  const diffDays = Math.floor(diffHr / 24);
  return `${diffDays} 天后`;
}
