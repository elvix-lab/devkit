/**
 * Comprehensive Cron Engine: parsing, next execution calculation, and natural language explanation
 */
import { pickLocale, type Locale } from '../../../i18n';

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
export function parseCronExpression(cron: string, locale: Locale = 'en'): ParsedCron {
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
    error: pickLocale(
      locale,
      'Cron expression must contain 5 (Linux), 6 (Spring), or 7 (Quartz with year) fields',
      'Cron 表达式必须包含 5 个 (Linux)、6 个 (Spring) 或 7 个 (Quartz含年) 字段',
      'Cron 式は 5 (Linux)、6 (Spring)、または 7 (Quartz 年付き) フィールドである必要があります'
    ),
  };
}

// Translate cron to natural localized description
export function explainCron(parsed: ParsedCron, locale: Locale = 'en'): string {
  const tr = (en: string, zh: string, ja: string) => pickLocale(locale, en, zh, ja);
  if (!parsed.isValid) {
    return parsed.error || tr('Invalid expression', '无效的表达式', '無効な式です');
  }

  const { seconds, minutes, hours, dayOfMonth, month, dayOfWeek, year, hasSeconds, hasYear } = parsed;
  const descParts: string[] = [];

  // Year
  if (hasYear && year && year !== '*' && year !== '?') {
    if (year.includes('/')) {
      const [start, step] = year.split('/');
      descParts.push(tr(`starting ${start}, every ${step} years`, `从 ${start} 年起每隔 ${step} 年`, `${start}年から${step}年ごと`));
    } else if (year.includes('-')) {
      const [start, end] = year.split('-');
      descParts.push(tr(`between ${start} and ${end}`, `在 ${start} 至 ${end} 年期间`, `${start}〜${end}年`));
    } else {
      descParts.push(tr(`in ${year}`, `在 ${year} 年`, `${year}年`));
    }
  }

  // Month
  if (month !== '*') {
    if (month.includes('/')) {
      const [start, step] = month.split('/');
      descParts.push(tr(`starting month ${start}, every ${step} months`, `从 ${start} 月开始每隔 ${step} 个月`, `${start}月から${step}か月ごと`));
    } else if (month.includes('-')) {
      const [start, end] = month.split('-');
      descParts.push(tr(`in months ${start}-${end}`, `每年的 ${start}月至${end}月`, `${start}〜${end}月`));
    } else {
      descParts.push(tr(`in month ${month}`, `每年的 ${month} 月`, `${month}月`));
    }
  }

  // Day of Month & Day of Week
  const hasSpecificDom = dayOfMonth !== '*' && dayOfMonth !== '?';
  const hasSpecificDow = dayOfWeek !== '*' && dayOfWeek !== '?';

  const WEEK_NAME: Record<string, string> = {
    '0': tr('Sun', '周日', '日'),
    '1': tr('Mon', '周一', '月'),
    '2': tr('Tue', '周二', '火'),
    '3': tr('Wed', '周三', '水'),
    '4': tr('Thu', '周四', '木'),
    '5': tr('Fri', '周五', '金'),
    '6': tr('Sat', '周六', '土'),
    '7': tr('Sun', '周日', '日'),
    MON: tr('Mon', '周一', '月'),
    TUE: tr('Tue', '周二', '火'),
    WED: tr('Wed', '周三', '水'),
    THU: tr('Thu', '周四', '木'),
    FRI: tr('Fri', '周五', '金'),
    SAT: tr('Sat', '周六', '土'),
    SUN: tr('Sun', '周日', '日'),
    '1-5': tr('weekdays (Mon-Fri)', '工作日 (周一至周五)', '平日 (月〜金)'),
    'MON-FRI': tr('weekdays (Mon-Fri)', '工作日 (周一至周五)', '平日 (月〜金)'),
  };

  if (hasSpecificDom) {
    if (dayOfMonth === 'L') {
      descParts.push(tr('on the last day of the month', '每月的最后一天', '毎月末日'));
    } else if (dayOfMonth.endsWith('W')) {
      const day = dayOfMonth.replace('W', '');
      descParts.push(tr(`on the nearest weekday to day ${day}`, `每月 ${day} 号最近的工作日`, `毎月${day}日に最も近い平日`));
    } else if (dayOfMonth.includes('/')) {
      const [start, step] = dayOfMonth.split('/');
      descParts.push(tr(`starting day ${start}, every ${step} days`, `从 ${start} 号开始每隔 ${step} 天`, `${start}日から${step}日ごと`));
    } else if (dayOfMonth.includes('-')) {
      const [start, end] = dayOfMonth.split('-');
      descParts.push(tr(`on days ${start}-${end}`, `每月 ${start}号至${end}号`, `毎月${start}〜${end}日`));
    } else {
      descParts.push(tr(`on day ${dayOfMonth}`, `每月 ${dayOfMonth} 号`, `毎月${dayOfMonth}日`));
    }
  }

  if (hasSpecificDow) {
    if (dayOfWeek.includes('-')) {
      const [s, e] = dayOfWeek.split('-');
      descParts.push(
        tr(
          `${WEEK_NAME[s] || s} to ${WEEK_NAME[e] || e}`,
          `${WEEK_NAME[s] || `周${s}`} 至 ${WEEK_NAME[e] || `周${e}`}`,
          `${WEEK_NAME[s] || s}〜${WEEK_NAME[e] || e}曜日`
        )
      );
    } else if (dayOfWeek.includes(',')) {
      const sep = tr(', ', '、', '・');
      const days = dayOfWeek.split(',').map((d) => WEEK_NAME[d] || d).join(sep);
      descParts.push(tr(`on ${days}`, `每逢 ${days}`, `${days}曜日`));
    } else {
      descParts.push(tr(`on ${WEEK_NAME[dayOfWeek] || dayOfWeek}`, `每逢 ${WEEK_NAME[dayOfWeek] || `星期 ${dayOfWeek}`}`, `${WEEK_NAME[dayOfWeek] || dayOfWeek}曜日`));
    }
  }

  if (!hasSpecificDom && !hasSpecificDow) {
    descParts.push(tr('Every day', '每天', '毎日'));
  }

  // Hours
  if (hours === '*') {
    if (minutes === '*') {
      descParts.push(tr('every minute', '每小时的每一分钟', '毎分'));
    } else if (minutes.includes('/')) {
      const [, step] = minutes.split('/');
      descParts.push(tr(`every ${step} minutes`, `每小时每隔 ${step} 分钟`, `${step}分ごと`));
    } else {
      descParts.push(tr(`at minute ${minutes} of every hour`, `每小时的第 ${minutes} 分钟`, `毎時${minutes}分`));
    }
  } else if (hours.includes('/')) {
    const [start, step] = hours.split('/');
    descParts.push(tr(`starting hour ${start}, every ${step} hours`, `从 ${start} 点开始每隔 ${step} 小时`, `${start}時から${step}時間ごと`));
  } else if (hours.includes('-')) {
    const [s, e] = hours.split('-');
    descParts.push(tr(`between ${s}:00 and ${e}:59`, `在 ${s}:00 至 ${e}:59 期间`, `${s}:00〜${e}:59`));
  } else if (hours.includes(',')) {
    descParts.push(tr(`at hours ${hours}`, `在 ${hours} 点整`, `${hours}時`));
  } else {
    if (minutes.includes('/')) {
      const [, step] = minutes.split('/');
      descParts.push(tr(`every ${step} minutes past hour ${hours}`, `在 ${hours} 点期间每隔 ${step} 分钟`, `${hours}時台の${step}分ごと`));
    } else {
      const hStr = hours.padStart(2, '0');
      const mStr = minutes.padStart(2, '0');
      if (hasSeconds && seconds) {
        const sStr = seconds.padStart(2, '0');
        descParts.push(tr(`at ${hStr}:${mStr}:${sStr}`, `在 ${hStr}:${mStr}:${sStr}`, `${hStr}:${mStr}:${sStr}`));
      } else {
        descParts.push(tr(`at ${hStr}:${mStr}`, `在 ${hStr}:${mStr}`, `${hStr}:${mStr}`));
      }
    }
  }

  if (hasSeconds && seconds && seconds !== '0' && seconds !== '*') {
    if (seconds.includes('/')) {
      const [, s] = seconds.split('/');
      descParts.push(tr(`every ${s} seconds`, `每隔 ${s} 秒`, `${s}秒ごと`));
    } else {
      descParts.push(tr(`at second ${seconds}`, `第 ${seconds} 秒`, `${seconds}秒`));
    }
  }

  if (locale === 'zh') return descParts.join(' ') + ' 执行任务';
  if (locale === 'ja') return descParts.join(' ') + ' に実行';
  return descParts.join(' ');
}

