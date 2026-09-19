/**
 * Stateless data and string formatting utilities
 */

/**
 * Format bytes to readable size string (B, KB, MB, GB)
 */
export function formatBytes(bytes: number, decimals: number = 2): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

/**
 * Truncate a string with ellipsis in the middle or end
 */
export function truncateString(str: string, maxLength: number = 50, position: 'end' | 'middle' = 'end'): string {
  if (!str || str.length <= maxLength) return str;
  if (position === 'middle') {
    const half = Math.floor((maxLength - 3) / 2);
    return `${str.slice(0, half)}...${str.slice(-half)}`;
  }
  return `${str.slice(0, maxLength - 3)}...`;
}

/**
 * Format number with thousand separators
 */
export function formatNumber(num: number): string {
  return new Intl.NumberFormat('zh-CN').format(num);
}
