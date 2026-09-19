import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge Tailwind and conditional CSS classes cleanly without collision
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