export function explainCronChinese(parsed: ParsedCron): string {
  return explainCron(parsed, 'zh');
}

const MONTH_ALIASES: Record<string, string> = {
  JAN: '1', FEB: '2', MAR: '3', APR: '4', MAY: '5', JUN: '6',
  JUL: '7', AUG: '8', SEP: '9', OCT: '10', NOV: '11', DEC: '12',
};

const WEEK_ALIASES: Record<string, string> = {
  SUN: '0', MON: '1', TUE: '2', WED: '3', THU: '4', FRI: '5', SAT: '6',
};

function replaceAliases(expr: string, map: Record<string, string>): string {
  let out = expr.toUpperCase();
  for (const [alias, num] of Object.entries(map)) {
    out = out.replace(new RegExp(`\\b${alias}\\b`, 'g'), num);
  }
  return out;
}

function getDaysInMonth(year: number, month1Based: number): number {
  return new Date(year, month1Based, 0).getDate();
}

function getNearestWeekday(year: number, month1Based: number, targetDay: number): number {
  const daysInMonth = getDaysInMonth(year, month1Based);
  const clamped = Math.min(Math.max(1, targetDay), daysInMonth);
  const dow = new Date(year, month1Based - 1, clamped).getDay();
  if (dow >= 1 && dow <= 5) return clamped;
  if (dow === 6) {
    return clamped - 1 >= 1 ? clamped - 1 : clamped + 2;
  }
  return clamped + 1 <= daysInMonth ? clamped + 1 : clamped - 2;
}

// Calculate the next N upcoming execution times
export function calculateNextExecutions(
  cron: string,
  count: number = 10,
  locale: Locale = 'en'
): NextRunItem[] {
  const parsed = parseCronExpression(cron, locale);
  if (!parsed.isValid) return [];

  const results: NextRunItem[] = [];
  const now = new Date();
  const start = new Date(now);
  start.setMilliseconds(0);
  if (parsed.hasSeconds) {
    start.setSeconds(start.getSeconds() + 1);
  } else {
    start.setSeconds(0);
    start.setMinutes(start.getMinutes() + 1);
  }

  let current = new Date(start);
  const maxIterations = 60000;
  let iterations = 0;

  const matchSimpleField = (val: number, expr: string, minVal: number = 0): boolean => {
    if (expr === '*' || expr === '?') return true;
    if (expr.includes(',')) {
      return expr.split(',').some((sub) => matchSimpleField(val, sub, minVal));
    }
    if (expr.includes('/')) {
      const [startStr, stepStr] = expr.split('/');
      const step = parseInt(stepStr, 10);
      if (isNaN(step) || step <= 0) return false;
      if (startStr.includes('-')) {
        const [sStr, eStr] = startStr.split('-');
        const s = parseInt(sStr, 10);
        const e = parseInt(eStr, 10);
        return val >= s && val <= e && (val - s) % step === 0;
      }
      const startNum = startStr === '*' ? minVal : parseInt(startStr, 10);
      if (isNaN(startNum)) return false;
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

  const matchDayOfMonth = (date: Date, rawExpr: string): boolean => {
    const expr = rawExpr.toUpperCase();
    if (expr === '*' || expr === '?') return true;
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const dom = date.getDate();
    const lastDay = getDaysInMonth(year, month);

    return expr.split(',').some((sub) => {
      if (sub === 'L') return dom === lastDay;
      if (/^L-\d+$/.test(sub)) {
        const offset = parseInt(sub.slice(2), 10);
        return dom === Math.max(1, lastDay - offset);
      }
      if (sub === 'LW') {
        return dom === getNearestWeekday(year, month, lastDay);
      }
      if (/^\d+W$/.test(sub)) {
        const target = parseInt(sub.slice(0, -1), 10);
        return dom === getNearestWeekday(year, month, target);
      }
      return matchSimpleField(dom, sub, 1);
    });
  };

  const matchDayOfWeek = (date: Date, rawExpr: string): boolean => {
    const expr = replaceAliases(rawExpr, WEEK_ALIASES);
    if (expr === '*' || expr === '?') return true;
    const day = date.getDay();

    return expr.split(',').some((sub) => {
      if (sub.includes('#')) {
        const [dowStr, nthStr] = sub.split('#');
        const targetDow = parseInt(dowStr, 10) % 7;
        const nth = parseInt(nthStr, 10);
        if (day !== targetDow || isNaN(nth) || nth < 1 || nth > 5) return false;
        const occurrence = Math.floor((date.getDate() - 1) / 7) + 1;
        return occurrence === nth;
      }
      if (/^\d+L$/.test(sub)) {
        const targetDow = parseInt(sub.slice(0, -1), 10) % 7;
        if (day !== targetDow) return false;
        const daysInMonth = getDaysInMonth(date.getFullYear(), date.getMonth() + 1);
        return date.getDate() + 7 > daysInMonth;
      }
      if (sub.includes('/')) {
        const [rangePart, stepStr] = sub.split('/');
        const step = parseInt(stepStr, 10);
        if (isNaN(step) || step <= 0) return false;
        let s = 0;
        let e = 6;
        if (rangePart.includes('-')) {
          const [sStr, eStr] = rangePart.split('-');
          s = parseInt(sStr, 10);
          e = parseInt(eStr, 10);
        } else if (rangePart !== '*') {
          s = parseInt(rangePart, 10);
        }
        const normalizedDay = day === 0 && e === 7 ? 7 : day;
        return normalizedDay >= s && normalizedDay <= e && (normalizedDay - s) % step === 0;
      }
      if (sub.includes('-')) {
        const [sStr, eStr] = sub.split('-');
        const s = parseInt(sStr, 10);
        const e = parseInt(eStr, 10);
        const matchDay = (d: number) => (day === 0 ? d === 0 || d === 7 : day === d);
        for (let i = s; i <= e; i++) {
          if (matchDay(i)) return true;
        }
        return false;
      }
      const target = parseInt(sub, 10);
      if (target === 7 && day === 0) return true;
      return day === target;
    });
  };

  const monthExpr = replaceAliases(parsed.month, MONTH_ALIASES);
  const maxYear = Math.min(now.getFullYear() + 30, 2099);

  while (results.length < count && iterations < maxIterations) {
    iterations++;

    const yr = current.getFullYear();
    if (yr > maxYear) break;

    if (parsed.hasYear && parsed.year && !matchSimpleField(yr, parsed.year, 1970)) {
      current = new Date(yr + 1, 0, 1, 0, 0, 0, 0);
      continue;
    }

    const mon = current.getMonth() + 1;
    if (!matchSimpleField(mon, monthExpr, 1)) {
      current = new Date(yr, current.getMonth() + 1, 1, 0, 0, 0, 0);
      continue;
    }

    const hasDom = parsed.dayOfMonth !== '*' && parsed.dayOfMonth !== '?';
    const hasDow = parsed.dayOfWeek !== '*' && parsed.dayOfWeek !== '?';
    const domOk = matchDayOfMonth(current, parsed.dayOfMonth);
    const dowOk = matchDayOfWeek(current, parsed.dayOfWeek);
    const dayMatches =
      !parsed.hasSeconds && hasDom && hasDow ? domOk || dowOk : domOk && dowOk;

    if (!dayMatches) {
      current = new Date(yr, current.getMonth(), current.getDate() + 1, 0, 0, 0, 0);
      continue;
    }

    const hr = current.getHours();
    if (!matchSimpleField(hr, parsed.hours, 0)) {
      current = new Date(yr, current.getMonth(), current.getDate(), hr + 1, 0, 0, 0);
      continue;
    }

    const min = current.getMinutes();
    if (!matchSimpleField(min, parsed.minutes, 0)) {
      current = new Date(yr, current.getMonth(), current.getDate(), hr, min + 1, 0, 0);
      continue;
    }

    const sec = current.getSeconds();
    if (parsed.hasSeconds && parsed.seconds && !matchSimpleField(sec, parsed.seconds, 0)) {
      current = new Date(current.getTime() + 1000);
      continue;
    }

    const d = new Date(current);
    results.push({
      date: d,
      formatted: formatFullDate(d, locale),
      relative: formatRelativeTime(d, now, locale),
    });

    current = new Date(current.getTime() + (parsed.hasSeconds ? 1000 : 60000));
  }

  return results;
}

function formatFullDate(d: Date, locale: Locale): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  const s = String(d.getSeconds()).padStart(2, '0');
  const weekMap =
    locale === 'zh'
      ? ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
      : locale === 'ja'
      ? ['日', '月', '火', '水', '木', '金', '土']
      : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return `${y}-${m}-${day} ${h}:${min}:${s} (${weekMap[d.getDay()]})`;
}

function formatRelativeTime(target: Date, now: Date, locale: Locale): string {
  const tr = (en: string, zh: string, ja: string) => pickLocale(locale, en, zh, ja);
  const diffSec = Math.floor((target.getTime() - now.getTime()) / 1000);
  if (diffSec <= 0) return tr('Due now', '即将执行', 'まもなく実行');
  if (diffSec < 60) return tr(`in ${diffSec}s`, `${diffSec} 秒后`, `${diffSec}秒後`);
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return tr(`in ${diffMin}m`, `${diffMin} 分钟后`, `${diffMin}分後`);
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) {
    return tr(
      `in ${diffHr}h ${diffMin % 60}m`,
      `${diffHr} 小时 ${diffMin % 60} 分钟后`,
      `${diffHr}時間${diffMin % 60}分後`
    );
  }
  const diffDays = Math.floor(diffHr / 24);
  return tr(`in ${diffDays}d`, `${diffDays} 天后`, `${diffDays}日後`);
}
